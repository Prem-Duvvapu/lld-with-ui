package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.ToolProvider;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

/** Compiles exact displayed sources and an independent external client; starts no server. */
class DeadlockLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("DeadlockDemo","DeadlockExperiment","DeadlockResult","OrderedPair","RunSupport")) args.add(EXAMPLES.resolve("deadlock/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ExternalClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ExternalClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentBoundaryAndFailureContracts() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void cooperativeCancellationAndCleanup() throws Exception { client.getMethod("cancellation").invoke(null); }
    @Test void repeatedRealControlledExecutions() throws Exception { client.getMethod("repeated").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.deadlock.DeadlockDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("deadlock-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); }
            assertFalse(process.isAlive()); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("deadlock-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            assertFalse(recorded.get(step).get("title").asText().isBlank());
            assertFalse(recorded.get(step).get("explanation").asText().isBlank());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (var field : item.get("fields")) {
                    assertTrue(field.get("value").isValueNode());
                    String name = field.get("name").asText();
                    assertTrue(names.add(name));
                    assertTrue(values.has(name), name);
                    assertEquals(values.get(name), field.get("value"));
                }
            }
        }
    }
    @ParameterizedTest @ValueSource(strings = {"void bypass(OrderedPair p) { p.locks[0].unlock(); }","void bypass(DeadlockResult r) { r.cancelled = 7; }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("AccessProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.deadlock.*; public class AccessProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains("private access")), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void actualMovieSeatOrderAndReleaseRemainABoundedPreventionMapping() {
        var repository = new com.lld.movieticket.repository.MovieTicketRepository();
        repository.seedInitialData();
        long show = repository.getShowsByMovie(repository.getMovies().get(0).getId()).get(0).getId();
        var manager = new com.lld.movieticket.service.SeatLockManager();
        manager.holdSeats(show, List.of(2L, 1L), "reviewer", 60000, repository);
        assertEquals(com.lld.movieticket.model.SeatStatus.HELD, repository.findSeatById(show, 1).getStatus());
        assertEquals(com.lld.movieticket.model.SeatStatus.HELD, repository.findSeatById(show, 2).getStatus());
        manager.releaseSeats(show, List.of(1L, 2L), repository);
        manager.holdSeats(show, List.of(1L, 2L), "next", 60000, repository);
        assertEquals("next", repository.findSeatById(show, 1).getHeldByUserId());
        assertEquals("next", repository.findSeatById(show, 2).getHeldByUserId());
        // Source review establishes sorted ordering; this small behavior probe does not claim a JVM-wide detector.
    }

    private static final String CLIENT = """
import com.lld.learning.examples.deadlock.*;

import java.util.*;
import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class ExternalClient {
    interface Task { void run() throws Exception; }
    static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
    static <T extends Throwable> void reject(Class<T> kind, Runnable call) {
        try { call.run(); } catch (Throwable e) { if (!kind.isInstance(e)) throw new AssertionError(e); return; }
        throw new AssertionError("expected " + kind.getName());
    }
    static void await(CountDownLatch latch) throws InterruptedException {
        check(latch.await(5, TimeUnit.SECONDS));
    }
    static void join(Thread thread) throws InterruptedException {
        thread.join(6000); check(!thread.isAlive());
    }
    static void cleanup(Thread... threads) {
        boolean restore = Thread.interrupted();
        for (Thread t : threads) if (t.isAlive()) t.interrupt();
        long start = System.nanoTime();
        try {
            for (Thread t : threads) while (t.isAlive()) {
                long remaining = TimeUnit.SECONDS.toNanos(7) - (System.nanoTime()-start);
                check(remaining > 0);
                try { TimeUnit.NANOSECONDS.timedJoin(t, remaining); }
                catch (InterruptedException e) { restore = true; }
            }
        } finally { if (restore) Thread.currentThread().interrupt(); }
    }
    static void noWorkers(String prefix) {
        check(Thread.getAllStackTraces().keySet().stream().noneMatch(t -> t.isAlive() && t.getName().startsWith(prefix)));
    }
    static void fromOtherThread(Task task) throws Exception {
        AtomicReference<Throwable> failure = new AtomicReference<>();
        Thread t = new Thread(() -> { try { task.run(); } catch (Throwable e) { failure.set(e); } }, "external-client-check");
        try { t.start(); join(t); check(failure.get()==null); }
        finally { cleanup(t); }
    }
    static Map<String,Object> item(Object... fields) {
        Map<String,Object> values = new LinkedHashMap<>();
        values.put("label", "observation"); values.put("typeLabel", "Recorded Java result");
        for(int i=0;i<fields.length;i+=2) values.put((String)fields[i],fields[i+1]);
        return values;
    }

    public static void boundaries() throws Exception {
        OrderedPair pair = new OrderedPair(); AtomicInteger edits = new AtomicInteger();
        for (int[] ids : new int[][]{{-1,1},{0,2},{0,0},{1,1},{Integer.MIN_VALUE,Integer.MAX_VALUE}}) {
            try { pair.withBoth(ids[0],ids[1],edits::incrementAndGet); throw new AssertionError(); }
            catch (IllegalArgumentException expected) { check(edits.get()==0); }
        }
        reject(NullPointerException.class, () -> { try { pair.withBoth(0,1,null); } catch(InterruptedException e) { throw new AssertionError(e); } });
        RuntimeException sentinel = new IllegalStateException("callback sentinel");
        try { pair.withBoth(1,0,() -> { throw sentinel; }); throw new AssertionError(); }
        catch (RuntimeException actual) { check(actual==sentinel); }
        fromOtherThread(() -> pair.withBoth(1,0,edits::incrementAndGet)); check(edits.get()==1);
    }
    public static void cancellation() throws Exception {
        OrderedPair pair = new OrderedPair();
        CountDownLatch held=new CountDownLatch(1), release=new CountDownLatch(1), entering=new CountDownLatch(1);
        AtomicReference<Throwable> failure=new AtomicReference<>(); AtomicInteger edits=new AtomicInteger();
        AtomicBoolean cancelled=new AtomicBoolean();
        Thread owner=new Thread(() -> { try { pair.withBoth(0,1,() -> {
            held.countDown(); try { await(release); } catch(InterruptedException e) { throw new AssertionError(e); }
        }); } catch(Throwable e) { failure.set(e); } }, "external-owner");
        Thread waiter=new Thread(() -> { entering.countDown(); try { pair.withBoth(1,0,edits::incrementAndGet); }
            catch(InterruptedException expected) { cancelled.set(true); check(!Thread.currentThread().isInterrupted()); }
            catch(Throwable e) { failure.set(e); } }, "external-waiter");
        try {
            owner.start(); await(held); waiter.start(); await(entering); waiter.interrupt(); join(waiter);
            check(cancelled.get() && edits.get()==0); release.countDown(); join(owner); check(failure.get()==null);
            fromOtherThread(() -> pair.withBoth(1,0,edits::incrementAndGet)); check(edits.get()==1);
        } finally { release.countDown(); cleanup(owner,waiter); }
        Thread.currentThread().interrupt();
        try { DeadlockExperiment.run(); throw new AssertionError(); }
        catch(InterruptedException expected) { check(!Thread.currentThread().isInterrupted()); }
        finally { Thread.interrupted(); }
        noWorkers("lesson-deadlock-");
    }
    public static void repeated() throws Exception {
        for(int n=0;n<4;n++) {
            DeadlockResult r=DeadlockExperiment.run();
            check(r.serialCompletions()==2 && r.cycleObserved() && r.beforeRecovery()==0);
            check(r.cancelled()==1 && r.recoveredCompletions()==1 && r.orderedCompletions()==2 && r.allStopped());
            noWorkers("lesson-deadlock-");
        }
    }
    public static List<List<Map<String,Object>>> replay() throws Exception {
        DeadlockResult r=DeadlockExperiment.run();
        return List.of(
            List.of(item("serialCompletions", r.serialCompletions())),
            List.of(item("cycleObserved", r.cycleObserved(), "beforeRecovery", r.beforeRecovery())),
            List.of(item("cancelled", r.cancelled(), "recoveredCompletions", r.recoveredCompletions())),
            List.of(item("orderedCompletions", r.orderedCompletions())),
            List.of(item("allStopped", r.allStopped()))
        );
    }
}
        """;
}
