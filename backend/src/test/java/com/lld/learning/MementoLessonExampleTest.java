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
class MementoLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Editor","History","MementoDemo")) args.add(EXAMPLES.resolve("memento/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("MementoClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("MementoClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.memento.MementoDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("memento-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("memento-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void bypass(Editor.Snapshot s) { Object x = s.lines; }","void bypass(Editor e) { e.cursor = -1; }","void bypass() { new Editor.Snapshot(null, null, 0); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("FacadeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.memento.*; public class FacadeProbe { " + member + " }");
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
import com.lld.learning.examples.memento.*;
import java.util.*;
public class MementoClient {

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
            var e = new Editor(); e.replace(List.of("kept"),1);
            for (int cursor : new int[]{Integer.MIN_VALUE,-1,2,Integer.MAX_VALUE}) {
                reject(IllegalArgumentException.class, () -> e.replace(List.of("rejected"),cursor));
                check(e.lines().equals(List.of("kept")) && e.cursor()==1);
            }
            reject(NullPointerException.class, () -> e.replace(null,0));
            reject(NullPointerException.class, () -> e.replace(Arrays.asList("ok",null),0));
            reject(IllegalArgumentException.class, () -> e.replace(Collections.nCopies(21,"x"),0));
            reject(IllegalArgumentException.class, () -> e.replace(List.of("x".repeat(81)),0));
            reject(NullPointerException.class, () -> e.insert(null));
            reject(IllegalArgumentException.class, () -> e.insert("x".repeat(81)));
            check(e.lines().equals(List.of("kept")) && e.cursor()==1);
            e.replace(Collections.nCopies(20,"x".repeat(80)),20); var full=e.lines();
            reject(IllegalStateException.class, () -> e.insert("overflow"));
            check(e.lines().equals(full) && e.cursor()==20);
            e.replace(List.of(),0); e.insert(""); check(e.lines().equals(List.of("")) && e.cursor()==1);
            e.replace(List.of("tail"),0); e.insert("head"); check(e.lines().equals(List.of("head","tail")) && e.cursor()==1);
            e.replace(List.of("\\uD83D\\uDE00".repeat(40)),1);
            reject(IllegalArgumentException.class, () -> e.insert("\\uD83D\\uDE00".repeat(41))); check(e.cursor()==1 && e.lines().size()==1);
        }
        public static void ownership() {
            var input = new ArrayList<>(List.of("  seed  ")); var e = new Editor(); e.replace(input,1);
            var saved = e.save(); var view=e.lines(); input.set(0,"aliased"); e.insert("next");
            check(view.equals(List.of("  seed  "))); reject(UnsupportedOperationException.class, () -> view.set(0,"oops"));
            e.restore(saved); check(e.lines().equals(List.of("  seed  ")) && e.cursor()==1);
            e.replace(List.of("branch"),0); e.restore(saved); check(e.lines().equals(view) && e.cursor()==1);
            var other = new Editor(); other.replace(e.lines(),e.cursor()); var before=e.lines();
            reject(IllegalArgumentException.class, () -> e.restore(other.save()));
            reject(NullPointerException.class, () -> e.restore(null));
            check(e.lines().equals(before) && e.cursor()==1 && other.lines().equals(before));
            reject(IllegalArgumentException.class, () -> other.restore(saved));
            reject(NullPointerException.class, () -> new History(null));
            var history = new History(e); history.checkpoint(); history.checkpoint(); history.checkpoint();
            reject(IllegalStateException.class, () -> history.checkpoint()); check(history.size()==3 && e.lines().equals(before));
            history.undo(); history.undo(); history.undo(); check(history.size()==0 && e.lines().equals(before));
            reject(IllegalStateException.class, () -> history.undo()); check(e.lines().equals(before) && e.cursor()==1);
            var second = new History(e); second.checkpoint(); e.insert("shared"); second.undo(); check(e.lines().equals(before));
        }
        public static void prediction() {
            var e = new Editor(); e.replace(List.of("seed"),1); var h = new History(e);
            h.checkpoint(); e.insert("next"); h.checkpoint(); e.replace(List.of("branch"),0);
            h.undo(); check(e.lines().equals(List.of("seed","next")) && e.cursor()==2 && h.size()==1);
            h.undo(); check(e.lines().equals(List.of("seed")) && e.cursor()==1 && h.size()==0);
        }
        static Map<String,Object> state(Editor e,History h,String message) {
            var value=item("editor","Editor","line0",e.lines().get(0),"lineCount",e.lines().size(),"cursor",e.cursor(),"historySize",h.size());
            if (e.lines().size()>1) value.put("line1",e.lines().get(1)); if(message!=null)value.put("message",message); return value;
        }
        public static List<List<Map<String,Object>>> replay() {
            var steps=new ArrayList<List<Map<String,Object>>>(); var p=new ArrayList<>(List.of("  seed  ")); var backup=new ArrayList<>(p); int cursor=1,old=cursor;
            p.add("later");cursor++;p=new ArrayList<>(backup);cursor=old;
            steps.add(List.of(item("plain","Direct backup","line0",p.get(0),"lineCount",p.size(),"cursor",cursor)));
            var input=new ArrayList<>(List.of("  seed  "));var e=new Editor();e.replace(input,1);var h=new History(e);
            h.checkpoint();input.set(0,"external");e.insert("next");steps.add(List.of(state(e,h,null)));
            h.checkpoint();e.replace(List.of("branch"),0);h.undo();steps.add(List.of(state(e,h,null)));
            h.undo();steps.add(List.of(state(e,h,null)));
            steps.add(List.of(state(e,h,reject(IllegalArgumentException.class, () -> e.restore(new Editor().save())))));return steps;
        }

}
        """;
}
