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
class CompareAndSwapLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("CasDemo","CasExperiment","CasResult","RunSupport","SlotValue","StockCounter","TakeResult","VersionedSlot")) args.add(EXAMPLES.resolve("cas/" + type + ".java").toString());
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
                "-cp", classes.toString(), "com.lld.learning.examples.cas.CasDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("compare-and-swap-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); }
            assertFalse(process.isAlive()); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        // Compare serialized JSON scalars: JSON does not encode Java int versus long width.
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("compare-and-swap-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(StockCounter p) { p.stock.set(-1); }","void bypass(VersionedSlot p) { p.current.set(null); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("AccessProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.cas.*; public class AccessProbe { " + member + " }");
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

    @Test void actualProductPositiveDecrementIsASingleFieldMappingOnly() {
        var product = new com.lld.shoppingcart.model.Product("cas-review", "review", com.lld.shoppingcart.model.Category.BOOKS, 5, 3);
        assertTrue(product.decrementStock(2)); assertEquals(1, product.getStockQuantity());
        assertFalse(product.decrementStock(2)); assertEquals(1, product.getStockQuantity());
        assertTrue(product.decrementStock(1)); assertEquals(0, product.getStockQuantity());
        assertFalse(product.decrementStock(1)); assertEquals(0, product.getStockQuantity());
        // Production has no bounded-attempt/cancellation result; do not infer checkout-wide lock freedom.
    }

    private static final String CLIENT = """
import com.lld.learning.examples.cas.*;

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
        reject(IllegalArgumentException.class, () -> new StockCounter(-1));
        StockCounter stock=new StockCounter(Integer.MAX_VALUE);
        for(int[] bad:new int[][]{{0,1},{-1,2},{1,0},{1,1001},{1,Integer.MAX_VALUE}}) {
            reject(IllegalArgumentException.class, () -> stock.take(bad[0],bad[1])); check(stock.remaining()==Integer.MAX_VALUE);
        }
        check(stock.take(Integer.MAX_VALUE,1)==TakeResult.TAKEN && stock.remaining()==0);
        check(stock.take(1,1)==TakeResult.INSUFFICIENT && stock.remaining()==0);
        VersionedSlot slot=new VersionedSlot(" A ",5); SlotValue original=slot.snapshot();
        check(original.label().equals(" A ") && original.revision()==5);
        SlotValue equal=new SlotValue(" A ",5); check(equal.equals(original) && equal!=original);
        check(!slot.replace(equal,"B") && slot.snapshot()==original);
        reject(NullPointerException.class, () -> slot.replace(null,"B"));
        reject(NullPointerException.class, () -> slot.replace(original,null));
        reject(IllegalArgumentException.class, () -> slot.replace(original," ")); check(slot.snapshot()==original);
        reject(IllegalArgumentException.class, () -> new SlotValue("X",-1));
        check(slot.replace(original,"B")); check(slot.replace(slot.snapshot()," A "));
        check(!slot.replace(original,"C") && slot.snapshot().revision()==7 && slot.snapshot().label().equals(" A "));
        check(original.revision()==5 && original.label().equals(" A "));
        VersionedSlot full=new VersionedSlot("last",Long.MAX_VALUE); SlotValue last=full.snapshot();
        reject(ArithmeticException.class, () -> full.replace(last,"next")); check(full.snapshot()==last);
        reject(ArithmeticException.class, () -> slot.replace(last,"next")); // candidate overflow precedes stale comparison
        check(slot.snapshot().revision()==7);
    }
    public static void cancellation() throws Exception {
        StockCounter stock=new StockCounter(9); Thread.currentThread().interrupt();
        try { check(stock.take(2,4)==TakeResult.CANCELLED); check(stock.remaining()==9 && Thread.currentThread().isInterrupted()); }
        finally { Thread.interrupted(); }
        fromOtherThread(() -> check(stock.take(2,4)==TakeResult.TAKEN)); check(stock.remaining()==7);
        noWorkers("lesson-cas-");
    }
    public static void repeated() throws Exception {
        for(int i=0;i<4;i++) {
            CasResult r=CasExperiment.run();
            check(r.serialExpectedValue()==3 && r.volatileValue()==2 && r.taken()==4 && r.refused()==4 && r.remaining()==0);
            check(!r.equalReferenceAccepted() && r.abaAccepted() && r.staleVersionRejected() && r.revision()==2 && r.allStopped());
            noWorkers("lesson-cas-");
        }
    }
    public static List<List<Map<String,Object>>> replay() throws Exception {
        CasResult r=CasExperiment.run();
        return List.of(
            List.of(item("serialExpectedValue", r.serialExpectedValue(), "volatileValue", r.volatileValue())),
            List.of(item("taken", r.taken(), "refused", r.refused(), "remaining", r.remaining())),
            List.of(item("equalReferenceAccepted", r.equalReferenceAccepted(), "abaAccepted", r.abaAccepted())),
            List.of(item("staleVersionRejected", r.staleVersionRejected(), "revision", r.revision())),
            List.of(item("allStopped", r.allStopped()))
        );
    }
}
        """;
}
