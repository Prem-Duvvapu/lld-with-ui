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
class LockingGranularityLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("KeyLedger","GranularityExperiment","LockingGranularityDemo")) args.add(EXAMPLES.resolve("lockinggranularity/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("LockingGranularityClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("LockingGranularityClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { runClient("boundaries"); }
    @Test void independentOwnershipAndStateContract() throws Exception { runClient("ownership"); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { runClient("prediction"); }

    private void runClient(String mode) throws Exception {
        var process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"LockingGranularityClient",mode).redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20,TimeUnit.SECONDS),"independent client deadline");
            String output=new String(process.getInputStream().readAllBytes(),StandardCharsets.UTF_8);
            assertEquals(0,process.exitValue(),output);
        } finally {if(process.isAlive()){process.destroyForcibly();assertTrue(process.waitFor(5,TimeUnit.SECONDS));}}
    }

    @Test void actualModuleMappingUsesSegmentsAndOneSearchClaimInvariant() throws Exception {
        var map=new com.lld.concurrency.concurrenthashmap.model.StripedHashMap<Integer,String>(2);
        map.put(0,"zero");map.put(2,"same segment");map.put(1,"other segment");
        assertEquals("zero",map.get(0));assertEquals("same segment",map.remove(2));assertEquals(2,map.size());
        var repository=new com.lld.parkinglot.repository.ParkingLotRepository();
        var type=com.lld.parkinglot.model.VehicleType.CAR;
        var spot=new com.lld.parkinglot.model.ParkingSpot("only",1,1,type);
        repository.addFloor(new com.lld.parkinglot.model.Floor(1,List.of(spot)));
        var strategy=new com.lld.parkinglot.strategy.NearestSpotStrategy();
        var start=new java.util.concurrent.CountDownLatch(1);
        var pool=java.util.concurrent.Executors.newFixedThreadPool(2);
        try {
            var a=pool.submit(() -> { start.await();return repository.occupySpot(type,strategy); });
            var b=pool.submit(() -> { start.await();return repository.occupySpot(type,strategy); });
            start.countDown(); var left=a.get(5,TimeUnit.SECONDS);var right=b.get(5,TimeUnit.SECONDS);
            assertTrue((left==null) != (right==null));assertTrue(spot.isOccupied());
            repository.releaseSpot("only");assertSame(spot,repository.occupySpot(type,strategy));
        }finally{start.countDown();pool.shutdownNow();assertTrue(pool.awaitTermination(5,TimeUnit.SECONDS));}
    }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.lockinggranularity.LockingGranularityDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("locking-granularity-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); } }
    }
    @Test void everyNamedScalarIsAnActualExperimentObservation() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("locking-granularity-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void x(KeyLedger p) { p.balances[0] = -1; }", "void x(KeyLedger p) { p.locks[0].unlock(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("Probe.java");
        Files.writeString(probe, "import com.lld.learning.examples.lockinggranularity.*; public class Probe { " + member + " }");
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
        import com.lld.learning.examples.lockinggranularity.*;
        import java.util.*;
        import java.util.concurrent.*;
        import java.util.concurrent.atomic.*;
        import java.util.concurrent.locks.*;
        public class LockingGranularityClient {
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
                reject(IllegalArgumentException.class, () -> new KeyLedger(-1,0));
                reject(IllegalArgumentException.class, () -> new KeyLedger(0,-1));
                reject(ArithmeticException.class, () -> new KeyLedger(Long.MAX_VALUE,1));
                var ledger=new KeyLedger(6,9);
                for(int key:new int[]{-1,2,Integer.MAX_VALUE}) {
                    reject(IllegalArgumentException.class, () -> ledger.balance(key));
                    reject(IllegalArgumentException.class, () -> ledger.transfer(key,0,0));
                    reject(IllegalArgumentException.class, () -> ledger.transfer(0,key,0));
                }
                reject(IllegalArgumentException.class, () -> ledger.transfer(0,1,-1));
                reject(IllegalStateException.class, () -> ledger.transfer(0,1,7));
                check(ledger.balance(0)==6 && ledger.balance(1)==9 && ledger.total()==15);
                ledger.transfer(0,0,6); check(ledger.balance(0)==6);
                reject(IllegalStateException.class, () -> ledger.transfer(0,0,7));
                ledger.transfer(1,0,4); check(ledger.balance(0)==10 && ledger.balance(1)==5);
                var extreme=new KeyLedger(Long.MAX_VALUE,0);extreme.transfer(0,1,Long.MAX_VALUE);
                check(extreme.balance(0)==0 && extreme.balance(1)==Long.MAX_VALUE && extreme.total()==Long.MAX_VALUE);
            }
            public static void ownership() throws Exception {
                var ledger=new KeyLedger(2000,2000); var start=new CountDownLatch(1);var error=new AtomicReference<Throwable>();
                Thread a=new Thread(() -> {try {await(start); for(int i=0;i<1000;i++)ledger.transfer(0,1,1);}catch(Throwable e){error.set(e);}});
                Thread b=new Thread(() -> {try {await(start); for(int i=0;i<1000;i++)ledger.transfer(1,0,1);}catch(Throwable e){error.set(e);}});
                Thread read=new Thread(() -> {try {await(start);for(int i=0;i<1000;i++)check(ledger.total()==4000);}catch(Throwable e){error.set(e);}});
                try {a.start();b.start();read.start();start.countDown();join(a);join(b);join(read);
                    if(error.get()!=null)throw new AssertionError(error.get());
                    check(ledger.balance(0)==2000 && ledger.balance(1)==2000);
                } finally {start.countDown();stop(a,b,read);}
                var other=new KeyLedger(2,3);other.transfer(0,1,1);check(ledger.total()==4000 && other.total()==5);
            }
            public static void prediction() throws Exception {
                for(boolean split:new boolean[]{false,true}) {
                    var first=new ReentrantLock();var second=split?new ReentrantLock():first;
                    var acquired=new AtomicBoolean();var error=new AtomicReference<Throwable>();
                    Thread other=new Thread(() -> {boolean got=second.tryLock();try{acquired.set(got);}catch(Throwable e){error.set(e);}finally{if(got)second.unlock();}});
                    first.lock();try{other.start();join(other);check(acquired.get()==split);if(error.get()!=null)throw new AssertionError(error.get());}
                    finally{first.unlock();stop(other);}
                }
            }

         public static List<Map<String,Object>> replay() throws Exception { return GranularityExperiment.run(); }
        }
        """;
}
