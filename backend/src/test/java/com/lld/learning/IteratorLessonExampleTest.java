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
class IteratorLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndIndependentClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-encoding", "UTF-8", "-d", classes.toString()));
        for (String name : List.of("ReadingList", "TitleIterator", "IteratorDemo"))
            args.add(EXAMPLES.resolve("iterator/" + name + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("IteratorClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, "--release", "17", "-encoding", "UTF-8",
                "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("IteratorClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void protocolAndDuplicates() throws Exception { client.getMethod("protocolAndDuplicates").invoke(null); }
    @Test void snapshotAtCreationAndAfterMutation() throws Exception { client.getMethod("snapshotAtCreationAndAfterMutation").invoke(null); }
    @Test void emptyAndRepeatedExhaustion() throws Exception { client.getMethod("emptyAndRepeatedExhaustion").invoke(null); }
    @Test void removalAlwaysUnsupportedAndStatePreserved() throws Exception { client.getMethod("removalAlwaysUnsupportedAndStatePreserved").invoke(null); }
    @Test void invalidMutationAndExtremeIndex() throws Exception { client.getMethod("invalidMutationAndExtremeIndex").invoke(null); }
    @Test void prediction() throws Exception { client.getMethod("prediction").invoke(null); }
    @Test void exactOutputNormalizesOnlyCrLfOnBothSides() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-Dfile.encoding=UTF-8", "-cp", classes.toString(), "com.lld.learning.examples.iterator.IteratorDemo")
                .redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("iterator-output.txt")).replace("\r\n", "\n"),
                    actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void independentlyReplaysEverySnapshotLabelTypeAndScalar() throws Exception {
        var json = new ObjectMapper();
        JsonNode actual = json.readTree(json.writeValueAsBytes(client.getMethod("replay").invoke(null)));
        JsonNode expected = json.readTree(EXAMPLES.resolve("iterator-snapshots.json").toFile());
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
        Files.writeString(source, "import com.lld.learning.examples.iterator.*; public class BoundaryProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics, List.of("--release", "17", "-classpath", classes.toString(),
                    "-d", scratch.toString()), null, manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains(message)), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void backingStorageAndCursorArePrivate() throws Exception {
        rejects("void edit(ReadingList list) { list.titles.clear(); }", "private access");
        rejects("void skip(TitleIterator i) { i.cursor = 10; }", "private access");
    }
    @Test void externalClientsCannotConstructOrReplaceSnapshotState() throws Exception {
        rejects("Object i = new TitleIterator(java.util.List.of());", "cannot be accessed from outside package");
        rejects("void edit(TitleIterator i) { i.snapshot.clear(); }", "private access");
    }


    @Test void actualCachePoliciesConsumeJdkIteratorsWithoutRemovingCandidates() {
        var fifo = new com.lld.cachelibrary.strategy.FifoEvictionPolicy<String>();
        var lru = new com.lld.cachelibrary.strategy.LruEvictionPolicy<String>();
        assertNull(fifo.evictionCandidate()); assertNull(lru.evictionCandidate());
        for (String key : List.of("A", "B", "C")) { fifo.onInsert(key); lru.onInsert(key); }
        fifo.onAccess("A"); lru.onAccess("A");
        assertEquals("A", fifo.evictionCandidate()); assertEquals("A", fifo.evictionCandidate());
        assertEquals("B", lru.evictionCandidate()); assertEquals("B", lru.evictionCandidate());
        fifo.onRemove("A"); lru.onRemove("B");
        assertEquals("B", fifo.evictionCandidate()); assertEquals("C", lru.evictionCandidate());
    }

    private static final String CLIENT = """
import com.lld.learning.examples.iterator.*;
import java.util.*;

public class IteratorClient {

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

    static ReadingList list(String... titles) {
        var list = new ReadingList(); for (String title : titles) list.add(title); return list;
    }
    static List<String> drain(Iterator<String> cursor) {
        var result = new ArrayList<String>(); cursor.forEachRemaining(result::add); return result;
    }
    public static void protocolAndDuplicates() {
        Iterable<String> aggregate = list(" A ", "B", " A ");
        Iterator<String> a = aggregate.iterator(), b = aggregate.iterator();
        eq(true, a.hasNext()); eq(true, a.hasNext());
        eq(" A ", a.next()); eq(" A ", b.next());
        eq("B", a.next()); eq(List.of("B", " A "), drain(b));
        eq(List.of(" A "), drain(a));
        var enhanced = new ArrayList<String>();
        for (String title : aggregate) enhanced.add(title);
        eq(List.of(" A ", "B", " A "), enhanced);
    }
    public static void snapshotAtCreationAndAfterMutation() {
        ReadingList source = list("A", "B", "C");
        Iterator<String> before = source.iterator();
        eq("B", source.removeAt(1)); source.add("D");
        // Mutation happened before the old cursor's first next.
        eq(List.of("A", "B", "C"), drain(before));
        eq(List.of("A", "C", "D"), drain(source.iterator()));
        Iterator<String> independent = source.iterator();
        source.removeAt(0); source.removeAt(0); source.removeAt(0);
        eq(0, source.size()); eq(List.of("A", "C", "D"), drain(independent));
    }
    public static void emptyAndRepeatedExhaustion() {
        Iterator<String> empty = list().iterator();
        eq(false, empty.hasNext());
        for (int i = 0; i < 3; i++) {
            eq("reading list exhausted", fails(NoSuchElementException.class, empty::next).getMessage());
            eq(false, empty.hasNext());
        }
        Iterator<String> one = list("Z").iterator();
        eq("Z", one.next());
        fails(NoSuchElementException.class, one::next); eq(false, one.hasNext());
    }
    public static void removalAlwaysUnsupportedAndStatePreserved() {
        ReadingList source = list("Z"); Iterator<String> iterator = source.iterator();
        eq("snapshot is read-only", fails(UnsupportedOperationException.class, iterator::remove).getMessage());
        eq("Z", iterator.next());
        fails(UnsupportedOperationException.class, iterator::remove);
        fails(NoSuchElementException.class, iterator::next);
        fails(UnsupportedOperationException.class, iterator::remove);
        eq(List.of("Z"), drain(source.iterator())); eq(1, source.size());
    }
    public static void invalidMutationAndExtremeIndex() {
        ReadingList source = list("kept"); Iterator<String> old = source.iterator();
        fails(NullPointerException.class, () -> source.add(null));
        fails(IllegalArgumentException.class, () -> source.add("  "));
        for (int index : new int[]{-1, 1, Integer.MIN_VALUE, Integer.MAX_VALUE})
            fails(IndexOutOfBoundsException.class, () -> source.removeAt(index));
        eq(1, source.size()); eq("kept", old.next());
        source.add("valid"); eq(List.of("kept", "valid"), drain(source.iterator()));
    }
    public static void prediction() {
        ReadingList source = list("A", "B", "A");
        Iterator<String> i = source.iterator(); eq("A", i.next());
        source.removeAt(1); source.add("C");
        eq(List.of("B", "A"), drain(i));
        eq(List.of("A", "A", "C"), drain(source.iterator()));
    }
    public static List<List<Map<String, Object>>> replay() {
        String[] plain = {"  Maps  ", "Locks"};
        ReadingList shelf = list(plain);
        Iterator<String> old = shelf.iterator();
        var result = new ArrayList<List<Map<String, Object>>>();
        result.add(List.of(row("plain", "Indexed traversal", "first", plain[0], "second", plain[1]),
                row("shelf", "ReadingList", "size", shelf.size()),
                row("old", "TitleIterator", "hasNext", old.hasNext())));
        boolean p1 = old.hasNext(), p2 = old.hasNext();
        String first = old.next();
        result.add(List.of(row("old", "TitleIterator", "peek1", p1, "peek2", p2, "first", first, "hasNext", old.hasNext())));
        String removed = shelf.removeAt(0); shelf.add("Queues");
        Iterator<String> fresh = shelf.iterator();
        String oldNext = old.next(), freshFirst = fresh.next(), freshSecond = fresh.next();
        result.add(List.of(row("shelf", "ReadingList", "removed", removed, "size", shelf.size()),
                row("old", "TitleIterator", "next", oldNext, "hasNext", old.hasNext()),
                row("fresh", "TitleIterator", "first", freshFirst, "second", freshSecond, "hasNext", fresh.hasNext())));
        Throwable exhausted = fails(NoSuchElementException.class, old::next);
        result.add(List.of(row("old", "TitleIterator", "exception", exhausted.getClass().getSimpleName(),
                "message", exhausted.getMessage(), "hasNext", old.hasNext())));
        Throwable unsupported = fails(UnsupportedOperationException.class, fresh::remove);
        result.add(List.of(row("fresh", "TitleIterator", "exception", unsupported.getClass().getSimpleName(),
                "message", unsupported.getMessage(), "hasNext", fresh.hasNext()),
                row("shelf", "ReadingList", "size", shelf.size(), "newFirst", shelf.iterator().next())));
        return result;
    }
}
            """;
}
