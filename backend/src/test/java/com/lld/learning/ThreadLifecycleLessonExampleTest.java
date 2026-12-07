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

/** Exact CLI sources plus a separately compiled client; all worker waits and child processes are bounded. */
class ThreadLifecycleLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String name : List.of("OwnedThreads.java","StateExperiment.java","StateObservation.java","ThreadLifecycleDemo.java"))
            args.add(EXAMPLES.resolve("threadlifecycle/" + name).toString());
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,args.toArray(String[]::new)));
        Path source=classes.resolve("IndependentClient.java");
        Files.writeString(source,CLIENT);
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,"--release","17","-classpath",
                classes.toString(),"-d",classes.toString(),source.toString()));
        Path cleanupSource=classes.resolve("CleanupProbe.java");
        Files.writeString(cleanupSource,CLEANUP_PROBE);
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,"--release","17","-classpath",
                classes.toString(),"-d",classes.toString(),cleanupSource.toString()));
        loader=new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client=loader.loadClass("IndependentClient");
    }
    @AfterAll static void closeLoader() throws Exception { if(loader!=null) loader.close(); }
    @AfterEach void noExampleOwnedWorkerLeaks() {
        assertFalse(Thread.getAllStackTraces().keySet().stream()
            .anyMatch(t -> t.isAlive() && t.getName().startsWith("threadlifecycle-owned-")));
    }
    @Test void independentInputStateAndFailureBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipContentionAndCleanup() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void predictionHasOperationalEvidence() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void cliOutputMatchesWithOnlyCrLfNormalization() throws Exception {
        Path output=scratch.resolve("cli-output.txt");
        Process process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"com.lld.learning.examples.threadlifecycle.ThreadLifecycleDemo")
                .redirectErrorStream(true).redirectOutput(output.toFile()).start();
        try {
            assertTrue(process.waitFor(15,TimeUnit.SECONDS),"CLI process deadline");
            assertEquals(0,process.exitValue(),Files.readString(output));
            assertEquals(Files.readString(EXAMPLES.resolve("threadlifecycle-output.txt")).replace("\r\n","\n"),
                    Files.readString(output).replace("\r\n","\n"));
        } finally {
            if(process.isAlive()) process.destroyForcibly();
            assertTrue(process.waitFor(3,TimeUnit.SECONDS));
            assertFalse(process.isAlive());
        }
    }
    @Test void everyRecordedLabelTypeAndScalarComesFromRealCalls() throws Exception {
        JsonNode actual=JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded=JSON.readTree(EXAMPLES.resolve("threadlifecycle-snapshots.json").toFile());
        assertEquals(5,recorded.size()); assertEquals(recorded.size(),actual.size());
        for(int step=0;step<recorded.size();step++) {
            JsonNode items=recorded.get(step).get("items");
            assertFalse(recorded.get(step).get("title").asText().isBlank());
            assertFalse(recorded.get(step).get("explanation").asText().isBlank());
            assertEquals(items.size(),actual.get(step).size());
            for(int i=0;i<items.size();i++) {
                JsonNode item=items.get(i), values=actual.get(step).get(i);
                assertEquals(values.get("label"),item.get("label"));
                assertEquals(values.get("typeLabel"),item.get("typeLabel"));
                assertEquals(values.size()-2,item.get("fields").size());
                var names=new HashSet<String>();
                for(JsonNode field:item.get("fields")) {
                    String name=field.get("name").asText();
                    assertTrue(names.add(name)); assertTrue(values.has(name),name);
                    assertTrue(field.get("value").isValueNode());
                    assertEquals(values.get(name),field.get("value"),name);
                }
            }
        }
    }
    @ParameterizedTest @ValueSource(strings={"void bypass(StateExperiment e) { new StateExperiment(); }","void bypass(StateObservation o) { o.cleanedUp = false; }"})
    void externalClientsCannotBypassPrivateState(String member) throws Exception {
        Path source=scratch.resolve("Probe.java");
        Files.writeString(source,"import com.lld.learning.examples.threadlifecycle.*; public class Probe { " + member + " }");
        var compiler=ToolProvider.getSystemJavaCompiler();
        var diagnostics=new DiagnosticCollector<JavaFileObject>();
        try(var manager=compiler.getStandardFileManager(diagnostics,Locale.ROOT,StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null,manager,diagnostics,
                List.of("--release","17","-classpath",classes.toString(),"-d",scratch.toString()),null,
                manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind()==Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains("private access")),diagnostics.getDiagnostics().toString());
        }
    }

    @Test void exceptionalExitCancelsOwnedWaitAndPropagatesWorkerFailure() throws Exception {
        loader.loadClass("com.lld.learning.examples.threadlifecycle.CleanupProbe").getMethod("exceptionalExit").invoke(null);
    }
    @Test void interruptedOwnerStillJoinsAndRetainsItsInterruptSignal() throws Exception {
        loader.loadClass("com.lld.learning.examples.threadlifecycle.CleanupProbe").getMethod("interruptedOwner").invoke(null);
    }
    private static final String CLIENT = """
        import com.lld.learning.examples.threadlifecycle.*;
        import java.util.*;
        import java.util.concurrent.*;
        public class IndependentClient {

            static void check(boolean value) { if (!value) throw new AssertionError("independent contract"); }
            interface Checked { void run() throws Exception; }
            static <T extends Throwable> void reject(Class<T> kind, Checked call) {
                try { call.run(); } catch (Throwable e) { if (kind.isInstance(e)) return; throw new AssertionError(e); }
                throw new AssertionError("missing " + kind.getSimpleName());
            }
            static Map<String,Object> item(String label, String type, Object... fields) {
                var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
                for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
            }
            static void await(CountDownLatch gate) {
                try { check(gate.await(3, TimeUnit.SECONDS)); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new AssertionError(e); }
            }
            static void workers(Runnable... actions) throws Exception {
                var failure = new java.util.concurrent.atomic.AtomicReference<Throwable>();
                var threads = new ArrayList<Thread>();
                try {
                    for (Runnable action : actions) {
                        Thread thread = new Thread(() -> { try { action.run(); } catch (Throwable e) { failure.compareAndSet(null,e); } });
                        threads.add(thread); thread.start();
                    }
                    long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(4);
                    for (Thread thread : threads) {
                        long remaining = end - System.nanoTime();
                        if (remaining > 0) thread.join(Math.max(1,TimeUnit.NANOSECONDS.toMillis(remaining)));
                        check(!thread.isAlive());
                    }
                    if (failure.get()!=null) throw new AssertionError(failure.get());
                } finally {
                    boolean interrupted = Thread.interrupted();
                    for (Thread thread : threads) thread.interrupt();
                    for (Thread thread : threads) {
                        long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
                        while (thread.isAlive() && System.nanoTime()-end<0) {
                            try { thread.join(20); } catch (InterruptedException e) { interrupted=true; }
                        }
                        check(!thread.isAlive());
                    }
                    if (interrupted) Thread.currentThread().interrupt();
                }
            }
            static void noOwnedWorkers(String prefix) {
                check(Thread.getAllStackTraces().keySet().stream().noneMatch(t -> t.isAlive() && t.getName().startsWith(prefix)));
            }


            public static void boundaries() throws Exception {
                check(Thread.State.values().length==6);
                var values=StateExperiment.observe();
                check(values.size()==7);
                Thread.State[] expected={Thread.State.NEW,Thread.State.RUNNABLE,Thread.State.BLOCKED,Thread.State.WAITING,
                        Thread.State.TIMED_WAITING,Thread.State.WAITING,Thread.State.TERMINATED};
                for (int i=0;i<values.size();i++) {
                    check(values.get(i).observed()==expected[i] && values.get(i).cleanedUp());
                    check(values.get(i).interrupted()==(i==3 || i==4 || i==5));
                }
                reject(UnsupportedOperationException.class, () -> values.clear());
                noOwnedWorkers("threadlifecycle-owned-");
            }
            public static void ownership() throws Exception {
                for (int i=0;i<4;i++) { check(StateExperiment.observe().stream().allMatch(StateObservation::cleanedUp)); noOwnedWorkers("threadlifecycle-owned-"); }
                Thread fresh=new Thread(() -> {});
                check(fresh.getState()==Thread.State.NEW);
                try { fresh.start(); fresh.join(3000); check(!fresh.isAlive()); check(fresh.getState()==Thread.State.TERMINATED);
                    reject(IllegalThreadStateException.class, fresh::start);
                } finally { fresh.interrupt(); fresh.join(3000); check(!fresh.isAlive()); }
                Thread.currentThread().interrupt();
                try { reject(IllegalStateException.class, StateExperiment::observe); check(Thread.currentThread().isInterrupted()); }
                finally { Thread.interrupted(); }
                noOwnedWorkers("threadlifecycle-owned-");
            }
            public static void prediction() throws Exception {
                var result=StateExperiment.observe();
                check(result.get(5).mechanism().equals("AQS lock acquisition"));
                check(result.get(5).observed()==Thread.State.WAITING && result.get(5).interrupted() && result.get(5).cleanedUp());
                noOwnedWorkers("threadlifecycle-owned-");
            }
            static Map<String,Object> observation(StateObservation value) {
                return item(value.mechanism(),"StateObservation","observed",value.observed().name(),
                        "interrupted",value.interrupted(),"cleanedUp",value.cleanedUp());
            }
            public static List<List<Map<String,Object>>> replay() {
                var r=StateExperiment.observe();
                return List.of(List.of(observation(r.get(0)),observation(r.get(1))),List.of(observation(r.get(2))),
                        List.of(observation(r.get(3))),List.of(observation(r.get(4))),List.of(observation(r.get(5)),observation(r.get(6))));
            }

        }

        """;

    private static final String CLEANUP_PROBE = """
        package com.lld.learning.examples.threadlifecycle;
        import java.util.concurrent.CountDownLatch;
        import java.util.concurrent.atomic.AtomicBoolean;
        public final class CleanupProbe {
            private static void check(boolean value) { if(!value) throw new AssertionError("cleanup contract"); }
            public static void exceptionalExit() {
                CountDownLatch entered=new CountDownLatch(1), gate=new CountDownLatch(1);
                AtomicBoolean interrupted=new AtomicBoolean();
                Thread worker;
                OwnedThreads owned=new OwnedThreads();
                RuntimeException sentinel=new IllegalArgumentException("body failure");
                worker=owned.create(() -> {
                    entered.countDown();
                    try { gate.await(); }
                    catch(InterruptedException expected) { interrupted.set(true); Thread.currentThread().interrupt(); }
                });
                try {
                    try(owned) {
                        worker.start(); OwnedThreads.await(entered);
                        throw sentinel;
                    }
                } catch(RuntimeException expected) { check(expected==sentinel); }
                finally { gate.countDown(); }
                check(interrupted.get() && !worker.isAlive() && owned.cleanedUp());
                OwnedThreads failing=new OwnedThreads();
                failing.create(() -> { throw sentinel; }).start();
                try { failing.close(); throw new AssertionError("missing worker failure"); }
                catch(IllegalStateException expected) { check(expected.getCause()==sentinel); }
                check(failing.cleanedUp());
            }
            public static void interruptedOwner() {
                CountDownLatch entered=new CountDownLatch(1), gate=new CountDownLatch(1);
                OwnedThreads owned=new OwnedThreads();
                Thread worker=owned.create(() -> {
                    entered.countDown();
                    try { gate.await(); }
                    catch(InterruptedException expected) { Thread.currentThread().interrupt(); }
                });
                try {
                    worker.start(); OwnedThreads.await(entered);
                    Thread.currentThread().interrupt();
                    owned.close();
                    check(Thread.currentThread().isInterrupted() && !worker.isAlive() && owned.cleanedUp());
                } finally {
                    Thread.interrupted(); gate.countDown(); owned.close();
                }
                Thread.currentThread().interrupt();
                try {
                    try { OwnedThreads.until(() -> false); throw new AssertionError("missing observation cancellation"); }
                    catch(IllegalStateException expected) { check(Thread.currentThread().isInterrupted()); }
                } finally { Thread.interrupted(); }
            }
        }

        """;
}
