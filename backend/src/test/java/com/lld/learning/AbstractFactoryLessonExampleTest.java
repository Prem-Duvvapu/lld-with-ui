package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.parkinglot.strategy.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import javax.tools.*;
import java.lang.reflect.*;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

/** Independently checks the exact displayed Java, including compatibility limits. */
class AbstractFactoryLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final String PACKAGE = "com.lld.learning.examples.abstractfactory.";
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;

    @BeforeAll static void compileCanonicalFilesWithRelease17() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        try (var paths = Files.list(EXAMPLES.resolve("abstractfactory"))) {
            paths.filter(p -> p.toString().endsWith(".java")).sorted().forEach(p -> args.add(p.toString()));
        }
        assertEquals(8, args.size() - 4);
        assertNotNull(ToolProvider.getSystemJavaCompiler(), "A JDK is required");
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    private static Object fresh(String name) throws Exception { return loader.loadClass(PACKAGE + name).getConstructor().newInstance(); }
    private static Object checkout(Object factory) throws Exception {
        try { return loader.loadClass(PACKAGE + "Checkout").getConstructor(loader.loadClass(PACKAGE + "CheckoutKitFactory")).newInstance(factory); }
        catch (InvocationTargetException wrapped) {
            if (wrapped.getCause() instanceof RuntimeException cause) throw cause;
            throw wrapped;
        }
    }
    private static String render(Object client, int cents, int count) throws Exception {
        try { return (String) client.getClass().getMethod("render", int.class, int.class).invoke(client, cents, count); }
        catch (InvocationTargetException wrapped) {
            if (wrapped.getCause() instanceof RuntimeException cause) throw cause;
            throw wrapped;
        }
    }
    private static Object mixedFactory() throws Exception {
        Object receipt = fresh("PlainKitFactory$PlainReceipt"), label = fresh("BoxedKitFactory$BoxedLabel");
        return Proxy.newProxyInstance(loader, new Class<?>[]{loader.loadClass(PACKAGE + "CheckoutKitFactory")},
                (proxy, method, args) -> switch (method.getName()) {
                    case "createReceipt" -> receipt;
                    case "createLabel" -> label;
                    default -> throw new UnsupportedOperationException(method.getName());
                });
    }
    @ParameterizedTest @CsvSource({"0,1", "0,4", "1,1", "800,2", "9999,3", "10000,1", "10000,4"})
    void bothFamiliesMeetIndependentExactFormattingBoundaries(int cents, int count) throws Exception {
        assertEquals("plain receipt " + cents + " | plain label x" + count, render(checkout(fresh("PlainKitFactory")), cents, count));
        assertEquals("[receipt " + cents + "] | [label x" + count + "]", render(checkout(fresh("BoxedKitFactory")), cents, count));
    }
    @ParameterizedTest @ValueSource(ints = {Integer.MIN_VALUE, -1, 10001, Integer.MAX_VALUE})
    void invalidTotalsWinEvenIfTheCountIsInvalidAndTheClientRemainsUsable(int cents) throws Exception {
        Object client = checkout(fresh("PlainKitFactory"));
        assertEquals("totalCents must be 0..10000", assertThrowsExactly(IllegalArgumentException.class,
                () -> render(client, cents, 0)).getMessage());
        assertEquals("plain receipt 0 | plain label x4", render(client, 0, 4));
    }
    @ParameterizedTest @ValueSource(ints = {Integer.MIN_VALUE, -1, 0, 5, Integer.MAX_VALUE})
    void invalidCountsHaveAnExplicitContract(int count) throws Exception {
        assertEquals("itemCount must be 1..4", assertThrowsExactly(IllegalArgumentException.class,
                () -> render(checkout(fresh("BoxedKitFactory")), 800, count)).getMessage());
    }
    @Test void missingFactoryAndMixedRolesHaveExplicitRejections() throws Exception {
        assertEquals("factory is required", assertThrowsExactly(IllegalArgumentException.class, () -> checkout(null)).getMessage());
        assertEquals("incompatible checkout kit", assertThrowsExactly(IllegalStateException.class,
                () -> render(checkout(mixedFactory()), 800, 2)).getMessage());
        runProbe("""
                public static void main(String[] args) {
                    CheckoutKitFactory mixed = new CheckoutKitFactory() {
                        public Receipt createReceipt() { return new PlainKitFactory.PlainReceipt(); }
                        public Label createLabel() { return new BoxedKitFactory.BoxedLabel(); }
                    };
                    try { new Checkout(mixed).render(800, 2); throw new AssertionError("mixed accepted"); }
                    catch (IllegalStateException expected) {
                        if (!expected.getMessage().equals("incompatible checkout kit")) throw new AssertionError(expected);
                    }
                }
                """);
    }
    @Test void independentProductsProveValidationBeforeCreationAndCorrectRoleForwarding() throws Exception {
        runProbe("""
                public static class CountingFactory implements CheckoutKitFactory {
                    final StringBuilder trace = new StringBuilder();
                    public Receipt createReceipt() {
                        trace.append("receipt;");
                        return new Receipt() {
                            public Family family() { return Family.PLAIN; }
                            public String render(int cents) { trace.append("renderReceipt;"); return "cents=" + cents; }
                        };
                    }
                    public Label createLabel() {
                        trace.append("label;");
                        return new Label() {
                            public Family family() { return Family.PLAIN; }
                            public String render(int count) { trace.append("renderLabel;"); return "count=" + count; }
                        };
                    }
                }
                public static void main(String[] args) {
                    CountingFactory factory = new CountingFactory(); Checkout client = new Checkout(factory);
                    try { client.render(-1, 0); throw new AssertionError(); } catch (IllegalArgumentException expected) { }
                    try { client.render(800, 0); throw new AssertionError(); } catch (IllegalArgumentException expected) { }
                    if (!factory.trace.isEmpty()) throw new AssertionError("factory used before validation");
                    if (!client.render(731, 3).equals("cents=731 | count=3")) throw new AssertionError("forwarding");
                    if (!factory.trace.toString().equals("receipt;label;renderReceipt;renderLabel;")) throw new AssertionError(factory.trace);
                    client.render(0, 4);
                    if (!factory.trace.toString().equals("receipt;label;renderReceipt;renderLabel;receipt;label;renderReceipt;renderLabel;"))
                        throw new AssertionError("per-call requests");
                    for (CheckoutKitFactory kit : new CheckoutKitFactory[]{new PlainKitFactory(), new BoxedKitFactory()}) {
                        Receipt r1 = kit.createReceipt(), r2 = kit.createReceipt();
                        Label l1 = kit.createLabel(), l2 = kit.createLabel();
                        if (r1 == r2 || l1 == l2) throw new AssertionError("fresh products");
                        if (r1.family() == null || r1.family() != l1.family()) throw new AssertionError("coherent family");
                    }
                }
                """);
    }
    @Test void brokenFactoriesRejectBeforeRenderingButEqualTagsDoNotProveSemanticCompatibility() throws Exception {
        runProbe("""
                public static class StubReceipt implements Receipt {
                    final Family tag; final String text; int renders;
                    StubReceipt(Family tag, String text) { this.tag = tag; this.text = text; }
                    public Family family() { return tag; }
                    public String render(int cents) { renders++; return text; }
                }
                public static class StubLabel implements Label {
                    final Family tag; final String text; int renders;
                    StubLabel(Family tag, String text) { this.tag = tag; this.text = text; }
                    public Family family() { return tag; }
                    public String render(int count) { renders++; return text; }
                }
                static Checkout client(Receipt receipt, Label label) {
                    return new Checkout(new CheckoutKitFactory() {
                        public Receipt createReceipt() { return receipt; }
                        public Label createLabel() { return label; }
                    });
                }
                public static void main(String[] args) {
                    Family[][] tags = {{Family.PLAIN, Family.BOXED}, {Family.BOXED, Family.PLAIN},
                            {null, Family.PLAIN}, {Family.PLAIN, null}, {null, null}};
                    for (Family[] pair : tags) {
                        StubReceipt receipt = new StubReceipt(pair[0], "unused");
                        StubLabel label = new StubLabel(pair[1], "unused");
                        try { client(receipt, label).render(800, 2); throw new AssertionError("bad tags accepted"); }
                        catch (IllegalStateException expected) {
                            if (!expected.getMessage().equals("incompatible checkout kit")) throw new AssertionError(expected);
                        }
                        if (receipt.renders != 0 || label.renders != 0) throw new AssertionError("rendered rejected kit");
                    }
                    StubReceipt receipt = new StubReceipt(Family.PLAIN, "unused");
                    StubLabel label = new StubLabel(Family.PLAIN, "unused");
                    for (Checkout broken : new Checkout[]{client(null, label), client(receipt, null), client(null, null)}) {
                        try { broken.render(800, 2); throw new AssertionError("null accepted"); }
                        catch (IllegalStateException expected) { }
                    }
                    if (receipt.renders != 0 || label.renders != 0) throw new AssertionError("null kit rendered");
                    if (!client(new StubReceipt(Family.PLAIN, "garbage"), new StubLabel(Family.PLAIN, "wrong"))
                            .render(800, 2).equals("garbage | wrong")) throw new AssertionError("only a tag check");
                }
                """);
    }
    @ParameterizedTest @ValueSource(strings = {
            "Receipt wrong = new PlainKitFactory().createLabel();",
            "static class Incomplete implements CheckoutKitFactory { public Receipt createReceipt() { return null; } }",
            "static class Bad extends Checkout { Bad() { super(new PlainKitFactory()); } }",
            "CheckoutKitFactory hidden = new Checkout(new PlainKitFactory()).factory;"
    })
    void compilerEnforcesProductRolesCompleteFactoriesAndTheClientBoundary(String member) throws Exception {
        assertFalse(compileProbe(member));
    }
    @Test void exactConsoleOutputMatchesTheAuthoredFixture() throws Exception {
        assertEquals(Files.readString(EXAMPLES.resolve("abstract-factory-output.txt")).replace("\r\n", "\n"), execute(classes, PACKAGE + "AbstractFactoryDemo"));
    }
    @Test void allRecordedScalarsReplayActualClientsInDemoOrder() throws Exception {
        JsonNode steps = JSON.readTree(EXAMPLES.resolve("abstract-factory-snapshots.json").toFile());
        assertEquals(5, steps.size());
        Object plain = checkout(fresh("PlainKitFactory")), boxed = checkout(fresh("BoxedKitFactory")), mixed = checkout(mixedFactory());
        Object[] clients = {plain, boxed, mixed, plain, plain};
        int[] totals = {800, 800, 800, -1, 0}, counts = {2, 2, 2, 0, 4};
        String[] labels = {"plain checkout", "boxed checkout", "mixed checkout", "invalid plain checkout", "plain recovery"};
        for (int i = 0; i < 5; i++) {
            assertEquals(1, steps.get(i).get("items").size());
            JsonNode item = steps.get(i).get("items").get(0);
            assertEquals(labels[i], item.get("label").asText());
            assertEquals("Checkout result", item.get("typeLabel").asText());
            var actual = JSON.createObjectNode().put("totalCents", totals[i]).put("itemCount", counts[i]);
            try { actual.put("result", render(clients[i], totals[i], counts[i])).putNull("rejection"); }
            catch (IllegalArgumentException | IllegalStateException rejected) {
                actual.putNull("result").put("rejection", rejected.getClass().getSimpleName() + ": " + rejected.getMessage());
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
    @Test void parkingContrastReallySelectsOnlyOneInjectedPolicyRole() throws Exception {
        var hourly = new HourlyPricingStrategy(); var flat = new FlatRatePricingStrategy(); var dynamic = new DynamicPricingStrategy();
        var factory = new PricingStrategyFactory(hourly, flat, dynamic);
        assertSame(hourly, factory.getStrategy("HOURLY")); assertSame(flat, factory.getStrategy("FLAT"));
        assertSame(dynamic, factory.getStrategy("DYNAMIC"));
        assertEquals(PricingStrategy.class, PricingStrategyFactory.class.getMethod("getStrategy", String.class).getReturnType());
        assertEquals(Object.class, PricingStrategyFactory.class.getSuperclass());
        assertEquals(Set.of("getStrategy"), Arrays.stream(PricingStrategyFactory.class.getDeclaredMethods())
                .filter(m -> Modifier.isPublic(m.getModifiers())).map(Method::getName).collect(java.util.stream.Collectors.toSet()));
    }
    private boolean compileProbe(String members) throws Exception {
        Path source = scratch.resolve("AbstractFactoryProbe.java");
        Files.writeString(source, "import " + PACKAGE + "*; public class AbstractFactoryProbe { " + members + " }");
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
        execute(scratch, "AbstractFactoryProbe");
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
