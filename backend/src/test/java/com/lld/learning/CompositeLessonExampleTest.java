package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.featureflag.condition.*;
import com.lld.featureflag.controller.FeatureFlagController;
import com.lld.featureflag.exception.InvalidRuleException;
import com.lld.featureflag.model.UserContext;
import com.lld.featureflag.repository.FeatureFlagRepository;
import com.lld.featureflag.service.FeatureFlagService;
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
import java.util.Map;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Compiles exactly the four raw-imported Java files and a separately authored client. */
class CompositeLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileDisplayedSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("WorkItem", "Task", "TaskGroup", "CompositeDemo"))
            args.add(EXAMPLES.resolve("composite/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("CompositeClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("CompositeClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentLeavesAndEmptyGroupsRespectValueBoundaries() throws Exception { client.getMethod("values").invoke(null); }
    @Test void recursiveQueriesKeepOrderingAndSignificantWhitespace() throws Exception { client.getMethod("recursion").invoke(null); }
    @Test void sharedNodesCountAtEveryPositionAndMembershipCopiesAreShallow() throws Exception { client.getMethod("aliases").invoke(null); }
    @Test void selfAncestorAndLongerCycleEditsRejectBeforeMutation() throws Exception { client.getMethod("cycles").invoke(null); }
    @Test void checkedOverflowDoesNotCorruptGraphOrLaterQueries() throws Exception { client.getMethod("overflow").invoke(null); }
    @Test void independentPredictionMatchesDocumentedSnapshotDepth() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputMatchesCanonicalMain() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.composite.CompositeDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("composite-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void independentlyReplaysEveryRecordedLabelTypeAndNamedScalar() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode snapshots = JSON.readTree(EXAMPLES.resolve("composite-snapshots.json").toFile());
        assertEquals(5, snapshots.size()); assertEquals(snapshots.size(), actual.size());
        for (int step = 0; step < snapshots.size(); step++) {
            JsonNode items = snapshots.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), measured = actual.get(step).get(n);
                assertEquals(measured.get("label"), item.get("label"));
                assertEquals(measured.get("typeLabel"), item.get("typeLabel"));
                assertEquals(measured.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (var field : item.get("fields")) {
                    assertTrue(names.add(field.get("name").asText()));
                    assertTrue(field.get("value").isValueNode());
                    assertEquals(measured.get(field.get("name").asText()), field.get("value"), "step " + step + ": " + field);
                }
            }
        }
    }

    @ParameterizedTest @ValueSource(strings = {
            "void bypass(Task task) { task.duration = -1; }",
            "void bypass(TaskGroup group) { group.children.clear(); }",
            "void bypass(WorkItem item) { item.add(new Task(\"x\", 1)); }",
            "static final class Opaque implements WorkItem { public int minutes(){return 1;} public String outline(){return \"x\";} }"
    })
    void clientCannotBypassPrivateStateOrIntroduceOpaqueComposite(String member) throws Exception {
        Path probe = scratch.resolve("CompositeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.composite.*; public class CompositeProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR));
            String message = diagnostics.getDiagnostics().toString();
            assertTrue(message.contains(member.contains("Opaque") ? "sealed" : member.contains("item.add") ? "cannot find symbol" : "private access"), message);
        }
    }

    @Test void realControllerBuildsAndReplacesConditionTreesWithoutEditingRetainedRoot() {
        var service = new FeatureFlagService(new FeatureFlagRepository());
        var controller = new FeatureFlagController(service);
        controller.createFlag(Map.of("key", "lesson", "description", "bounded Composite evidence"));
        var dto = node("AND", null, null, List.of(
                node("OR", null, null, List.of(node("COUNTRY", "IN", null, null), node("COUNTRY", "US", null, null))),
                node("NOT", null, null, List.of(node("ATTRIBUTE", "blocked", "plan", null)))));
        controller.updateRules("lesson", dto);
        var oldRoot = assertInstanceOf(AndCondition.class, service.getFlag("lesson").getRule());
        assertEquals("((country == IN OR country == US) AND NOT plan == blocked)", oldRoot.describe());
        assertFalse(controller.evaluate("lesson", context("IN", "premium")).getBody().isMatched()); // disabled
        controller.setEnabled("lesson", Map.of("enabled", true));
        for (String country : List.of("IN", "US", "FR")) for (String plan : List.of("basic", "premium", "blocked")) {
            boolean expected = !country.equals("FR") && !plan.equals("blocked");
            var result = controller.evaluate("lesson", context(country, plan)).getBody();
            assertEquals(expected, result.isMatched());
            assertTrue(result.getExplanation().contains(oldRoot.describe()));
        }
        assertFalse(service.evaluate("lesson", null).isMatched());
        controller.updateRules("lesson", node("COUNTRY", "CA", null, null));
        Condition replacement = service.getFlag("lesson").getRule();
        assertNotSame(oldRoot, replacement);
        assertTrue(oldRoot.evaluate(context("IN", "basic")));
        assertFalse(service.evaluate("lesson", context("IN", "basic")).isMatched());
        assertTrue(service.evaluate("lesson", context("CA", "basic")).isMatched());
        assertThrows(InvalidRuleException.class, () -> controller.updateRules("lesson", node("AND", null, null, List.of())));
        assertSame(replacement, service.getFlag("lesson").getRule());
        assertThrows(UnsupportedOperationException.class, () -> oldRoot.getChildren().clear());
    }

    @Test void actualAndOrShortCircuitButDescribeIncludesEveryConfiguredNode() {
        var calls = new ArrayList<String>();
        Condition yes = probe("yes", true, calls), no = probe("no", false, calls);
        var input = new ArrayList<>(List.of(no, yes));
        var and = new AndCondition(input); input.clear();
        assertEquals(2, and.getChildren().size());
        assertFalse(and.evaluate(null)); assertEquals(List.of("eval:no"), calls);
        calls.clear(); assertEquals("(no AND yes)", and.describe());
        assertEquals(List.of("describe:no", "describe:yes"), calls);
        calls.clear(); var or = new OrCondition(List.of(yes, no));
        assertTrue(or.evaluate(null)); assertEquals(List.of("eval:yes"), calls);
        calls.clear(); assertEquals("(yes OR no)", or.describe());
        assertEquals(List.of("describe:yes", "describe:no"), calls);
        assertSame(yes, and.getChildren().get(1)); // copy membership, not arbitrary child objects
    }
    private static Condition probe(String label, boolean answer, List<String> calls) {
        return new Condition() {
            public boolean evaluate(UserContext context) { calls.add("eval:" + label); return answer; }
            public String describe() { calls.add("describe:" + label); return label; }
        };
    }
    private static UserContext context(String country, String plan) {
        return UserContext.builder().userId("lesson-user").country(country).attributes(Map.of("plan", plan)).build();
    }
    private static RuleNodeDto node(String type, String value, String key, List<RuleNodeDto> children) {
        return new RuleNodeDto(type, value, key, null, children);
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.composite.*;
        import java.util.*;
        public class CompositeClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static String reject(Runnable operation) {
                try { operation.run(); } catch (IllegalArgumentException e) { return e.getMessage(); }
                throw new AssertionError("expected rejection");
            }
            public static void values() {
                for (String name : new String[]{null,""," ","\\t"}) {
                    check(reject(() -> new Task(name,1)).equals("name must be nonblank"));
                    check(reject(() -> new TaskGroup(name)).equals("name must be nonblank"));
                }
                for (int n : new int[]{0,1,17,Integer.MAX_VALUE}) {
                    WorkItem leaf = new Task("  name  ",n);
                    check(leaf.minutes()==n); check(leaf.outline().equals("  name   ("+n+" min)"));
                }
                for (int n : new int[]{-1,Integer.MIN_VALUE})
                    check(reject(() -> new Task("x",n)).equals("minutes must be nonnegative"));
                WorkItem empty = new TaskGroup("  Empty  ");
                check(empty.minutes()==0); check(empty.outline().equals("  Empty  "));
                var group = new TaskGroup("safe");
                check(reject(() -> group.add(null)).equals("child is required"));
                check(group.children().isEmpty() && group.minutes()==0);
            }
            public static void recursion() {
                WorkItem leaf = new Task("Leaf",2);
                var middle = new TaskGroup("Middle").add(leaf).add(new Task("Zero",0));
                var root = new TaskGroup("Root").add(new Task("First",3)).add(middle).add(new Task("Last",5));
                WorkItem sameProtocol = root; check(sameProtocol.minutes()==10);
                check(sameProtocol.outline().equals("Root\\n  First (3 min)\\n  Middle\\n    Leaf (2 min)\\n    Zero (0 min)\\n  Last (5 min)"));
                var whitespace = new TaskGroup("  Outer  ").add(new Task("  Inner  ",1));
                check(whitespace.outline().equals("  Outer  \\n    Inner   (1 min)"));
            }
            public static void aliases() {
                var shared = new TaskGroup("Shared").add(new Task("A",7));
                var left = new TaskGroup("Left").add(shared); var right = new TaskGroup("Right").add(shared);
                var root = new TaskGroup("Root").add(left).add(right).add(shared);
                check(root.minutes()==21); check(left.children().get(0)==right.children().get(0));
                var snapshot = shared.children(); shared.add(new Task("B",3));
                check(snapshot.size()==1 && shared.children().size()==2); check(root.minutes()==30);
                try { snapshot.clear(); throw new AssertionError(); } catch (UnsupportedOperationException expected) { }
                var positions = root.children(); root.add(new Task("C",1));
                check(positions.size()==3 && root.children().size()==4);
                shared.add(new Task("D",2)); check(positions.get(0).minutes()==12 && root.minutes()==37);
                var repeatedLeaf = new Task("once?",4);
                check(new TaskGroup("positions").add(repeatedLeaf).add(repeatedLeaf).minutes()==8);
            }
            public static void cycles() {
                var a=new TaskGroup("A"); var b=new TaskGroup("B"); var c=new TaskGroup("C");
                a.add(b); b.add(c); c.add(new Task("leaf",9));
                String before=a.outline(); var saved=c.children();
                check(reject(() -> c.add(a)).equals("cycle is not allowed"));
                check(reject(() -> b.add(a)).equals("cycle is not allowed"));
                check(reject(() -> a.add(a)).equals("cycle is not allowed"));
                check(a.outline().equals(before) && a.minutes()==9 && saved.equals(c.children()));
                c.add(new Task("after",1)); check(a.minutes()==10);
                var shared=new TaskGroup("shared"); var diamond=new TaskGroup("diamond").add(shared).add(shared);
                check(reject(() -> shared.add(diamond)).equals("cycle is not allowed"));
                check(shared.children().isEmpty() && diamond.minutes()==0);
            }
            public static void overflow() {
                var big=new TaskGroup("Big").add(new Task("max",Integer.MAX_VALUE)).add(new Task("zero",0));
                check(big.minutes()==Integer.MAX_VALUE);
                big.add(new Task("one",1)); String before=big.outline();
                for (int repeat=0;repeat<2;repeat++) {
                    try { big.minutes(); throw new AssertionError(); } catch (ArithmeticException expected) { }
                    check(big.children().size()==3 && big.outline().equals(before));
                }
                var outer=new TaskGroup("Outer").add(big);
                try { outer.minutes(); throw new AssertionError(); } catch (ArithmeticException expected) { }
                WorkItem leaf=big.children().get(0); check(leaf.minutes()==Integer.MAX_VALUE);
                check(new TaskGroup("independent").add(new Task("valid",4)).minutes()==4);
            }
            public static void prediction() {
                var g=new TaskGroup("g").add(new Task("t",7));
                var root=new TaskGroup("root").add(g).add(g); var saved=root.children();
                g.add(new Task("later",3)); reject(() -> g.add(root));
                check(root.minutes()==20 && saved.size()==2 && saved.get(0).minutes()==10);
            }
            static Map<String,Object> item(String label,String type,Object... pairs) {
                var map=new LinkedHashMap<String,Object>(); map.put("label",label);map.put("typeLabel",type);
                for(int i=0;i<pairs.length;i+=2) map.put((String)pairs[i],pairs[i+1]); return map;
            }
            static Map<String,Object> graph(String label,TaskGroup group) {
                return item(label,"TaskGroup","minutes",group.minutes(),"childCount",group.children().size(),"outline",group.outline());
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps=new ArrayList<List<Map<String,Object>>>(); WorkItem read=new Task("Read",20);
                steps.add(List.of(item("read","Task","minutes",read.minutes(),"outline",read.outline()),
                    item("flat alternative","Arithmetic result","minutes",20+10)));
                var practice=new TaskGroup("Practice").add(new Task("Code",30)).add(new Task("  review  ",10));
                var lesson=new TaskGroup("Lesson").add(read).add(practice);
                steps.add(List.of(graph("lesson",lesson)));
                lesson.add(practice);
                steps.add(List.of(item("lesson","TaskGroup","minutes",lesson.minutes(),"childCount",lesson.children().size(),
                    "samePractice",lesson.children().get(1)==lesson.children().get(2),"outline",lesson.outline())));
                practice.add(new Task("Discuss",5));
                steps.add(List.of(graph("lesson",lesson),item("practice","TaskGroup","minutes",practice.minutes(),"childCount",practice.children().size())));
                String ancestor=reject(() -> practice.add(lesson)), self=reject(() -> lesson.add(lesson));
                WorkItem empty=new TaskGroup("Empty");
                var huge=new TaskGroup("Huge").add(new Task("Max",Integer.MAX_VALUE)).add(new Task("One",1));
                String overflow; try { huge.minutes(); throw new AssertionError(); } catch(ArithmeticException e) { overflow=e.getClass().getSimpleName(); }
                steps.add(List.of(item("cycle guard","Rejected edits","ancestorRejection",ancestor,"selfRejection",self,
                    "lessonMinutes",lesson.minutes(),"practiceChildCount",practice.children().size(),"lessonChildCount",lesson.children().size()),
                    item("empty","TaskGroup","minutes",empty.minutes(),"outline",empty.outline()),
                    item("huge","Query result","overflow",overflow,"childCount",huge.children().size())));
                return steps;
            }
        }
        """;
}
