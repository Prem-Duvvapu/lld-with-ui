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
class FlyweightLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("GlyphStyle","Placement","StylePool","PositionedGlyph","FlyweightDemo")) args.add(EXAMPLES.resolve("flyweight/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("FlyweightClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("FlyweightClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.flyweight.FlyweightDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("flyweight-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("flyweight-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(GlyphStyle s) { s.font = \"changed\"; }","void bypass(Placement p) { p.x = 99; }","void bypass(StylePool p) { p.styles.clear(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("FlyweightProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.flyweight.*; public class FlyweightProbe { " + member + " }");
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

        import com.lld.learning.examples.flyweight.*;
        import java.util.*;
        public class FlyweightClient {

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
                var pool = new StylePool();
                for (String bad : new String[]{null,""," ","\\t"}) {
                    reject(IllegalArgumentException.class, () -> new GlyphStyle(bad,12,false));
                    reject(IllegalArgumentException.class, () -> pool.get(bad,12,false)); check(pool.size()==0);
                }
                for (int bad : new int[]{Integer.MIN_VALUE,-1,0,73,Integer.MAX_VALUE}) {
                    reject(IllegalArgumentException.class, () -> pool.get("Other",bad,false)); check(pool.size()==0);
                }
                check(pool.get("Edge",1,false).size()==1); check(pool.get("Edge",72,false).size()==72); check(pool.size()==2);
                for (char bad : new char[]{0,'@','[','a','é'}) reject(IllegalArgumentException.class, () -> new Placement(bad,0,0));
                for (int bad : new int[]{Integer.MIN_VALUE,-1,1001,Integer.MAX_VALUE}) {
                    reject(IllegalArgumentException.class, () -> new Placement('A',bad,0));
                    reject(IllegalArgumentException.class, () -> new Placement('A',0,bad));
                }
                var style=pool.get("Edge",1,false);
                check(style.render(new Placement('A',0,1000)).equals("A@0,1000 Edge:1:false"));
                check(style.render(new Placement('Z',1000,0)).equals("Z@1000,0 Edge:1:false"));
                reject(NullPointerException.class, () -> style.render(null));
                reject(NullPointerException.class, () -> new PositionedGlyph(null,new Placement('A',0,0)));
                reject(NullPointerException.class, () -> new PositionedGlyph(style,null));
                int before=pool.size(); reject(IllegalArgumentException.class, () -> pool.get("Edge",0,true)); check(pool.size()==before);
            }
            public static void ownership() {
                var pool=new StylePool(); var a=pool.get("Serif",17,false);
                var equal=pool.get(new String("Serif"),17,false); check(a==equal && pool.size()==1);
                check(a!=pool.get("Sans",17,false)); check(a!=pool.get("Serif",18,false)); check(a!=pool.get("Serif",17,true));
                check(pool.size()==4); check(a==pool.get("Serif",17,false));
                check(a!=pool.get("serif",17,false));
                var spaced=pool.get(" Serif ",17,false); check(a!=spaced && spaced.font().equals(" Serif "));
                check(spaced.render(new Placement('Q',1,2)).equals("Q@1,2  Serif :17:false"));
                var first=new PositionedGlyph(a,new Placement('Q',3,4));
                var second=new PositionedGlyph(equal,new Placement('R',8,9));
                var moved=new PositionedGlyph(first.style(),new Placement('Q',50,60));
                check(first.style()==second.style() && first.style()==moved.style());
                check(first.position()!=second.position() && first.position()!=moved.position());
                check(first.render().equals("Q@3,4 Serif:17:false")); check(second.render().equals("R@8,9 Serif:17:false"));
                check(moved.render().equals("Q@50,60 Serif:17:false")); check(first.position().x()==3 && second.position().x()==8);
                var borrowed=first.style(); check(borrowed==a);
                var direct=new GlyphStyle("Serif",17,false); check(direct.equals(a) && direct!=a);
                check(direct.hashCode()==a.hashCode());
                var other=new StylePool().get("Serif",17,false); check(other.equals(a) && other!=a);
                var independent=new StylePool(); independent.get("new",10,true); check(pool.size()==6);
                // Local retained map count, not a heap-size or lifetime-timing claim.
                check(independent.size()==1);
            }
            public static void prediction() {
                var pool=new StylePool(); var style=pool.get("Mono",12,false);
                var a=new PositionedGlyph(style,new Placement('A',0,0));
                var b=new PositionedGlyph(pool.get("Mono",12,false),new Placement('B',10,0));
                var moved=new PositionedGlyph(style,new Placement('A',20,5));
                var bold=pool.get("Mono",12,true);
                check(a.position().x()==0 && b.position().x()==10 && moved.position().x()==20);
                check(a.style()==b.style() && bold!=style && !style.bold() && bold.bold() && pool.size()==2);
            }
            static Map<String,Object> glyph(String label,PositionedGlyph p) {
                return item(label,"PositionedGlyph","glyph",String.valueOf(p.position().glyph()),"x",p.position().x(),"y",p.position().y(),
                    "font",p.style().font(),"size",p.style().size(),"bold",p.style().bold());
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps=new ArrayList<List<Map<String,Object>>>(); var pool=new StylePool();
                var first=new PositionedGlyph(pool.get("Mono",12,false),new Placement('A',0,0));
                var second=new PositionedGlyph(pool.get(new String("Mono"),12,false),new Placement('B',10,0));
                steps.add(List.of(item("sharing","Identity comparison","sameStyle",first.style()==second.style(),"poolSize",pool.size())));
                steps.add(List.of(glyph("first",first),glyph("second",second)));
                var moved=new PositionedGlyph(first.style(),new Placement('A',20,5));
                steps.add(List.of(glyph("moved",moved),glyph("first",first)));
                var bold=pool.get("Mono",12,true); var boldItem=item("bold style","Pool result","sameAsFirst",bold==first.style(),"poolSize",pool.size());
                String message=reject(IllegalArgumentException.class, () -> pool.get("Mono",0,false));
                steps.add(List.of(boldItem,item("invalid style","Pool result","message",message,"poolSize",pool.size())));
                var other=new StylePool().get("Mono",12,false);
                steps.add(List.of(item("other pool","Identity comparison","sameStyle",other==first.style(),"equalValue",other.equals(first.style())))); return steps;
            }
        }

        """;
}
