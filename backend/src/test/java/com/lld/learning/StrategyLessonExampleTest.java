package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import javax.tools.*;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;



/** Compiles the exact raw-imported source and a separately compiled public client. */
class StrategyLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-encoding", "UTF-8", "-d", classes.toString()));
        for (String name : List.of("Tariff", "PerUnitTariff", "CappedTariff", "QuoteDesk", "Tariffs", "StrategyDemo"))
            args.add(EXAMPLES.resolve("strategy/" + name + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("StrategyClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "--release", "17", "-encoding", "UTF-8",
                "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("StrategyClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void commonContractAndBoundaryPrices() throws Exception { client.getMethod("commonContractAndBoundaryPrices").invoke(null); }
    @Test void exactExtremeMathematicsAgainstBigInteger() throws Exception { client.getMethod("exactExtremeMathematicsAgainstBigInteger").invoke(null); }
    @Test void validationAndReuseAfterFailure() throws Exception { client.getMethod("validationAndReuseAfterFailure").invoke(null); }
    @Test void selectionBoundaryAndRetainedPairing() throws Exception { client.getMethod("selectionBoundaryAndRetainedPairing").invoke(null); }
    @Test void independentlyCompiledStrategyAndSingleDispatch() throws Exception { client.getMethod("independentlyCompiledStrategyAndSingleDispatch").invoke(null); }
    @Test void prediction() throws Exception { client.getMethod("prediction").invoke(null); }
    @Test void exactOutputNormalizesOnlyCrLfOnBothSides() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Dfile.encoding=UTF-8", "-cp", classes.toString(), "com.lld.learning.examples.strategy.StrategyDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("strategy-output.txt")).replace("\r\n", "\n"),
                    actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void independentlyReplaysEverySnapshotLabelTypeAndScalar() throws Exception {
        var json = new ObjectMapper();
        JsonNode actual = json.readTree(json.writeValueAsBytes(client.getMethod("replay").invoke(null)));
        JsonNode expected = json.readTree(EXAMPLES.resolve("strategy-snapshots.json").toFile());
        assertEquals(5, expected.size()); assertEquals(expected.size(), actual.size());
        for (int step = 0; step < expected.size(); step++) {
            JsonNode items = expected.get(step).get("items");
            assertEquals(actual.get(step).size(), items.size());
            for (int i = 0; i < items.size(); i++) {
                JsonNode item = items.get(i), values = actual.get(step).get(i);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new HashSet<String>();
                for (JsonNode field : item.get("fields")) {
                    assertTrue(names.add(field.get("name").asText()));
                    assertTrue(field.get("value").isValueNode());
                    assertEquals(values.get(field.get("name").asText()), field.get("value"),
                            "step " + step + " item " + i + " field " + field.get("name"));
                }
            }
        }
    }
    private void rejects(String member, String message) throws Exception {
        Path source = scratch.resolve("BoundaryProbe.java");
        Files.writeString(source, "import com.lld.learning.examples.strategy.*; public class BoundaryProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics, List.of("--release", "17", "-classpath", classes.toString(),
                    "-d", scratch.toString()), null, manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(message)), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void configurationAndRetainedStrategyArePrivate() throws Exception {
        rejects("void edit(PerUnitTariff t) { t.rateCents = 1; }", "private access");
        rejects("void edit(CappedTariff t) { t.capCents = 1; }", "private access");
        rejects("void edit(QuoteDesk d) { d.tariff = units -> 0; }", "private access");
    }


    @Test void actualParkingStrategiesAndEnumFactoryHaveTheirOwnTimeAndPriceContract() {
        var hourly = new com.lld.parkinglot.strategy.HourlyPricingStrategy();
        var flat = new com.lld.parkinglot.strategy.FlatRatePricingStrategy();
        var dynamic = new com.lld.parkinglot.strategy.DynamicPricingStrategy();
        var factory = new com.lld.parkinglot.strategy.PricingStrategyFactory(hourly, flat, dynamic);
        var start = java.time.LocalDateTime.of(2026, 1, 1, 10, 0);
        var ticket = new com.lld.parkinglot.model.Ticket("STRATEGY", "CAR-1",
                com.lld.parkinglot.model.VehicleType.CAR, "S1", start);
        ticket.setExitTime(start.plusMinutes(90));
        assertSame(hourly, factory.getStrategy(null)); assertSame(hourly, factory.getStrategy(" "));
        assertSame(flat, factory.getStrategy(" flat ")); assertSame(dynamic, factory.getStrategy("dynamic"));
        assertEquals(20.0, factory.getStrategy("HOURLY").calculatePrice(ticket));
        assertEquals(50.0, factory.getStrategy("FLAT").calculatePrice(ticket));
        assertEquals(30.0, factory.getStrategy("DYNAMIC").calculatePrice(ticket));
        ticket.setExitTime(start.plusMinutes(120)); assertEquals(40.0, hourly.calculatePrice(ticket));
        assertThrows(com.lld.parkinglot.exception.InvalidParkingRequestException.class, () -> factory.getStrategy("FREE"));
        assertSame(hourly, factory.getStrategy("HOURLY"));
    }
    @Test void realParkingScanDispatchesThroughFactoryOnDetachedPreview() {
        var repository = new com.lld.parkinglot.repository.ParkingLotRepository();
        repository.addGate(new com.lld.parkinglot.model.Gate("EXIT", "Exit gate", com.lld.parkinglot.model.Gate.GateType.EXIT));
        var start = java.time.LocalDateTime.of(2026, 1, 1, 10, 0);
        var live = new com.lld.parkinglot.model.Ticket("SCAN", "CAR-2",
                com.lld.parkinglot.model.VehicleType.CAR, "S2", start);
        repository.saveTicket(live);
        var calls = new ArrayList<com.lld.parkinglot.model.Ticket>();
        var hourly = new com.lld.parkinglot.strategy.HourlyPricingStrategy() {
            @Override public double calculatePrice(com.lld.parkinglot.model.Ticket ticket) { calls.add(ticket); return 42.0; }
        };
        var service = new com.lld.parkinglot.service.ParkingLotService(repository,
                new com.lld.parkinglot.strategy.SpotAssignmentStrategyFactory(
                        new com.lld.parkinglot.strategy.NearestSpotStrategy(), new com.lld.parkinglot.strategy.FarthestSpotStrategy()),
                new com.lld.parkinglot.strategy.PricingStrategyFactory(hourly,
                        new com.lld.parkinglot.strategy.FlatRatePricingStrategy(), new com.lld.parkinglot.strategy.DynamicPricingStrategy()));
        var preview = service.scanTicket("EXIT", "SCAN", "HOURLY");
        assertEquals(1, calls.size()); assertSame(preview, calls.get(0)); assertNotSame(live, preview);
        assertEquals(42.0, preview.getAmount()); assertNotNull(preview.getExitTime());
        assertNull(live.getExitTime()); assertEquals(0.0, live.getAmount());
        calls.clear();
        var paid = repository.completeExit("SCAN", start.plusMinutes(90), hourly, "CASH");
        assertEquals(1, calls.size()); assertSame(paid, calls.get(0));
        assertEquals(42.0, paid.getAmount());
        assertEquals(com.lld.parkinglot.model.Ticket.PaymentStatus.PAID, paid.getPaymentStatus());
    }

    private static final String CLIENT = """
import com.lld.learning.examples.strategy.*;
import java.math.BigInteger;
import java.util.*;

public class StrategyClient {

    static void eq(Object expected, Object actual) {
        if (!java.util.Objects.equals(expected, actual))
            throw new AssertionError("expected [" + expected + "], got [" + actual + "]");
    }
    static <T extends Throwable> T fails(Class<T> type, Runnable operation) {
        try { operation.run(); }
        catch (Throwable failure) {
            if (failure.getClass() != type) throw new AssertionError("wrong failure", failure);
            return type.cast(failure);
        }
        throw new AssertionError("expected " + type.getName());
    }
    static Map<String, Object> row(String label, String type, Object... fields) {
        var result = new LinkedHashMap<String, Object>();
        result.put("label", label); result.put("typeLabel", type);
        for (int i = 0; i < fields.length; i += 2) result.put((String) fields[i], fields[i + 1]);
        return result;
    }

    public static void commonContractAndBoundaryPrices() {
        Tariff metered = new PerUnitTariff(40), capped = new CappedTariff(40, 100);
        for (Tariff policy : List.of(metered, capped)) {
            eq(0L, policy.quote(0)); eq(40L, policy.quote(1)); eq(80L, policy.quote(2));
            eq("units must be nonnegative", fails(IllegalArgumentException.class, () -> policy.quote(-1)).getMessage());
            fails(IllegalArgumentException.class, () -> policy.quote(Long.MIN_VALUE));
            eq(80L, policy.quote(2));
        }
        eq(120L, metered.quote(3)); eq(100L, capped.quote(3));
        eq(200L, metered.quote(5)); eq(100L, capped.quote(5));
    }
    public static void exactExtremeMathematicsAgainstBigInteger() {
        long[] values = {0, 1, 2, 3, 7, 100, Long.MAX_VALUE / 2, Long.MAX_VALUE - 1, Long.MAX_VALUE};
        BigInteger max = BigInteger.valueOf(Long.MAX_VALUE);
        for (long rate : values) for (long units : values) {
            BigInteger product = BigInteger.valueOf(rate).multiply(BigInteger.valueOf(units));
            Tariff plain = new PerUnitTariff(rate);
            if (product.compareTo(max) > 0) fails(ArithmeticException.class, () -> plain.quote(units));
            else eq(product.longValueExact(), plain.quote(units));
            for (long cap : values) {
                Tariff capped = new CappedTariff(rate, cap);
                eq(product.min(BigInteger.valueOf(cap)).longValueExact(), capped.quote(units));
            }
        }
    }
    public static void validationAndReuseAfterFailure() {
        fails(IllegalArgumentException.class, () -> new PerUnitTariff(-1));
        fails(IllegalArgumentException.class, () -> new CappedTariff(-1, 10));
        fails(IllegalArgumentException.class, () -> new CappedTariff(10, -1));
        fails(NullPointerException.class, () -> new QuoteDesk(null));
        for (Tariff zero : List.of(new PerUnitTariff(0), new CappedTariff(0, 0), new CappedTariff(100, 0))) {
            eq(0L, zero.quote(Long.MAX_VALUE));
            fails(IllegalArgumentException.class, () -> zero.quote(-1));
            eq(0L, zero.quote(1));
        }
        Tariff overflowing = new PerUnitTariff(Long.MAX_VALUE);
        fails(ArithmeticException.class, () -> overflowing.quote(2));
        eq(Long.MAX_VALUE, overflowing.quote(1));
    }
    public static void selectionBoundaryAndRetainedPairing() {
        Tariffs selector = new Tariffs();
        for (String absent : new String[]{null, "", "   "}) eq(120L, selector.select(absent).quote(3));
        Locale previous = Locale.getDefault();
        try {
            Locale.setDefault(Locale.forLanguageTag("tr-TR"));
            eq(100L, selector.select(" capped ").quote(3));
            eq(120L, selector.select(" metered ").quote(3));
        } finally { Locale.setDefault(previous); }
        QuoteDesk old = new QuoteDesk(selector.select("METERED"));
        fails(IllegalArgumentException.class, () -> selector.select("FREE"));
        fails(IllegalArgumentException.class, () -> selector.select("METERED extra"));
        eq(120L, old.quote(3)); eq(100L, new QuoteDesk(selector.select("CAPPED")).quote(3));
    }
    public static void independentlyCompiledStrategyAndSingleDispatch() {
        class Free implements Tariff {
            int calls;
            public long quote(long units) { calls++; Tariff.requireUnits(units); return 0; }
        }
        Free extension = new Free(); QuoteDesk first = new QuoteDesk(extension), second = new QuoteDesk(extension);
        eq(0L, first.quote(Long.MAX_VALUE)); eq(1, extension.calls);
        eq(0L, second.quote(10)); eq(2, extension.calls);
        fails(IllegalArgumentException.class, () -> first.quote(-1)); eq(3, extension.calls);
        IllegalStateException sentinel = new IllegalStateException("delegate failure");
        QuoteDesk throwing = new QuoteDesk(units -> { throw sentinel; });
        eq(true, sentinel == fails(IllegalStateException.class, () -> throwing.quote(1)));
    }
    public static void prediction() {
        QuoteDesk metered = new QuoteDesk(new PerUnitTariff(7)), capped = new QuoteDesk(new CappedTariff(7, 20));
        eq(21L, metered.quote(3)); eq(20L, capped.quote(3));
        fails(ArithmeticException.class, () -> metered.quote(Long.MAX_VALUE)); eq(20L, capped.quote(Long.MAX_VALUE));
        eq(14L, metered.quote(2)); eq(14L, capped.quote(2));
    }
    public static List<List<Map<String, Object>>> replay() {
        var result = new ArrayList<List<Map<String, Object>>>();
        Tariffs selection = new Tariffs();
        QuoteDesk metered = new QuoteDesk(selection.select(null)), capped = new QuoteDesk(selection.select(" capped "));
        result.add(List.of(row("plain", "Direct formula", "cents", Math.multiplyExact(3L, 40L)),
                row("metered", "QuoteDesk", "units", 3, "cents", metered.quote(3))));
        result.add(List.of(row("capped", "QuoteDesk", "units", 3, "cents", capped.quote(3))));
        long meteredZero = metered.quote(0), cappedZero = capped.quote(0);
        String m = fails(IllegalArgumentException.class, () -> metered.quote(-1)).getMessage();
        String c = fails(IllegalArgumentException.class, () -> capped.quote(-1)).getMessage();
        result.add(List.of(row("metered", "QuoteDesk", "zero", meteredZero, "rejection", m),
                row("capped", "QuoteDesk", "zero", cappedZero, "rejection", c)));
        Throwable overflow = fails(ArithmeticException.class, () -> metered.quote(Long.MAX_VALUE));
        result.add(List.of(row("metered", "QuoteDesk", "exception", overflow.getClass().getSimpleName()),
                row("capped", "QuoteDesk", "units", Long.toString(Long.MAX_VALUE), "cents", capped.quote(Long.MAX_VALUE))));
        Throwable unknown = fails(IllegalArgumentException.class, () -> selection.select("free"));
        result.add(List.of(row("selection", "Tariffs", "exception", unknown.getClass().getSimpleName()),
                row("metered", "QuoteDesk", "units", 2, "cents", metered.quote(2)),
                row("capped", "QuoteDesk", "units", 2, "cents", capped.quote(2))));
        return result;
    }
}
            """;
}
