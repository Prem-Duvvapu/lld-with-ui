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

/** Exact displayed sources compiled separately from an independently authored client. */
class BridgeLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Renderer", "Shape", "Circle", "Rectangle", "TextRenderer", "SvgRenderer", "BridgeDemo"))
            args.add(EXAMPLES.resolve("bridge/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("BridgeClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("BridgeClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void bothShapeVariantsWorkWithBothImplementors() throws Exception { client.getMethod("combinations").invoke(null); }
    @Test void primitiveCallsForwardOnlyTheSelectedShapesGeometry() throws Exception { client.getMethod("dispatch").invoke(null); }
    @Test void constructionAndMovementEnforceBoundariesBeforeMutation() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void sharingRendererDoesNotAliasPositionAndPredictionIsIndependent() throws Exception { client.getMethod("sharingAndPrediction").invoke(null); }
    @Test void newAbstractionAndNewImplementorCompileWithoutChangingExistingTypes() throws Exception { client.getMethod("extensions").invoke(null); }

    @Test void exactCanonicalMainOutputIncludesLiteralSvgAndPreservedState() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.bridge.BridgeDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("bridge-output.txt")).replace("\r\n", "\n"), output);
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedScalarTypeLabelAndRetainedReferenceMatchesIndependentReplay() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("bridge-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                int metadata = 2;
                if (values.has("references")) {
                    assertEquals(values.get("references"), item.get("references"));
                    metadata++;
                } else assertFalse(item.has("references"));
                assertEquals(values.size() - metadata, item.get("fields").size());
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
            "void bypass(Shape s) { s.x = -1; }",
            "void bypass(Shape s, Renderer r) { s.renderer = r; }",
            "Shape bypass() { return new Shape(new TextRenderer(),0,0); }",
            "class Incomplete implements Renderer { public String circle(int x,int y,int r) { return \"x\"; } }"
    })
    void externalClientsCannotBypassStateOrOmitRequiredPrimitives(String member) throws Exception {
        Path probe = scratch.resolve("BridgeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.bridge.*; public class BridgeProbe { " + member + " }");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, manager.getJavaFileObjects(probe)).call());
            String expected = member.contains("s.") ? "private access" : member.contains("new Shape") ? "abstract" : "does not override";
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(expected)), diagnostics.getDiagnostics().toString());
        }
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.bridge.*;
        import java.util.*;
        public class BridgeClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static String reject(Runnable call) {
                try { call.run(); } catch (IllegalArgumentException e) { return e.getMessage(); }
                throw new AssertionError("expected IllegalArgumentException");
            }
            public static void combinations() {
                Shape ct = new Circle(new TextRenderer(),11,12,13);
                Shape cs = new Circle(new SvgRenderer(),11,12,13);
                Shape rt = new Rectangle(new TextRenderer(),14,15,16,17);
                Shape rs = new Rectangle(new SvgRenderer(),14,15,16,17);
                check(ct.draw().equals("circle at (11,12), radius=13"));
                check(cs.draw().equals("<circle cx=\\"11\\" cy=\\"12\\" r=\\"13\\" />"));
                check(rt.draw().equals("rectangle at (14,15), width=16, height=17"));
                check(rs.draw().equals("<rect x=\\"14\\" y=\\"15\\" width=\\"16\\" height=\\"17\\" />"));
            }
            static final class ProbeRenderer implements Renderer {
                final List<String> calls = new ArrayList<>();
                public String circle(int x,int y,int r) { calls.add("C:"+x+":"+y+":"+r); return "circle-result"; }
                public String rectangle(int x,int y,int w,int h) { calls.add("R:"+x+":"+y+":"+w+":"+h); return "rectangle-result"; }
            }
            public static void dispatch() {
                var renderer = new ProbeRenderer();
                Shape circle = new Circle(renderer,0,1,2);
                Shape rectangle = new Rectangle(renderer,3,4,5,6);
                check(renderer.calls.isEmpty());
                check(circle.draw().equals("circle-result")); check(rectangle.draw().equals("rectangle-result"));
                circle.moveTo(7,8); check(circle.draw().equals("circle-result"));
                check(renderer.calls.equals(List.of("C:0:1:2","R:3:4:5:6","C:7:8:2")));
            }
            public static void boundaries() {
                Renderer renderer = new TextRenderer();
                for (int invalid : new int[]{-1,Integer.MIN_VALUE}) {
                    reject(() -> new Circle(renderer,invalid,0,1));
                    reject(() -> new Circle(renderer,0,invalid,1));
                    reject(() -> new Rectangle(renderer,invalid,0,1,1));
                    reject(() -> new Rectangle(renderer,0,invalid,1,1));
                }
                for (int invalid : new int[]{0,-1,Integer.MIN_VALUE}) {
                    check(reject(() -> new Circle(renderer,0,0,invalid)).equals("radius must be positive"));
                    check(reject(() -> new Rectangle(renderer,0,0,invalid,1)).equals("dimensions must be positive"));
                    reject(() -> new Rectangle(renderer,0,0,1,invalid));
                }
                for (Runnable call : List.<Runnable>of(() -> new Circle(null,0,0,1),() -> new Rectangle(null,0,0,1,1))) {
                    boolean rejected=false;
                    try { call.run(); } catch (NullPointerException e) { check(e.getMessage().equals("renderer is required")); rejected=true; }
                    check(rejected);
                }
                var c = new Circle(renderer,0,0,1); check(c.x()==0 && c.y()==0 && c.radius()==1);
                var r = new Rectangle(renderer,0,0,1,1); check(r.width()==1 && r.height()==1);
                for (Shape shape : List.of(c,r)) {
                    shape.moveTo(4,5);
                    for (int[] bad : new int[][]{{9,-1},{-1,9},{-1,-1}}) {
                        check(reject(() -> shape.moveTo(bad[0],bad[1])).equals("coordinates must be nonnegative"));
                        check(shape.x()==4 && shape.y()==5);
                    }
                    shape.moveTo(0,0); check(shape.x()==0 && shape.y()==0);
                    shape.moveTo(Integer.MAX_VALUE,Integer.MAX_VALUE);
                    check(shape.x()==Integer.MAX_VALUE && shape.y()==Integer.MAX_VALUE);
                }
                check(new Circle(renderer,Integer.MAX_VALUE,0,Integer.MAX_VALUE).draw()
                    .equals("circle at (2147483647,0), radius=2147483647"));
                check(new Rectangle(renderer,0,0,Integer.MAX_VALUE,Integer.MAX_VALUE).width()==Integer.MAX_VALUE);
            }
            public static void sharingAndPrediction() {
                Renderer shared = new TextRenderer();
                var c = new Circle(shared,1,2,3); var r = new Rectangle(shared,4,5,6,7);
                c.moveTo(8,9); reject(() -> c.moveTo(20,-1));
                check(c.draw().equals("circle at (8,9), radius=3"));
                check(r.draw().equals("rectangle at (4,5), width=6, height=7"));
                r.moveTo(0,0); check(c.x()==8 && c.y()==9 && c.radius()==3);
                check(c.draw().equals("circle at (8,9), radius=3"));
                check(r.draw().equals("rectangle at (0,0), width=6, height=7"));
            }
            // Independent abstraction extension, using only the existing primitive vocabulary.
            static final class Ring extends Shape {
                private final int outer;
                private final int inner;
                Ring(Renderer renderer,int x,int y,int outer,int inner) {
                    super(renderer,x,y);
                    if (inner<=0 || outer<=inner) throw new IllegalArgumentException("invalid ring");
                    this.outer=outer; this.inner=inner;
                }
                public String draw() { return renderer().circle(x(),y(),outer)+" | "+renderer().circle(x(),y(),inner); }
            }
            // Independent implementor extension, with no dependencies on any concrete Shape.
            static final class CompactRenderer implements Renderer {
                public String circle(int x,int y,int r) { return "C("+x+","+y+","+r+")"; }
                public String rectangle(int x,int y,int w,int h) { return "R("+x+","+y+","+w+","+h+")"; }
            }
            public static void extensions() {
                check(new Ring(new TextRenderer(),2,3,5,1).draw()
                    .equals("circle at (2,3), radius=5 | circle at (2,3), radius=1"));
                check(new Ring(new SvgRenderer(),2,3,5,1).draw()
                    .equals("<circle cx=\\"2\\" cy=\\"3\\" r=\\"5\\" /> | <circle cx=\\"2\\" cy=\\"3\\" r=\\"1\\" />"));
                Renderer compact=new CompactRenderer();
                check(new Circle(compact,0,1,2).draw().equals("C(0,1,2)"));
                check(new Rectangle(compact,3,4,5,6).draw().equals("R(3,4,5,6)"));
                Shape ring=new Ring(compact,2,3,5,1); ring.moveTo(7,8);
                check(ring.draw().equals("C(7,8,5) | C(7,8,1)"));
                reject(() -> new Ring(compact,0,0,2,2));
                reject(() -> new Ring(compact,0,0,2,0));
            }
            static Map<String,Object> item(String label,String type,Object... values) {
                var map=new LinkedHashMap<String,Object>(); map.put("label",label); map.put("typeLabel",type);
                for (int i=0;i<values.length;i+=2) map.put((String)values[i],values[i+1]); return map;
            }
            static Map<String,Object> shape(String label,Shape shape,Renderer text,Renderer svg) throws Exception {
                var map=item(label,shape.getClass().getSimpleName(),"x",shape.x(),"y",shape.y());
                if (shape instanceof Circle c) map.put("radius",c.radius());
                if (shape instanceof Rectangle r) { map.put("width",r.width()); map.put("height",r.height()); }
                map.put("draw",shape.draw());
                // Test-only reflection checks the actual retained link, not a parallel expected registry.
                var field=Shape.class.getDeclaredField("renderer"); field.setAccessible(true);
                Object actual=field.get(shape); check(actual==text || actual==svg);
                map.put("references",List.of(actual==text ? "text : TextRenderer" : "svg : SvgRenderer"));
                return map;
            }
            public static List<List<Map<String,Object>>> replay() throws Exception {
                Renderer text=new TextRenderer(), svg=new SvgRenderer();
                var ct=new Circle(text,2,3,4); var cs=new Circle(svg,2,3,4);
                var rt=new Rectangle(text,5,6,7,8); var rs=new Rectangle(svg,5,6,7,8);
                var steps=new ArrayList<List<Map<String,Object>>>();
                int x=2,y=3,radius=4;
                String plain="circle at ("+x+","+y+"), radius="+radius;
                steps.add(List.of(item("plain call","Direct result","draw",plain),shape("circleText",ct,text,svg)));
                steps.add(List.of(shape("circleSvg",cs,text,svg)));
                steps.add(List.of(shape("rectangleText",rt,text,svg)));
                steps.add(List.of(shape("rectangleSvg",rs,text,svg)));
                ct.moveTo(9,10); String rejection=reject(() -> ct.moveTo(20,-1));
                steps.add(List.of(shape("circleText",ct,text,svg),shape("rectangleText",rt,text,svg),
                    item("rejected move","Movement result","rejection",rejection)));
                return steps;
            }
        }
        """;
}
