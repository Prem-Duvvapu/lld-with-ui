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
class MutexLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String name : List.of("LedgerSnapshot.java","MutexDemo.java","MutexExperiment.java","MutexResult.java","OwnedThreads.java","ReservationLedger.java"))
            args.add(EXAMPLES.resolve("mutex/" + name).toString());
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
            .anyMatch(t -> t.isAlive() && t.getName().startsWith("mutex-owned-")));
    }
    @Test void independentInputStateAndFailureBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipContentionAndCleanup() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void predictionHasOperationalEvidence() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void cliOutputMatchesWithOnlyCrLfNormalization() throws Exception {
        Path output=scratch.resolve("cli-output.txt");
        Process process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"com.lld.learning.examples.mutex.MutexDemo")
                .redirectErrorStream(true).redirectOutput(output.toFile()).start();
        try {
            assertTrue(process.waitFor(15,TimeUnit.SECONDS),"CLI process deadline");
            assertEquals(0,process.exitValue(),Files.readString(output));
            assertEquals(Files.readString(EXAMPLES.resolve("mutex-output.txt")).replace("\r\n","\n"),
                    Files.readString(output).replace("\r\n","\n"));
        } finally {
            if(process.isAlive()) process.destroyForcibly();
            assertTrue(process.waitFor(3,TimeUnit.SECONDS));
            assertFalse(process.isAlive());
        }
    }
    @Test void everyRecordedLabelTypeAndScalarComesFromRealCalls() throws Exception {
        JsonNode actual=JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded=JSON.readTree(EXAMPLES.resolve("mutex-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings={"void bypass(ReservationLedger l) { l.available = 0; }","void bypass(ReservationLedger l) { l.mutex.unlock(); }","void bypass(LedgerSnapshot s) { s.available = 0; }"})
    void externalClientsCannotBypassPrivateState(String member) throws Exception {
        Path source=scratch.resolve("Probe.java");
        Files.writeString(source,"import com.lld.learning.examples.mutex.*; public class Probe { " + member + " }");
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
    @Test void actualQueueConditionInterruptionReleasesItsMutexAndPreservesCount() throws Exception {
        var waiting = new java.util.concurrent.CountDownLatch(1);
        var queue = new com.lld.concurrency.blockingqueue.model.BoundedBlockingQueue<String>(1,
            (type,item,count) -> { if(type == com.lld.concurrency.blockingqueue.model.EventType.DEQUEUE_BLOCKED) waiting.countDown(); });
        var interrupted = new java.util.concurrent.atomic.AtomicBoolean();
        var failure = new java.util.concurrent.atomic.AtomicReference<Throwable>();
        Thread consumer = new Thread(() -> {
            try { queue.take(); failure.set(new AssertionError("empty take unexpectedly completed")); }
            catch(InterruptedException expected) { interrupted.set(true); Thread.currentThread().interrupt(); }
            catch(Throwable problem) { failure.set(problem); }
        });
        try {
            consumer.start(); assertTrue(waiting.await(3,TimeUnit.SECONDS));
            consumer.interrupt(); consumer.join(3000);
            assertFalse(consumer.isAlive()); assertNull(failure.get()); assertTrue(interrupted.get()); assertEquals(0,queue.size());
            Thread later = new Thread(() -> {
                try { queue.put("tool"); assertEquals("tool",queue.take()); }
                catch(Throwable problem) { failure.set(problem); }
            });
            try { later.start(); later.join(3000); assertFalse(later.isAlive()); assertNull(failure.get()); assertEquals(0,queue.size()); }
            finally { later.interrupt(); later.join(3000); assertFalse(later.isAlive()); }
        } finally { consumer.interrupt(); consumer.join(3000); assertFalse(consumer.isAlive()); }
    }


    @Test void exceptionalExitCancelsOwnedWaitAndPropagatesWorkerFailure() throws Exception {
        loader.loadClass("com.lld.learning.examples.mutex.CleanupProbe").getMethod("exceptionalExit").invoke(null);
    }
    @Test void interruptedOwnerStillJoinsAndRetainsItsInterruptSignal() throws Exception {
        loader.loadClass("com.lld.learning.examples.mutex.CleanupProbe").getMethod("interruptedOwner").invoke(null);
    }
    private static final String CLIENT = """
        import com.lld.learning.examples.mutex.*;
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
                reject(IllegalArgumentException.class, () -> new ReservationLedger(-1));
                check(!new LedgerSnapshot(-2,Integer.MAX_VALUE,Integer.MAX_VALUE).consistent());
                check(!new LedgerSnapshot(0,Integer.MAX_VALUE,Integer.MAX_VALUE).consistent());
                check(!new LedgerSnapshot(1,-1,2).consistent());
                check(!new LedgerSnapshot(1,2,-1).consistent());
                check(new LedgerSnapshot(Integer.MAX_VALUE,Integer.MAX_VALUE,0).consistent());
                check(new LedgerSnapshot(0,0,0).consistent());
                var empty=new ReservationLedger(0); check(!empty.reserve(1) && empty.snapshot().consistent());
                var ledger=new ReservationLedger(4); var before=ledger.snapshot();
                for (int invalid : new int[]{0,-1,Integer.MIN_VALUE}) {
                    reject(IllegalArgumentException.class, () -> ledger.reserve(invalid));
                    reject(IllegalArgumentException.class, () -> ledger.release(invalid));
                    check(ledger.snapshot().equals(before));
                }
                check(!ledger.reserve(5) && ledger.snapshot().equals(before));
                reject(IllegalStateException.class, () -> ledger.release(1)); check(ledger.snapshot().equals(before));
                check(ledger.reserve(3)); var reserved=ledger.snapshot();
                check(reserved.available()==1 && reserved.reserved()==3 && reserved.consistent());
                reject(IllegalStateException.class, () -> ledger.release(4)); check(ledger.snapshot().equals(reserved));
                ledger.release(2); check(ledger.snapshot().available()==3 && ledger.snapshot().reserved()==1);
                check(reserved.available()==1 && reserved.reserved()==3); // immutable historical snapshot
                var max=new ReservationLedger(Integer.MAX_VALUE);
                check(max.reserve(Integer.MAX_VALUE) && max.snapshot().consistent());
                max.release(Integer.MAX_VALUE); check(max.snapshot().available()==Integer.MAX_VALUE && max.snapshot().consistent());
                Thread.currentThread().interrupt();
                try { reject(InterruptedException.class, () -> ledger.reserve(1)); check(!Thread.currentThread().isInterrupted()); }
                finally { Thread.interrupted(); }
                check(ledger.snapshot().available()==3 && ledger.snapshot().reserved()==1);
                Thread.currentThread().interrupt();
                try { reject(InterruptedException.class, () -> ledger.release(1)); check(!Thread.currentThread().isInterrupted()); }
                finally { Thread.interrupted(); }
                check(ledger.snapshot().available()==3 && ledger.snapshot().reserved()==1);
            }
            public static void ownership() throws Exception {
                var ledger=new ReservationLedger(4); var winners=new java.util.concurrent.atomic.AtomicInteger();
                Runnable reserve=() -> { try { if(ledger.reserve(3)) winners.incrementAndGet(); } catch (InterruptedException e) { throw new AssertionError(e); } };
                workers(reserve,reserve); check(winners.get()==1 && ledger.snapshot().available()==1 && ledger.snapshot().consistent());
                reject(IllegalStateException.class, () -> ledger.release(4));
                workers(() -> { try { ledger.release(3); } catch(InterruptedException e) { throw new AssertionError(e); } });
                check(ledger.snapshot().available()==4 && ledger.snapshot().reserved()==0);
                check(new ReservationLedger(2).snapshot().available()==2);
                for(int i=0;i<4;i++) { var r=MutexExperiment.run(); check(r.cleanedUp() && r.failurePreserved() && r.progressedAfterFailure()); }
                noOwnedWorkers("mutex-owned-");
                Thread.currentThread().interrupt();
                try { reject(InterruptedException.class, MutexExperiment::run); check(!Thread.currentThread().isInterrupted()); }
                finally { Thread.interrupted(); }
                noOwnedWorkers("mutex-owned-");
            }
            public static void prediction() throws Exception {
                var r=MutexExperiment.run();
                check(r.waiterInterrupted() && !r.waiterAcquired() && r.interruptRestored() && r.nonOwnerRejected() && r.cleanedUp());
            }
            public static List<List<Map<String,Object>>> replay() throws Exception {
                var r=MutexExperiment.run(); var s=r.snapshot();
                return List.of(List.of(item("plain","Sequential result","available",r.plainAvailable())),
                    List.of(item("narrow scope","Controlled result","available",r.staleAvailable())),
                    List.of(item("ledger","Reservation result","winners",r.winners(),"capacity",s.capacity(),"available",s.available(),"reserved",s.reserved(),"consistent",s.consistent())),
                    List.of(item("failure","Recovery result","preserved",r.failurePreserved(),"progressed",r.progressedAfterFailure())),
                    List.of(item("ownership","Acquisition result","nonOwnerRejected",r.nonOwnerRejected(),"interrupted",r.waiterInterrupted(),"acquired",r.waiterAcquired(),"restored",r.interruptRestored(),"cleanedUp",r.cleanedUp())));
            }

        }

        """;

    private static final String CLEANUP_PROBE = """
        package com.lld.learning.examples.mutex;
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
