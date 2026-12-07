package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import javax.tools.*;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

class ThreadPoolPatternLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;
    @BeforeAll static void compileExactDisplayedSourcesAndSeparatePublicClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("OwnedPool", "ThreadPoolPatternExperiment", "ThreadPoolPatternDemo"))
            args.add(EXAMPLES.resolve("threadpoolpattern/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("IndependentClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "--release", "17",
                "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("IndependentClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndPreservedStateBoundaries() throws Exception { call("boundaries"); }
    @Test void independentControlledCoordination() throws Exception { call("coordination"); }
    @Test void cooperativeInterruptionAndOwnedCleanup() throws Exception { call("ownership"); }
    @Test void forcedCloseCancelsEveryDiscardedFutureAndPreservesRunningFailure() throws Exception { call("forcedClose"); }
    @Test void independentPredictionAndContractLimits() throws Exception { call("prediction"); }
    private static void call(String method) throws Exception {
        try { client.getMethod(method).invoke(null); }
        catch (java.lang.reflect.InvocationTargetException e) {
            if (e.getCause() instanceof Exception cause) throw cause;
            if (e.getCause() instanceof Error cause) throw cause;
            throw e;
        }
    }
    @Test void usableJava17CliProducesExactRecordedOutput() throws Exception {
        Process process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.threadpoolpattern.ThreadPoolPatternDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS), "CLI and its owned threads must exit");
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("thread-pool-pattern-output.txt")).replace("\r\n", "\n"), output);
        } finally {
            if (process.isAlive()) {
                process.destroyForcibly();
                assertTrue(process.waitFor(5, TimeUnit.SECONDS), "owned CLI process must be reaped");
            }
        }
    }
    @Test void everyRecordedScalarMatchesRealExperimentAndKnownProtocolOutcomes() throws Exception {
        var json = new ObjectMapper();
        JsonNode actual = json.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = json.readTree(EXAMPLES.resolve("thread-pool-pattern-snapshots.json").toFile());
        assertEquals(5, recorded.size()); assertEquals(5, actual.size());
        for (int n = 0; n < 5; n++) {
            assertEquals(1, recorded.get(n).get("items").size());
            var item = recorded.get(n).get("items").get(0);
            assertEquals("observed protocol", item.get("label").asText());
            assertEquals("Java experiment result", item.get("typeLabel").asText());
            assertEquals(actual.get(n).size(), item.get("fields").size());
            var names = new HashSet<String>();
            for (var field : item.get("fields")) {
                String name = field.get("name").asText();
                assertTrue(names.add(name)); assertTrue(field.get("value").isValueNode());
                assertEquals(actual.get(n).get(name), field.get("value"), "step " + n + ": " + name);
            }
        }
        call("recordedInvariants");
    }
    @ParameterizedTest @ValueSource(strings = { "void bypass(OwnedPool p) { p.executor.shutdownNow(); }", "void bypass(OwnedPool p) { p.threads.clear(); }" })
    void externalClientsCannotBypassPrivateProtocolState(String member) throws Exception {
        Path source = scratch.resolve("Probe.java");
        Files.writeString(source, "import com.lld.learning.examples.threadpoolpattern.*; public class Probe { " + member + " }");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains("private access")), diagnostics.getDiagnostics().toString());
        }
    }
    private static final String CLIENT = """
import com.lld.learning.examples.threadpoolpattern.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class IndependentClient {

    interface Task { void run() throws Exception; }
    static void check(boolean v) { if (!v) throw new AssertionError("independent contract failed"); }
    static <E extends Throwable> E fails(Class<E> type, Task task) throws Exception {
        try { task.run(); } catch (Throwable e) { if (type.isInstance(e)) return type.cast(e); throw e; }
        throw new AssertionError("missing " + type);
    }
    static void await(CountDownLatch latch) throws InterruptedException { check(latch.await(5, TimeUnit.SECONDS)); }
    static Thread fork(List<Thread> owned, AtomicReference<Throwable> error, Task work) {
        Thread t = new Thread(() -> { try { work.run(); } catch (Throwable e) { error.compareAndSet(null,e); } });
        owned.add(t); t.start(); return t;
    }
    static void join(Thread t) throws InterruptedException { t.join(5000); check(!t.isAlive()); }
    static void finish(List<Thread> owned) throws InterruptedException {
        owned.forEach(Thread::interrupt);
        for (Thread t : owned) join(t);
    }
    static void okay(AtomicReference<Throwable> error) { if (error.get()!=null) throw new AssertionError(error.get()); }

    public static void boundaries() throws Exception {
        fails(IllegalArgumentException.class,()->new OwnedPool(0,1));
        fails(IllegalArgumentException.class,()->new OwnedPool(1,0));
        try(OwnedPool p=new OwnedPool(1,1)) {
            fails(NullPointerException.class,()->p.submit(null));
            fails(IllegalArgumentException.class,()->p.awaitTermination(-1,TimeUnit.SECONDS));
            fails(NullPointerException.class,()->p.awaitTermination(0,null));
            AtomicInteger value=new AtomicInteger();
            p.submit(()->value.set(17)).get(5,TimeUnit.SECONDS);
            check(value.get()==17);
        }
    }
    public static void coordination() throws Exception {
        OwnedPool p=new OwnedPool(1,2);
        CountDownLatch entered=new CountDownLatch(1), release=new CountDownLatch(1);
        AtomicInteger value=new AtomicInteger();
        AtomicReference<Thread> worker=new AtomicReference<>(); AtomicBoolean reused=new AtomicBoolean();
        try {
            Future<?> first=p.submit(()->{
                worker.set(Thread.currentThread()); check(!Thread.currentThread().isDaemon()); entered.countDown();
                try{await(release);}catch(InterruptedException e){Thread.currentThread().interrupt();throw new CompletionException(e);}
                value.incrementAndGet();
            });
            await(entered);
            Future<?> second=p.submit(()->{reused.set(worker.get()==Thread.currentThread());value.incrementAndGet();});
            Future<?> third=p.submit(value::incrementAndGet);
            check(p.queued()==2 && value.get()==0);
            fails(RejectedExecutionException.class,()->p.submit(()->value.addAndGet(100)));
            p.shutdown();
            fails(RejectedExecutionException.class,()->p.submit(()->value.addAndGet(1000)));
            release.countDown(); first.get(5,TimeUnit.SECONDS);second.get(5,TimeUnit.SECONDS);third.get(5,TimeUnit.SECONDS);
            check(p.awaitTermination(5,TimeUnit.SECONDS));p.close();
            check(value.get()==3 && reused.get() && p.stopped());
        } finally {release.countDown();p.close();}
    }
    public static void ownership() throws Exception {
        OwnedPool p=new OwnedPool(1,1);
        CountDownLatch entered=new CountDownLatch(1), never=new CountDownLatch(1);
        AtomicInteger sideEffect=new AtomicInteger(); AtomicBoolean interrupted=new AtomicBoolean();
        try {
            Future<?> future=p.submit(()->{
                sideEffect.incrementAndGet();entered.countDown();
                try {await(never);} catch(InterruptedException e){interrupted.set(true);Thread.currentThread().interrupt();}
            });
            await(entered);check(future.cancel(true));
            fails(CancellationException.class,()->future.get(5,TimeUnit.SECONDS));
            p.shutdown();check(p.awaitTermination(5,TimeUnit.SECONDS));p.close();
            check(interrupted.get() && sideEffect.get()==1 && p.stopped());
        } finally {never.countDown();p.close();}
        OwnedPool empty=new OwnedPool(1,1);
        Thread.currentThread().interrupt();
        try {empty.close();check(Thread.currentThread().isInterrupted());check(empty.stopped());}
        finally{Thread.interrupted();}
    }
    public static void forcedClose() throws Exception {
        OwnedPool p=new OwnedPool(1,1);
        CountDownLatch entered=new CountDownLatch(1), blocked=new CountDownLatch(1);
        AtomicBoolean interrupted=new AtomicBoolean(), queuedRan=new AtomicBoolean();
        try {
            Future<?> running=p.submit(()->{
                entered.countDown();
                try{await(blocked);throw new AssertionError("unexpected release");}
                catch(InterruptedException e){interrupted.set(true);Thread.currentThread().interrupt();throw new IllegalStateException("forced-interrupt",e);}
            });
            await(entered);
            Future<?> queued=p.submit(()->queuedRan.set(true));
            check(p.queued()==1);
            p.close();
            check(p.stopped() && interrupted.get() && !queuedRan.get());
            check(queued.isDone() && queued.isCancelled());
            fails(CancellationException.class,()->queued.get(0,TimeUnit.SECONDS));
            check(running.isDone() && !running.isCancelled());
            var failed=fails(ExecutionException.class,()->running.get(0,TimeUnit.SECONDS));
            check(failed.getCause() instanceof IllegalStateException);
            check(failed.getCause().getCause() instanceof InterruptedException);
        } finally {blocked.countDown();p.close();}
        // Also interrupt an owned coordinator while it is inside the cleanup wait.
        OwnedPool second=new OwnedPool(1,1);
        List<Thread> owned=new ArrayList<>();AtomicReference<Throwable> error=new AtomicReference<>();
        CountDownLatch started=new CountDownLatch(1), waiting=new CountDownLatch(1);
        AtomicBoolean flagRestored=new AtomicBoolean(), pendingRan=new AtomicBoolean();
        try{
            Future<?> active=second.submit(()->{
                started.countDown();
                try{await(waiting);}catch(InterruptedException e){Thread.currentThread().interrupt();}
            });
            await(started);
            Future<?> pending=second.submit(()->pendingRan.set(true));
            Thread closer=fork(owned,error,()->{second.close();flagRestored.set(Thread.currentThread().isInterrupted());});
            long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(5);
            boolean insideWait=false;
            while(!insideWait && System.nanoTime()<deadline){
                insideWait=Arrays.stream(closer.getStackTrace()).anyMatch(frame->frame.getMethodName().equals("awaitTermination"));
                Thread.onSpinWait();
            }
            check(insideWait);closer.interrupt();join(closer);okay(error);
            check(flagRestored.get() && second.stopped() && !pendingRan.get());
            check(pending.isDone() && pending.isCancelled());
            fails(CancellationException.class,()->pending.get(0,TimeUnit.SECONDS));
            check(active.isDone());
        }finally{waiting.countDown();second.close();finish(owned);}
    }
    public static void prediction() throws Exception {
        OwnedPool p=new OwnedPool(1,1);
        AtomicReference<Thread> worker=new AtomicReference<>(); AtomicBoolean survived=new AtomicBoolean();
        RuntimeException exact=new IllegalArgumentException("exact");
        try {
            Future<?> bad=p.submit(()->{worker.set(Thread.currentThread());throw exact;});
            check(fails(ExecutionException.class,()->bad.get(5,TimeUnit.SECONDS)).getCause()==exact);
            p.submit(()->survived.set(worker.get()==Thread.currentThread())).get(5,TimeUnit.SECONDS);
            check(survived.get());
        } finally {p.close();}
        check(p.stopped());
    }
    public static List<Map<String,Object>> replay() throws Exception { return ThreadPoolPatternExperiment.run(); }
    public static void recordedInvariants() throws Exception {
        var r=replay();
        check(r.get(0).equals(Map.of("plainCompleted",2,"workerCreated",false)));
        check(r.get(1).equals(Map.of("distinctWorkers",2,"completed",0,"heldTasks",2)));
        check(r.get(2).equals(Map.of("queued",1,"saturatedRefused",true,"completed",0)));
        check(r.get(3).equals(Map.of("completed",3,"queuedTaskReusedWorker",true,"shutdownRefused",true,"stopped",true)));
        check(r.get(4).equals(Map.of("failureReported",true,"sameWorkerContinued",true,"ownedThreadsStopped",true)));
    }

}
        """;
}
