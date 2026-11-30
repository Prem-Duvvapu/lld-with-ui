package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.atm.model.ATMState;
import com.lld.atm.state.IdleSessionState;
import com.lld.atm.state.SessionStates;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import javax.tools.ToolProvider;
import java.lang.reflect.InvocationTargetException;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

class SingletonLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final String PACKAGE = "com.lld.learning.examples.singleton.";
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> sharedType, configuredType, deskType, contractType;

    @BeforeAll static void compileDisplayedJava() throws Exception {
        var compiler = ToolProvider.getSystemJavaCompiler();
        assertNotNull(compiler);
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String file : List.of("PrintFees", "SharedPrintFees", "ConfiguredPrintFees", "PrintDesk", "SingletonDemo"))
            args.add(EXAMPLES.resolve("singleton/" + file + ".java").toString());
        assertEquals(0, compiler.run(null, null, null, args.toArray(String[]::new)));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()}, null);
        sharedType = loader.loadClass(PACKAGE + "SharedPrintFees");
        configuredType = loader.loadClass(PACKAGE + "ConfiguredPrintFees");
        deskType = loader.loadClass(PACKAGE + "PrintDesk");
        contractType = loader.loadClass(PACKAGE + "PrintFees");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }

    private static Object call(Object object, String method, Class<?>[] types, Object... args) throws Exception {
        try { return object.getClass().getMethod(method, types).invoke(object, args); }
        catch (InvocationTargetException wrapped) {
            if (wrapped.getCause() instanceof RuntimeException cause) throw cause;
            throw wrapped;
        }
    }
    private static Object shared() throws Exception { return sharedType.getMethod("instance").invoke(null); }
    private static Object configured(int max, int cents) throws Exception {
        try { return configuredType.getConstructor(int.class, int.class).newInstance(max, cents); }
        catch (InvocationTargetException wrapped) {
            if (wrapped.getCause() instanceof RuntimeException cause) throw cause;
            throw wrapped;
        }
    }
    private static Object desk(Object fees) throws Exception { return deskType.getConstructor(contractType).newInstance(fees); }
    private static int fee(Object fees, int pages) throws Exception { return (Integer) call(fees, "feeCents", new Class<?>[]{int.class}, pages); }
    private static int quote(Object desk, int pages) throws Exception { return (Integer) call(desk, "quoteCents", new Class<?>[]{int.class}, pages); }
    private static boolean shares(Object a, Object b) throws Exception { return (Boolean) call(a, "sharesPolicyWith", new Class<?>[]{deskType}, b); }

    @Test void repeatedAccessAndSeparateConsumersShareExactlyThePolicy() throws Exception {
        Object policy = shared();
        assertSame(policy, shared());
        Object a = desk(policy), b = desk(shared());
        assertNotSame(a, b);
        assertTrue(shares(a, b));
        for (int pages = 1; pages <= 20; pages++) {
            assertEquals(pages * 50, fee(policy, pages));
            assertEquals(pages * 50, quote(a, pages));
        }
    }

    @ParameterizedTest @ValueSource(ints = {Integer.MIN_VALUE, -1, 0, 21, Integer.MAX_VALUE})
    void invalidRequestsDoNotChangeIdentityOrLaterCalculation(int pages) throws Exception {
        Object policy = shared();
        var rejection = assertThrowsExactly(IllegalArgumentException.class, () -> fee(policy, pages));
        assertEquals("pages must be 1..20", rejection.getMessage());
        assertSame(policy, shared());
        assertEquals(150, fee(policy, 3));
    }

    @Test void ordinaryPoliciesSupportIndependentValuesAndEqualValuesWithoutIdentity() throws Exception {
        Object cheap = configured(20, 30), premium = configured(20, 70);
        assertNotSame(cheap, premium);
        assertEquals(60, fee(cheap, 2));
        assertEquals(140, fee(premium, 2));
        assertFalse(shares(desk(cheap), desk(premium)));
        Object equalA = configured(20, 50), equalB = configured(20, 50);
        assertNotSame(equalA, equalB);
        assertEquals(fee(equalA, 2), fee(equalB, 2));
        assertFalse(shares(desk(equalA), desk(equalB)));
        assertEquals(1_000_000, fee(configured(1000, 1000), 1000));
        assertEquals(1, fee(configured(1, 1), 1));
    }

    @Test void configuredValidationHasExplicitBoundsAndConstructorPrecedence() throws Exception {
        for (int invalid : new int[]{Integer.MIN_VALUE, 0, 1001, Integer.MAX_VALUE}) {
            assertEquals("maxPages must be 1..1000", assertThrows(IllegalArgumentException.class,
                    () -> configured(invalid, 0)).getMessage());
            assertEquals("centsPerPage must be 1..1000", assertThrows(IllegalArgumentException.class,
                    () -> configured(20, invalid)).getMessage());
        }
        Object policy = configured(7, 30);
        assertEquals("pages must be 1..7", assertThrows(IllegalArgumentException.class, () -> fee(policy, 8)).getMessage());
        assertEquals(210, fee(policy, 7));
        var nullPolicy = assertThrows(InvocationTargetException.class, () -> desk(null));
        assertInstanceOf(NullPointerException.class, nullPolicy.getCause());
        assertEquals("fees", nullPolicy.getCause().getMessage());
    }

    @Test void isolatedDefiningLoadersHaveDifferentClassAssociatedInstances() throws Exception {
        try (var first = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()}, null);
             var second = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()}, null)) {
            Class<?> a = first.loadClass(PACKAGE + "SharedPrintFees"), b = second.loadClass(PACKAGE + "SharedPrintFees");
            Object instanceA = a.getMethod("instance").invoke(null), instanceB = b.getMethod("instance").invoke(null);
            assertNotSame(a, b);
            assertNotSame(instanceA, instanceB);
            assertSame(instanceA, a.getMethod("instance").invoke(null));
            assertSame(instanceB, b.getMethod("instance").invoke(null));
            assertFalse(a.isInstance(instanceB));
            assertEquals(100, fee(instanceA, 2));
            assertEquals(100, fee(instanceB, 2));
        }
    }

    @Test void concurrentFirstAccessReturnsOneIdentityForTheFreshLoadedClass() throws Exception {
        try (var fresh = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()}, null)) {
            Class<?> type = fresh.loadClass(PACKAGE + "SharedPrintFees"); // load without initializing
            var accessor = type.getMethod("instance");
            var pool = Executors.newFixedThreadPool(8);
            var ready = new CountDownLatch(8);
            var start = new CountDownLatch(1);
            try {
                var futures = new ArrayList<java.util.concurrent.Future<Object>>();
                for (int i = 0; i < 8; i++) futures.add(pool.submit(() -> {
                    ready.countDown();
                    if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("start timed out");
                    Object policy = accessor.invoke(null);
                    assertEquals(1000, fee(policy, 20));
                    return policy;
                }));
                assertTrue(ready.await(5, TimeUnit.SECONDS));
                start.countDown();
                Object first = futures.get(0).get(10, TimeUnit.SECONDS);
                for (var future : futures) assertSame(first, future.get(10, TimeUnit.SECONDS));
            } finally {
                start.countDown(); pool.shutdownNow();
                assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS));
            }
        }
    }

    @Test void ordinaryExternalClientsCannotInvokeThePrivateConstructor() throws Exception {
        Path client = scratch.resolve("ExternalClient.java");
        Files.writeString(client, "import " + PACKAGE + "SharedPrintFees; class ExternalClient { Object make() { return new SharedPrintFees(); } }");
        var diagnostics = new javax.tools.DiagnosticCollector<javax.tools.JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, null, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()), null,
                    manager.getJavaFileObjects(client)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getCode().contains("report.access")));
        }
    }

    @Test void exactRecordedConsoleOutputComesFromCanonicalMain() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), PACKAGE + "SingletonDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), output);
            assertEquals(Files.readString(EXAMPLES.resolve("singleton-output.txt")).replace("\r\n", "\n"), output.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedScalarIsVerifiedAgainstExecutedBehavior() throws Exception {
        JsonNode snapshots = JSON.readTree(EXAMPLES.resolve("singleton-snapshots.json").toFile());
        assertEquals(5, snapshots.size());
        Object policy = shared(), a = desk(policy), b = desk(shared());
        var expected = new ArrayList<JsonNode>();
        expected.add(JSON.createObjectNode().put("same reference", policy == shared()).put("pages", 2).put("feeCents", fee(policy, 2)));
        expected.add(JSON.createObjectNode().put("same policy", shares(a, b)).put("first feeCents", quote(a, 2)).put("second feeCents", quote(b, 2)));
        Object cheap = desk(configured(20, 30)), premium = desk(configured(20, 70));
        expected.add(JSON.createObjectNode().put("same policy", shares(cheap, premium)).put("first feeCents", quote(cheap, 2)).put("second feeCents", quote(premium, 2)));
        var rejected = assertThrows(IllegalArgumentException.class, () -> quote(a, 21));
        expected.add(JSON.createObjectNode().put("rejection", rejected.getClass().getSimpleName() + ": " + rejected.getMessage())
                .put("same reference", policy == shared()).put("pages", 3).put("feeCents", quote(b, 3)));
        Object equalA = desk(configured(20, 50)), equalB = desk(configured(20, 50));
        expected.add(JSON.createObjectNode().put("same policy", shares(equalA, equalB)).put("first feeCents", quote(equalA, 2)).put("second feeCents", quote(equalB, 2)));
        for (int i = 0; i < snapshots.size(); i++) {
            assertEquals(1, snapshots.get(i).get("items").size());
            var actual = JSON.createObjectNode();
            for (JsonNode field : snapshots.get(i).get("items").get(0).get("fields")) {
                assertTrue(field.get("value").isValueNode());
                assertFalse(actual.has(field.get("name").asText()));
                actual.set(field.get("name").asText(), field.get("value"));
            }
            assertEquals(expected.get(i), actual, "snapshot " + i);
        }
    }

    @Test void actualAtmDescriptorHasTheBoundedIdentityAndTransitionContract() {
        assertSame(IdleSessionState.INSTANCE, SessionStates.of(ATMState.IDLE));
        assertSame(SessionStates.of(ATMState.IDLE), SessionStates.of(ATMState.IDLE));
        assertEquals(ATMState.IDLE, IdleSessionState.INSTANCE.getStatus());
        assertEquals(Set.of(ATMState.CARD_INSERTED, ATMState.CARD_BLOCKED), IdleSessionState.INSTANCE.allowedNext());
        assertNotSame(SessionStates.of(ATMState.IDLE), SessionStates.of(ATMState.CARD_INSERTED));
    }
}
