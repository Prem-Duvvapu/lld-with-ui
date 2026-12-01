package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.coffeemachine.config.CoffeeMachineInitializer;
import com.lld.coffeemachine.decorator.*;
import com.lld.coffeemachine.factory.CoffeeFactory;
import com.lld.coffeemachine.model.CoffeeType;
import com.lld.coffeemachine.model.IngredientType;
import com.lld.coffeemachine.service.CoffeeMachineService;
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

/** Compiles the raw-imported sources; application mapping checks use actual production types. */
class DecoratorLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileCanonicalSourcesAndIndependentExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Quote", "BaseQuote", "QuoteDecorator", "HandlingFee", "PercentOff", "DecoratorDemo")) args.add(EXAMPLES.resolve("decorator/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("DecoratorClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("DecoratorClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void configurationAndArithmeticMeetIndependentBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void retainedDelegateAndRepeatedCallsMeetExplicitContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionChecksNoncommutingOrderAndRounding() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputMatchesCanonicalMain() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.decorator.DecoratorDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("decorator-output.txt")).replace("\r\n", "\n"), output.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedLabelTypeAndScalarIsReplayedFromRealObjects() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("decorator-snapshots.json").toFile());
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
            "void bypass(BaseQuote q) { q.cents = 0; }",
            "void bypass(QuoteDecorator q) { q.wrapped = new BaseQuote(0); }",
            "void bypass(PercentOff q) { q.percent = 0; }"
    })
    void externalClientCannotEditPrivateConfigurationOrDelegate(String member) throws Exception {
        Path probe = scratch.resolve("DecoratorProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.decorator.*; public class DecoratorProbe { " + member + " }");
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

    @Test void actualCoffeeServiceBuildsRetainedWrapperChainAndDetachedIngredientMaps() {
        var service = new CoffeeMachineService();
        var machine = service.getMainMachine();
        CoffeeMachineInitializer.seedMachine(machine);
        service.startOrder(CoffeeType.LATTE);
        CoffeeComponent base = machine.getActiveComponent();
        var baseIngredients = base.getRequiredIngredients();
        service.addCustomization("EXTRA_SHOT");
        var shot = assertInstanceOf(ExtraShotDecorator.class, machine.getActiveComponent());
        assertSame(base, shot.getDecoratedCoffee());
        var order = service.addCustomization("CARAMEL_SYRUP");
        var caramel = assertInstanceOf(CaramelSyrupDecorator.class, machine.getActiveComponent());
        assertSame(shot, caramel.getDecoratedCoffee());
        assertEquals(185.0, order.getTotalPrice(), 0.001);
        assertEquals("Caffe Latte, Extra Espresso Shot, Caramel Syrup", order.getDescription());
        assertEquals(java.util.Map.of("COFFEE_BEANS", 28, "WATER", 90, "MILK", 150,
                "SUGAR", 10, "CARAMEL_SYRUP", 20), order.getRequiredIngredients());
        assertEquals(120.0, base.getPrice(), 0.001);
        assertEquals(baseIngredients, base.getRequiredIngredients());
        caramel.getRequiredIngredients().clear(); base.getRequiredIngredients().clear();
        assertEquals(28, caramel.getRequiredIngredients().get(IngredientType.COFFEE_BEANS));
        assertEquals(18, base.getRequiredIngredients().get(IngredientType.COFFEE_BEANS));
        // Replacing the order's assembled snapshot is not replacing the retained component recipe.
        order.getRequiredIngredients().clear();
        assertEquals(20, caramel.getRequiredIngredients().get(IngredientType.CARAMEL_SYRUP));
    }

    @Test void actualCoffeeSubstitutionOrderChangesIngredientsWhileAdditivePricesAgree() {
        CoffeeComponent base = new CoffeeFactory().createBaseCoffee(CoffeeType.LATTE);
        CoffeeComponent oatOutside = new OatMilkDecorator(new ExtraMilkDecorator(base));
        CoffeeComponent dairyOutside = new ExtraMilkDecorator(new OatMilkDecorator(base));
        assertEquals(175.0, oatOutside.getPrice(), 0.001);
        assertEquals(oatOutside.getPrice(), dairyOutside.getPrice(), 0.001);
        assertFalse(oatOutside.getRequiredIngredients().containsKey(IngredientType.MILK));
        assertEquals(210, oatOutside.getRequiredIngredients().get(IngredientType.OAT_MILK));
        assertEquals(60, dairyOutside.getRequiredIngredients().get(IngredientType.MILK));
        assertEquals(150, dairyOutside.getRequiredIngredients().get(IngredientType.OAT_MILK));
        assertEquals(150, base.getRequiredIngredients().get(IngredientType.MILK));
        assertFalse(base.getRequiredIngredients().containsKey(IngredientType.OAT_MILK));
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.decorator.*;
        import java.util.*;
        import java.math.BigInteger;
        public class DecoratorClient {
            static void check(boolean ok) { if (!ok) throw new AssertionError(); }
            static String reject(Runnable call) {
                try { call.run(); } catch (IllegalArgumentException e) { return e.getMessage(); }
                throw new AssertionError("expected IllegalArgumentException");
            }
            public static void boundaries() {
                for (long amount : new long[]{0, 1, 99, 100, 101, 1099, Long.MAX_VALUE}) {
                    Quote base = new BaseQuote(amount);
                    for (int percent : new int[]{0, 1, 20, 99, 100}) {
                        long expected = BigInteger.valueOf(amount).subtract(BigInteger.valueOf(amount)
                            .multiply(BigInteger.valueOf(percent)).divide(BigInteger.valueOf(100))).longValueExact();
                        check(new PercentOff(base, percent).amountCents() == expected);
                    }
                    check(new HandlingFee(base, 0).amountCents() == amount);
                }
                for (long bad : new long[]{-1, Long.MIN_VALUE}) {
                    check(reject(() -> new BaseQuote(bad)).equals("base cents must be nonnegative"));
                    check(reject(() -> new HandlingFee(new BaseQuote(1), bad)).equals("fee cents must be nonnegative"));
                }
                for (int bad : new int[]{-1, 101, Integer.MIN_VALUE, Integer.MAX_VALUE})
                    check(reject(() -> new PercentOff(new BaseQuote(1), bad)).equals("percent must be 0..100"));
                check(reject(() -> new HandlingFee(null, 0)).equals("wrapped quote is required"));
                check(reject(() -> new PercentOff(null, 0)).equals("wrapped quote is required"));
                try { new HandlingFee(new BaseQuote(Long.MAX_VALUE), 1).amountCents(); throw new AssertionError(); }
                catch (ArithmeticException expected) { }
                Quote invalid = new Quote() { public long amountCents() { return -1; } public String description() { return "bad"; } };
                check(reject(() -> new HandlingFee(invalid, 0).amountCents()).equals("wrapped amount must be nonnegative"));
                check(reject(() -> new PercentOff(invalid, 100).amountCents()).equals("wrapped amount must be nonnegative"));
            }
            public static void ownership() {
                int[] calls = {0}; long[] value = {1000};
                Quote observed = new Quote() {
                    public long amountCents() { calls[0]++; return value[0]; }
                    public String description() { return "observed"; }
                };
                Quote outer = new PercentOff(new HandlingFee(observed, 200), 20);
                check(calls[0] == 0); // construction retains a link rather than eagerly evaluating.
                check(DecoratorDemo.checkout(outer) == 960 && calls[0] == 1);
                check(DecoratorDemo.checkout(outer) == 960 && calls[0] == 2);
                check(outer.description().equals("observed -> fee(200) -> off(20%)") && calls[0] == 2);
                value[0] = 2000; // explicit counterexample: final links do not freeze arbitrary targets.
                check(outer.amountCents() == 1760 && calls[0] == 3);
                Quote base = new BaseQuote(1000);
                Quote fees = new HandlingFee(new HandlingFee(base, 200), 200);
                check(fees.amountCents() == 1400 && base.amountCents() == 1000);
                check(new PercentOff(new PercentOff(base, 20), 20).amountCents() == 640);
                check(reject(() -> new PercentOff(base, 101)).equals("percent must be 0..100"));
                check(base.amountCents() == 1000 && fees.amountCents() == 1400);
            }
            public static void prediction() {
                Quote base = new BaseQuote(101);
                check(DecoratorDemo.checkout(new PercentOff(new HandlingFee(base, 9), 20)) == 88);
                check(DecoratorDemo.checkout(new HandlingFee(new PercentOff(base, 20), 9)) == 90);
                check(DecoratorDemo.checkout(base) == 101);
            }
            static Map<String, Object> item(String label, String type, Quote q, String reference) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("label", label); item.put("typeLabel", type);
                item.put("amountCents", DecoratorDemo.checkout(q)); item.put("description", q.description());
                if (reference != null) item.put("references", List.of(reference));
                return item;
            }
            public static List<List<Map<String, Object>>> replay() {
                Quote base = new BaseQuote(1000);
                Quote a = new PercentOff(new HandlingFee(base, 200), 20);
                Quote b = new HandlingFee(new PercentOff(base, 20), 200);
                Quote repeated = new HandlingFee(new HandlingFee(base, 200), 200);
                var rejected = item("base", "BaseQuote", base, null);
                rejected.put("rejection", reject(() -> new PercentOff(base, 101)));
                return List.of(
                    List.of(item("base", "BaseQuote", base, null)),
                    List.of(item("base", "BaseQuote", base, null), item("feeThenOff", "PercentOff", a, "PercentOff → HandlingFee → base")),
                    List.of(item("offThenFee", "HandlingFee", b, "HandlingFee → PercentOff → base")),
                    List.of(item("twice", "HandlingFee", repeated, "HandlingFee → HandlingFee → base")),
                    List.of(rejected));
            }
        }
        """;
}
