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

/** Executes the exact raw-imported prototype family without starting any application server. */
class PrototypeLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Card", "Style", "TextCard", "ScoreCard", "PrototypeDemo")) args.add(EXAMPLES.resolve("prototype/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("PrototypeClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("PrototypeClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void constructorsAndMutationsEnforceIndependentValueBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void polymorphicCopiesKeepRuntimeKindAndIsolateOwnedMutableState() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionPreservesCopyValuesAfterSourceEdits() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputMatchesCanonicalMain() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.prototype.PrototypeDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("prototype-output.txt")).replace("\r\n", "\n"), output.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedLabelTypeAndScalarIsReplayedFromRealObjects() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("prototype-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label").asText(), item.get("label").asText());
                assertEquals(values.get("typeLabel").asText(), item.get("typeLabel").asText());
                assertEquals(values.size() - (values.has("references") ? 3 : 2), item.get("fields").size());
                if (values.has("references")) assertEquals(values.get("references"), item.get("references"));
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
            "void bypass(TextCard p) { p.title = null; }",
            "void bypass(TextCard p) { p.style = null; }",
            "void bypass(Style s) { s.color = null; }"
    })
    void externalClientCannotReplacePrivateRootOrLeafState(String member) throws Exception {
        Path probe = scratch.resolve("PrototypeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.prototype.*; public class PrototypeProbe { " + member + " }");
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

    @Test void contractTypedClientMustRespectItsStaticApiSurface() throws Exception {
        Path probe = scratch.resolve("SurfaceProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.prototype.*; public class SurfaceProbe { void edit(Card c) { c.style(); } }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getCode().contains("cant.resolve")), diagnostics.getDiagnostics().toString());
        }
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.prototype.*;
        import java.util.*;
        public class PrototypeClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static void reject(Runnable call, String expectedMessage) {
                try { call.run(); } catch (IllegalArgumentException e) {
                    check(expectedMessage.equals(e.getMessage())); return;
                }
                throw new AssertionError("expected IllegalArgumentException");
            }
            public static void boundaries() {
                for (String bad : new String[]{null,""," ","\\t"}) {
                    reject(() -> new TextCard(bad,"blue",2), "title is required");
                    reject(() -> new ScoreCard(bad,0), "title is required");
                    var text = new TextCard("valid","blue",2); var score = new ScoreCard("valid",3);
                    reject(() -> text.rename(bad), "title is required"); reject(() -> score.rename(bad), "title is required");
                    check(text.title().equals("valid") && score.title().equals("valid"));
                    reject(() -> text.style().color(bad), "color is required");
                    check(text.style().color().equals("blue"));
                    reject(() -> new Style(bad,2), "color is required");
                }
                for (int width : new int[]{0,1,9,10}) {
                    var style = new Style("blue",width); check(style.borderWidth() == width);
                    check(style.copy().borderWidth() == width); style.borderWidth(10-width); check(style.borderWidth() == 10-width);
                }
                for (int bad : new int[]{Integer.MIN_VALUE,-1,11,Integer.MAX_VALUE}) {
                    reject(() -> new Style("blue",bad), "borderWidth must be 0..10");
                    reject(() -> new TextCard("valid","blue",bad), "borderWidth must be 0..10");
                    var style = new Style("blue",3); reject(() -> style.borderWidth(bad), "borderWidth must be 0..10");
                    check(style.borderWidth() == 3);
                }
                for (int bad : new int[]{Integer.MIN_VALUE,-1}) reject(() -> new ScoreCard("score",bad), "score must be nonnegative");
                check(new ScoreCard("zero",0).copy().score() == 0);
                var max = new ScoreCard("max",Integer.MAX_VALUE);
                try { max.increment(); throw new AssertionError(); } catch (ArithmeticException expected) { }
                check(max.score() == Integer.MAX_VALUE); check(max.copy().score() == Integer.MAX_VALUE);
            }
            public static void ownership() {
                var source = new TextCard("Other","orange",3); var alias = source;
                var shallow = source.shallowCopy(); var first = source.copy(); var second = source.copy();
                check(source == alias && source != shallow && source != first && first != second);
                check(source.style() == shallow.style());
                check(source.style() != first.style() && first.style() != second.style());
                check(source.title().equals(first.title()) && first.style().color().equals("orange") && first.style().borderWidth() == 3);
                alias.rename("Changed"); source.style().color("red"); source.style().borderWidth(4);
                check(source.title().equals("Changed")); check(shallow.title().equals("Other"));
                check(shallow.style().color().equals("red") && shallow.style().borderWidth() == 4);
                check(first.title().equals("Other") && first.style().color().equals("orange") && first.style().borderWidth() == 3);
                first.rename("Mine"); first.style().color("green"); first.style().borderWidth(0);
                check(source.title().equals("Changed") && source.style().color().equals("red") && source.style().borderWidth() == 4);
                check(second.title().equals("Other") && second.style().color().equals("orange") && second.style().borderWidth() == 3);
                shallow.style().borderWidth(8); check(source.style().borderWidth() == 8);
                var borrowed = first.style(); borrowed.color("purple"); check(first.style().color().equals("purple"));
                check(!source.equals(source.copy())); // Object identity equality, not value equality.
                Card[] prototypes = {source, new ScoreCard("Progress",12)};
                for (Card prototype : prototypes) {
                    Card result = PrototypeDemo.duplicate(prototype);
                    check(result != prototype && result.getClass() == prototype.getClass());
                    check(result.title().equals(prototype.title())); result.rename("Copy");
                    check(!prototype.title().equals("Copy"));
                }
                var points = new ScoreCard("Progress",12); points.increment();
                var pointsCopy = points.copy(); check(pointsCopy.score() == 13); pointsCopy.increment();
                check(points.score() == 13 && pointsCopy.score() == 14);
                points.increment(); check(pointsCopy.score() == 14); points.increment(); check(pointsCopy.score() == 14);
                var current = source.copy(); check(current.title().equals("Changed") && current.style().borderWidth() == 8);
                var fresh = new TextCard("fresh","white",0); check(fresh.style() != new TextCard("fresh","white",0).style());
            }
            public static void prediction() {
                var source = new TextCard("Sale","black",1); Card held = source;
                Card copied = PrototypeDemo.duplicate(held); source.rename("Ended"); copied.rename("Local");
                source.style().borderWidth(9);
                check(copied instanceof TextCard); var text = (TextCard)copied;
                check(text != source && text.title().equals("Local") && text.style().color().equals("black") && text.style().borderWidth() == 1);
            }
            static Map<String,Object> item(String label, String type, Object... values) {
                var result = new LinkedHashMap<String,Object>(); result.put("label",label); result.put("typeLabel",type);
                for (int i=0;i<values.length;i+=2) result.put((String)values[i],values[i+1]); return result;
            }
            static Map<String,Object> card(String label, TextCard c) {
                var result = item(label,"TextCard","title",c.title(),"color",c.style().color(),"borderWidth",c.style().borderWidth());
                if (label.equals("original")) result.put("references",List.of("original","alias"));
                return result;
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps = new ArrayList<List<Map<String,Object>>>();
                var original = new TextCard("Notice","blue",2); var alias = original;
                steps.add(List.of(card("original",original),item("assignment","Identity comparison","sameRoot",alias==original)));
                var shallow = original.shallowCopy(); var independent = original.copy();
                steps.add(List.of(item("shallow comparison","Identity comparison","sameRoot",shallow==original,"sameStyle",shallow.style()==original.style()),
                    item("independent comparison","Identity comparison","sameRoot",independent==original,"sameStyle",independent.style()==original.style())));
                alias.rename("Edited"); original.style().color("red"); original.style().borderWidth(4);
                steps.add(List.of(card("original",original),card("shallow",shallow),card("independent",independent)));
                shallow.style().borderWidth(6); independent.rename("Personal"); independent.style().color("green");
                steps.add(List.of(card("original",original),card("shallow",shallow),card("independent",independent)));
                var points = new ScoreCard("Points",7);
                Card textResult = PrototypeDemo.duplicate(original), scoreResult = PrototypeDemo.duplicate(points);
                var scoreCopy = points.copy(); scoreCopy.increment();
                steps.add(List.of(item("text dispatch","Copy result","runtimeType",textResult.getClass().getSimpleName(),"title",textResult.title(),"sameRoot",textResult==original),
                    item("score dispatch","Copy result","runtimeType",scoreResult.getClass().getSimpleName(),"title",scoreResult.title(),"sameRoot",scoreResult==points),
                    item("scores","Score values","originalScore",points.score(),"copiedScore",scoreCopy.score())));
                return steps;
            }
        }
        """;
}
