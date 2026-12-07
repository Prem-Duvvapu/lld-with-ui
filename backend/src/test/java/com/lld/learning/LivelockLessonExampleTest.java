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
class LivelockLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("LivelockDemo","LivelockResult","PoliteActors","RunSupport")) args.add(EXAMPLES.resolve("livelock/" + type + ".java").toString());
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
                "-cp", classes.toString(), "com.lld.learning.examples.livelock.LivelockDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("livelock-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); }
            assertFalse(process.isAlive()); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("livelock-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(LivelockResult r) { r.attempts = 7; }","void bypass(LivelockResult r) { r.priorityCompletions = 7; }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("AccessProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.livelock.*; public class AccessProbe { " + member + " }");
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

    private static final String CLIENT = """
import com.lld.learning.examples.livelock.*;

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
        for(int bad : new int[]{Integer.MIN_VALUE,-1,0,21,Integer.MAX_VALUE}) {
            try { PoliteActors.run(bad); throw new AssertionError(); } catch(IllegalArgumentException expected) { }
        }
        noWorkers("lesson-livelock-");
        for(int rounds : new int[]{1,3,20}) {
            LivelockResult r=PoliteActors.run(rounds);
            check(r.rounds()==rounds && r.attempts()==rounds*2 && r.releasesWithoutWork()==rounds*2);
            check(r.progressBeforePriority()==0 && r.priorityCompletions()==2 && r.allStopped());
        }
    }
    public static void cancellation() throws Exception {
        Thread.currentThread().interrupt();
        try { PoliteActors.run(3); throw new AssertionError(); }
        catch(InterruptedException expected) { check(!Thread.currentThread().isInterrupted()); }
        finally { Thread.interrupted(); }
        noWorkers("lesson-livelock-");
        fromOtherThread(() -> check(PoliteActors.run(2).allStopped()));
        noWorkers("lesson-livelock-");
    }
    public static void repeated() throws Exception {
        for(int i=0;i<4;i++) {
            LivelockResult r=PoliteActors.run(4);
            check(r.serialCompletions()==2 && r.attempts()==8 && r.releasesWithoutWork()==8);
            check(r.progressBeforePriority()==0 && r.priorityCompletions()==2 && r.allStopped());
            noWorkers("lesson-livelock-");
        }
    }
    public static List<List<Map<String,Object>>> replay() throws Exception {
        LivelockResult r=PoliteActors.run(4);
        return List.of(
            List.of(item("serialCompletions", r.serialCompletions())),
            List.of(item("rounds", r.rounds(), "attempts", r.attempts())),
            List.of(item("releasesWithoutWork", r.releasesWithoutWork(), "progressBeforePriority", r.progressBeforePriority())),
            List.of(item("priorityCompletions", r.priorityCompletions())),
            List.of(item("allStopped", r.allStopped()))
        );
    }
}
        """;
}
