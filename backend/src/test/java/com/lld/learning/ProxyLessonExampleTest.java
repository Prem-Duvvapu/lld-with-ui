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
class ProxyLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Report","ReportStore","LazyReportProxy","ProxyDemo")) args.add(EXAMPLES.resolve("proxy/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ProxyClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ProxyClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.proxy.ProxyDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("proxy-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("proxy-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(LazyReportProxy p) { p.delegate = null; }","void bypass(ReportStore r) { r.reports.clear(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("ProxyProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.proxy.*; public class ProxyProbe { " + member + " }");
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

        import com.lld.learning.examples.proxy.*;
        import java.util.*;
        import java.util.function.Supplier;
        public class ProxyClient {

        static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
        static <T extends Throwable> String reject(Class<T> kind, Runnable call) {
            try { call.run(); }
            catch (Throwable e) { if (!kind.isInstance(e)) throw new AssertionError(e); return e.getMessage(); }
            throw new AssertionError("expected " + kind.getSimpleName());
        }
        static Map<String,Object> item(String label, String type, Object... fields) {
            var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
            for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
        }

            public static void boundaries() {
                int[] calls={0}; Supplier<Report> factory=() -> { calls[0]++; return new ReportStore(Map.of("ok","yes")); };
                Report allowed=new LazyReportProxy(true,factory), denied=new LazyReportProxy(false,factory);
                for (String bad : new String[]{null,""," ","\\t"}) {
                    check(reject(IllegalArgumentException.class, () -> allowed.read(bad)).equals("reportId is required"));
                    check(reject(IllegalArgumentException.class, () -> denied.read(bad)).equals("reportId is required"));
                    reject(IllegalArgumentException.class, () -> new ReportStore(Map.of("ok","yes")).read(bad));
                }
                check(calls[0]==0); check(reject(SecurityException.class, () -> denied.read("ok")).equals("access denied")); check(calls[0]==0);
                check(allowed.read("ok").equals("yes") && calls[0]==1);
                reject(NullPointerException.class, () -> new LazyReportProxy(true,null));
                reject(NullPointerException.class, () -> new ReportStore(null));
                var nullKey=new HashMap<String,String>(); nullKey.put(null,"text"); reject(NullPointerException.class, () -> new ReportStore(nullKey));
                var nullValue=new HashMap<String,String>(); nullValue.put("key",null); reject(NullPointerException.class, () -> new ReportStore(nullValue));
                for (String bad : new String[]{""," ","\\t"}) reject(IllegalArgumentException.class, () -> new ReportStore(Map.of(bad,"text")));
                reject(IllegalArgumentException.class, () -> new ReportStore(Map.of()).read("any"));
                Report exact=new ReportStore(Map.of(" key ","  text  ","empty",""));
                check(exact.read(" key ").equals("  text  ")); check(exact.read("empty").equals(""));
                check(reject(IllegalArgumentException.class, () -> exact.read("key")).equals("unknown report"));
                reject(IllegalArgumentException.class, () -> exact.read(" KEY "));
            }
            public static void ownership() {
                var input=new HashMap<String,String>(); input.put("book","Before"); var store=new ReportStore(input);
                input.put("book","After"); input.put("added","new"); input.clear();
                check(store.read("book").equals("Before")); reject(IllegalArgumentException.class, () -> store.read("added"));
                int[] creations={0},reads={0};
                Report custom=id -> { reads[0]++; if (id.equals("missing")) throw new IllegalArgumentException("custom missing"); return id+":"+reads[0]; };
                Supplier<Report> factory=() -> { creations[0]++; return custom; };
                Report first=new LazyReportProxy(true,factory), second=new LazyReportProxy(true,factory);
                check(creations[0]==0); check(first.read("x").equals("x:1")); check(first.read("x").equals("x:2"));
                check(creations[0]==1); check(reject(IllegalArgumentException.class, () -> first.read("missing")).equals("custom missing"));
                check(first.read("x").equals("x:4") && creations[0]==1);
                check(second.read("x").equals("x:5") && creations[0]==2); // Supplier can alias one real subject across proxies.
                int[] nullAttempts={0};
                Report nullThenGood=new LazyReportProxy(true,() -> ++nullAttempts[0]==1 ? null : store);
                check(reject(IllegalStateException.class, () -> nullThenGood.read("book")).equals("factory returned no report"));
                check(nullAttempts[0]==1); check(nullThenGood.read("book").equals("Before") && nullAttempts[0]==2);
                int[] failedAttempts={0}; var sentinel=new IllegalStateException("sentinel");
                Report failThenGood=new LazyReportProxy(true,() -> { if (++failedAttempts[0]==1) throw sentinel; return store; });
                try { failThenGood.read("book"); throw new AssertionError(); } catch (IllegalStateException e) { check(e==sentinel); }
                check(failedAttempts[0]==1); check(failThenGood.read("book").equals("Before") && failedAttempts[0]==2);
                check(failThenGood.read("book").equals("Before") && failedAttempts[0]==2);
            }
            public static void prediction() {
                int[] creations={0},reads={0};
                Report delegate=id -> { reads[0]++; if (id.equals("missing")) throw new IllegalArgumentException("unknown report"); return "Audit ready"; };
                Report proxy=new LazyReportProxy(true,() -> { creations[0]++; return delegate; });
                reject(IllegalArgumentException.class, () -> proxy.read("missing"));
                check(creations[0]==1 && reads[0]==1); check(proxy.read("audit").equals("Audit ready"));
                check(creations[0]==1 && reads[0]==2);
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps=new ArrayList<List<Map<String,Object>>>(); int[] attempts={0};
                Supplier<Report> factory=() -> { if (++attempts[0]==1) throw new IllegalStateException("source unavailable"); return new ReportStore(Map.of("audit","Audit ready")); };
                Report denied=new LazyReportProxy(false,factory);
                String deniedMessage=reject(SecurityException.class, () -> denied.read("audit"));
                steps.add(List.of(item("denied","Read result","message",deniedMessage,"attempts",attempts[0])));
                Report report=new LazyReportProxy(true,factory); steps.add(List.of(item("allowed proxy","Creation state","attempts",attempts[0])));
                String failed=reject(IllegalStateException.class, () -> report.read("audit"));
                steps.add(List.of(item("first read","Read result","message",failed,"attempts",attempts[0])));
                String text=report.read("audit"); steps.add(List.of(item("retry","Read result","text",text,"attempts",attempts[0])));
                String missing=reject(IllegalArgumentException.class, () -> report.read("missing"));
                var absent=item("missing","Read result","message",missing,"attempts",attempts[0]);
                String again=report.read("audit"); steps.add(List.of(absent,item("again","Read result","text",again,"attempts",attempts[0]))); return steps;
            }
        }

        """;
}
