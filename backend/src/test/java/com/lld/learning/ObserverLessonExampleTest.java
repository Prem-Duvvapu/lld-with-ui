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
class ObserverLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-encoding", "UTF-8", "-d", classes.toString()));
        for (String name : List.of("Notice", "NoticeObserver", "Bulletin", "NoticeLog", "ObserverDemo"))
            args.add(EXAMPLES.resolve("observer/" + name + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ObserverClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "--release", "17", "-encoding", "UTF-8",
                "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ObserverClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void identityOrderAndRepeatedPublication() throws Exception { client.getMethod("identityOrderAndRepeatedPublication").invoke(null); }
    @Test void membershipAndPrediction() throws Exception { client.getMethod("membershipAndPrediction").invoke(null); }
    @Test void runtimeIsolationAndSameEventIdentity() throws Exception { client.getMethod("runtimeIsolationAndSameEventIdentity").invoke(null); }
    @Test void nestedRejectionAndGuardRecovery() throws Exception { client.getMethod("nestedRejectionAndGuardRecovery").invoke(null); }
    @Test void errorPropagatesButFinallyResetsGuard() throws Exception { client.getMethod("errorPropagatesButFinallyResetsGuard").invoke(null); }
    @Test void validationAndDetachedViews() throws Exception { client.getMethod("validationAndDetachedViews").invoke(null); }
    @Test void exactOutputNormalizesOnlyCrLfOnBothSides() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Dfile.encoding=UTF-8", "-cp", classes.toString(), "com.lld.learning.examples.observer.ObserverDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("observer-output.txt")).replace("\r\n", "\n"),
                    actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void independentlyReplaysEverySnapshotLabelTypeAndScalar() throws Exception {
        var json = new ObjectMapper();
        JsonNode actual = json.readTree(json.writeValueAsBytes(client.getMethod("replay").invoke(null)));
        JsonNode expected = json.readTree(EXAMPLES.resolve("observer-snapshots.json").toFile());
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
        Files.writeString(source, "import com.lld.learning.examples.observer.*; public class BoundaryProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics, List.of("--release", "17", "-classpath", classes.toString(),
                    "-d", scratch.toString()), null, manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(message)), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void observersCannotBypassSubscriptionOrEditHistory() throws Exception {
        rejects("void edit(Bulletin b) { b.observers.clear(); }", "private access");
        rejects("void edit(NoticeLog log) { log.messages.clear(); }", "private access");
        rejects("void edit(Notice n) { n.text = null; }", "private access");
    }


    @Test void realNotifierIsolatesRuntimeFailuresButNotErrorsAndRetainsActualViews() {
        var feed = new com.lld.inventory.observer.InAppStockAlertObserver();
        var logging = new com.lld.inventory.observer.LoggingStockAlertObserver();
        var notifier = new com.lld.inventory.observer.StockAlertNotifier(List.of(
                alert -> { throw new IllegalStateException("expected fixture failure"); }, feed, logging));
        var alert = com.lld.inventory.model.StockAlert.builder().productName("Widget")
                .type(com.lld.inventory.model.StockAlert.AlertType.LOW_STOCK).currentStock(2).reorderLevel(3).build();
        notifier.registerObserver(feed); assertEquals(3, notifier.observerCount());
        var previousOut = System.out; var previousErr = System.err;
        var out = new java.io.ByteArrayOutputStream(); var err = new java.io.ByteArrayOutputStream();
        try {
            System.setOut(new java.io.PrintStream(out, true, StandardCharsets.UTF_8));
            System.setErr(new java.io.PrintStream(err, true, StandardCharsets.UTF_8));
            notifier.publish(alert);
        } finally { System.setOut(previousOut); System.setErr(previousErr); }
        assertTrue(out.toString(StandardCharsets.UTF_8).contains("[inventory-alert] LOW_STOCK Widget (stock=2, reorderLevel=3)"));
        assertTrue(err.toString(StandardCharsets.UTF_8).contains("[inventory] observer failed: expected fixture failure"));
        assertEquals(1, feed.recentAlerts().size()); assertSame(alert, feed.recentAlerts().get(0));
        var copy = feed.recentAlerts(); copy.clear(); assertEquals(1, feed.recentAlerts().size());
        var late = new com.lld.inventory.observer.InAppStockAlertObserver();
        var sentinel = new AssertionError("error policy probe");
        var errorSubject = new com.lld.inventory.observer.StockAlertNotifier(List.of(
                event -> { throw sentinel; }, late));
        assertSame(sentinel, assertThrows(AssertionError.class, () -> errorSubject.publish(alert)));
        assertTrue(late.recentAlerts().isEmpty());
    }
    @Test void realInventoryCrossingPublishesOnceToEachRegisteredObserver() {
        var repository = new com.lld.inventory.repository.InventoryRepository();
        var feed = new com.lld.inventory.observer.InAppStockAlertObserver();
        var seen = new ArrayList<com.lld.inventory.model.StockAlert>();
        var notifier = new com.lld.inventory.observer.StockAlertNotifier(List.of(
                feed, new com.lld.inventory.observer.LoggingStockAlertObserver(), seen::add));
        var factory = new com.lld.inventory.strategy.ReorderStrategyFactory(
                new com.lld.inventory.strategy.MinRestockStrategy(), new com.lld.inventory.strategy.EoqReorderStrategy(),
                new com.lld.inventory.strategy.UrgentBufferReorderStrategy());
        var service = new com.lld.inventory.service.InventoryService(repository, notifier, feed, factory);
        var product = service.addProduct(com.lld.inventory.model.Product.builder()
                .sku("OBSERVER-LESSON").name("Widget").currentStock(10).reorderLevel(3).build());
        service.updateStock(product.getId(), 7, "OUTBOUND", "cross threshold");
        assertEquals(1, service.getAlerts().size()); assertEquals(1, seen.size());
        assertSame(seen.get(0), service.getAlerts().get(0));
        assertEquals(com.lld.inventory.model.StockAlert.AlertType.LOW_STOCK, seen.get(0).getType());
        service.updateStock(product.getId(), 1, "OUTBOUND", "remain low");
        assertEquals(1, service.getAlerts().size()); assertEquals(1, seen.size());
    }

    @Test void realInAppViewBoundsHistoryButStillSharesMutableAlertObjects() {
        var feed = new com.lld.inventory.observer.InAppStockAlertObserver();
        for (int i = 0; i < 101; i++)
            feed.onStockAlert(com.lld.inventory.model.StockAlert.builder().id(i).message("original").build());
        var snapshot = feed.recentAlerts();
        assertEquals(100, snapshot.size());
        assertEquals(1L, snapshot.get(0).getId()); assertEquals(100L, snapshot.get(99).getId());
        snapshot.get(0).setMessage("shared reference");
        assertEquals("shared reference", feed.recentAlerts().get(0).getMessage());
        snapshot.clear(); assertEquals(100, feed.recentAlerts().size());
    }
    @Test void realNotifierAllowsControlledNestedPublicationUnlikeTeachingSubject() {
        var calls = new ArrayList<String>();
        com.lld.inventory.observer.StockAlertNotifier[] subject = new com.lld.inventory.observer.StockAlertNotifier[1];
        com.lld.inventory.observer.StockAlertObserver first = event -> {
            calls.add("A:" + event.getMessage());
            if ("outer".equals(event.getMessage()))
                subject[0].publish(com.lld.inventory.model.StockAlert.builder().message("inner").build());
        };
        subject[0] = new com.lld.inventory.observer.StockAlertNotifier(List.of(
                first, event -> calls.add("B:" + event.getMessage())));
        subject[0].publish(com.lld.inventory.model.StockAlert.builder().message("outer").build());
        assertEquals(List.of("A:outer", "A:inner", "B:inner", "B:outer"), calls);
    }
    private static final String CLIENT = """
import com.lld.learning.examples.observer.*;
import java.util.*;

public class ObserverClient {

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

    public static void identityOrderAndRepeatedPublication() {
        Bulletin board = new Bulletin(); List<String> calls = new ArrayList<>();
        NoticeObserver a = n -> calls.add("A:" + n.text()), b = n -> calls.add("B:" + n.text());
        eq(true, board.subscribe(a)); eq(false, board.subscribe(a)); eq(true, board.subscribe(b));
        Notice event = new Notice(" E ");
        eq(0, board.publish(event)); eq(0, board.publish(event));
        eq(List.of("A: E ", "B: E ", "A: E ", "B: E "), calls);
        eq(true, board.unsubscribe(a)); eq(false, board.unsubscribe(a));
        board.subscribe(a); calls.clear(); board.publish(event);
        eq(List.of("B: E ", "A: E "), calls);
        Bulletin identity = new Bulletin();
        class EqualObserver implements NoticeObserver {
            final String label;
            EqualObserver(String label) { this.label = label; }
            public void onNotice(Notice n) { calls.add(label + ":" + n.text()); }
            @Override public boolean equals(Object other) { return other instanceof EqualObserver; }
            @Override public int hashCode() { return 0; }
        }
        var first = new EqualObserver("first"); var second = new EqualObserver("second");
        identity.subscribe(first); identity.subscribe(second); eq(2, identity.subscriberCount());
        identity.unsubscribe(second); eq(1, identity.subscriberCount());
        calls.clear(); identity.publish(new Notice("I")); eq(List.of("first:I"), calls);
    }
    public static void membershipAndPrediction() {
        Bulletin board = new Bulletin(); List<String> calls = new ArrayList<>();
        NoticeObserver b = n -> calls.add("B:" + n.text()), c = n -> calls.add("C:" + n.text());
        NoticeObserver a = n -> {
            calls.add("A:" + n.text()); board.unsubscribe(b); board.subscribe(c);
            throw new IllegalArgumentException("failed after membership edit");
        };
        board.subscribe(a); board.subscribe(b);
        eq(1, board.publish(new Notice("X")));
        eq(1, board.publish(new Notice("Y")));
        eq(List.of("A:X", "B:X", "A:Y", "C:Y"), calls); eq(2, board.subscriberCount());
    }
    public static void runtimeIsolationAndSameEventIdentity() {
        Bulletin board = new Bulletin(); NoticeLog log = new NoticeLog();
        Notice event = new Notice("  keep  "); int[] calls = {0};
        board.subscribe(n -> { eq(true, event == n); calls[0]++; throw new NullPointerException(); });
        board.subscribe(n -> { eq(true, event == n); calls[0]++; throw new IllegalStateException("second"); });
        board.subscribe(log);
        eq(2, board.publish(event)); eq(2, calls[0]); eq(List.of("  keep  "), log.messages());
        eq(2, board.publish(event)); eq(List.of("  keep  ", "  keep  "), log.messages());
    }
    public static void nestedRejectionAndGuardRecovery() {
        Bulletin board = new Bulletin(); NoticeLog healthy = new NoticeLog();
        NoticeObserver nested = n -> board.publish(new Notice("forbidden nested"));
        board.subscribe(nested); board.subscribe(healthy);
        eq(1, board.publish(new Notice("outer")));
        eq(List.of("outer"), healthy.messages());
        board.unsubscribe(nested); eq(0, board.publish(new Notice("recovered")));
        eq(List.of("outer", "recovered"), healthy.messages());
        Bulletin other = new Bulletin(); NoticeLog otherLog = new NoticeLog(); other.subscribe(otherLog);
        board.subscribe(n -> other.publish(n)); board.publish(new Notice("other subject"));
        eq(List.of("other subject"), otherLog.messages());
    }
    public static void errorPropagatesButFinallyResetsGuard() {
        Bulletin board = new Bulletin(); NoticeLog before = new NoticeLog(), after = new NoticeLog();
        AssertionError sentinel = new AssertionError("fatal");
        NoticeObserver bad = n -> { throw sentinel; };
        board.subscribe(before); board.subscribe(bad); board.subscribe(after);
        eq(true, sentinel == fails(AssertionError.class, () -> board.publish(new Notice("first"))));
        eq(List.of("first"), before.messages()); eq(List.of(), after.messages());
        board.unsubscribe(bad); eq(0, board.publish(new Notice("second")));
        eq(List.of("first", "second"), before.messages()); eq(List.of("second"), after.messages());
    }
    public static void validationAndDetachedViews() {
        Bulletin board = new Bulletin(); NoticeLog log = new NoticeLog();
        board.subscribe(log);
        fails(NullPointerException.class, () -> new Notice(null));
        fails(IllegalArgumentException.class, () -> new Notice("  "));
        fails(NullPointerException.class, () -> board.subscribe(null));
        fails(NullPointerException.class, () -> board.unsubscribe(null));
        fails(NullPointerException.class, () -> board.publish(null));
        eq(1, board.subscriberCount()); eq(List.of(), log.messages());
        board.publish(new Notice("kept")); List<String> earlier = log.messages();
        fails(UnsupportedOperationException.class, () -> earlier.add("intrusion"));
        board.publish(new Notice("later")); eq(List.of("kept"), earlier);
        eq(List.of("kept", "later"), log.messages());
        // Null input wins over nested-publication rejection.
        board.subscribe(n -> fails(NullPointerException.class, () -> board.publish(null)));
        eq(0, board.publish(new Notice("valid")));
    }
    static List<Map<String, Object>> views(Bulletin board, NoticeLog feed, NoticeLog audit, NoticeLog late, int failures) {
        return List.of(row("board", "Bulletin", "failures", failures, "subscribers", board.subscriberCount()),
                row("feed", "NoticeLog", "messages", feed.messages().toString()),
                row("audit", "NoticeLog", "messages", audit.messages().toString()),
                row("late", "NoticeLog", "messages", late.messages().toString()));
    }
    public static List<List<Map<String, Object>>> replay() {
        var result = new ArrayList<List<Map<String, Object>>>();
        List<String> directFeed = new ArrayList<>(), directAudit = new ArrayList<>();
        directFeed.add("  Open  "); directAudit.add("  Open  ");
        Bulletin board = new Bulletin(); NoticeLog feed = new NoticeLog(), audit = new NoticeLog(), late = new NoticeLog();
        board.subscribe(feed); board.subscribe(audit);
        result.add(List.of(row("direct", "Plain sinks", "feed", directFeed.toString(), "audit", directAudit.toString()),
                row("board", "Bulletin", "subscribers", board.subscriberCount())));
        boolean duplicate = board.subscribe(feed); int firstFailures = board.publish(new Notice("  Open  "));
        result.add(List.of(row("board", "Bulletin", "duplicateAdded", duplicate, "failures", firstFailures, "subscribers", board.subscriberCount()),
                row("feed", "NoticeLog", "messages", feed.messages().toString()),
                row("audit", "NoticeLog", "messages", audit.messages().toString())));
        NoticeObserver changes = n -> { board.unsubscribe(audit); board.subscribe(late); };
        board.unsubscribe(feed); board.unsubscribe(audit);
        board.subscribe(changes); board.subscribe(feed); board.subscribe(audit);
        result.add(views(board, feed, audit, late, board.publish(new Notice("Change"))));
        board.unsubscribe(changes);
        result.add(views(board, feed, audit, late, board.publish(new Notice("Next"))));
        NoticeObserver nested = n -> board.publish(new Notice("Nested"));
        board.unsubscribe(feed); board.unsubscribe(late);
        board.subscribe(nested); board.subscribe(feed); board.subscribe(late);
        result.add(views(board, feed, audit, late, board.publish(new Notice("Final"))));
        return result;
    }
}
            """;
}
