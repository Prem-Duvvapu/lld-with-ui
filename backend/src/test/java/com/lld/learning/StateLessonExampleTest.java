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
class StateLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("PublicationState","DraftState","ScheduledState","PublishedState","Publication","StateDemo")) args.add(EXAMPLES.resolve("state/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("StateClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("StateClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.state.StateDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("state-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("state-snapshots.json").toFile());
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

    @ParameterizedTest @ValueSource(strings = {"public class BoundaryProbe { void f(Publication p) { p.state=null; } }","public class BoundaryProbe { void f(Publication p) { p.title=null; } }","public class BoundaryProbe { com.lld.learning.examples.state.PublicationState state; }","public class BoundaryProbe { Object f() { return new com.lld.learning.examples.state.DraftState(); } }","public class BoundaryProbe { void f(Publication p) { p.replaceTitle(null); } }"})
    void externalCompilerEnforcesAuthoredBoundaries(String body) throws Exception {
        Path probe = scratch.resolve("BoundaryProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.state.*; " + body);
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

    @Test void actualStateDescriptorsAndElevatorGuardHaveBoundedDistinctPolicies() {
        var idle=com.lld.atm.state.SessionStates.of(com.lld.atm.model.ATMState.IDLE);
        assertEquals(java.util.Set.of(com.lld.atm.model.ATMState.CARD_INSERTED,com.lld.atm.model.ATMState.CARD_BLOCKED),idle.allowedNext());
        assertFalse(idle.canTransitionTo(com.lld.atm.model.ATMState.AUTHENTICATED));
        assertFalse(idle.canTransitionTo(com.lld.atm.model.ATMState.IDLE));
        for(var value:com.lld.atm.model.ATMState.values()) assertEquals(value,com.lld.atm.state.SessionStates.of(value).getStatus());
        var e=new com.lld.elevator.model.Elevator(1L,"lesson",8,1);
        e.transitionTo(com.lld.elevator.model.ElevatorState.MOVING_UP);
        assertThrows(com.lld.elevator.exception.IllegalElevatorStateTransitionException.class,
            ()->e.transitionTo(com.lld.elevator.model.ElevatorState.IDLE));
        assertEquals(com.lld.elevator.model.ElevatorState.MOVING_UP,e.getState());
        e.transitionTo(com.lld.elevator.model.ElevatorState.MOVING_UP); // identity is a legal no-op here
        e.transitionTo(com.lld.elevator.model.ElevatorState.DOOR_OPEN);
        e.transitionTo(com.lld.elevator.model.ElevatorState.MAINTENANCE);
        assertThrows(com.lld.elevator.exception.IllegalElevatorStateTransitionException.class,
            ()->e.transitionTo(com.lld.elevator.model.ElevatorState.MOVING_DOWN));
        assertEquals(com.lld.elevator.model.ElevatorState.MAINTENANCE,e.getState());
        e.transitionTo(com.lld.elevator.model.ElevatorState.IDLE);
        assertEquals(com.lld.elevator.model.ElevatorState.IDLE,e.getState());
    }

    private static final String CLIENT = """
import com.lld.learning.examples.state.*;
import java.util.*;
import java.util.function.*;
public class StateClient {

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

    static void unchanged(Publication p,String phase,String title,Runnable action) {
        reject(IllegalStateException.class,action);check(p.phase().equals(phase) && p.title().equals(title));
    }
    public static void boundaries() {
        reject(NullPointerException.class, () -> new Publication(null));
        for(String blank: new String[]{""," ","\\n\\t","\\u2003"}) {
            reject(IllegalArgumentException.class,()->new Publication(blank));
            var p=new Publication("original");
            reject(IllegalArgumentException.class,()->p.edit(blank));check(p.title().equals("original")&&p.phase().equals("DRAFT"));
        }
        var p=new Publication("  \\uD83D\\uDDFA  ");check(p.title().equals("  \\uD83D\\uDDFA  "));
        reject(NullPointerException.class,()->p.edit(null));check(p.title().equals("  \\uD83D\\uDDFA  "));
        String longTitle="x".repeat(10000);p.edit(longTitle);check(p.title().equals(longTitle));
        p.schedule();
        check(reject(IllegalStateException.class,()->p.edit(null)).equals("edit rejected in SCHEDULED"));
        check(p.title().equals(longTitle)&&p.phase().equals("SCHEDULED"));
    }
    public static void ownership() {
        // Complete matrix: four events in each of the three phases.
        var draft=new Publication("A");unchanged(draft,"DRAFT","A",draft::publish);
        unchanged(draft,"DRAFT","A",draft::cancel);draft.edit("B");check(draft.phase().equals("DRAFT"));
        draft.schedule();check(draft.phase().equals("SCHEDULED"));
        unchanged(draft,"SCHEDULED","B",()->draft.edit("bad"));
        unchanged(draft,"SCHEDULED","B",draft::schedule);draft.cancel();check(draft.phase().equals("DRAFT"));
        draft.schedule();draft.publish();check(draft.phase().equals("PUBLISHED"));
        unchanged(draft,"PUBLISHED","B",()->draft.edit("bad"));
        unchanged(draft,"PUBLISHED","B",draft::schedule);
        unchanged(draft,"PUBLISHED","B",draft::cancel);
        unchanged(draft,"PUBLISHED","B",draft::publish);
        var second=new Publication("C");second.schedule();second.cancel();second.edit("D");
        check(draft.phase().equals("PUBLISHED")&&draft.title().equals("B")&&second.title().equals("D"));
    }
    public static void prediction() {
        var p=new Publication("Atlas");p.schedule();
        String error=reject(IllegalStateException.class,()->p.edit(null));
        check(error.equals("edit rejected in SCHEDULED"));p.cancel();p.edit("  Dusk  ");
        check(p.phase().equals("DRAFT")&&p.title().equals("  Dusk  "));
    }
    static Map<String,Object> story(Publication p) {return item("story","Publication","phase",p.phase(),"title",p.title());}
    public static List<List<Map<String,Object>>> replay() {
        var s=new ArrayList<List<Map<String,Object>>>();
        String plain="DRAFT";if(!plain.equals("DRAFT"))throw new AssertionError();plain="SCHEDULED";
        s.add(List.of(item("plain","Direct result","phase",plain)));
        var p=new Publication("  Map room  ");p.schedule();s.add(List.of(story(p)));
        String message=reject(IllegalStateException.class,()->p.edit("Changed"));
        s.add(List.of(item("rejection","Event result","message",message,"phase",p.phase(),"title",p.title())));
        p.cancel();p.edit("Evening map");s.add(List.of(story(p)));p.schedule();p.publish();s.add(List.of(story(p)));
        return s;
    }

}
""";
}
