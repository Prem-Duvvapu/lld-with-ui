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

/** Compiles exact displayed sources and an independent external client; starts no server. */
class FacadeLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("AdmissionFees","SeatLedger","VisitPass","VisitFacade","FacadeDemo")) args.add(EXAMPLES.resolve("facade/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("FacadeClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("FacadeClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.facade.FacadeDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("facade-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("facade-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            assertFalse(recorded.get(step).get("title").asText().isBlank());
            assertFalse(recorded.get(step).get("explanation").asText().isBlank());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (var field : item.get("fields")) {
                    assertTrue(field.get("value").isValueNode());
                    String name = field.get("name").asText();
                    assertTrue(names.add(name));
                    assertTrue(values.has(name), name);
                    assertEquals(values.get(name), field.get("value"));
                }
            }
        }
    }
    @ParameterizedTest @ValueSource(strings = {"void bypass(VisitFacade f) { f.seats = null; }","void bypass(SeatLedger s) { s.reserved = 99; }","void bypass(VisitPass p) { p.guests = 99; }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("FacadeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.facade.*; public class FacadeProbe { " + member + " }");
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
    @Test void actualParkingFacadeCoordinatesPreviewAndExitWithoutPreviewMutation() {
        var repository = new com.lld.parkinglot.repository.ParkingLotRepository();
        new com.lld.parkinglot.config.ParkingLotInitializer(repository).run();
        var service = new com.lld.parkinglot.service.ParkingLotService(repository);
        int before = service.getAvailableSpotsByType("CAR").size();
        var ticket = service.entry("G1", "FACADE-CLIENT", "CAR", "NEAREST");
        String number = ticket.getTicketNumber(), spot = ticket.getSpotId();
        assertEquals(before-1, service.getAvailableSpotsByType("CAR").size());
        var preview = service.scanTicket("G3", number, "FLAT");
        assertEquals(50.0, preview.getAmount());
        assertNotSame(ticket, preview);
        assertEquals(com.lld.parkinglot.model.Ticket.PaymentStatus.UNPAID, repository.getTicket(number).getPaymentStatus());
        assertNull(repository.getTicket(number).getExitTime());
        assertTrue(repository.getSpot(spot).isOccupied());
        var paid = service.payAndExit("G3", number, "FLAT", "CASH");
        assertEquals(50.0, paid.getAmount());
        assertEquals(com.lld.parkinglot.model.Ticket.PaymentStatus.PAID, paid.getPaymentStatus());
        assertNotNull(paid.getExitTime());
        assertFalse(repository.getSpot(spot).isOccupied());
        assertEquals(before, service.getAvailableSpotsByType("CAR").size());
        assertEquals(com.lld.parkinglot.model.Ticket.PaymentStatus.UNPAID, preview.getPaymentStatus());
        assertThrows(com.lld.parkinglot.exception.TicketAlreadyExitedException.class,
                () -> service.payAndExit("G3",number,"FLAT","CASH"));
    }

    private static final String CLIENT = """

        import com.lld.learning.examples.facade.*;
        import java.util.*;
        import java.util.concurrent.*;
        public class FacadeClient {

        static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
        static <T extends Throwable> String reject(Class<T> kind, Runnable call) {
            try { call.run(); }
            catch (Throwable e) { if (!kind.isInstance(e)) throw new AssertionError(e); return e.getMessage(); }
            throw new AssertionError("expected " + kind.getSimpleName());
        }
        static Map<String,Object> item(String label, String type, Object... fields) {
            var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
            for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
        }

            public static void boundaries() {
                for (int bad : new int[]{Integer.MIN_VALUE,-1,0,101,Integer.MAX_VALUE}) {
                    reject(IllegalArgumentException.class, () -> new SeatLedger(bad));
                    var seats = new SeatLedger(100); var f = new VisitFacade(new AdmissionFees(7),seats);
                    check(reject(IllegalArgumentException.class, () -> f.book(bad)).equals("guests must be 1..100"));
                    reject(IllegalArgumentException.class, () -> seats.reserve(bad)); check(seats.remaining()==100);
                }
                for (int cap : new int[]{1,100}) {
                    var seats = new SeatLedger(cap); var f = new VisitFacade(new AdmissionFees(7),seats);
                    var p = f.book(cap); check(p.guests()==cap && p.quotedCents()==7*cap && p.remainingAtBooking()==0);
                    reject(IllegalStateException.class, () -> f.book(1)); check(seats.remaining()==0);
                }
                for (int bad : new int[]{Integer.MIN_VALUE,-1,0}) reject(IllegalArgumentException.class, () -> new AdmissionFees(bad));
                var seats = new SeatLedger(3); var f = new VisitFacade(new AdmissionFees(Integer.MAX_VALUE),seats);
                reject(ArithmeticException.class, () -> f.book(2)); check(seats.remaining()==3);
                check(f.book(1).quotedCents()==Integer.MAX_VALUE && seats.remaining()==2);
                reject(NullPointerException.class, () -> new VisitFacade(null,seats));
                reject(NullPointerException.class, () -> new VisitFacade(new AdmissionFees(1),null));
            }
            public static void ownership() throws Exception {
                var fees = new AdmissionFees(9); var a = new SeatLedger(5); var b = new SeatLedger(5);
                int quoted = fees.quoteCents(3); var direct = new VisitPass(3,quoted,a.reserve(3));
                var f = new VisitFacade(fees,b); var first = f.book(3);
                check(direct.equals(first) && direct != first && a.remaining()==b.remaining());
                reject(IllegalStateException.class, () -> f.book(3)); check(b.remaining()==2);
                var second = new VisitFacade(fees,b).book(2); check(second.quotedCents()==18 && second.remainingAtBooking()==0);
                check(first.remainingAtBooking()==2 && first.quotedCents()==27);
                new VisitPass(99,0,99); check(b.remaining()==0); // Result construction has no authority.
                var contested = new SeatLedger(1); var gate = new CountDownLatch(1);
                var workers = Executors.newFixedThreadPool(8);
                try {
                    var results = new ArrayList<Future<Boolean>>();
                    for (int i=0;i<8;i++) results.add(workers.submit(() -> {
                        gate.await();
                        try { new VisitFacade(fees,contested).book(1); return true; }
                        catch (IllegalStateException expected) { return false; }
                    }));
                    gate.countDown(); int winners=0;
                    for (var result : results) if (result.get(5,TimeUnit.SECONDS)) winners++;
                    check(winners==1 && contested.remaining()==0);
                } finally { gate.countDown(); workers.shutdownNow(); check(workers.awaitTermination(5,TimeUnit.SECONDS)); }
            }
            public static void prediction() {
                var seats = new SeatLedger(3); var fees = new AdmissionFees(50);
                var first = new VisitFacade(fees,seats).book(2); var second = new VisitFacade(fees,seats);
                reject(IllegalStateException.class, () -> second.book(2));
                check(seats.remaining()==1); check(second.book(1).remainingAtBooking()==0);
                check(first.remainingAtBooking()==1 && first.quotedCents()==100);
            }
            static Map<String,Object> pass(String label,VisitPass p) {
                return item(label,"VisitPass","guests",p.guests(),"quotedCents",p.quotedCents(),"remainingAtBooking",p.remainingAtBooking());
            }
            public static List<List<Map<String,Object>>> replay() {
                var steps = new ArrayList<List<Map<String,Object>>>(); var fees = new AdmissionFees(50);
                var plain = new SeatLedger(3); int cents=fees.quoteCents(2);
                steps.add(List.of(pass("plain",new VisitPass(2,cents,plain.reserve(2)))));
                var ledger = new SeatLedger(3); var f = new VisitFacade(fees,ledger); var first=f.book(2);
                steps.add(List.of(pass("first",first)));
                String message=reject(IllegalStateException.class, () -> f.book(2));
                steps.add(List.of(item("rejection","Booking result","message",message,"remaining",ledger.remaining())));
                steps.add(List.of(pass("last",f.book(1))));
                steps.add(List.of(pass("first",first),item("ledger","SeatLedger","remaining",ledger.remaining()))); return steps;
            }
        }

        """;
}
