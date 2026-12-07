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
class RaceConditionsLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String name : List.of("CriticalCounter.java","OwnedThreads.java","RaceConditionsDemo.java","RaceExperiment.java","RaceResult.java","SplitCounter.java"))
            args.add(EXAMPLES.resolve("raceconditions/" + name).toString());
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
            .anyMatch(t -> t.isAlive() && t.getName().startsWith("raceconditions-owned-")));
    }
    @Test void independentInputStateAndFailureBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipContentionAndCleanup() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void predictionHasOperationalEvidence() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void cliOutputMatchesWithOnlyCrLfNormalization() throws Exception {
        Path output=scratch.resolve("cli-output.txt");
        Process process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"com.lld.learning.examples.raceconditions.RaceConditionsDemo")
                .redirectErrorStream(true).redirectOutput(output.toFile()).start();
        try {
            assertTrue(process.waitFor(15,TimeUnit.SECONDS),"CLI process deadline");
            assertEquals(0,process.exitValue(),Files.readString(output));
            assertEquals(Files.readString(EXAMPLES.resolve("raceconditions-output.txt")).replace("\r\n","\n"),
                    Files.readString(output).replace("\r\n","\n"));
        } finally {
            if(process.isAlive()) process.destroyForcibly();
            assertTrue(process.waitFor(3,TimeUnit.SECONDS));
            assertFalse(process.isAlive());
        }
    }
    @Test void everyRecordedLabelTypeAndScalarComesFromRealCalls() throws Exception {
        JsonNode actual=JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded=JSON.readTree(EXAMPLES.resolve("raceconditions-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings={"void bypass(CriticalCounter c) { c.value = 0; }","void bypass(SplitCounter c) { c.value = 0; }"})
    void externalClientsCannotBypassPrivateState(String member) throws Exception {
        Path source=scratch.resolve("Probe.java");
        Files.writeString(source,"import com.lld.learning.examples.raceconditions.*; public class Probe { " + member + " }");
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
    @Test void actualParkingSearchAndClaimHasOneWinner() throws Exception {
        var repository = new com.lld.parkinglot.repository.ParkingLotRepository();
        var spot = new com.lld.parkinglot.model.ParkingSpot("ONLY", 0, 0, com.lld.parkinglot.model.VehicleType.CAR);
        repository.addFloor(new com.lld.parkinglot.model.Floor(0, List.of(spot)));
        var winners = new java.util.concurrent.atomic.AtomicInteger();
        var failures = new java.util.concurrent.atomic.AtomicReference<Throwable>();
        var go = new java.util.concurrent.CountDownLatch(1);
        var threads = new ArrayList<Thread>();
        try {
            for (int i=0;i<6;i++) {
                Thread thread = new Thread(() -> {
                    try {
                        assertTrue(go.await(3, TimeUnit.SECONDS));
                        var claimed = repository.occupySpot(com.lld.parkinglot.model.VehicleType.CAR,
                            (available, kind) -> available.stream().filter(s -> s.getVehicleType()==kind).findFirst().orElse(null));
                        if(claimed != null) winners.incrementAndGet();
                    } catch(Throwable problem) { failures.compareAndSet(null,problem); }
                });
                threads.add(thread); thread.start();
            }
            go.countDown();
            for(Thread thread:threads) { thread.join(3000); assertFalse(thread.isAlive()); }
            assertNull(failures.get()); assertEquals(1,winners.get()); assertTrue(spot.isOccupied());
        } finally {
            go.countDown();
            for(Thread thread:threads) thread.interrupt();
            for(Thread thread:threads) { thread.join(3000); assertFalse(thread.isAlive()); }
        }
    }


    @Test void exceptionalExitCancelsOwnedWaitAndPropagatesWorkerFailure() throws Exception {
        loader.loadClass("com.lld.learning.examples.raceconditions.CleanupProbe").getMethod("exceptionalExit").invoke(null);
    }
    @Test void interruptedOwnerStillJoinsAndRetainsItsInterruptSignal() throws Exception {
        loader.loadClass("com.lld.learning.examples.raceconditions.CleanupProbe").getMethod("interruptedOwner").invoke(null);
    }
    private static final String CLIENT = """
        import com.lld.learning.examples.raceconditions.*;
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
                reject(IllegalArgumentException.class, () -> new CriticalCounter(-1));
                var safe=new CriticalCounter(2);
                reject(IllegalArgumentException.class, () -> safe.tryIncrement(-1)); check(safe.read()==2);
                check(!safe.tryIncrement(0) && safe.read()==2);
                check(!safe.tryIncrement(2) && safe.read()==2);
                check(safe.tryIncrement(3) && safe.read()==3);
                var maximum=new CriticalCounter(Integer.MAX_VALUE);
                reject(ArithmeticException.class, maximum::increment); check(maximum.read()==Integer.MAX_VALUE);
                check(!maximum.tryIncrement(Integer.MAX_VALUE) && maximum.read()==Integer.MAX_VALUE);
                var almost=new CriticalCounter(Integer.MAX_VALUE-1);
                check(almost.tryIncrement(Integer.MAX_VALUE)); reject(ArithmeticException.class, almost::increment);
                check(almost.read()==Integer.MAX_VALUE);
                var plain=new SplitCounter(); plain.write(7);
                reject(IllegalArgumentException.class, () -> plain.write(-1)); check(plain.read()==7);
                check(new CriticalCounter(0).read()==0);
            }
            public static void ownership() throws Exception {
                // Independent callers use the displayed public API, with different data and contention.
                var safe=new CriticalCounter(0);
                var winners=new java.util.concurrent.atomic.AtomicInteger();
                CountDownLatch start=new CountDownLatch(1);
                Runnable attempt=() -> { await(start); if (safe.tryIncrement(3)) winners.incrementAndGet(); };
                start.countDown(); workers(attempt,attempt,attempt,attempt,attempt);
                check(winners.get()==3 && safe.read()==3);
                var different=new CriticalCounter(9); check(different.read()==9 && safe.read()==3);
                var split=new SplitCounter(); CountDownLatch both=new CountDownLatch(2);
                Runnable broken=() -> { int old=split.read(); both.countDown(); await(both); split.write(old+1); };
                workers(broken,broken); check(split.read()==1);
                for (int i=0;i<5;i++) {
                    var r=RaceExperiment.run();
                    check(r.sequential()==2 && r.lostUpdate()==1 && r.protectedCount()==2 && r.winners()==1 && r.finalCount()==1 && r.cleanedUp());
                }
                noOwnedWorkers("raceconditions-owned-");
                Thread.currentThread().interrupt();
                try { reject(IllegalStateException.class, RaceExperiment::run); check(Thread.currentThread().isInterrupted()); }
                finally { Thread.interrupted(); }
                noOwnedWorkers("raceconditions-owned-");
            }
            public static void prediction() {
                var result=RaceExperiment.run();
                check(result.lostUpdate()==1 && result.cleanedUp());
            }
            public static List<List<Map<String,Object>>> replay() {
                var r=RaceExperiment.run();
                return List.of(List.of(item("plain","Sequential result","count",r.sequential())),
                        List.of(item("split","Controlled result","count",r.lostUpdate())),
                        List.of(item("safe","Critical-section result","count",r.protectedCount())),
                        List.of(item("capacity","Invariant result","winners",r.winners(),"count",r.finalCount())),
                        List.of(item("ownership","Cleanup result","cleanedUp",r.cleanedUp())));
            }

        }

        """;

    private static final String CLEANUP_PROBE = """
        package com.lld.learning.examples.raceconditions;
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
