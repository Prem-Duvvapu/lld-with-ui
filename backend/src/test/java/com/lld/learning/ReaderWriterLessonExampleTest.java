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

class ReaderWriterLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;
    @BeforeAll static void compileExactDisplayedSourcesAndSeparatePublicClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("SnapshotStore", "ReaderWriterExperiment", "ReaderWriterDemo"))
            args.add(EXAMPLES.resolve("readerwriter/" + type + ".java").toString());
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
                "-cp", classes.toString(), "com.lld.learning.examples.readerwriter.ReaderWriterDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS), "CLI and its owned threads must exit");
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("reader-writer-output.txt")).replace("\r\n", "\n"), output);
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
        JsonNode recorded = json.readTree(EXAMPLES.resolve("reader-writer-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = { "void bypass(SnapshotStore s) { s.values = java.util.Map.of(); }", "void bypass(SnapshotStore s) { s.lock.writeLock().lock(); }", "Object bypass(SnapshotStore s) { return s.new ReadLease(); }", "Object bypass(SnapshotStore s) { return s.new WriteLease(); }" })
    void externalClientsCannotBypassPrivateProtocolState(String member) throws Exception {
        Path source = scratch.resolve("Probe.java");
        Files.writeString(source, "import com.lld.learning.examples.readerwriter.*; public class Probe { " + member + " }");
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
import com.lld.learning.examples.readerwriter.*;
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
        SnapshotStore s=new SnapshotStore();s.replace(Map.of("x",8));
        fails(NullPointerException.class,()->s.replace(null));
        fails(IllegalArgumentException.class,()->s.replace(Map.of(" ",2)));
        fails(IllegalArgumentException.class,()->s.replace(Map.of("x",-1)));
        Map<String,Integer> nullable=new HashMap<>();nullable.put("x",null);
        fails(NullPointerException.class,()->s.tryReplace(nullable));
        try(var r=s.read()){
            check(r.snapshot().equals(Map.of("x",8)));
            fails(UnsupportedOperationException.class,()->r.snapshot().put("x",99));
            fails(IllegalStateException.class,()->s.replace(Map.of("x",9)));
            fails(IllegalStateException.class,()->s.write(Map.of("x",9)));
            fails(IllegalStateException.class,()->s.replaceAndDowngrade(Map.of("x",9)));
            check(!s.tryReplace(Map.of("x",9)));
        }
        Map<String,Integer> input=new HashMap<>();input.put("x",10);s.replace(input);input.put("x",99);
        check(s.trySnapshot().orElseThrow().equals(Map.of("x",10)));
    }
    public static void coordination() throws Exception {
        SnapshotStore s=new SnapshotStore();s.replace(Map.of("x",1));
        List<Thread> owned=new ArrayList<>(); AtomicReference<Throwable> error=new AtomicReference<>();
        CountDownLatch both=new CountDownLatch(2), release=new CountDownLatch(1);
        try {
            for(int n=0;n<2;n++)fork(owned,error,()->{try(var r=s.read()){check(r.snapshot().get("x")==1);both.countDown();await(release);}});
            await(both);check(!s.tryReplace(Map.of("x",2))); release.countDown();
            for(Thread t:owned)join(t);okay(error);
            try(var w=s.write(Map.of("x",3))){
                Thread contender=fork(owned,error,()->{
                    check(s.trySnapshot().isEmpty());check(!s.tryReplace(Map.of("x",4)));
                });
                join(contender);okay(error);
            }
            try(var r=s.replaceAndDowngrade(Map.of("x",5))){
                Thread contender=fork(owned,error,()->{
                    check(s.trySnapshot().orElseThrow().get("x")==5);check(!s.tryReplace(Map.of("x",6)));
                });
                join(contender);okay(error);
            }
            check(s.tryReplace(Map.of("x",7)));
        }finally{release.countDown();finish(owned);}
    }
    public static void ownership() throws Exception {
        SnapshotStore s=new SnapshotStore();s.replace(Map.of("x",1));
        List<Thread> owned=new ArrayList<>();AtomicReference<Throwable> error=new AtomicReference<>();
        try {
            try(var r=s.read()){
                Thread foreign=fork(owned,error,()->{
                    fails(IllegalStateException.class,r::close);
                    fails(IllegalStateException.class,r::snapshot);
                    check(!s.tryReplace(Map.of("x",2)));
                });join(foreign);okay(error);check(r.snapshot().get("x")==1);
            }
            AtomicBoolean interrupted=new AtomicBoolean();
            try(var w=s.write(Map.of("x",3))){
                CountDownLatch trying=new CountDownLatch(1);
                Thread blocked=fork(owned,error,()->{
                    trying.countDown();
                    try(var r=s.read()){throw new AssertionError("should be interrupted");}
                    catch(InterruptedException e){interrupted.set(true);Thread.currentThread().interrupt();}
                });
                await(trying);
                // Test-only reflection observes the actual JDK admission queue, not guessed elapsed time.
                var field=SnapshotStore.class.getDeclaredField("lock");field.setAccessible(true);
                var lock=(java.util.concurrent.locks.ReentrantReadWriteLock)field.get(s);
                long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(5);
                while(!lock.hasQueuedThread(blocked) && System.nanoTime()<deadline)Thread.onSpinWait();
                check(lock.hasQueuedThread(blocked));
                blocked.interrupt();join(blocked);check(interrupted.get());okay(error);
            }
            check(s.trySnapshot().orElseThrow().get("x")==3);
        } finally {finish(owned);}
    }
    public static void prediction() throws Exception {
        SnapshotStore s=new SnapshotStore();s.replace(Map.of("x",0));
        var r=s.read();Map<String,Integer> saved=r.snapshot();r.close();r.close();
        fails(IllegalStateException.class,r::snapshot);
        check(s.tryReplace(Map.of("x",Integer.MAX_VALUE)));
        check(saved.get("x")==0);
        try(var down=s.replaceAndDowngrade(Map.of("x",5))){
            check(down.snapshot().get("x")==5 && !s.tryReplace(Map.of("x",6)));
        }
        check(s.tryReplace(Map.of("x",6)));
        try(var outer=s.write(Map.of("x",7))){
            try(var nested=s.replaceAndDowngrade(Map.of("x",8))){
                check(s.tryReplace(Map.of("x",9))); // Existing write ownership permits reentrant write.
                check(nested.snapshot().get("x")==8); // Detached lease snapshot remains historical.
            }
        }
        check(s.trySnapshot().orElseThrow().get("x")==9);
        var w=s.write(Map.of());w.close();w.close();
        check(s.trySnapshot().orElseThrow().isEmpty());
    }
    public static List<Map<String,Object>> replay() throws Exception { return ReaderWriterExperiment.run(); }
    public static void recordedInvariants() throws Exception {
        var r=replay();
        check(r.get(0).equals(Map.of("plainStock",1,"workerCreated",false)));
        check(r.get(1).equals(Map.of("heldReaders",2,"writerAcquired",false)));
        check(r.get(2).equals(Map.of("stock",2,"unsafeUpgradeRefused",true,"writerHeldReadRefused",true,"writerHeldWriteRefused",true)));
        check(r.get(3).equals(Map.of("downgradedStock",4,"competingWriterAcquired",false)));
        check(r.get(4).equals(Map.of("retainedStock",6,"currentStock",7,"snapshotImmutable",true,"ownedThreadsStopped",true)));
    }

}
        """;
}
