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
class CommandLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("UndoableCommand","Cursor","ShiftCommand","CommandHistory","CommandDemo")) args.add(EXAMPLES.resolve("command/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("CommandClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("CommandClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.command.CommandDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("command-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("command-snapshots.json").toFile());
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

    @ParameterizedTest @ValueSource(strings = {"public class BoundaryProbe { void f(Cursor c) { c.position=4; } }","public class BoundaryProbe { void f(Cursor c,ShiftCommand s) { c.restore(s,9); } }","public class BoundaryProbe { void f(CommandHistory h) { h.history.clear(); } }","public class BoundaryProbe extends ShiftCommand { BoundaryProbe(Cursor c){super(c,1);} }"})
    void externalCompilerEnforcesAuthoredBoundaries(String body) throws Exception {
        Path probe = scratch.resolve("BoundaryProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.command.*; " + body);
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

    @Test void actualServiceRetainsBoardTurnAndHistoryOnRejectedCommandThenUndoesNewest() {
        var service=new com.lld.tictactoe.service.TicTacToeService(new com.lld.tictactoe.repository.GameRepository());
        var game=service.createGame("A","B");String id=game.getId();
        service.makeMove(id,0,0,"A");service.makeMove(id,1,1,"B");
        String[][] before=game.getBoard();var turn=game.getCurrentTurn();int count=game.getMoveCount();
        var moves=new ArrayList<>(game.getMoveHistory());
        assertThrows(com.lld.tictactoe.exception.CellOccupiedException.class,()->service.makeMove(id,0,0,"A"));
        assertArrayEquals(before[0],game.getBoard()[0]);assertArrayEquals(before[1],game.getBoard()[1]);
        assertSame(turn,game.getCurrentTurn());assertEquals(count,game.getMoveCount());assertEquals(moves,game.getMoveHistory());
        service.undoLastMove(id);
        assertEquals("X",game.getBoard()[0][0]);assertTrue(game.getBoardObj().isCellEmpty(1,1));
        assertEquals("B",game.getCurrentTurn().getName());assertEquals(1,game.getMoveCount());assertEquals(1,game.getMoveHistory().size());
        service.undoLastMove(id);assertEquals(0,game.getMoveCount());assertEquals("A",game.getCurrentTurn().getName());
    }

    private static final String CLIENT = """
import com.lld.learning.examples.command.*;
import java.util.*;
import java.util.function.*;
public class CommandClient {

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
        reject(NullPointerException.class, () -> new ShiftCommand(null,1));
        var c=new Cursor(0); var h=new CommandHistory();
        reject(IllegalArgumentException.class, () -> new ShiftCommand(c,0));
        reject(NullPointerException.class, () -> h.submit(null));
        check(c.position()==0 && h.size()==0 && !h.undo());
        // Negating MIN_VALUE would overflow; restoring the saved scalar is correct.
        var min=new ShiftCommand(c,Integer.MIN_VALUE); h.submit(min);
        check(c.position()==Integer.MIN_VALUE && min.active());
        var overflow=new ShiftCommand(c,-1);
        reject(ArithmeticException.class, () -> h.submit(overflow));
        check(c.position()==Integer.MIN_VALUE && h.size()==1 && !overflow.active());
        h.undo(); check(c.position()==0 && !min.active() && h.size()==0);
        reject(IllegalStateException.class, min::execute);
        reject(IllegalStateException.class, min::undo);
        h.submit(overflow); check(c.position()==-1); h.undo(); check(c.position()==0);
        var max=new Cursor(Integer.MAX_VALUE); var hm=new CommandHistory();
        var plus=new ShiftCommand(max,1);
        reject(ArithmeticException.class, () -> hm.submit(plus));
        check(max.position()==Integer.MAX_VALUE && hm.size()==0 && !plus.active());
        var minus=new ShiftCommand(max,-Integer.MAX_VALUE); hm.submit(minus);
        check(max.position()==0); hm.undo(); check(max.position()==Integer.MAX_VALUE);
    }
    public static void ownership() {
        var c=new Cursor(20);var a=new CommandHistory();var b=new CommandHistory();
        var first=new ShiftCommand(c,3);var second=new ShiftCommand(c,-3);
        a.submit(first);b.submit(second);check(c.position()==20);
        reject(IllegalStateException.class, a::undo); // Identity order, not coincidentally equal value.
        check(a.size()==1 && b.size()==1 && first.active() && second.active() && c.position()==20);
        b.undo();check(c.position()==23 && !second.active());a.undo();check(c.position()==20);
        reject(IllegalStateException.class, () -> b.submit(first));check(b.size()==0);
        var other=new Cursor(20);var ho=new CommandHistory();ho.submit(new ShiftCommand(other,8));
        check(c.position()==20 && other.position()==28);
        // External implementations dispatch through the invoker. Refusal must preserve their state.
        class Custom implements UndoableCommand {
            int state; boolean rejectUndo=true;
            public void execute(){state=7;}
            public void undo(){if(rejectUndo)throw new IllegalStateException("hold");state=0;}
        }
        var custom=new Custom();a.submit(custom);reject(IllegalStateException.class,a::undo);
        check(a.size()==1 && custom.state==7);custom.rejectUndo=false;a.undo();check(custom.state==0);
    }
    public static void prediction() {
        var c=new Cursor(5);var h=new CommandHistory();h.submit(new ShiftCommand(c,7));
        reject(ArithmeticException.class,()->h.submit(new ShiftCommand(c,Integer.MAX_VALUE)));
        h.submit(new ShiftCommand(c,-2));h.undo();check(c.position()==12 && h.size()==1);
        h.undo();check(c.position()==5 && !h.undo());
    }
    public static List<List<Map<String,Object>>> replay() {
        var s=new ArrayList<List<Map<String,Object>>>();
        int plain=10,before=plain;plain=Math.addExact(plain,4);int shifted=plain;plain=before;
        s.add(List.of(item("plain","Direct result","shifted",shifted,"restored",plain)));
        var c=new Cursor(10);var h=new CommandHistory();var first=new ShiftCommand(c,4);h.submit(first);
        s.add(List.of(item("cursor","Cursor","position",c.position()),item("history","CommandHistory","size",h.size())));
        h.submit(new ShiftCommand(c,-3));
        s.add(List.of(item("cursor","Cursor","position",c.position()),item("history","CommandHistory","size",h.size())));
        String message=reject(IllegalStateException.class,first::undo);
        s.add(List.of(item("rejection","Undo result","message",message,"position",c.position(),"history",h.size(),"firstActive",first.active())));
        h.undo();var newest=item("after newest","Undo result","position",c.position(),"history",h.size());
        h.undo();s.add(List.of(newest,item("after oldest","Undo result","position",c.position(),"history",h.size(),"firstActive",first.active())));
        return s;
    }

}
""";
}
