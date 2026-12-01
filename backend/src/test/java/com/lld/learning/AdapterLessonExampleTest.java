package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.cachelibrary.cache.Cache;
import com.lld.cachelibrary.cache.CacheStats;
import com.lld.cachelibrary.cache.StatsDecorator;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.ToolProvider;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Exact raw-imported files, independent client contracts, and a bounded production contrast. */
class AdapterLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileDisplayedSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-encoding", "UTF-8", "-d", classes.toString()));
        for (String name : List.of("MessageSender", "DeliveryReceipt", "AlertClient", "LegacyPager", "PagerAdapter", "AdapterDemo"))
            args.add(EXAMPLES.resolve("adapter/" + name + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("AdapterClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "--release", "17", "-encoding", "UTF-8",
                "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("AdapterClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void translatesArgumentsAndBothNumericResults() throws Exception { client.getMethod("translation").invoke(null); }
    @Test void rejectsInSpecifiedOrderBeforeLegacyInvocationAndRecovers() throws Exception { client.getMethod("rejections").invoke(null); }
    @Test void countsUtf8BytesAndPreservesWhitespaceAndUnicode() throws Exception { client.getMethod("encoding").invoke(null); }
    @Test void legacyPayloadSnapshotDoesNotRetainMutableCallerBytes() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void unchangedClientUsesOnlyTargetAndCallsItExactlyOnce() throws Exception { client.getMethod("clientContract").invoke(null); }
    @Test void independentlyChecksQuizSequence() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactMainOutputPreservesSignificantSpaces() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Dfile.encoding=UTF-8", "-cp", classes.toString(), "com.lld.learning.examples.adapter.AdapterDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), output);
            // Normalize process/check-out line endings only. No trim, strip or whitespace folding.
            assertEquals(Files.readString(EXAMPLES.resolve("adapter-output.txt")).replace("\r\n", "\n"), output.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedLabelTypeAndNamedScalarComesFromIndependentReplay() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("adapter-snapshots.json").toFile());
        assertEquals(5, recorded.size()); assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            JsonNode items = recorded.get(step).get("items");
            assertEquals(actual.get(step).size(), items.size());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (JsonNode field : item.get("fields")) {
                    assertTrue(names.add(field.get("name").asText()));
                    assertTrue(field.get("value").isValueNode());
                    assertEquals(values.get(field.get("name").asText()), field.get("value"), "step " + step + " " + field);
                }
            }
        }
    }

    @Test void incompatibleAdapteeCannotBeInjectedWithoutTranslation() throws Exception {
        rejectsCompilation("MessageSender sender = new LegacyPager(false);", "incompatible types");
    }

    @Test void adapterAndReceiptStateCannotBeReassignedByExternalClients() throws Exception {
        rejectsCompilation("void bypass(PagerAdapter a) { a.pager = new LegacyPager(true); }", "private access");
        rejectsCompilation("void bypass(DeliveryReceipt r) { r.accepted = false; }", "private access");
    }

    private void rejectsCompilation(String member, String diagnosticText) throws Exception {
        Path source = scratch.resolve("AdapterProbe.java");
        Files.writeString(source, "import com.lld.learning.examples.adapter.*; public class AdapterProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(diagnosticText)), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void actualStatsDecoratorKeepsCacheContractWhileAddingCounters() {
        var values = new HashMap<String, Object>();
        var keys = new ArrayList<String>();
        Cache<String, Object> delegate = new Cache<>() {
            public Object get(String key) { keys.add(key); return values.get(key); }
            public void put(String key, Object value) { values.put(key, value); }
            public void remove(String key) { values.remove(key); }
            public int size() { return values.size(); }
            public void clear() { values.clear(); }
        };
        var stats = new CacheStats();
        Cache<String, Object> wrapper = new StatsDecorator<>(delegate, stats);
        Object original = new Object();
        wrapper.put("key", original); assertSame(original, values.get("key"));
        assertSame(original, wrapper.get("key")); assertNull(wrapper.get("missing"));
        assertEquals(List.of("key", "missing"), keys);
        assertEquals(1, stats.getHits()); assertEquals(1, stats.getMisses()); assertEquals(0, stats.getEvictions());
        assertEquals(1, wrapper.size()); wrapper.remove("key"); assertTrue(values.isEmpty());
        wrapper.put("other", original); wrapper.clear(); assertTrue(values.isEmpty()); assertEquals(0, wrapper.size());
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.adapter.*;
        import java.nio.charset.StandardCharsets;
        import java.util.*;
        public class AdapterClient {
            static void check(boolean value) { if (!value) throw new AssertionError("independent adapter contract"); }
            static String reject(Runnable action) {
                try { action.run(); throw new AssertionError("expected rejection"); }
                catch (IllegalArgumentException expected) { return expected.getMessage(); }
            }
            public static void translation() {
                for (boolean busy : new boolean[]{false,true}) {
                    LegacyPager p = new LegacyPager(busy); MessageSender s = new PagerAdapter(p);
                    DeliveryReceipt r = s.send("box:7", " A ");
                    check(r.accepted() == !busy && r.destination().equals("box:7"));
                    check(p.calls()==1 && p.lastMailbox()==7 && p.lastByteCount()==3 && p.lastText().equals(" A "));
                    DeliveryReceipt next=s.send("box:99","Hi"); check(next!=r && next.destination().equals("box:99"));
                    check(p.calls()==2 && p.lastMailbox()==99);
                }
            }
            public static void rejections() {
                LegacyPager p=new LegacyPager(false); MessageSender s=new PagerAdapter(p);
                check(p.calls()==0 && p.lastMailbox()==0 && p.lastByteCount()==0 && p.lastText()==null);
                for (String id : new String[]{null,"","box:0","box:100","box:01","box:+1"," box:1","box:1 ","BOX:1","box:١","box:1\\n"})
                    check(reject(()->s.send(id,null)).equals("recipient must be box:1..box:99"));
                for (String text : new String[]{null,""," ","\\t\\n","\\u2003"})
                    check(reject(()->s.send("box:1",text)).equals("message must be nonblank"));
                check(p.calls()==0);
                s.send("box:9","kept");
                reject(()->s.send("box:0","other")); reject(()->s.send("box:1","x".repeat(13)));
                check(p.calls()==1 && p.lastMailbox()==9 && p.lastText().equals("kept"));
                check(s.send("box:1","OK").accepted() && p.calls()==2);
                try { new PagerAdapter(null); throw new AssertionError(); } catch(NullPointerException expected) { check(expected.getMessage().equals("pager")); }
                try { new AlertClient(null); throw new AssertionError(); } catch(NullPointerException expected) { check(expected.getMessage().equals("sender")); }
            }
            public static void encoding() {
                LegacyPager p=new LegacyPager(false); MessageSender s=new PagerAdapter(p);
                for (String text : new String[]{"x","x".repeat(12),"é".repeat(6),"😀".repeat(3)," Hi "}) {
                    int calls=p.calls(); check(s.send("box:1",text).accepted());
                    check(p.calls()==calls+1 && p.lastText().equals(text));
                    check(p.lastByteCount()==text.getBytes(StandardCharsets.UTF_8).length);
                }
                int calls=p.calls();
                for (String text : new String[]{"x".repeat(13),"é".repeat(7),"😀".repeat(4)})
                    check(reject(()->s.send("box:1",text)).equals("message exceeds 12 UTF-8 bytes"));
                String high=String.valueOf((char)0xD800), low=String.valueOf((char)0xDC00);
                for (String text : new String[]{high,low,"x".repeat(13)+high})
                    check(reject(()->s.send("box:1",text)).equals("message must be valid Unicode"));
                check(p.calls()==calls && p.lastText().equals(" Hi "));
            }
            public static void ownership() {
                LegacyPager p=new LegacyPager(false); byte[] input="Hi".getBytes(StandardCharsets.UTF_8);
                check(p.post(input,1)==202); input[0]='X'; check(p.lastText().equals("Hi"));
                String previous=p.lastText(); p.post("OK".getBytes(StandardCharsets.UTF_8),99); check(previous.equals("Hi"));
                check(reject(()->p.post(null,0)).equals("mailbox must be 1..99"));
                for(int id:new int[]{0,100,-1}) reject(()->p.post(input,id));
                for(byte[] payload:new byte[][]{null,new byte[0],new byte[13]})
                    check(reject(()->p.post(payload,1)).equals("payload must be 1..12 bytes"));
                check(p.calls()==2 && p.lastMailbox()==99 && p.lastText().equals("OK"));
                check(p.post(new byte[12],1)==202 && p.lastByteCount()==12);
            }
            public static void clientContract() {
                var calls=new ArrayList<String>();
                MessageSender target=(to,text)-> { calls.add(to+"|"+text); return new DeliveryReceipt(false,to); };
                AlertClient c=new AlertClient(target);
                check(c.notify("box:8"," Hi ").equals("busy for box:8"));
                check(calls.equals(List.of("box:8| Hi ")));
                MessageSender success=(to,text)->new DeliveryReceipt(true,to);
                check(new AlertClient(success).notify("box:1","OK").equals("queued for box:1"));
            }
            public static void prediction() {
                LegacyPager p=new LegacyPager(false); AlertClient c=new AlertClient(new PagerAdapter(p));
                check(reject(()->c.notify("box:0",null)).equals("recipient must be box:1..box:99"));
                check(c.notify("box:7","éééééé").equals("queued for box:7"));
                check(p.calls()==1 && p.lastByteCount()==12 && p.lastMailbox()==7);
            }
            static Map<String,Object> item(String label,String type,Object... fields) {
                var m=new LinkedHashMap<String,Object>(); m.put("label",label); m.put("typeLabel",type);
                for(int i=0;i<fields.length;i+=2) m.put((String)fields[i],fields[i+1]); return m;
            }
            static Map<String,Object> attempt(String label,LegacyPager p) {
                return item(label,"LegacyPager","calls",p.calls(),"mailbox",p.lastMailbox(),"byteCount",p.lastByteCount(),"text",p.lastText());
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps=new ArrayList<List<Map<String,Object>>>();
                int status=new LegacyPager(false).post("Hi".getBytes(StandardCharsets.UTF_8),7);
                steps.add(List.of(item("plain call","Legacy response","status",status)));
                LegacyPager p=new LegacyPager(false); AlertClient c=new AlertClient(new PagerAdapter(p));
                String first=c.notify("box:7"," Hi ");
                steps.add(List.of(item("client result","Client result","outcome",first),attempt("legacy attempt",p)));
                String unicode=c.notify("box:99","éééééé");
                steps.add(List.of(item("unicode result","Client result","outcome",unicode),attempt("legacy attempt",p)));
                String badId=reject(()->c.notify("box:0",null)), tooLong=reject(()->c.notify("box:7","ééééééé"));
                steps.add(List.of(item("rejected requests","Adapter result","recipientFailure",badId,"lengthFailure",tooLong),attempt("unchanged legacy attempt",p)));
                LegacyPager b=new LegacyPager(true); String busy=new AlertClient(new PagerAdapter(b)).notify("box:1","Hi");
                String recovered=c.notify("box:1","OK");
                steps.add(List.of(item("busy client","Client result","outcome",busy,"calls",b.calls()),
                    item("original client","Client result","outcome",recovered,"calls",p.calls(),"mailbox",p.lastMailbox(),"byteCount",p.lastByteCount(),"text",p.lastText())));
                return steps;
            }
        }
        """;
}
