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
class MediatorLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("FormMediator","MediatorDemo","PlainForm","ReviewForm","SubmitButton","TextField")) args.add(EXAMPLES.resolve("mediator/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("MediatorClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("MediatorClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.mediator.MediatorDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("mediator-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("mediator-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(TextField f) { f.display(\"x\"); }","void bypass(SubmitButton b) { b.enable(true); }","void bypass(ReviewForm f) { f.lastSubmitted = \"x\"; }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("FacadeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.mediator.*; public class FacadeProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && (d.getMessage(Locale.ROOT).contains("private access") || d.getMessage(Locale.ROOT).contains("cannot be accessed") || d.getMessage(Locale.ROOT).contains("protected access"))), diagnostics.getDiagnostics().toString());
        }
    }

    private static final String CLIENT = """
import com.lld.learning.examples.mediator.*;
import java.util.*;
public class MediatorClient {

        static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
        static <T extends Throwable> String reject(Class<T> kind, Runnable call) {
            try { call.run(); } catch (Throwable e) { if (!kind.isInstance(e)) throw new AssertionError(e); return e.getMessage(); }
            throw new AssertionError("expected " + kind.getSimpleName());
        }
        static Map<String,Object> item(String label, String type, Object... fields) {
            var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
            for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
        }

        public static void boundaries() {
            var form = new ReviewForm(); form.field().edit("kept");
            for (String value : new String[]{"x".repeat(81), "x".repeat(5000)}) {
                reject(IllegalArgumentException.class, () -> form.field().edit(value));
                check(form.field().text().equals("kept") && form.button().enabled() && form.lastSubmitted()==null);
            }
            reject(NullPointerException.class, () -> form.field().edit(null));
            check(form.field().text().equals("kept") && form.button().enabled());
            form.field().edit("x".repeat(80)); form.button().click(); check(form.lastSubmitted().length()==80);
            for (String blank : new String[]{"", " ", "\\t\\n", "\\u2003"}) {
                form.field().edit(blank); check(form.field().text().equals(blank) && !form.button().enabled());
                reject(IllegalStateException.class, () -> form.button().click()); check(form.lastSubmitted().length()==80);
            }
            form.field().edit("\\uD83D\\uDE00".repeat(40)); check(form.button().enabled());
            reject(IllegalArgumentException.class, () -> form.field().edit("\\uD83D\\uDE00".repeat(41)));
            check(form.field().text().length()==80);
            reject(NullPointerException.class, () -> new TextField(null));
            reject(NullPointerException.class, () -> new SubmitButton(null));
        }
        public static void ownership() {
            var a = new ReviewForm(); var b = new ReviewForm(); a.field().edit(" A "); b.field().edit("B");
            check(reject(IllegalArgumentException.class, () -> a.changed(b.field(), null)).equals("foreign field"));
            reject(IllegalArgumentException.class, () -> a.changed(null,"oops"));
            reject(IllegalArgumentException.class, () -> a.clicked(b.button()));
            reject(IllegalArgumentException.class, () -> a.clicked(null));
            reject(IllegalArgumentException.class, () -> new TextField(a).edit("oops"));
            reject(IllegalArgumentException.class, () -> new SubmitButton(a).click());
            check(a.field().text().equals(" A ") && b.field().text().equals("B"));
            a.button().click(); check(a.lastSubmitted().equals(" A ") && b.lastSubmitted()==null && b.button().enabled());
            b.button().click(); check(b.lastSubmitted().equals("B") && a.lastSubmitted().equals(" A "));
            final Object[] seen = new Object[3];
            FormMediator recorder = new FormMediator() {
                public void changed(TextField sender,String text) { seen[0]=sender; seen[1]=text; }
                public void clicked(SubmitButton sender) { seen[2]=sender; }
            };
            var field = new TextField(recorder); var button = new SubmitButton(recorder);
            field.edit("event"); button.click();
            check(seen[0]==field && seen[1].equals("event") && seen[2]==button);
            check(field.text().equals("") && !button.enabled()); // Peer delegates; recorder chooses no update.
        }
        public static void prediction() {
            var f = new ReviewForm(); var direct = new PlainForm();
            for (String text : new String[]{"  note  ","two", "  ","last"}) {
                f.field().edit(text); direct.field.edit(text);
                check(f.field().text().equals(direct.field.text()) && f.button().enabled()==direct.button.enabled());
                if (f.button().enabled()) { f.button().click(); direct.button.click(); }
                else { reject(IllegalStateException.class, () -> f.button().click()); reject(IllegalStateException.class, () -> direct.button.click()); }
                check(Objects.equals(f.lastSubmitted(), direct.button.lastSubmitted()));
            }
            f.field().edit("  note  "); reject(IllegalArgumentException.class, () -> new TextField(f).edit("replacement"));
            f.button().click(); reject(IllegalStateException.class, () -> f.button().click());
            check(f.lastSubmitted().equals("  note  ") && f.field().text().isEmpty() && !f.button().enabled());
        }
        static Map<String,Object> state(ReviewForm f, String message) {
            return message==null ? item("form","ReviewForm","text",f.field().text(),"enabled",f.button().enabled(),"lastSubmitted",f.lastSubmitted())
                : item("form","ReviewForm","message",message,"text",f.field().text(),"enabled",f.button().enabled(),"lastSubmitted",f.lastSubmitted());
        }
        public static List<List<Map<String,Object>>> replay() {
            var steps = new ArrayList<List<Map<String,Object>>>(); var p = new PlainForm(); p.field.edit("  draft  "); p.button.click();
            steps.add(List.of(item("plain","PlainForm","lastSubmitted",p.button.lastSubmitted(),"enabled",p.button.enabled())));
            var f = new ReviewForm(); f.field().edit("  draft  "); steps.add(List.of(state(f,null)));
            steps.add(List.of(state(f,reject(IllegalArgumentException.class, () -> new TextField(f).edit("intruder")))));
            f.button().click(); steps.add(List.of(state(f,null)));
            steps.add(List.of(state(f,reject(IllegalStateException.class, () -> f.button().click())))); return steps;
        }

}
        """;
}
