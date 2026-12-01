package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.featureflag.condition.*;
import com.lld.featureflag.controller.FeatureFlagController;
import com.lld.featureflag.exception.InvalidRuleException;
import com.lld.featureflag.model.UserContext;
import com.lld.featureflag.repository.FeatureFlagRepository;
import com.lld.featureflag.service.FeatureFlagService;
import java.util.Map;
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
class InterpreterLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Expression", "Context", "Variable", "And", "Or", "Not", "InterpreterDemo"))
            args.add(EXAMPLES.resolve("interpreter/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("InterpreterClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("InterpreterClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void terminalsAndEveryBooleanTruthTable() throws Exception { client.getMethod("truthTables").invoke(null); }
    @Test void nestedGrammarAgreesWithIndependentPolicy() throws Exception { client.getMethod("nested").invoke(null); }
    @Test void shortCircuitSkipsUnboundReadsButDescriptionIncludesThem() throws Exception { client.getMethod("shortCircuit").invoke(null); }
    @Test void syntaxAndContextValidationPreserveExistingValues() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void contextSnapshotsAndSharedSubtreesAreIndependent() throws Exception { client.getMethod("sharing").invoke(null); }
    @Test void independentQuizPrediction() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactCanonicalMainOutputIncludesDirectAlternativeAndWholeDescriptions() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.interpreter.InterpreterDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("interpreter-output.txt")).replace("\r\n", "\n"), output);
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedScalarTypeLabelAndRetainedReferenceMatchesIndependentReplay() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("interpreter-snapshots.json").toFile());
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
            "void bypass(Context c) { c.values.clear(); }",
            "void bypass(And a) { a.left = new Variable(\"x\"); }",
            "void bypass() { Variable.requireName(\"x\"); }",
            "class Other implements Expression { public boolean evaluate(Context c) { return true; } public String describe(){return \"x\";} }"
    })
    void compilerProtectsPrivateStatePackageValidationAndClosedGrammar(String member) throws Exception {
        Path probe = scratch.resolve("InterpreterProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.interpreter.*; public class InterpreterProbe { " + member + " }");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, manager.getJavaFileObjects(probe)).call());
            String expected = member.contains("class Other") ? "sealed" : member.contains("requireName") ? "not public" : "private access";
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(expected)), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void realDtoGrammarBuildsAndInterpretsThroughControllerAndService() {
        var service = new FeatureFlagService(new FeatureFlagRepository());
        var controller = new FeatureFlagController(service);
        controller.createFlag(Map.of("key", "interpreter-lesson", "description", "narrow rule language"));
        var dto = node("AND", null, null, List.of(
                node("OR", null, null, List.of(node("COUNTRY", "IN", null, null), node("COUNTRY", "US", null, null))),
                node("NOT", null, null, List.of(node("ATTRIBUTE", "blocked", "plan", null)))));
        controller.updateRules("interpreter-lesson", dto);
        var saved = service.getFlag("interpreter-lesson").getRule();
        assertEquals("((country == IN OR country == US) AND NOT plan == blocked)", saved.describe());
        assertFalse(controller.evaluate("interpreter-lesson", user("IN", "basic")).getBody().isMatched());
        controller.setEnabled("interpreter-lesson", Map.of("enabled", true));
        for (String country : List.of("IN", "US", "FR")) for (String plan : List.of("basic", "blocked")) {
            boolean expected = !country.equals("FR") && !plan.equals("blocked");
            var result = controller.evaluate("interpreter-lesson", user(country, plan)).getBody();
            assertEquals(expected, result.isMatched());
            assertTrue(result.getExplanation().contains(saved.describe()));
        }
        // Missing production attribute is false, unlike the teaching unknown-variable error.
        var missing = UserContext.builder().userId("reader").country("IN").attributes(Map.of()).build();
        assertFalse(new AttributeEqualsCondition("plan", "blocked").evaluate(missing));
        assertTrue(saved.evaluate(missing)); // NOT false, with a matching country
        dto.getChildren().get(0).getChildren().get(0).setValue("CA");
        assertTrue(saved.evaluate(user("IN", "basic"))); // DTO mutation cannot rewrite built root
        controller.updateRules("interpreter-lesson", node("COUNTRY", "CA", null, null));
        var replacement = service.getFlag("interpreter-lesson").getRule();
        assertNotSame(saved, replacement);
        assertTrue(saved.evaluate(user("IN", "basic")));
        assertFalse(controller.evaluate("interpreter-lesson", user("IN", "basic")).getBody().isMatched());
        assertTrue(controller.evaluate("interpreter-lesson", user("CA", "basic")).getBody().isMatched());
        var malformed = List.of(node("UNKNOWN", null, null, null), node("AND", null, null, List.of()),
                node("NOT", null, null, List.of()),
                node("NOT", null, null, List.of(node("COUNTRY", "IN", null, null), node("COUNTRY", "US", null, null))),
                node("ATTRIBUTE", "x", null, null), node("PERCENTAGE", "overflow2147483648", null, null));
        for (var invalid : malformed) {
            assertThrows(InvalidRuleException.class, () -> controller.updateRules("interpreter-lesson", invalid));
            assertSame(replacement, service.getFlag("interpreter-lesson").getRule());
            assertTrue(replacement.evaluate(user("CA", "basic")));
        }
        assertThrows(InvalidRuleException.class, () -> ConditionTreeBuilder.build(null));
    }

    @Test void productionTerminalVocabularyAndNonemptyNaryOperatorsHaveBoundedEvidence() {
        var ctx = user("IN", "premium");
        assertTrue(ConditionTreeBuilder.build(node("COUNTRY", "IN", null, null)).evaluate(ctx));
        assertTrue(ConditionTreeBuilder.build(node("ATTRIBUTE", "premium", "plan", null)).evaluate(ctx));
        var ids = new RuleNodeDto("USERID", null, null, List.of("reader"), null);
        assertTrue(ConditionTreeBuilder.build(ids).evaluate(ctx));
        assertFalse(ConditionTreeBuilder.build(node("PERCENTAGE", "0", null, null)).evaluate(ctx));
        assertTrue(ConditionTreeBuilder.build(node("PERCENTAGE", "100", null, null)).evaluate(ctx));
        var children = List.of(node("COUNTRY", "IN", null, null), node("ATTRIBUTE", "premium", "plan", null), ids);
        assertTrue(ConditionTreeBuilder.build(node("AND", null, null, children)).evaluate(ctx));
        assertTrue(ConditionTreeBuilder.build(node("OR", null, null, List.of(children.get(0)))).evaluate(ctx));
        assertThrows(UnsupportedOperationException.class, () -> ((AndCondition) ConditionTreeBuilder.build(node("AND", null, null, children))).getChildren().clear());
    }

    @Test void realAndOrEvaluateShortCircuitWhileDescribeVisitsAllChildren() {
        var calls = new ArrayList<String>();
        Condition yes = probe("yes", true, calls), no = probe("no", false, calls);
        var input = new ArrayList<>(List.of(no, yes));
        var and = new AndCondition(input); input.clear();
        assertFalse(and.evaluate(null)); assertEquals(List.of("eval:no"), calls);
        calls.clear(); assertEquals("(no AND yes)", and.describe());
        assertEquals(List.of("describe:no", "describe:yes"), calls);
        calls.clear(); var or = new OrCondition(List.of(yes, no));
        assertTrue(or.evaluate(null)); assertEquals(List.of("eval:yes"), calls);
        calls.clear(); assertEquals("(yes OR no)", or.describe());
        assertEquals(List.of("describe:yes", "describe:no"), calls);
        assertSame(yes, and.getChildren().get(1));
    }
    private static Condition probe(String name, boolean result, List<String> calls) {
        return new Condition() {
            public boolean evaluate(UserContext ctx) { calls.add("eval:" + name); return result; }
            public String describe() { calls.add("describe:" + name); return name; }
        };
    }
    private static RuleNodeDto node(String type, String value, String key, List<RuleNodeDto> children) {
        return new RuleNodeDto(type, value, key, null, children);
    }
    private static UserContext user(String country, String plan) {
        return UserContext.builder().userId("reader").country(country).attributes(Map.of("plan", plan)).build();
    }

    private static final String CLIENT = """

        import com.lld.learning.examples.interpreter.*;
        import java.util.*;
        public class InterpreterClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static <T extends Throwable> T reject(Class<T> type,Runnable action) {
                try { action.run(); } catch(Throwable e) {
                    if(type.isInstance(e)) return type.cast(e);
                    throw new AssertionError("wrong exception",e);
                }
                throw new AssertionError("expected "+type.getName());
            }
            public static void truthTables() {
                Expression x=new Variable("a"), y=new Variable("b");
                for(boolean a:new boolean[]{false,true}) for(boolean b:new boolean[]{false,true}) {
                    var ctx=new Context(Map.of("a",a,"b",b));
                    check(x.evaluate(ctx)==a); check(y.evaluate(ctx)==b);
                    check(new And(x,y).evaluate(ctx)==(a?b:false));
                    check(new Or(x,y).evaluate(ctx)==(a?true:b));
                    check(new Not(x).evaluate(ctx)==!a);
                }
                check(new And(x,y).describe().equals("(a AND b)"));
                check(new Or(x,y).describe().equals("(a OR b)"));
                check(new Not(x).describe().equals("NOT(a)"));
                var upper=new Variable("A");
                check(upper.evaluate(new Context(Map.of("A",true,"a",false))));
                check(!x.evaluate(new Context(Map.of("A",true,"a",false))));
            }
            static Expression rule() {
                return new And(new Or(new Variable("paid"),new Variable("invited")),new Not(new Variable("blocked")));
            }
            public static void nested() {
                Expression tree=rule();
                for(boolean p:new boolean[]{false,true}) for(boolean i:new boolean[]{false,true}) for(boolean b:new boolean[]{false,true}) {
                    var ctx=new Context(Map.of("paid",p,"invited",i,"blocked",b));
                    // Independent allowed-case enumeration, not AST replay as oracle.
                    boolean expected=!b && (p || i);
                    check(tree.evaluate(ctx)==expected);
                }
                check(tree.describe().equals("((paid OR invited) AND NOT(blocked))"));
            }
            public static void shortCircuit() {
                Expression a=new Variable("a"), missing=new Variable("missing");
                var yes=new Context(Map.of("a",true)); var no=new Context(Map.of("a",false));
                check(new Or(a,missing).evaluate(yes));
                check(!new And(a,missing).evaluate(no));
                check(reject(IllegalArgumentException.class,()->new Or(a,missing).evaluate(no)).getMessage().equals("Unknown variable: missing"));
                reject(IllegalArgumentException.class,()->new And(a,missing).evaluate(yes));
                reject(IllegalArgumentException.class,()->new Or(missing,a).evaluate(yes));
                reject(IllegalArgumentException.class,()->new And(missing,a).evaluate(no));
                check(new Or(a,missing).describe().equals("(a OR missing)"));
                check(new And(a,missing).describe().equals("(a AND missing)"));
                check(!new And(new Not(a),missing).evaluate(yes));
                reject(IllegalArgumentException.class,()->new Not(missing).evaluate(yes));
                check(a.evaluate(yes) && !a.evaluate(no));
            }
            public static void boundaries() {
                var valid=new Variable("ready"); var ctx=new Context(Map.of("ready",true));
                for(String bad:new String[]{null,""," "," ready ","1x","a-b","a\\nb","é"}) {
                    reject(IllegalArgumentException.class,()->new Variable(bad));
                    if(bad!=null) reject(IllegalArgumentException.class,()->new Context(Map.of(bad,true)));
                }
                var nullKey=new HashMap<String,Boolean>(); nullKey.put(null,true);
                reject(IllegalArgumentException.class,()->new Context(nullKey));
                var nullValue=new HashMap<String,Boolean>(); nullValue.put("ready",null);
                reject(NullPointerException.class,()->new Context(nullValue));
                reject(NullPointerException.class,()->new Context(null));
                for(Runnable action:List.<Runnable>of(()->new And(null,valid),()->new And(valid,null),
                        ()->new Or(null,valid),()->new Or(valid,null),()->new Not(null)))
                    reject(NullPointerException.class,action);
                for(Expression e:List.of(valid,new And(valid,valid),new Or(valid,valid),new Not(valid)))
                    check(reject(NullPointerException.class,()->e.evaluate(null)).getMessage().equals("context is required"));
                reject(IllegalArgumentException.class,()->valid.evaluate(new Context(Map.of())));
                check(valid.evaluate(ctx)); check(valid.name().equals("ready"));
                String longName="x".repeat(4096);
                check(new Variable(longName).evaluate(new Context(Map.of(longName,true))));
                for(String name:List.of("A","x0","User_1")) check(new Variable(name).name().equals(name));
            }
            public static void sharing() {
                var map=new HashMap<>(Map.of("paid",true,"invited",false,"blocked",false));
                var saved=new Context(map); map.put("blocked",true); var changed=new Context(map); map.clear();
                Expression tree=rule(); check(tree.evaluate(saved) && !tree.evaluate(changed));
                var leaf=new Variable("paid"); var shared=new Or(leaf,leaf);
                check(shared.left()==leaf && shared.right()==leaf);
                check(shared.describe().equals("(paid OR paid)"));
                check(shared.evaluate(saved));
                check(!shared.evaluate(new Context(Map.of("paid",false))));
                check(tree.evaluate(saved) && !tree.evaluate(changed));
            }
            public static void prediction() {
                var ctx=new Context(Map.of("ready",true));
                Expression ready=new Variable("ready"), absent=new Variable("absent");
                var a=new Or(ready,absent); var b=new And(new Not(ready),absent);
                check(a.evaluate(ctx)); check(!b.evaluate(ctx)); check(a.describe().equals("(ready OR absent)"));
            }
            static Map<String,Object> item(String label,String type,Object... values) {
                var map=new LinkedHashMap<String,Object>(); map.put("label",label); map.put("typeLabel",type);
                for(int i=0;i<values.length;i+=2) map.put((String)values[i],values[i+1]); return map;
            }
            public static List<List<Map<String,Object>>> replay() {
                boolean paid=true,invited=false,blocked=false;
                var steps=new ArrayList<List<Map<String,Object>>>();
                steps.add(List.of(item("plain","Direct result","paid",paid,"invited",invited,"blocked",blocked,"eligible",(paid||invited)&&!blocked)));
                Expression rule=rule();
                var map=new HashMap<>(Map.of("paid",paid,"invited",invited,"blocked",blocked));
                var first=new Context(map);
                var ri=item("rule","And","description",rule.describe(),"eligible",rule.evaluate(first));
                ri.put("references",List.of("first : Context")); steps.add(List.of(ri));
                map.put("blocked",true); var changed=new Context(map);
                steps.add(List.of(item("contexts","Interpretation results","changedEligible",rule.evaluate(changed),"savedEligible",rule.evaluate(first))));
                var skipped=new Or(new Variable("paid"),new Variable("missing"));
                var si=item("skipped","Or","description",skipped.describe(),"result",skipped.evaluate(first));
                si.put("references",List.of("first : Context")); steps.add(List.of(si));
                String construct=reject(NullPointerException.class,()->new And(new Variable("paid"),null)).getMessage();
                String evaluate=reject(IllegalArgumentException.class,()->new Variable("missing").evaluate(first)).getMessage();
                steps.add(List.of(item("failures","Validation results","constructionRejection",construct,"evaluationRejection",evaluate,"afterEligible",rule.evaluate(first))));
                return steps;
            }
        }
        """;
}
