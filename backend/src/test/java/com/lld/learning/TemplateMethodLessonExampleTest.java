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
class TemplateMethodLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Entry","ReadTemplate","RequireValue","OptionalValue","TemplateMethodDemo")) args.add(EXAMPLES.resolve("templatemethod/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("TemplateMethodClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("TemplateMethodClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.templatemethod.TemplateMethodDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("template-method-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("template-method-snapshots.json").toFile());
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

    @ParameterizedTest @ValueSource(strings = {"public class BoundaryProbe extends ReadTemplate<String> { public String read(java.util.Map<String,Entry> m,String k,java.util.function.LongSupplier c){return null;} protected String onMissing(String k){return null;} protected String onFound(Entry e){return null;} }","public class BoundaryProbe { void f(RequireValue r) { r.onMissing(\"x\"); } }","public class BoundaryProbe { void f(Entry e) { e.value=\"changed\"; } }"})
    void externalCompilerEnforcesAuthoredBoundaries(String body) throws Exception {
        Path probe = scratch.resolve("BoundaryProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.templatemethod.*; " + body);
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null,files,diagnostics,
                List.of("--release","17","-classpath",classes.toString(),"-d",scratch.toString()),
                null,files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                && (d.getMessage(Locale.ROOT).contains("private access")
                || d.getMessage(Locale.ROOT).contains("not public")
                || d.getMessage(Locale.ROOT).contains("final")
                || d.getMessage(Locale.ROOT).contains("protected access"))), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void actualKvTemplateObservesClockAfterLookupAndDoesNotEvict() {
        var now=new java.util.concurrent.atomic.AtomicLong(49);
        var calls=new java.util.concurrent.atomic.AtomicInteger();
        java.time.Clock clock=new java.time.Clock(){
            public java.time.ZoneId getZone(){return java.time.ZoneOffset.UTC;}
            public java.time.Clock withZone(java.time.ZoneId zone){return this;}
            public java.time.Instant instant(){return java.time.Instant.ofEpochMilli(millis());}
            public long millis(){calls.incrementAndGet();return now.get();}
        };
        var entry=new com.lld.kvstore.model.KvEntry("  value  ",1L,50L);
        var map=new java.util.HashMap<String,com.lld.kvstore.model.KvEntry>(){
            @Override public com.lld.kvstore.model.KvEntry get(Object key){
                now.set(50);return super.get(key);
            }
        };map.put("k",entry);
        var peek=new com.lld.kvstore.template.PeekOperation();var get=new com.lld.kvstore.template.GetOperation();
        assertTrue(peek.read(map,"k",clock).isEmpty());assertEquals(1,calls.get());
        now.set(49);assertThrows(com.lld.kvstore.exception.KeyNotFoundException.class,()->get.read(map,"k",clock));
        assertEquals(2,calls.get());assertEquals(1,map.size());assertSame(entry,map.get("k"));
        assertEquals("  value  ",entry.getValue());assertEquals(50L,entry.getExpiresAtEpoch());
        assertTrue(peek.read(map,"absent",clock).isEmpty());assertEquals(2,calls.get());
        entry.setExpiresAtEpoch(null);assertSame(entry,get.read(map,"k",clock));assertEquals(2,calls.get());
        assertSame(entry,peek.read(map,"k",clock).orElseThrow());assertEquals(2,calls.get());
    }

    private static final String CLIENT = """
import com.lld.learning.examples.templatemethod.*;
import java.util.*;
import java.util.function.*;
public class TemplateMethodClient {

    static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
    static <T extends Throwable> String reject(Class<T> type, Runnable call) {
        try { call.run(); } catch (Throwable e) {
            if (!type.isInstance(e)) throw new AssertionError(e);
            return e.getMessage();
        }
        throw new AssertionError("expected " + type.getSimpleName());
    }
    static Map<String,Object> item(String label, String type, Object... fields) {
        var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
        for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
    }

    public static void boundaries() {
        var p=new OptionalValue();var entries=new HashMap<String,Entry>();var hits=new int[1];
        LongSupplier clock=()->{hits[0]++;return 50;};
        reject(NullPointerException.class,()->new Entry(null,null));
        reject(IllegalArgumentException.class,()->new Entry("x",-1L));
        reject(IllegalArgumentException.class,()->new Entry("x",Long.MIN_VALUE));
        reject(NullPointerException.class,()->p.read(null,"a",clock));
        reject(NullPointerException.class,()->p.read(entries,null,clock));
        reject(NullPointerException.class,()->p.read(entries,"a",null));
        for(String blank:new String[]{""," ","\\n\\t","\\u2003"})
            reject(IllegalArgumentException.class,()->p.read(entries,blank,clock));
        check(hits[0]==0 && entries.isEmpty());
        check(p.read(entries,"absent",()->{throw new AssertionError();}).isEmpty());
        entries.put("  key  ",new Entry("  value  ",null));
        check(p.read(entries,"  key  ",()->{throw new AssertionError();}).orElseThrow().equals("  value  "));
        check(p.read(entries,"key",clock).isEmpty() && hits[0]==0);
        entries.put("ttl",new Entry("x",50L));
        check(p.read(entries,"ttl",()->49).orElseThrow().equals("x"));
        check(p.read(entries,"ttl",clock).isEmpty()&&hits[0]==1);
        // Expiry is evaluated per query, not latched: a backwards supplier can make it live again.
        check(p.read(entries,"ttl",()->49).orElseThrow().equals("x"));
        reject(IllegalArgumentException.class,()->p.read(entries,"ttl",()->-1));
        check(entries.get("ttl").equals(new Entry("x",50L)));
        entries.put("max",new Entry("M",Long.MAX_VALUE));
        check(p.read(entries,"max",()->Long.MAX_VALUE-1).isPresent());
        check(p.read(entries,"max",()->Long.MAX_VALUE).isEmpty());
        entries.put("zero",new Entry("",0L));check(p.read(entries,"zero",()->0).isEmpty());
    }
    public static void ownership() {
        var events=new ArrayList<String>();var tick=new long[]{49};var entry=new Entry("  exact  ",50L);
        var map=new HashMap<String,Entry>(){
            @Override public com.lld.learning.examples.templatemethod.Entry get(Object key){events.add("lookup");tick[0]=50;return super.get(key);}
        };map.put("k",entry);
        // Client-defined subclass overrides protected hooks in another package.
        class Probe extends ReadTemplate<String>{
            protected String onMissing(String key){events.add("missing:"+key);return "MISS";}
            protected String onFound(Entry value){events.add("found");return value.value();}
        }
        var probe=new Probe();
        check(probe.read(map,"k",()->{events.add("clock");return tick[0];}).equals("MISS"));
        check(events.equals(List.of("lookup","clock","missing:k")) && map.size()==1);
        events.clear();check(probe.read(map,"absent",()->{throw new AssertionError();}).equals("MISS"));
        check(events.equals(List.of("lookup","missing:absent")));
        events.clear();map.put("k",new Entry("  exact  ",null));
        check(probe.read(map,"k",()->{throw new AssertionError();}).equals("  exact  "));
        check(events.equals(List.of("lookup","found")));
        var sentinel=new IllegalStateException("clock failure");events.clear();map.put("k",entry);
        try{probe.read(map,"k",()->{events.add("clock");throw sentinel;});throw new AssertionError();}
        catch(IllegalStateException ex){check(ex==sentinel);}
        check(events.equals(List.of("lookup","clock"))&&map.get("k")==entry);
        var failure=new IllegalStateException("hook failure");
        var throwing=new ReadTemplate<String>(){
            protected String onMissing(String key){throw failure;}
            protected String onFound(Entry value){throw failure;}
        };
        try{throwing.read(Map.of(),"x",()->0);throw new AssertionError();}
        catch(IllegalStateException ex){check(ex==failure);}
        var stored=new Entry("fixed",null);
        try{throwing.read(Map.of("x",stored),"x",()->0);throw new AssertionError();}
        catch(IllegalStateException ex){check(ex==failure && stored.value().equals("fixed"));}
        // Invalid inputs must fail before even a side-effecting map lookup.
        var accessCount=new int[1];
        var observed=new HashMap<String,Entry>(){
            public com.lld.learning.examples.templatemethod.Entry get(Object key){
                accessCount[0]++;return super.get(key);
            }
        };
        reject(IllegalArgumentException.class,()->probe.read(observed," ",()->0));
        reject(NullPointerException.class,()->probe.read(observed,"x",null));
        check(accessCount[0]==0);
        // Immutable value remains historical after caller replaces a map entry.
        var fresh=new HashMap<String,Entry>();fresh.put("k",entry);
        String value=new RequireValue().read(fresh,"k",()->49);fresh.put("k",new Entry("other",null));
        check(value.equals("  exact  ")&&entry.value().equals("  exact  "));
    }
    public static void prediction(){
        var time=new long[]{49};
        var map=new HashMap<String,Entry>(){
            public com.lld.learning.examples.templatemethod.Entry get(Object key){time[0]=50;return super.get(key);}
        };map.put("k",new Entry("v",50L));
        check(new OptionalValue().read(map,"k",()->time[0]).isEmpty()&&map.size()==1);
        reject(NoSuchElementException.class,()->new RequireValue().read(map,"k",()->time[0]));
        check(map.size()==1);
    }
    public static List<List<Map<String,Object>>> replay() {
        var s=new ArrayList<List<Map<String,Object>>>();
        var map=new HashMap<String,Entry>();map.put("map",new Entry("  north  ",100L));
        Entry e=map.get("map");String plain=e==null||(e.expiresAt()!=null&&99>=e.expiresAt())?null:e.value();
        s.add(List.of(item("plain","Direct result","value",plain)));
        var req=new RequireValue();var opt=new OptionalValue();
        s.add(List.of(item("required","Read result","value",req.read(map,"map",()->99),"now",99,"expiresAt",100)));
        var live=opt.read(map,"map",()->99);
        s.add(List.of(item("optional","Read result","present",live.isPresent(),"value",live.orElse(null))));
        var miss=opt.read(map,"map",()->100);
        s.add(List.of(item("expired","Read result","present",miss.isPresent(),"value",miss.orElse(null),"entries",map.size())));
        String message=reject(NoSuchElementException.class,()->req.read(map,"map",()->100));
        s.add(List.of(item("rejection","Read result","message",message,"entries",map.size(),"expiresAt",map.get("map").expiresAt(),"value",map.get("map").value())));
        return s;
    }

}
""";
}
