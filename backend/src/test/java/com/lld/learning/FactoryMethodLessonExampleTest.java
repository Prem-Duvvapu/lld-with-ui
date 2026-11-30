package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.parkinglot.exception.InvalidParkingRequestException;
import com.lld.parkinglot.strategy.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import javax.tools.*;
import java.lang.reflect.InvocationTargetException;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Tests the exact frontend raw-imported files, without starting an application. */
class FactoryMethodLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final String PACKAGE = "com.lld.learning.examples.factorymethod.";
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;

    @BeforeAll static void compileCanonicalFilesWithRelease17() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        try (var paths = Files.list(EXAMPLES.resolve("factorymethod"))) {
            paths.filter(p -> p.toString().endsWith(".java")).sorted().forEach(p -> args.add(p.toString()));
        }
        assertEquals(8, args.size() - 4);
        assertNotNull(ToolProvider.getSystemJavaCompiler(), "A JDK is required");
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    private static Object fresh(String name) throws Exception { return loader.loadClass(PACKAGE + name).getConstructor().newInstance(); }
    private static Object call(Object target, String operation, String argument) throws Exception {
        try { return target.getClass().getMethod(operation, String.class).invoke(target, argument); }
        catch (InvocationTargetException wrapped) {
            if (wrapped.getCause() instanceof RuntimeException cause) throw cause;
            throw wrapped;
        }
    }

    @Test void bothCreatorsMeetIndependentFormattingAndNormalizationExpectations() throws Exception {
        for (String title : List.of("Ada", "Lin", " A B ", "\tAda\n", "\u2003Ada\u2003")) {
            String normalized = title.strip();
            assertEquals("validated -> text: " + normalized + " -> ready", call(fresh("TextExportJob"), "export", title));
            assertEquals("validated -> [" + normalized + "] -> ready", call(fresh("BracketExportJob"), "export", title));
        }
        // The operation is genuinely inherited, not copied into either creator.
        Class<?> creator = loader.loadClass(PACKAGE + "ExportJob");
        assertEquals(creator, loader.loadClass(PACKAGE + "TextExportJob").getMethod("export", String.class).getDeclaringClass());
        assertEquals(creator, loader.loadClass(PACKAGE + "BracketExportJob").getMethod("export", String.class).getDeclaringClass());
    }

    @ParameterizedTest @NullSource @ValueSource(strings = {"", " ", "\t\n", "\u2003"})
    void invalidTitlesHaveExactRejectionAndDoNotPoisonTheCreator(String title) throws Exception {
        for (String name : List.of("TextExportJob", "BracketExportJob")) {
            Object job = fresh(name);
            assertEquals("title must be nonblank", assertThrowsExactly(IllegalArgumentException.class,
                    () -> call(job, "export", title)).getMessage());
            assertNotNull(call(job, "export", "Ada"));
        }
    }

    @Test void simpleFactorySelectsProductsButDoesNotRunTheCreatorWorkflow() throws Exception {
        Object factory = fresh("SimpleDocumentFactory");
        Object text = call(factory, "create", "TEXT"), bracket = call(factory, "create", "BRACKET");
        assertEquals("TextDocument", text.getClass().getSimpleName());
        assertEquals("BracketDocument", bracket.getClass().getSimpleName());
        assertEquals("text: Ada", call(text, "render", "Ada"));
        assertEquals("[Ada]", call(bracket, "render", "Ada"));
        assertNotSame(text, call(factory, "create", "TEXT"));
        assertEquals(Object.class, factory.getClass().getSuperclass());
    }

    @ParameterizedTest @NullSource @ValueSource(strings = {"", "text", " BRACKET ", "UNKNOWN"})
    void simpleSelectorHasAnExplicitClosedVocabulary(String style) throws Exception {
        assertEquals("style must be TEXT or BRACKET", assertThrowsExactly(IllegalArgumentException.class,
                () -> call(fresh("SimpleDocumentFactory"), "create", style)).getMessage());
    }

    @Test void anExternalCreatorProvesHookOrderForwardingAndTheSemanticLimitOfFinal() throws Exception {
        runProbe("""
                public static class CountingJob extends ExportJob {
                    int creations; String seen;
                    @Override protected Document createDocument() {
                        creations++;
                        return title -> { seen = title; return "custom:" + title; };
                    }
                }
                public static void main(String[] args) {
                    CountingJob concrete = new CountingJob(); ExportJob base = concrete;
                    try { base.export(" "); throw new AssertionError("accepted blank"); }
                    catch (IllegalArgumentException expected) { }
                    if (concrete.creations != 0) throw new AssertionError("created before validation");
                    if (!base.export(" Ada ").equals("validated -> custom:Ada -> ready")) throw new AssertionError("workflow");
                    if (concrete.creations != 1 || !concrete.seen.equals("Ada")) throw new AssertionError("forwarding");
                    base.export("Lin");
                    if (concrete.creations != 2) throw new AssertionError("per-call hook");
                    ExportJob missing = new ExportJob() { protected Document createDocument() { return null; } };
                    try { missing.export("Ada"); throw new AssertionError("accepted null product"); }
                    catch (IllegalStateException expected) {
                        if (!expected.getMessage().equals("creator returned no document")) throw new AssertionError(expected);
                    }
                    ExportJob dishonest = new ExportJob() { protected Document createDocument() { return title -> "wrong"; } };
                    if (!dishonest.export("Ada").equals("validated -> wrong -> ready")) throw new AssertionError("semantic limit");
                    TextExportJob inspect = new TextExportJob();
                    // Protected hook is checked with a subclass probe below; clients use export.
                    if (!inspect.export("Ada").equals("validated -> text: Ada -> ready")) throw new AssertionError();
                }
                """);
    }

    @Test void shownHooksCreateFreshProductsWithoutClaimingThatAllOverridesMust() throws Exception {
        runProbe("""
                public static void main(String[] args) throws Exception {
                    for (ExportJob job : new ExportJob[]{new TextExportJob(), new BracketExportJob()}) {
                        var method = job.getClass().getDeclaredMethod("createDocument");
                        method.setAccessible(true);
                        if (method.invoke(job) == method.invoke(job)) throw new AssertionError("shown hook must construct");
                    }
                }
                """);
    }

    @ParameterizedTest @ValueSource(strings = {
            "ExportJob job = new ExportJob();",
            "static class Bad extends ExportJob { protected String createDocument() { return \"wrong\"; } }",
            "static class Bad extends ExportJob { protected Document createDocument() { return new TextDocument(); } public String export(String s) { return s; } }",
            "Document product = new TextExportJob().createDocument();"
    })
    void compilerRejectsAbstractConstructionWrongProductTypeWorkflowOverrideAndProtectedBypass(String member) throws Exception {
        assertFalse(compileProbe(member));
    }

    @Test void exactConsoleOutputMatchesTheAuthoredFixture() throws Exception {
        assertEquals(Files.readString(EXAMPLES.resolve("factory-method-output.txt")).replace("\r\n", "\n"), execute(classes, PACKAGE + "FactoryMethodDemo"));
    }

    @Test void everyRecordedScalarReplaysTheDemoIncludingNullsAndWhitespace() throws Exception {
        JsonNode steps = JSON.readTree(EXAMPLES.resolve("factory-method-snapshots.json").toFile());
        assertEquals(5, steps.size());
        Object text = fresh("TextExportJob"), bracket = fresh("BracketExportJob");
        String[] titles = {" Ada ", " Ada ", "  ", "Lin", "Ada"};
        String[] labels = {"text export", "bracket export", "blank text export", "text recovery", "simple factory product"};
        for (int i = 0; i < 5; i++) {
            assertEquals(1, steps.get(i).get("items").size());
            JsonNode item = steps.get(i).get("items").get(0);
            assertEquals(labels[i], item.get("label").asText());
            assertEquals(i == 4 ? "Document result" : "Export result", item.get("typeLabel").asText());
            var actual = JSON.createObjectNode().put("title", titles[i]);
            try {
                Object result = i == 4 ? call(call(fresh("SimpleDocumentFactory"), "create", "BRACKET"), "render", titles[i])
                        : call(i == 1 ? bracket : text, "export", titles[i]);
                actual.put("result", (String) result).putNull("rejection");
            } catch (IllegalArgumentException rejected) {
                actual.putNull("result").put("rejection", "IllegalArgumentException: " + rejected.getMessage());
            }
            var recorded = JSON.createObjectNode();
            for (JsonNode field : item.get("fields")) {
                assertTrue(field.get("value").isValueNode());
                assertFalse(recorded.has(field.get("name").asText()));
                recorded.set(field.get("name").asText(), field.get("value"));
            }
            assertEquals(actual, recorded, labels[i]);
        }
    }

    @Test void productionParkingFactoryIsSelectionOfInjectedObjectsRatherThanCreatorInheritance() {
        var hourly = new HourlyPricingStrategy(); var flat = new FlatRatePricingStrategy(); var dynamic = new DynamicPricingStrategy();
        var factory = new PricingStrategyFactory(hourly, flat, dynamic);
        assertSame(hourly, factory.getStrategy("HOURLY"));
        assertSame(flat, factory.getStrategy(" flat "));
        assertSame(dynamic, factory.getStrategy("DYNAMIC"));
        assertSame(hourly, factory.getStrategy(null));
        assertSame(hourly, factory.getStrategy(" "));
        assertThrows(InvalidParkingRequestException.class, () -> factory.getStrategy("NOT_REGISTERED"));
        assertEquals(Object.class, PricingStrategyFactory.class.getSuperclass());
        assertEquals(0, PricingStrategyFactory.class.getInterfaces().length);
    }

    private boolean compileProbe(String members) throws Exception {
        Path source = scratch.resolve("FactoryMethodProbe.java");
        Files.writeString(source, "import " + PACKAGE + "*; public class FactoryMethodProbe { " + members + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            boolean success = compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(source)).call();
            if (!success) assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR));
            return success;
        }
    }
    private void runProbe(String members) throws Exception {
        assertTrue(compileProbe(members));
        execute(scratch, "FactoryMethodProbe");
    }
    private static String execute(Path first, String main) throws Exception {
        String cp = first + java.io.File.pathSeparator + classes;
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), "-cp", cp, main)
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS), "example must terminate");
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), output);
            return output;
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
}
