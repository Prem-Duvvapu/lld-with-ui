package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.cachelibrary.builder.CacheBuilder;
import com.lld.cachelibrary.cache.ShardedCache;
import com.lld.cachelibrary.cache.StatsDecorator;
import com.lld.cachelibrary.exception.InvalidCacheConfigException;
import com.lld.cachelibrary.exception.KeyNotFoundException;
import com.lld.cachelibrary.model.CacheConfig;
import com.lld.cachelibrary.model.EvictionPolicyType;
import com.lld.cachelibrary.repository.CacheLibraryRepository;
import com.lld.cachelibrary.service.CacheLibraryService;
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
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

/** Compiles the raw-imported sources; application mapping checks use actual production types. */
class BuilderLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("ExportPlan", "BuilderDemo")) args.add(EXAMPLES.resolve("builder/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("BuilderClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("BuilderClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void constructorAndDraftValidateIndependentRequirements() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void snapshotsAndReuseDoNotExposeMutableMembership() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionChecksOneWayGzipRuleAndRejectedSetterRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputMatchesCanonicalMain() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.builder.BuilderDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("builder-output.txt")).replace("\r\n", "\n"), output.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedLabelTypeAndScalarIsReplayedFromRealObjects() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("builder-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label").asText(), item.get("label").asText());
                assertEquals(values.get("typeLabel").asText(), item.get("typeLabel").asText());
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (var field : item.get("fields")) {
                    assertTrue(field.get("value").isValueNode());
                    assertTrue(names.add(field.get("name").asText()));
                    assertEquals(values.get(field.get("name").asText()), field.get("value"));
                }
            }
        }
    }

    @ParameterizedTest @ValueSource(strings = {
            "void bypass(ExportPlan p) { p.chunkRows = 0; }",
            "void bypass(ExportPlan.Builder b) { b.columns.clear(); }",
            "ExportPlan.Builder bypass() { return new ExportPlan.Builder(); }"
    })
    void externalClientCannotBypassPrivateStateOrDraftEntryPoint(String member) throws Exception {
        Path probe = scratch.resolve("BuilderProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.builder.*; public class BuilderProbe { " + member + " }");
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

    @Test void actualCacheBuilderValidatesAndComposesIndependentLruCachesAndCounters() {
        var builder = CacheBuilder.<String, String>newBuilder().maximumSize(2).shardCount(1).evictionPolicy(EvictionPolicyType.LRU);
        assertThrows(InvalidCacheConfigException.class, () -> builder.maximumSize(0));
        assertThrows(InvalidCacheConfigException.class, () -> builder.shardCount(-1));
        var plain = builder.build();
        assertInstanceOf(ShardedCache.class, plain);
        var counted = assertInstanceOf(StatsDecorator.class, builder.withStats().build());
        // Use one shard so the eviction contract is deterministic and independent of key hashing.
        counted.put("a", "A"); counted.put("b", "B");
        assertEquals("A", counted.get("a"));
        counted.put("c", "C");
        assertNull(counted.get("b"));
        assertEquals(2, counted.size());
        assertEquals(1, counted.getStats().getHits());
        assertEquals(1, counted.getStats().getMisses());
        assertEquals(1, counted.getStats().getEvictions());
        assertEquals(0, plain.size());
        var another = assertInstanceOf(StatsDecorator.class, builder.build());
        assertEquals(0, another.size());
        assertNotSame(counted.getStats(), another.getStats());
        assertEquals(0, another.getStats().getHits());
        assertEquals(0, another.getStats().getEvictions());
    }

    @Test void actualBuilderSnapshotsListenerMembershipButNotCallbackObjects() {
        var earlyCalls = new AtomicInteger(); var lateCalls = new AtomicInteger();
        var builder = CacheBuilder.<Integer, String>newBuilder().maximumSize(1).shardCount(9)
                .onEviction(key -> earlyCalls.incrementAndGet());
        var first = builder.build();
        var second = builder.onEviction(key -> lateCalls.incrementAndGet()).build();
        first.put(1, "one"); first.put(2, "two");
        assertEquals(1, first.size()); // shard count is safely clamped even when configured above capacity.
        assertEquals(1, earlyCalls.get()); assertEquals(0, lateCalls.get());
        second.put(3, "three"); second.put(4, "four");
        assertEquals(2, earlyCalls.get()); assertEquals(1, lateCalls.get());
        assertEquals("two", first.get(2)); assertEquals("four", second.get(4));
    }

    @Test void actualServiceUsesConfiguredBuilderShapeAndReconfigurationStartsFresh() {
        var repository = new CacheLibraryRepository();
        var service = new CacheLibraryService(repository);
        service.configure(CacheConfig.builder().maximumSize(2).shardCount(1).evictionPolicy(EvictionPolicyType.FIFO)
                .ttlSeconds(0).withStats(false).build());
        assertInstanceOf(ShardedCache.class, repository.getCache()); assertNull(repository.getStats());
        service.put("old", "value"); assertEquals("value", service.get("old"));
        service.configure(CacheConfig.builder().maximumSize(1).shardCount(1).evictionPolicy(EvictionPolicyType.LRU)
                .ttlSeconds(0).withStats(true).build());
        assertInstanceOf(StatsDecorator.class, repository.getCache()); assertNotNull(repository.getStats());
        assertEquals(0, service.size());
        assertThrows(KeyNotFoundException.class, () -> service.get("old"));
        service.put("new", "N"); assertEquals("N", service.get("new")); service.put("last", "L");
        assertEquals(1, service.getStats().getHits()); assertEquals(1, service.getStats().getMisses());
        assertEquals(1, service.getStats().getEvictions()); assertEquals(1, service.size());
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.builder.*;
        import java.util.*;
        public class BuilderClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static String reject(Runnable call) {
                try { call.run(); } catch (IllegalArgumentException e) { return e.getMessage(); }
                throw new AssertionError("expected IllegalArgumentException");
            }
            public static void boundaries() {
                for (int rows : new int[]{1, 2, 999, 1000}) {
                    check(new ExportPlan("x", rows, false, List.of("c")).chunkRows() == rows);
                    check(ExportPlan.builder().filename("x").addColumn("c").chunkRows(rows).build().chunkRows() == rows);
                }
                for (int rows : new int[]{Integer.MIN_VALUE, -1, 0, 1001, Integer.MAX_VALUE}) {
                    var b = ExportPlan.builder().filename("x").addColumn("c").chunkRows(7);
                    check(reject(() -> b.chunkRows(rows)).equals("chunkRows must be 1..1000"));
                    check(b.build().chunkRows() == 7);
                    check(reject(() -> new ExportPlan("x", rows, false, List.of("c"))).equals("chunkRows must be 1..1000"));
                }
                for (String filename : new String[]{null, "", "  "}) {
                    var b = ExportPlan.builder().filename(filename).addColumn("id");
                    check(reject(b::build).equals("filename is required"));
                    check(reject(() -> new ExportPlan(filename, 1, false, List.of("id"))).equals("filename is required"));
                    check(b.filename("fixed").build().filename().equals("fixed"));
                }
                for (String column : new String[]{null, "", " ", "\\t"}) {
                    var b = ExportPlan.builder().filename("x").addColumn("id");
                    check(reject(() -> b.addColumn(column)).equals("column must be nonblank"));
                    check(b.build().columns().equals(List.of("id")));
                    check(reject(() -> new ExportPlan("x", 1, false, Arrays.asList(column))).equals("column must be nonblank"));
                }
                check(reject(() -> new ExportPlan("x", 1, false, null)).equals("at least one column is required"));
                check(reject(() -> new ExportPlan("x", 1, false, List.of())).equals("at least one column is required"));
                check(reject(() -> ExportPlan.builder().filename("x").build()).equals("at least one column is required"));
                var b = ExportPlan.builder().gzip(true).addColumn("id");
                check(reject(b::build).equals("filename is required"));
                b.filename("x.csv"); check(reject(b::build).equals("gzip requires a .gz filename"));
                check(b.filename("x.gz").build().gzip());
                check(ExportPlan.builder().filename("x.gz").addColumn("id").gzip(true).build().gzip());
                check(reject(() -> new ExportPlan("x.csv", 1, true, List.of("id"))).equals("gzip requires a .gz filename"));
            }
            public static void ownership() {
                var input = new ArrayList<>(List.of("id", "id"));
                var direct = new ExportPlan("x", 3, false, input);
                input.clear(); check(direct.columns().equals(List.of("id", "id")));
                try { direct.columns().add("bad"); throw new AssertionError(); } catch (UnsupportedOperationException expected) { }
                var b = ExportPlan.builder(); check(b.filename("x") == b); check(b.addColumn("a") == b);
                check(b.chunkRows(2) == b); check(b.gzip(false) == b);
                var p = b.build(); var q = b.addColumn("b").chunkRows(9).build();
                check(p != q); check(p.columns().equals(List.of("a"))); check(p.chunkRows() == 2);
                check(q.columns().equals(List.of("a", "b"))); check(q.chunkRows() == 9);
                var r = b.build(); check(r != q); check(r.columns().equals(q.columns()));
                var fresh = ExportPlan.builder().filename("y").addColumn("z").build();
                check(fresh.chunkRows() == 100 && !fresh.gzip() && fresh.columns().equals(List.of("z")));
            }
            public static void prediction() {
                var b = ExportPlan.builder().filename("x.gz").addColumn("sku").gzip(true);
                var p = b.build(); b.gzip(false); reject(() -> b.chunkRows(1001)); var q = b.build();
                check(p.gzip() && p.chunkRows() == 100); check(!q.gzip() && q.chunkRows() == 100);
            }
            static Map<String,Object> item(String label, String type, Object... values) {
                var result = new LinkedHashMap<String,Object>(); result.put("label",label); result.put("typeLabel",type);
                for (int i=0;i<values.length;i+=2) result.put((String)values[i], values[i+1]); return result;
            }
            static Map<String,Object> plan(String label, ExportPlan p) {
                return item(label,"ExportPlan","filename",p.filename(),"chunkRows",p.chunkRows(),"gzip",p.gzip(),
                        "columnCount",p.columns().size(),"firstColumn",p.columns().get(0));
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps = new ArrayList<List<Map<String,Object>>>();
                steps.add(List.of(plan("direct",new ExportPlan("plain.csv",100,false,List.of("id")))));
                var b = ExportPlan.builder().gzip(true).addColumn("id");
                steps.add(List.of(item("unfinished build","Build result","productCreated",false,"rejection",reject(b::build))));
                b.filename("audit.csv");
                steps.add(List.of(item("mismatched build","Build result","productCreated",false,"rejection",reject(b::build))));
                var first = b.filename("audit.csv.gz").build(); var second = b.chunkRows(50).addColumn("total").build();
                steps.add(List.of(plan("first",first),plan("second",second)));
                String rejection = reject(() -> b.chunkRows(0)); var next = b.build();
                steps.add(List.of(item("row setter","Setter result","rejection",rejection),plan("after rejection",next),
                        item("repeated build","Identity comparison","sameProduct",second==next)));
                return steps;
            }
        }
        """;
}
