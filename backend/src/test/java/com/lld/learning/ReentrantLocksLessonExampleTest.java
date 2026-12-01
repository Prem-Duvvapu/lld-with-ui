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
class ReentrantLocksLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("NestedCounter","ReentranceExperiment","ReentrantLocksDemo")) args.add(EXAMPLES.resolve("reentrantlocks/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ReentrantLocksClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ReentrantLocksClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { runClient("boundaries"); }
    @Test void independentOwnershipAndStateContract() throws Exception { runClient("ownership"); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { runClient("prediction"); }

    private void runClient(String mode) throws Exception {
        var process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"ReentrantLocksClient",mode).redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20,TimeUnit.SECONDS),"independent client deadline");
            String output=new String(process.getInputStream().readAllBytes(),StandardCharsets.UTF_8);
            assertEquals(0,process.exitValue(),output);
        } finally {if(process.isAlive()){process.destroyForcibly();assertTrue(process.waitFor(5,TimeUnit.SECONDS));}}
    }

    @Test void actualParkingSandboxNestedSnapshotsRemainUsableAfterRejection() throws Exception {
        var sim=new com.lld.parkinglot.service.ParkingLotSimService(
            new com.lld.parkinglot.strategy.SpotAssignmentStrategyFactory(
                new com.lld.parkinglot.strategy.NearestSpotStrategy(),new com.lld.parkinglot.strategy.FarthestSpotStrategy()),
            new com.lld.parkinglot.strategy.PricingStrategyFactory(new com.lld.parkinglot.strategy.HourlyPricingStrategy(),
                new com.lld.parkinglot.strategy.FlatRatePricingStrategy(),new com.lld.parkinglot.strategy.DynamicPricingStrategy()));
        var pool=java.util.concurrent.Executors.newSingleThreadExecutor();
        try {
            var result=pool.submit(() -> {
                var entered=sim.entry("REENTRANT-1","CAR","NEAREST");
                assertEquals(1,((List<?>)entered.get("activeTickets")).size());
                assertThrows(com.lld.parkinglot.exception.InvalidParkingRequestException.class, () -> sim.entry("bad","CAR","unknown"));
                assertEquals(1,((List<?>)sim.getState().get("activeTickets")).size());
                return sim.reset();
            }).get(5,TimeUnit.SECONDS);
            assertTrue(((List<?>)result.get("activeTickets")).isEmpty());
        }finally{pool.shutdownNow();assertTrue(pool.awaitTermination(5,TimeUnit.SECONDS));}
    }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.reentrantlocks.ReentrantLocksDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("reentrant-locks-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); } }
    }
    @Test void everyNamedScalarIsAnActualExperimentObservation() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("reentrant-locks-snapshots.json").toFile());
        assertEquals(5, recorded.size()); assertEquals(5, actual.size());
        for (int step=0; step<5; step++) {
            var snapshot=recorded.get(step); assertFalse(snapshot.get("title").asText().isBlank());
            assertFalse(snapshot.get("explanation").asText().isBlank()); assertEquals(1,snapshot.get("items").size());
            var item=snapshot.get("items").get(0); assertEquals("observation",item.get("label").asText());
            assertFalse(item.get("typeLabel").asText().isBlank());
            assertEquals(actual.get(step).size(), item.get("fields").size());
            var names=new java.util.HashSet<String>();
            for(var field:item.get("fields")) {
                String key=field.get("name").asText(); assertTrue(names.add(key));
                assertTrue(field.get("value").isValueNode()); assertTrue(actual.get(step).has(key),key);
                assertEquals(actual.get(step).get(key),field.get("value"));
            }
        }
    }
    @ParameterizedTest @ValueSource(strings = {"void x(NestedCounter p) { p.value = 0; }", "void x(NestedCounter p) { p.lock.unlock(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("Probe.java");
        Files.writeString(probe, "import com.lld.learning.examples.reentrantlocks.*; public class Probe { " + member + " }");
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

    private static final String CLIENT = """
        import com.lld.learning.examples.reentrantlocks.*;
        import java.util.*;
        import java.util.concurrent.*;
        import java.util.concurrent.atomic.*;
        import java.util.concurrent.locks.*;
        public class ReentrantLocksClient {
            public static void main(String[] args) throws Exception {
                switch(args[0]) {case "boundaries" -> boundaries(); case "ownership" -> ownership(); case "prediction" -> prediction(); default -> throw new AssertionError("unknown mode");}
            }

            interface Checked { void run() throws Exception; }
            static void check(boolean value) { if(!value)throw new AssertionError("independent client contract"); }
            static <T extends Throwable> T reject(Class<T> kind, Checked call) throws Exception {
                try{call.run();}catch(Throwable e){if(kind.isInstance(e))return kind.cast(e);throw new AssertionError(e);}
                throw new AssertionError("expected "+kind.getSimpleName());
            }
            static void await(CountDownLatch latch)throws InterruptedException{if(!latch.await(5,TimeUnit.SECONDS))throw new AssertionError("latch deadline");}
            static void join(Thread t)throws InterruptedException{t.join(5000);check(!t.isAlive());}
            static void stop(Thread... workers) {
                boolean restore=Thread.interrupted();
                try {for(Thread t:workers)if(t!=null&&t.isAlive())t.interrupt();
                    for(Thread t:workers)if(t!=null){long started=System.nanoTime();
                        while(t.isAlive()&&System.nanoTime()-started<TimeUnit.SECONDS.toNanos(5)){try{t.join(100);}catch(InterruptedException e){restore=true;}}
                        check(!t.isAlive());}
                }finally{if(restore)Thread.currentThread().interrupt();}
            }

            public static void boundaries() throws Exception {
                var counter=new NestedCounter(-5); check(counter.read()==-5 && counter.incrementAndRead()==-4);
                var max=new NestedCounter(Integer.MAX_VALUE);
                reject(ArithmeticException.class, max::incrementAndRead);check(max.read()==Integer.MAX_VALUE);
                var error=new AtomicReference<Throwable>();
                Thread reader=new Thread(() -> {try{check(max.read()==Integer.MAX_VALUE);}catch(Throwable e){error.set(e);}});
                try{reader.start();join(reader);if(error.get()!=null)throw new AssertionError(error.get());}finally{stop(reader);}
            }
            public static void ownership() throws Exception {
                var counter=new NestedCounter(0);var start=new CountDownLatch(1);var error=new AtomicReference<Throwable>();
                Thread[] workers=new Thread[4];
                try { for(int i=0;i<workers.length;i++){workers[i]=new Thread(() -> {try{await(start);for(int n=0;n<250;n++)counter.incrementAndRead();}catch(Throwable e){error.set(e);}});workers[i].start();}
                    start.countDown();for(Thread t:workers)join(t);if(error.get()!=null)throw new AssertionError(error.get());check(counter.read()==1000);
                }finally{start.countDown();stop(workers);}
                var independent=new NestedCounter(20);check(independent.incrementAndRead()==21 && counter.read()==1000);
            }
            public static void prediction() throws Exception {
                var lock=new ReentrantLock();var excluded=new AtomicBoolean();var badUnlock=new AtomicBoolean();var error=new AtomicReference<Throwable>();
                Thread probe=new Thread(() -> {try{check(lock.getHoldCount()==0);try{lock.unlock();}catch(IllegalMonitorStateException expected){badUnlock.set(true);}
                    boolean got=lock.tryLock();try{excluded.set(!got);}finally{if(got)lock.unlock();}
                    Thread.currentThread().interrupt();reject(InterruptedException.class,lock::lockInterruptibly);check(!Thread.currentThread().isInterrupted());
                }catch(Throwable e){error.set(e);}});
                Thread ordinary=new Thread(() -> {Thread.currentThread().interrupt();lock.lock();try{check(Thread.currentThread().isInterrupted());}catch(Throwable e){error.set(e);}finally{lock.unlock();}});
                try {lock.lock();try{check(lock.getHoldCount()==1);lock.lock();try{check(lock.getHoldCount()==2);}finally{lock.unlock();}
                        check(lock.getHoldCount()==1);probe.start();join(probe);check(excluded.get()&&badUnlock.get());ordinary.start();
                    }finally{lock.unlock();}
                    join(ordinary);check(lock.getHoldCount()==0);if(error.get()!=null)throw new AssertionError(error.get());
                }finally{stop(probe,ordinary);}
            }

         public static List<Map<String,Object>> replay() throws Exception { return ReentranceExperiment.run(); }
        }
        """;
}
