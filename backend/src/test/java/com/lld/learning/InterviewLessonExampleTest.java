package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import javax.tools.*;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

/** Exact CLI sources plus a separately compiled client; all worker waits and child processes are bounded. */
class InterviewLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String name : List.of("InterviewParkingLot.java","ParkingTicket.java","ParkingSnapshot.java","InterviewWalkthrough.java","InterviewDemo.java"))
            args.add(EXAMPLES.resolve("interview/" + name).toString());
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,args.toArray(String[]::new)));
        Path source=classes.resolve("InterviewClient.java");
        Files.writeString(source,CLIENT);
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,"--release","17","-classpath",
                classes.toString(),"-d",classes.toString(),source.toString()));
        loader=new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client=loader.loadClass("InterviewClient");
    }
    @AfterAll static void closeLoader() throws Exception { if(loader!=null) loader.close(); }
    @AfterEach void noExampleOwnedWorkerLeaks() {
        assertFalse(Thread.getAllStackTraces().keySet().stream()
            .anyMatch(t -> t.isAlive() && t.getName().startsWith("interview-owned-")));
    }
    @Test void independentInputStateAndFailureBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipContentionAndCleanup() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void checkedCounterExhaustionPreservesPublishedState() throws Exception { client.getMethod("overflow").invoke(null); }
    @Test void walkthroughReturnsImmutableIndependentRecordedValues() throws Exception { client.getMethod("walkthrough").invoke(null); }
    @Test void predictionHasOperationalEvidence() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void cliOutputMatchesWithOnlyCrLfNormalization() throws Exception {
        Path output=scratch.resolve("cli-output.txt");
        Process process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"com.lld.learning.examples.interview.InterviewDemo")
                .redirectErrorStream(true).redirectOutput(output.toFile()).start();
        try {
            assertTrue(process.waitFor(15,TimeUnit.SECONDS),"CLI process deadline");
            assertEquals(0,process.exitValue(),Files.readString(output));
            assertEquals(Files.readString(EXAMPLES.resolve("interview-output.txt")).replace("\r\n","\n"),
                    Files.readString(output).replace("\r\n","\n"));
        } finally {
            if(process.isAlive()) process.destroyForcibly();
            assertTrue(process.waitFor(3,TimeUnit.SECONDS));
            assertFalse(process.isAlive());
        }
    }
    @Test void everyRecordedLabelTypeAndScalarComesFromRealCalls() throws Exception {
        // JSON numbers do not retain Java int/long wrapper widths. Compare serialized values.
        JsonNode actual=JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded=JSON.readTree(EXAMPLES.resolve("interview-snapshots.json").toFile());
        assertEquals(5,recorded.size()); assertEquals(recorded.size(),actual.size());
        for(int step=0;step<recorded.size();step++) {
            JsonNode items=recorded.get(step).get("items");
            assertFalse(recorded.get(step).get("title").asText().isBlank());
            assertFalse(recorded.get(step).get("explanation").asText().isBlank());
            assertEquals(items.size(),actual.get(step).size());
            for(int i=0;i<items.size();i++) {
                JsonNode item=items.get(i), values=actual.get(step).get(i);
                assertEquals(values.get("label"),item.get("label"));
                assertEquals(values.get("typeLabel"),item.get("typeLabel"));
                assertEquals(values.size()-2,item.get("fields").size());
                var names=new HashSet<String>();
                for(JsonNode field:item.get("fields")) {
                    String name=field.get("name").asText();
                    assertTrue(names.add(name)); assertTrue(values.has(name),name);
                    assertTrue(field.get("value").isValueNode());
                    assertEquals(values.get(name),field.get("value"),name);
                }
            }
        }
    }
    @ParameterizedTest @ValueSource(strings={
        "void bypass(InterviewParkingLot c) { c.active = 0; }",
        "void bypass(InterviewParkingLot c) { c.lock.unlock(); }",
        "void bypass(InterviewParkingLot c) { c.sequence = 0; }",
        "void bypass(InterviewParkingLot c) { c.tickets.clear(); }",
        "void bypass(ParkingTicket c) { c.closed = true; }",
        "void bypass(ParkingSnapshot c) { c.active = 0; }"})
    void externalClientsCannotBypassPrivateState(String member) throws Exception {
        Path source=scratch.resolve("Probe.java");
        Files.writeString(source,"import com.lld.learning.examples.interview.*; public class Probe { " + member + " }");
        var compiler=ToolProvider.getSystemJavaCompiler();
        var diagnostics=new DiagnosticCollector<JavaFileObject>();
        try(var manager=compiler.getStandardFileManager(diagnostics,Locale.ROOT,StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null,manager,diagnostics,
                List.of("--release","17","-classpath",classes.toString(),"-d",scratch.toString()),null,
                manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind()==Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains("private access")),diagnostics.getDiagnostics().toString());
        }
    }
    @Test void actualParkingPreviewIsReadOnlyAndExitRejectsAnotherFinalization() throws Exception {
        var repository=new com.lld.parkinglot.repository.ParkingLotRepository();
        new com.lld.parkinglot.config.ParkingLotInitializer(repository).run();
        var service=new com.lld.parkinglot.service.ParkingLotService(repository);
        var live=service.entry("G1","INTERVIEW-CAR","CAR");
        var preview=service.scanTicket("G3",live.getTicketNumber(),"FLAT");
        assertNotSame(live,preview); assertEquals(50.0,preview.getAmount());
        assertNull(live.getExitTime()); assertTrue(repository.getSpot(live.getSpotId()).isOccupied());
        var paid=service.payAndExit("G3",live.getTicketNumber(),"FLAT","CASH");
        assertEquals(com.lld.parkinglot.model.Ticket.PaymentStatus.PAID,paid.getPaymentStatus());
        assertFalse(repository.getSpot(live.getSpotId()).isOccupied());
        assertThrows(com.lld.parkinglot.exception.TicketAlreadyExitedException.class,
            () -> service.payAndExit("G3",live.getTicketNumber(),"FLAT","CASH"));
        assertEquals(0,service.getActiveTickets().size());
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.interview.*;
        import java.util.*;
        import java.util.concurrent.*;
        public class InterviewClient {

            static void check(boolean value) { if (!value) throw new AssertionError("independent contract"); }
            interface Checked { void run() throws Exception; }
            static <T extends Throwable> void reject(Class<T> kind, Checked call) {
                try { call.run(); } catch (Throwable e) { if (kind.isInstance(e)) return; throw new AssertionError(e); }
                throw new AssertionError("missing " + kind.getSimpleName());
            }
            static Map<String,Object> item(String label, String type, Object... fields) {
                var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
                for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
            }
            static void await(CountDownLatch gate) {
                try { check(gate.await(3, TimeUnit.SECONDS)); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new AssertionError(e); }
            }
            static void workers(Runnable... actions) throws Exception {
                var ready = new CountDownLatch(actions.length);
                var start = new CountDownLatch(1);
                var failure = new java.util.concurrent.atomic.AtomicReference<Throwable>();
                var threads = new ArrayList<Thread>();
                try {
                    for (Runnable action : actions) {
                        Thread thread = new Thread(() -> {
                            try { ready.countDown(); await(start); action.run(); }
                            catch (Throwable e) { failure.compareAndSet(null,e); }
                        }, "interview-owned-" + threads.size());
                        threads.add(thread); thread.start();
                    }
                    await(ready); start.countDown();
                    long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(4);
                    for (Thread thread : threads) {
                        long remaining = end - System.nanoTime();
                        if (remaining > 0) thread.join(Math.max(1,TimeUnit.NANOSECONDS.toMillis(remaining)));
                        check(!thread.isAlive());
                    }
                    if (failure.get()!=null) throw new AssertionError(failure.get());
                } finally {
                    start.countDown();
                    boolean interrupted = Thread.interrupted();
                    for (Thread thread : threads) thread.interrupt();
                    for (Thread thread : threads) {
                        long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
                        while (thread.isAlive() && System.nanoTime()-end<0) {
                            try { thread.join(20); } catch (InterruptedException e) { interrupted=true; }
                        }
                        check(!thread.isAlive());
                    }
                    if (interrupted) Thread.currentThread().interrupt();
                }
            }
            static void noOwnedWorkers(String prefix) {
                check(Thread.getAllStackTraces().keySet().stream().noneMatch(t -> t.isAlive() && t.getName().startsWith(prefix)));
            }

         public static void boundaries() throws Exception {
          reject(IllegalArgumentException.class, () -> new InterviewParkingLot(-1,25));
          reject(IllegalArgumentException.class, () -> new InterviewParkingLot(1,-1));
          var empty=new InterviewParkingLot(0,0);
          reject(IllegalStateException.class, () -> empty.enter("v"));
          check(empty.snapshot().equals(new ParkingSnapshot(0,0,0)));
          var lot=new InterviewParkingLot(2,Long.MAX_VALUE);
          var before=lot.snapshot();
          for(String invalid:new String[]{null,""," ","\\t"}) {
           reject(IllegalArgumentException.class, () -> lot.enter(invalid)); check(lot.snapshot().equals(before));
          }
          for(long invalid:new long[]{Long.MIN_VALUE,-1,0,1,Long.MAX_VALUE}) {
           reject(IllegalArgumentException.class, () -> lot.preview(invalid));
           reject(IllegalArgumentException.class, () -> lot.completeExit(invalid));
           reject(IllegalArgumentException.class, () -> lot.ticket(invalid)); check(lot.snapshot().equals(before));
          }
          var a=lot.enter("  plate  "); check(a.vehicle().equals("  plate  ") && a.fee()==Long.MAX_VALUE && a.id()==1);
          check(lot.preview(a.id()).equals(a));
          var b=lot.enter("  plate  "); check(b.id()==2); // No duplicate-vehicle quota was agreed.
          var full=lot.snapshot(); reject(IllegalStateException.class, () -> lot.enter("new")); check(lot.snapshot().equals(full));
          var closed=lot.completeExit(a.id()); check(closed.closed() && lot.snapshot().available()==1);
          reject(IllegalStateException.class, () -> lot.preview(a.id()));
          var prior=lot.snapshot(); reject(IllegalStateException.class, () -> lot.completeExit(a.id())); check(lot.snapshot().equals(prior));
          check(lot.enter("new").id()==3 && lot.ticket(b.id()).equals(b));
          for (long id : new long[]{Long.MIN_VALUE,-1,0})
           reject(IllegalArgumentException.class, () -> new ParkingTicket(id,"v",1,false));
          reject(IllegalArgumentException.class, () -> new ParkingTicket(1,null,1,false));
          reject(IllegalArgumentException.class, () -> new ParkingTicket(1," ",1,false));
          reject(IllegalArgumentException.class, () -> new ParkingTicket(1,"v",-1,false));
          check(new ParkingTicket(Long.MAX_VALUE,"  preserved  ",0,true).vehicle().equals("  preserved  "));
          check(new ParkingTicket(1,"v",Long.MAX_VALUE,true).closed()); // Valid values need not originate in a lot.
          reject(IllegalArgumentException.class, () -> new ParkingSnapshot(-1,0,0));
          reject(IllegalArgumentException.class, () -> new ParkingSnapshot(1,-1,0));
          reject(IllegalArgumentException.class, () -> new ParkingSnapshot(1,2,0));
          reject(IllegalArgumentException.class, () -> new ParkingSnapshot(1,0,-1));
          check(new ParkingSnapshot(Integer.MAX_VALUE,Integer.MAX_VALUE,0).available()==0);
         }
         public static void ownership() throws Exception {
          var lot=new InterviewParkingLot(2,17);
          var initial=lot.snapshot(); var open=lot.enter("vehicle");
          var held=lot.snapshot(); var preview=lot.preview(open.id());
          check(lot.snapshot().equals(held));
          var closed=lot.completeExit(open.id());
          check(!open.closed() && !preview.closed() && closed.closed() && !open.equals(closed));
          check(lot.ticket(open.id()).equals(closed) && held.active()==1 && initial.active()==0);
          var other=new InterviewParkingLot(1,0); check(other.enter("other").id()==1 && lot.snapshot().active()==0);
          var one=new InterviewParkingLot(1,50); var winners=new java.util.concurrent.atomic.AtomicInteger(); var rejected=new java.util.concurrent.atomic.AtomicInteger();
          Runnable enter=() -> { try { one.enter("candidate"); winners.incrementAndGet(); } catch(IllegalStateException expected) { rejected.incrementAndGet(); } };
          workers(enter,enter,enter,enter,enter,enter);
          check(winners.get()==1 && rejected.get()==5 && one.snapshot().active()==1);
          winners.set(0); rejected.set(0);
          Runnable exit=() -> { try { one.completeExit(1); winners.incrementAndGet(); } catch(IllegalStateException expected) { rejected.incrementAndGet(); } };
          workers(exit,exit,exit,exit);
          check(winners.get()==1 && rejected.get()==3 && one.snapshot().active()==0 && one.snapshot().completed()==1);
          check(one.enter("next").id()==2);
          noOwnedWorkers("interview-owned-");
         }
         // Test-only reflection seeds exhausted counters without billions of retained receipts.
         // This is not a public reset/seeding API and is not used by the public-client scenarios.
         static void seed(InterviewParkingLot lot, String name, Object value) throws Exception {
          var field=InterviewParkingLot.class.getDeclaredField(name); field.setAccessible(true); field.set(lot,value);
         }
         static Object field(InterviewParkingLot lot, String name) throws Exception {
          var field=InterviewParkingLot.class.getDeclaredField(name); field.setAccessible(true); return field.get(lot);
         }
         public static void overflow() throws Exception {
          var admission=new InterviewParkingLot(1,0);
          seed(admission,"sequence",Long.MAX_VALUE-1);
          var last=admission.enter("last"); check(last.id()==Long.MAX_VALUE);
          admission.completeExit(last.id()); var before=admission.snapshot();
          reject(ArithmeticException.class, () -> admission.enter("overflow"));
          check(admission.snapshot().equals(before) && admission.ticket(last.id()).closed());
          check(field(admission,"sequence").equals(Long.MAX_VALUE));
          check(((Map<?,?>)field(admission,"tickets")).size()==1);
          var exits=new InterviewParkingLot(2,5); var a=exits.enter("a"); var b=exits.enter("b");
          seed(exits,"completed",Integer.MAX_VALUE-1);
          exits.completeExit(a.id()); check(exits.snapshot().completed()==Integer.MAX_VALUE);
          var held=exits.snapshot();
          reject(ArithmeticException.class, () -> exits.completeExit(b.id()));
          check(exits.snapshot().equals(held) && exits.ticket(b.id()).equals(b) && !exits.preview(b.id()).closed());
          check(exits.ticket(a.id()).closed() && field(exits,"sequence").equals(2L));
          check(((Map<?,?>)field(exits,"tickets")).size()==2);
         }
         public static void walkthrough() {
          var trace=InterviewWalkthrough.run(); check(trace.size()==5);
          var expected=replay();
          for(int i=0;i<trace.size();i++) {
           var fields=new LinkedHashMap<>(expected.get(i).get(0)); fields.remove("label"); fields.remove("typeLabel");
           check(trace.get(i).equals(fields));
           final int index=i;
           reject(UnsupportedOperationException.class, () -> trace.get(index).put("available",99));
          }
          reject(UnsupportedOperationException.class, () -> trace.clear());
          check(InterviewWalkthrough.run().equals(trace));
         }
         public static void prediction() {
          var lot=new InterviewParkingLot(1,25); var a=lot.enter("A");
          var snapshot=lot.snapshot();
          check(lot.preview(a.id()).fee()==25 && lot.snapshot().equals(snapshot));
          reject(IllegalStateException.class, () -> lot.enter("B"));
          check(lot.snapshot().equals(snapshot));
          lot.completeExit(a.id()); check(lot.snapshot().available()==1);
         }
         public static List<List<Map<String,Object>>> replay() {
          int available=1; available--; available++;
          var lot=new InterviewParkingLot(1,25); var a=lot.enter("Ada");var held=lot.snapshot();
          boolean rejected=false;try{lot.enter("Ben");}catch(IllegalStateException expected){rejected=true;}
          var preview=lot.preview(a.id());var previewState=lot.snapshot();
          var closed=lot.completeExit(a.id());var exited=lot.snapshot();
          boolean duplicate=false;try{lot.completeExit(a.id());}catch(IllegalStateException expected){duplicate=true;}
          var next=lot.enter("Ben");
          return List.of(List.of(item("parking","Recorded interview trace","available",available,"fee",25)),
           List.of(item("parking","Recorded interview trace","ticketId",a.id(),"active",held.active(),"available",held.available(),"closed",a.closed())),
           List.of(item("parking","Recorded interview trace","fullRejected",rejected,"previewFee",preview.fee(),"active",previewState.active(),"available",previewState.available())),
           List.of(item("parking","Recorded interview trace","closed",closed.closed(),"active",exited.active(),"available",exited.available(),"completed",exited.completed())),
           List.of(item("parking","Recorded interview trace","duplicateRejected",duplicate,"nextTicketId",next.id(),"active",lot.snapshot().active(),"completed",lot.snapshot().completed())));
         }
        }

        """;
}
