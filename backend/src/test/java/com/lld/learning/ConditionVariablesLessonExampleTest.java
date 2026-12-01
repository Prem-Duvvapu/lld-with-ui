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
class ConditionVariablesLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Publication","ConditionExperiment","ConditionVariablesDemo")) args.add(EXAMPLES.resolve("conditionvariables/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ConditionVariablesClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ConditionVariablesClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { runClient("boundaries"); }
    @Test void independentOwnershipAndStateContract() throws Exception { runClient("ownership"); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { runClient("prediction"); }

    private void runClient(String mode) throws Exception {
        var process=new ProcessBuilder(Path.of(System.getProperty("java.home"),"bin","java").toString(),
                "-cp",classes.toString(),"ConditionVariablesClient",mode).redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20,TimeUnit.SECONDS),"independent client deadline");
            String output=new String(process.getInputStream().readAllBytes(),StandardCharsets.UTF_8);
            assertEquals(0,process.exitValue(),output);
        } finally {if(process.isAlive()){process.destroyForcibly();assertTrue(process.waitFor(5,TimeUnit.SECONDS));}}
    }

    @Test void actualQueueMappingRetainsFifoStateAfterInterruptedEmptyTake() throws Exception {
        var queue=new com.lld.concurrency.blockingqueue.model.BoundedBlockingQueue<String>(2);
        queue.put("first"); queue.put("  second  "); assertEquals(2,queue.size());
        assertEquals("first",queue.take()); assertEquals("  second  ",queue.take());
        var pool=java.util.concurrent.Executors.newSingleThreadExecutor();
        var entered=new java.util.concurrent.CountDownLatch(1);
        try {
            var waiting=pool.submit(() -> { entered.countDown(); return queue.take(); });
            assertTrue(entered.await(5,TimeUnit.SECONDS)); waiting.cancel(true);
        } finally {pool.shutdownNow();assertTrue(pool.awaitTermination(5,TimeUnit.SECONDS));}
        assertEquals(0,queue.size()); queue.put("after cancellation"); assertEquals("after cancellation",queue.take());
    }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.conditionvariables.ConditionVariablesDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(20, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("condition-variables-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) { process.destroyForcibly(); assertTrue(process.waitFor(5, TimeUnit.SECONDS)); } }
    }
    @Test void everyNamedScalarIsAnActualExperimentObservation() throws Exception {
        JsonNode actual = JSON.readTree(JSON.writeValueAsString(client.getMethod("replay").invoke(null)));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("condition-variables-snapshots.json").toFile());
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
    @ParameterizedTest @ValueSource(strings = {"void x(Publication p) { p.text = \"bypass\"; }", "void x(Publication p) { p.published.signalAll(); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("Probe.java");
        Files.writeString(probe, "import com.lld.learning.examples.conditionvariables.*; public class Probe { " + member + " }");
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
        import com.lld.learning.examples.conditionvariables.*;
        import java.util.*;
        import java.util.concurrent.*;
        import java.util.concurrent.atomic.*;
        import java.util.concurrent.locks.*;
        public class ConditionVariablesClient {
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
                var publication=new Publication();
                reject(IllegalArgumentException.class, () -> publication.awaitText(-1));
                reject(TimeoutException.class, () -> publication.awaitText(0));
                reject(TimeoutException.class, () -> publication.awaitText(1));
                reject(NullPointerException.class, () -> publication.publish(null));
                publication.publish("  calibration  ");
                check(publication.awaitText(0).equals("  calibration  "));
                reject(IllegalStateException.class, () -> publication.publish("replacement"));
                check(publication.awaitText(Long.MAX_VALUE).equals("  calibration  "));
                var empty=new Publication(); empty.publish(""); check(empty.awaitText(0).isEmpty());
            }
            public static void ownership() throws Exception {
                var publication=new Publication(); var before=new CountDownLatch(2);
                var first=new AtomicReference<String>(); var second=new AtomicReference<String>();
                var error=new AtomicReference<Throwable>();
                Thread a=new Thread(() -> { try { before.countDown(); first.set(publication.awaitText(5000)); } catch(Throwable e){error.set(e);} });
                Thread b=new Thread(() -> { try { before.countDown(); second.set(publication.awaitText(5000)); } catch(Throwable e){error.set(e);} });
                try { a.start(); b.start(); await(before); publication.publish("batch42"); join(a); join(b);
                    check("batch42".equals(first.get()) && "batch42".equals(second.get()));
                    if(error.get()!=null) throw new AssertionError(error.get());
                } finally { stop(a,b); }
            }
            public static void prediction() throws Exception {
                var p=new Publication(); var started=new CountDownLatch(1); var interrupted=new AtomicBoolean();
                var error=new AtomicReference<Throwable>();
                Thread t=new Thread(() -> { started.countDown(); try { p.awaitText(5000); error.set(new AssertionError("unexpected result")); }
                    catch(InterruptedException expected){interrupted.set(!Thread.currentThread().isInterrupted());}
                    catch(Throwable e){error.set(e);} });
                try { t.start(); await(started); t.interrupt(); join(t); check(interrupted.get());
                    if(error.get()!=null) throw new AssertionError(error.get());
                    reject(TimeoutException.class, () -> p.awaitText(0)); p.publish("after cancellation");
                    check(p.awaitText(0).equals("after cancellation"));
                } finally { stop(t); }
                // A separate actual condition probe: notification does not transfer the held lock.
                var lock=new ReentrantLock(); var changed=lock.newCondition(); boolean[] ready={false};
                var waiting=new CountDownLatch(1); var twice=new CountDownLatch(1); var completed=new AtomicBoolean();
                Thread reader=new Thread(() -> {
                    lock.lock(); try { int checks=0; long remaining=TimeUnit.SECONDS.toNanos(5);
                        while(!ready[0]) { if(++checks==1)waiting.countDown(); else twice.countDown();
                            if(remaining<=0) throw new AssertionError("predicate deadline"); remaining=changed.awaitNanos(remaining); }
                        completed.set(true);
                    } catch(Throwable e){error.set(e);} finally {lock.unlock();}
                });
                try { reader.start(); await(waiting); lock.lock();
                    try { changed.signalAll(); check(lock.isHeldByCurrentThread() && !ready[0] && !completed.get()); }
                    finally {lock.unlock();}
                    await(twice); lock.lock(); try {check(!completed.get());ready[0]=true;changed.signalAll();} finally {lock.unlock();}
                    join(reader); check(completed.get()); if(error.get()!=null)throw new AssertionError(error.get());
                } finally { stop(reader); }
            }

         public static List<Map<String,Object>> replay() throws Exception { return ConditionExperiment.run(); }
        }
        """;
}
