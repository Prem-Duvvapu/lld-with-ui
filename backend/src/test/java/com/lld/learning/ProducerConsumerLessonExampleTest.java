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

class ProducerConsumerLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;
    @BeforeAll static void compileExactDisplayedSourcesAndSeparatePublicClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("BoundedChannel", "ProducerConsumerExperiment", "ProducerConsumerDemo"))
            args.add(EXAMPLES.resolve("producerconsumer/" + type + ".java").toString());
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
                "-cp", classes.toString(), "com.lld.learning.examples.producerconsumer.ProducerConsumerDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS), "CLI and its owned threads must exit");
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("producer-consumer-output.txt")).replace("\r\n", "\n"), output);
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
        JsonNode recorded = json.readTree(EXAMPLES.resolve("producer-consumer-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = { "void bypass(BoundedChannel<String> q) { q.queue.clear(); }", "void bypass(BoundedChannel<String> q) { q.closed = false; }", "void bypass(BoundedChannel<String> q) { q.blockedPuts = 9; }" })
    void externalClientsCannotBypassPrivateProtocolState(String member) throws Exception {
        Path source = scratch.resolve("Probe.java");
        Files.writeString(source, "import com.lld.learning.examples.producerconsumer.*; public class Probe { " + member + " }");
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
import com.lld.learning.examples.producerconsumer.*;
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
        fails(IllegalArgumentException.class,()->new BoundedChannel<>(0));
        fails(IllegalArgumentException.class,()->new BoundedChannel<>(-1));
        var q=new BoundedChannel<String>(1);
        fails(NullPointerException.class,()->q.put(null,0,TimeUnit.SECONDS));
        fails(IllegalArgumentException.class,()->q.take(-1,TimeUnit.SECONDS));
        fails(NullPointerException.class,()->q.take(0,null));
        fails(TimeoutException.class,()->q.take(0,TimeUnit.SECONDS)); check(q.size()==0);
        q.put("A",0,TimeUnit.SECONDS);
        fails(TimeoutException.class,()->q.put("B",0,TimeUnit.SECONDS)); check(q.size()==1);
        q.close(); q.close();
        fails(IllegalStateException.class,()->q.put("C",0,TimeUnit.SECONDS));
        check(q.take(0,TimeUnit.SECONDS).equals("A")); check(q.take(0,TimeUnit.SECONDS)==null);
    }
    public static void coordination() throws Exception {
        var q=new BoundedChannel<Integer>(1);
        List<Thread> owned=new ArrayList<>(); AtomicReference<Throwable> error=new AtomicReference<>();
        AtomicBoolean put=new AtomicBoolean();
        try {
            q.put(41,0,TimeUnit.SECONDS);
            Thread producer=fork(owned,error,()->{q.put(42,5,TimeUnit.SECONDS);put.set(true);});
            q.awaitBlocked(true); check(q.size()==1 && !put.get());
            check(q.take(0,TimeUnit.SECONDS)==41); join(producer);
            check(put.get() && q.take(0,TimeUnit.SECONDS)==42);
            Thread consumer=fork(owned,error,()->check(q.take(5,TimeUnit.SECONDS)==null));
            q.awaitBlocked(false); q.close(); join(consumer); okay(error);
        } finally { q.close(); finish(owned); }
    }
    public static void ownership() throws Exception {
        var q=new BoundedChannel<String>(1);
        List<Thread> owned=new ArrayList<>(); AtomicReference<Throwable> error=new AtomicReference<>();
        AtomicBoolean interrupted=new AtomicBoolean();
        try {
            q.put("kept",0,TimeUnit.SECONDS);
            Thread producer=fork(owned,error,()->{
                try { q.put("cancelled",5,TimeUnit.SECONDS); throw new AssertionError("inserted cancelled work"); }
                catch(InterruptedException e){interrupted.set(true);Thread.currentThread().interrupt();}
            });
            q.awaitBlocked(true); producer.interrupt(); join(producer);
            check(interrupted.get() && q.size()==1);
            check(q.take(0,TimeUnit.SECONDS).equals("kept")); check(q.size()==0);
            // A close also releases an actual full-queue producer, by refusal rather than insertion.
            q.put("retained",0,TimeUnit.SECONDS);
            Thread closed=fork(owned,error,()->fails(IllegalStateException.class,()->q.put("refused",5,TimeUnit.SECONDS)));
            q.awaitBlocked(true); q.close(); join(closed);
            check(q.size()==1 && q.take(0,TimeUnit.SECONDS).equals("retained")); okay(error);
        } finally {q.close();finish(owned);}
    }
    public static void prediction() throws Exception {
        var q=new BoundedChannel<StringBuilder>(1);
        var mutable=new StringBuilder("before");
        q.put(mutable,0,TimeUnit.SECONDS);
        // Sequential alias demonstration, not a concurrent mutation data race.
        mutable.append("-after");
        check(q.take(0,TimeUnit.SECONDS)==mutable);
        check(mutable.toString().equals("before-after"));
        q.close(); check(q.take(0,TimeUnit.SECONDS)==null);
        var r=ProducerConsumerExperiment.run();
        check(r.get(3).get("dequeueOrder").equals("B,C"));
        check(r.get(3).get("completionOrder").equals("C,B"));
    }
    public static List<Map<String,Object>> replay() throws Exception { return ProducerConsumerExperiment.run(); }
    public static void recordedInvariants() throws Exception {
        var r=replay();
        check(r.get(0).equals(Map.of("plainRemoved","local","plainSize",0)));
        check(r.get(1).equals(Map.of("size",1,"producerCompleted",false,"backpressure",true)));
        check(r.get(2).equals(Map.of("firstRemoved","A","size",1,"producerCompleted",true)));
        check(r.get(3).equals(Map.of("dequeueOrder","B,C","completionOrder","C,B","size",0)));
        check(r.get(4).equals(Map.of("closedDrained",true,"putRefused",true,"interrupted",true,"ownedThreadsStopped",true)));
    }

}
        """;
}
