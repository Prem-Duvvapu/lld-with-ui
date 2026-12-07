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
class SemaphoresLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("PermitGate","SemaphoreExperiment","SemaphoresDemo")) args.add(EXAMPLES.resolve("semaphores/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("SemaphoresClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("SemaphoresClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { runClient("boundaries"); }
    @Test void independentOwnershipAndStateContract() throws Exception { runClient("ownership"); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { runClient("prediction"); }

    private void runClient(String mode) throws Exception {
        var process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"SemaphoresClient",mode).redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20,TimeUnit.SECONDS),"independent client deadline");
            String output=new String(process.getInputStream().readAllBytes(),StandardCharsets.UTF_8);
            assertEquals(0,process.exitValue(),output);
        } finally {if(process.isAlive()){process.destroyForcibly();assertTrue(process.waitFor(5,TimeUnit.SECONDS));}}
    }

    @Test void actualH2OMappingGroupsAtomsButDoesNotEstablishCancellationCleanup() throws Exception {
        var bonder=new com.lld.concurrency.h2o.model.H2OBonder();
        var pool=java.util.concurrent.Executors.newFixedThreadPool(3);
        try {
            var h1=pool.submit(() -> { bonder.hydrogen(); return null; });
            var h2=pool.submit(() -> { bonder.hydrogen(); return null; });
            var o=pool.submit(() -> { bonder.oxygen(); return null; });
            h1.get(5,TimeUnit.SECONDS); h2.get(5,TimeUnit.SECONDS); o.get(5,TimeUnit.SECONDS);
            assertEquals(1,bonder.getMoleculesBonded()); assertEquals("H O H",bonder.getResult());
        } finally { pool.shutdownNow(); assertTrue(pool.awaitTermination(5,TimeUnit.SECONDS)); }
    }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.semaphores.SemaphoresDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("semaphores-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); } }
    }
    @Test void everyNamedScalarIsAnActualExperimentObservation() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("semaphores-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void x(PermitGate p) { p.permits.release(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("Probe.java");
        Files.writeString(probe, "import com.lld.learning.examples.semaphores.*; public class Probe { " + member + " }");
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
        import com.lld.learning.examples.semaphores.*;
        import java.util.*;
        import java.util.concurrent.*;
        import java.util.concurrent.atomic.*;
        import java.util.concurrent.locks.*;
        public class SemaphoresClient {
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
                for (int n : new int[]{0,-1,Integer.MIN_VALUE}) reject(IllegalArgumentException.class, () -> new PermitGate(n));
                var huge=new PermitGate(Integer.MAX_VALUE); check(huge.call(() -> 7)==7 && huge.availablePermits()==Integer.MAX_VALUE);
                var gate = new PermitGate(3);
                reject(NullPointerException.class, () -> gate.call(null)); check(gate.availablePermits()==3);
                Object token=new Object(); check(gate.call(() -> token)==token); check(gate.call(() -> null)==null);
                Exception sentinel=new Exception("owned failure");
                check(reject(Exception.class, () -> gate.call(() -> { throw sentinel; }))==sentinel);
                check(gate.availablePermits()==3);
                reject(InterruptedException.class, () -> gate.call(() -> { throw new InterruptedException("task cancelled"); }));
                check(gate.availablePermits()==3 && gate.call(() -> 9)==9);
            }
            public static void ownership() throws Exception {
                var gate=new PermitGate(3); var arrived=new CountDownLatch(3); var release=new CountDownLatch(1);
                var error=new AtomicReference<Throwable>(); var active=new AtomicInteger(); var done=new AtomicInteger();
                Thread[] owned=new Thread[4];
                try {
                    for(int i=0;i<3;i++) { owned[i]=new Thread(() -> {
                        try { gate.call(() -> { int n=active.incrementAndGet(); check(n<=3); arrived.countDown();
                            try { await(release); return null; } finally { active.decrementAndGet(); done.incrementAndGet(); } });
                        } catch(Throwable e) { error.compareAndSet(null,e); }
                    }); owned[i].start(); }
                    await(arrived); check(active.get()==3 && gate.availablePermits()==0 && done.get()==0);
                    AtomicBoolean cancelled=new AtomicBoolean(); AtomicInteger calls=new AtomicInteger();
                    owned[3]=new Thread(() -> { Thread.currentThread().interrupt();
                        try { gate.call(() -> calls.incrementAndGet()); error.set(new AssertionError("unexpected admission")); }
                        catch(InterruptedException expected) { cancelled.set(!Thread.currentThread().isInterrupted()); }
                        catch(Throwable e) { error.compareAndSet(null,e); }
                    }); owned[3].start(); join(owned[3]);
                    check(cancelled.get() && calls.get()==0 && gate.availablePermits()==0);
                    release.countDown(); for(Thread t:owned) join(t);
                    check(active.get()==0 && done.get()==3 && gate.availablePermits()==3);
                    if(error.get()!=null) throw new AssertionError(error.get());
                } finally { release.countDown(); stop(owned); }
            }
            public static void prediction() throws Exception {
                var gate=new PermitGate(1); var entered=new CountDownLatch(1); var leave=new CountDownLatch(1);
                var cancelled=new AtomicBoolean(); var calls=new AtomicInteger(); var error=new AtomicReference<Throwable>();
                Thread holder=new Thread(() -> { try { gate.call(() -> { entered.countDown(); await(leave); return null; }); }
                    catch(Throwable e){error.set(e);} });
                Thread waiter=new Thread(() -> { try { gate.call(() -> calls.incrementAndGet()); }
                    catch(InterruptedException expected){cancelled.set(true);} catch(Throwable e){error.set(e);} });
                try {
                    holder.start(); await(entered); waiter.start(); waiter.interrupt(); join(waiter);
                    check(cancelled.get() && calls.get()==0 && gate.availablePermits()==0);
                    leave.countDown(); join(holder); check(gate.availablePermits()==1); check(gate.call(() -> 21)==21);
                    if(error.get()!=null) throw new AssertionError(error.get());
                } finally { leave.countDown(); stop(holder,waiter); }
                var raw=new Semaphore(1); raw.acquire(); check(!raw.tryAcquire());
                Thread nonOwner=new Thread(raw::release);
                try { nonOwner.start(); join(nonOwner); check(raw.tryAcquire()); raw.release(); raw.release(); check(raw.availablePermits()==2); }
                finally {stop(nonOwner);}
            }

         public static List<Map<String,Object>> replay() throws Exception { return SemaphoreExperiment.run(); }
        }
        """;
}
