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
class VisitorLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Element", "Visitor", "Article", "Video", "CostVisitor", "LabelVisitor", "VisitorDemo"))
            args.add(EXAMPLES.resolve("visitor/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("VisitorClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("VisitorClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void bothOperationsDispatchOverBothKinds() throws Exception { client.getMethod("operations").invoke(null); }
    @Test void newIndependentVisitorLeavesElementsUnchanged() throws Exception { client.getMethod("extension").invoke(null); }
    @Test void validationAndExtremeQuotesPreserveObjects() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void customOperationFailurePreservesElements() throws Exception { client.getMethod("failure").invoke(null); }
    @Test void independentQuizPrediction() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactCanonicalMainOutputAndSignificantWhitespace() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.visitor.VisitorDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("visitor-output.txt")).replace("\r\n", "\n"), output);
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedScalarTypeLabelAndRetainedReferenceMatchesIndependentReplay() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("visitor-snapshots.json").toFile());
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
            "void bypass(Article a) { a.words = -1; }",
            "Integer bypass(Visitor<Integer> v, Element e) { return v.visit(e); }",
            "class Incomplete implements Visitor<Integer> { public Integer visit(Article a) { return 0; } }",
            "class Other implements Element { public <R> R accept(Visitor<R> v) { return null; } }"
    })
    void compilerEnforcesPrivateStateTypedDispatchAndStableFamily(String member) throws Exception {
        Path probe = scratch.resolve("VisitorProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.visitor.*; public class VisitorProbe { " + member + " }");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, manager.getJavaFileObjects(probe)).call());
            String expected = member.contains("a.words") ? "private access" : member.contains("v.visit") ? "no suitable method" : member.contains("class Other") ? "sealed" : "does not override";
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(expected)), diagnostics.getDiagnostics().toString());
        }
    }

    private static final String CLIENT = """

        import com.lld.learning.examples.visitor.*;
        import java.util.*;
        public class VisitorClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static <T extends Throwable> T reject(Class<T> type, Runnable action) {
                try { action.run(); } catch (Throwable e) {
                    if (type.isInstance(e)) return type.cast(e);
                    throw new AssertionError("wrong rejection",e);
                }
                throw new AssertionError("expected "+type.getName());
            }
            public static void operations() {
                Element a=new Article("  News  ",13), v=new Video("Film",17);
                Visitor<Integer> cost=new CostVisitor(7,11);
                check(a.accept(cost)==91); check(v.accept(cost)==187);
                Visitor<String> label=new LabelVisitor();
                check(a.accept(label).equals("Article[  News  ]: 13 words"));
                check(v.accept(label).equals("Video[Film]: 17 seconds"));
                List<String> calls=new ArrayList<>();
                Visitor<String> probe=new Visitor<>() {
                    public String visit(Article x) { check(x==a); calls.add("article"); return "A"; }
                    public String visit(Video x) { check(x==v); calls.add("video"); return "V"; }
                };
                for (Element x:List.of(v,a,v)) x.accept(probe);
                check(calls.equals(List.of("video","article","video")));
            }
            static final class DurationVisitor implements Visitor<Integer> {
                public Integer visit(Article a) { return a.words()/200+(a.words()%200==0?0:1); }
                public Integer visit(Video v) { return v.seconds()/60+(v.seconds()%60==0?0:1); }
            }
            public static void extension() {
                Visitor<Integer> duration=new DurationVisitor();
                check(new Article("A",201).accept(duration)==2);
                check(new Video("V",61).accept(duration)==2);
                check(new Article("A",0).accept(duration)==0);
                check(new Video("V",60).accept(duration)==1);
                check(new Article("A",Integer.MAX_VALUE).accept(duration)==10737419);
                check(new Video("V",Integer.MAX_VALUE).accept(duration)==35791395);
            }
            public static void boundaries() {
                for(String title:new String[]{null,""," ","\\t\\n"}) {
                    reject(IllegalArgumentException.class,()->new Article(title,1));
                    reject(IllegalArgumentException.class,()->new Video(title,1));
                }
                for(int n:new int[]{-1,Integer.MIN_VALUE}) {
                    reject(IllegalArgumentException.class,()->new Article("A",n));
                    reject(IllegalArgumentException.class,()->new Video("V",n));
                    reject(IllegalArgumentException.class,()->new CostVisitor(n,0));
                    reject(IllegalArgumentException.class,()->new CostVisitor(0,n));
                }
                Visitor<Integer> one=new CostVisitor(1,1), two=new CostVisitor(2,2), free=new CostVisitor(0,0);
                Element hugeA=new Article("A",Integer.MAX_VALUE), hugeV=new Video("V",Integer.MAX_VALUE);
                for(Element e:List.of(hugeA,hugeV)) {
                    check(e.accept(one)==Integer.MAX_VALUE);
                    reject(ArithmeticException.class,()->e.accept(two));
                    check(e.accept(one)==Integer.MAX_VALUE && e.accept(free)==0);
                    check(reject(NullPointerException.class,()->e.accept(null)).getMessage().equals("visitor is required"));
                }
                check(new Article("A",0).accept(new CostVisitor(Integer.MAX_VALUE,0))==0);
                check(new Video("V",0).accept(new CostVisitor(0,Integer.MAX_VALUE))==0);
                check(new Article("A",1).accept(new CostVisitor(Integer.MAX_VALUE,0))==Integer.MAX_VALUE);
                check(new Video("V",1).accept(new CostVisitor(0,Integer.MAX_VALUE))==Integer.MAX_VALUE);
                reject(NullPointerException.class,()->one.visit((Article)null));
                reject(NullPointerException.class,()->one.visit((Video)null));
            }
            public static void failure() {
                var a=new Article(" A ",5); var v=new Video("V",6);
                var marker=new IllegalStateException("visitor failure");
                Visitor<Integer> broken=new Visitor<>() {
                    public Integer visit(Article x) { throw marker; }
                    public Integer visit(Video x) { throw marker; }
                };
                for(Element e:List.of(a,v)) check(reject(IllegalStateException.class,()->e.accept(broken))==marker);
                check(a.words()==5 && v.seconds()==6);
                check(a.accept(new LabelVisitor()).equals("Article[ A ]: 5 words"));
                check(v.accept(new CostVisitor(2,3))==18);
            }
            public static void prediction() {
                Element e=new Video("Clip",7);
                check(e.accept(new CostVisitor(2,3))==21);
                check(e.accept(new LabelVisitor()).equals("Video[Clip]: 7 seconds"));
            }
            static Map<String,Object> item(String label,String type,Object... values) {
                var map=new LinkedHashMap<String,Object>(); map.put("label",label); map.put("typeLabel",type);
                for(int i=0;i<values.length;i+=2) map.put((String)values[i],values[i+1]); return map;
            }
            public static List<List<Map<String,Object>>> replay() {
                var article=new Article("  Guide  ",120); var video=new Video("Clip",30);
                int plainA=Math.multiplyExact(article.words(),2), plainV=Math.multiplyExact(video.seconds(),5);
                var steps=new ArrayList<List<Map<String,Object>>>();
                steps.add(List.of(item("plain quotes","Direct results","articleCents",plainA,"videoCents",plainV)));
                Visitor<Integer> cost=new CostVisitor(2,5);
                Element a=article,v=video;
                var ai=item("article","Article","title",article.title(),"words",article.words(),"cents",a.accept(cost));
                ai.put("references",List.of("cost : CostVisitor"));
                var vi=item("video","Video","title",video.title(),"seconds",video.seconds(),"cents",v.accept(cost));
                vi.put("references",List.of("cost : CostVisitor")); steps.add(List.of(ai,vi));
                Visitor<String> label=new LabelVisitor();
                var labels=item("labels","Operation results","articleLabel",a.accept(label),"videoLabel",v.accept(label));
                labels.put("references",List.of("label : LabelVisitor")); steps.add(List.of(labels));
                steps.add(List.of(item("reuse","Operation results","freeArticleCents",a.accept(new CostVisitor(0,0)),"originalArticleCents",a.accept(cost),"words",article.words())));
                String rejected=reject(IllegalArgumentException.class,()->new Article("Bad",-1)).getMessage();
                reject(ArithmeticException.class,()->new Article("Huge",Integer.MAX_VALUE).accept(cost));
                steps.add(List.of(item("failures","Validation results","rejection",rejected,"overflowRejected",true,"afterCents",a.accept(cost),"title",article.title())));
                return steps;
            }
        }
        """;
}
