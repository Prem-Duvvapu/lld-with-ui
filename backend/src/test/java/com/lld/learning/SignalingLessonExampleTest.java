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

class SignalingLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;
    @BeforeAll static void compileExactDisplayedSourcesAndSeparatePublicClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("ReadyGate", "SignalingExperiment", "SignalingDemo"))
            args.add(EXAMPLES.resolve("signaling/" + type + ".java").toString());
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
                "-cp", classes.toString(), "com.lld.learning.examples.signaling.SignalingDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS), "CLI and its owned threads must exit");
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("signaling-output.txt")).replace("\r\n", "\n"), output);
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
        JsonNode recorded = json.readTree(EXAMPLES.resolve("signaling-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = { "void bypass(ReadyGate g) { g.ready = true; }", "void bypass(ReadyGate g) { g.lock.unlock(); }", "void bypass(ReadyGate g) { g.waitCycles = 8; }" })
    void externalClientsCannotBypassPrivateProtocolState(String member) throws Exception {
        Path source = scratch.resolve("Probe.java");
        Files.writeString(source, "import com.lld.learning.examples.signaling.*; public class Probe { " + member + " }");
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
import com.lld.learning.examples.signaling.*;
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
        ReadyGate g=new ReadyGate();
        check(!g.awaitReady(0,TimeUnit.SECONDS));
        fails(IllegalArgumentException.class,()->g.awaitReady(-1,TimeUnit.SECONDS));
        fails(NullPointerException.class,()->g.awaitReady(0,null));
        fails(IllegalArgumentException.class,()->g.awaitCycles(0));
        check(!g.ready());
        g.publish(); g.publish();
        check(g.ready() && g.awaitReady(0,TimeUnit.NANOSECONDS));
    }
    public static void coordination() throws Exception {
        ReadyGate g=new ReadyGate();
        List<Thread> owned=new ArrayList<>(); AtomicReference<Throwable> error=new AtomicReference<>();
        AtomicInteger passed=new AtomicInteger();
        try {
            for(int n=0;n<3;n++) fork(owned,error,()->{ if(g.awaitReady(5,TimeUnit.SECONDS)) passed.incrementAndGet(); });
            g.awaitCycles(3); check(passed.get()==0);
            g.nudge(); check(!g.ready() && !g.awaitReady(0,TimeUnit.SECONDS));
            g.publish(); for(Thread t:owned) join(t);
            check(passed.get()==3); okay(error);
        } finally { g.publish(); finish(owned); }
    }
    public static void ownership() throws Exception {
        ReadyGate g=new ReadyGate();
        List<Thread> owned=new ArrayList<>(); AtomicReference<Throwable> error=new AtomicReference<>();
        AtomicBoolean interrupted=new AtomicBoolean(), restored=new AtomicBoolean();
        try {
            Thread t=fork(owned,error,()->{
                try { g.awaitReady(5,TimeUnit.SECONDS); throw new AssertionError("not interrupted"); }
                catch(InterruptedException e) { interrupted.set(true); Thread.currentThread().interrupt(); restored.set(Thread.currentThread().isInterrupted()); }
            });
            g.awaitCycles(1); t.interrupt(); join(t);
            check(interrupted.get() && restored.get() && !g.ready()); okay(error);
            // The interrupted caller does not reset or poison the reusable object reference.
            g.publish(); check(g.awaitReady(0,TimeUnit.SECONDS));
        } finally { finish(owned); }
    }
    public static void prediction() throws Exception {
        ReadyGate published=new ReadyGate(), nudged=new ReadyGate();
        published.publish(); nudged.nudge();
        check(published.awaitReady(0,TimeUnit.SECONDS));
        check(!nudged.awaitReady(0,TimeUnit.SECONDS));
        check(!nudged.awaitReady(1,TimeUnit.NANOSECONDS));
        Thread.currentThread().interrupt();
        try { fails(InterruptedException.class,()->published.awaitReady(0,TimeUnit.SECONDS)); }
        finally { Thread.interrupted(); }
        check(published.ready());
    }
    public static List<Map<String,Object>> replay() throws Exception { return SignalingExperiment.run(); }
    public static void recordedInvariants() throws Exception {
        var r=replay();
        check(r.get(0).equals(Map.of("plainReady",true,"workerCreated",false)));
        check(r.get(1).equals(Map.of("ready",false,"passed",false,"waitEntered",true)));
        check(r.get(2).equals(Map.of("ready",false,"passed",false,"rechecked",true)));
        check(r.get(3).equals(Map.of("ready",true,"passed",true,"lateArrivalPasses",true)));
        check(r.get(4).equals(Map.of("interrupted",true,"ready",false,"ownedThreadsStopped",true)));
    }

}
        """;
}
