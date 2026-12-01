package com.lld.learning;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.io.TempDir;
import javax.tools.ToolProvider;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

/** Compiles the exact displayed Java17 files and a separately compiled public client. No servers. */
@Timeout(60)
class ProcessesVsThreadsLessonExampleTest {
    private static final Path EXAMPLES=Path.of("..","frontend","src","learning","examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static final ObjectMapper JSON=new ObjectMapper();
    @BeforeAll static void compileExactSourcesAndIndependentClients() throws Exception {
        var args=new ArrayList<>(List.of("--release","17","-d",classes.toString()));
        try(var paths=Files.list(EXAMPLES.resolve("processthreads"))) {
            paths.filter(p -> p.toString().endsWith(".java")).sorted().forEach(p -> args.add(p.toString()));
        }
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,args.toArray(String[]::new)));
        Path client=classes.resolve("IndependentClient.java");
        Files.writeString(client,CLIENT);
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,
            "--release","17","-classpath",classes.toString(),"-d",classes.toString(),client.toString()));
        Path cleanup=classes.resolve("CleanupProbe.java");Files.writeString(cleanup,CLEANUP);
        assertEquals(0,ToolProvider.getSystemJavaCompiler().run(null,null,null,
            "--release","17","-classpath",classes.toString(),"-d",classes.toString(),cleanup.toString()));
    }
    private String execute(String main,String... arguments) throws Exception {
        var command=new ArrayList<>(List.of(Path.of(System.getProperty("java.home"),"bin","java").toString(),
            "-cp",classes.toString(),main));
        command.addAll(List.of(arguments));
        Process process=new ProcessBuilder(command).redirectErrorStream(true).start();
        try {
            process.getOutputStream().close();
            assertTrue(process.waitFor(30,TimeUnit.SECONDS),"bounded owned test client");
            String output=new String(process.getInputStream().readAllBytes(),StandardCharsets.UTF_8);
            assertEquals(0,process.exitValue(),output);return output;
        } finally {
            if(process.isAlive()) process.destroyForcibly();
            assertTrue(process.waitFor(5,TimeUnit.SECONDS),"client cleanup");
            process.getInputStream().close();process.getErrorStream().close();
        }
    }
    @Test void cliOutputMatchesWithCrLfOnlyNormalizationOnBothSides() throws Exception {
        String expected=Files.readString(EXAMPLES.resolve("processes-vs-threads-output.txt"));
        String actual=execute("com.lld.learning.examples.processthreads.ProcessComparison");
        assertEquals(expected.replace("\r\n","\n"),actual.replace("\r\n","\n"));
    }
    @Test void everyRecordedNamedScalarIsCheckedAgainstActualPublicCalls() throws Exception {
        var actual=new LinkedHashMap<String,String>();
        for(String line:execute("IndependentClient","fixtures").replace("\r\n","\n").split("\n")) {
            String[] pair=line.split("=",2);assertEquals(2,pair.length,line);
            assertNull(actual.put(pair[0],pair[1]),"duplicate actual field");
        }
        var snapshots=JSON.readTree(EXAMPLES.resolve("processes-vs-threads-snapshots.json").toFile());
        assertEquals(5,snapshots.size());
        var seen=new HashSet<String>();var titles=new HashSet<String>();
        for(var snapshot:snapshots) {
            assertTrue(titles.add(snapshot.get("title").asText()));assertFalse(snapshot.get("explanation").asText().isBlank());
            for(var item:snapshot.get("items")) {
                assertFalse(item.get("label").asText().isBlank());assertFalse(item.get("typeLabel").asText().isBlank());
                for(var field:item.get("fields")) {
                    String name=field.get("name").asText();assertTrue(seen.add(name),name);
                    assertTrue(field.get("value").isValueNode());assertEquals(actual.get(name),field.get("value").asText(),name);
                }
            }
        }
        assertEquals(actual.keySet(),seen);
    }
    @Test void independentlyExerciseBoundariesAndPreservedState() throws Exception {execute("IndependentClient","boundaries");}
    @Test void independentRepeatedRunsCheckCountsAndNoOwnedResourceLeaks() throws Exception {execute("IndependentClient","repeated");}
    @Test void failedChildClasspathPropagatesAndReapsOwnedChild() throws Exception {execute("IndependentClient","childFailure");}
    @Test void alreadyInterruptedOwnerRejectsBeforeResourceCreation() throws Exception {execute("IndependentClient","interruption");}
    @Test void controlledMidWaitInterruptionJoinsOwnedWorkersAndRestoresCallerFlag() throws Exception {
        execute("com.lld.learning.examples.processthreads.CleanupProbe","interrupt");
    }
    @Test void workerFailurePropagatesAfterJoinedCleanup() throws Exception {
        execute("com.lld.learning.examples.processthreads.CleanupProbe","failure");
    }
    @Test void externalCompilerCannotBypassPrivateOrPackageState() throws Exception {
        for(String member:List.of("void bypass(SharedCounter c) { c.value = 8; }","void bypass(CounterChild c) { c.COUNTER.increment(); }","void bypass() { OwnedThreads x = null; }")) {
            Path probe=scratch.resolve("Probe.java");
            Files.writeString(probe,"import com.lld.learning.examples.processthreads.*; public class Probe {"+member+"}");
            var diagnostics=new javax.tools.DiagnosticCollector<javax.tools.JavaFileObject>();
            var compiler=ToolProvider.getSystemJavaCompiler();
            try(var manager=compiler.getStandardFileManager(diagnostics,Locale.ROOT,StandardCharsets.UTF_8)) {
                assertFalse(compiler.getTask(null,manager,diagnostics,
                    List.of("--release","17","-classpath",classes.toString(),"-d",scratch.toString()),
                    null,manager.getJavaFileObjects(probe)).call());
                assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d ->
                    d.getKind()==javax.tools.Diagnostic.Kind.ERROR &&
                    (d.getMessage(Locale.ROOT).contains("private access") ||
                     d.getMessage(Locale.ROOT).contains("cannot find symbol"))),diagnostics.toString());
            }
        }
    }

    @Test void actualPoolWorkersUseSharedObjectAndTerminate() throws Exception {
        var pool=new com.lld.threadpool.model.CustomThreadPool("lesson-map",2,2,2,1000,
            com.lld.threadpool.strategy.AbortPolicy.INSTANCE);
        var entered=new java.util.concurrent.CountDownLatch(2);
        var release=new java.util.concurrent.CountDownLatch(1);
        var done=new java.util.concurrent.CountDownLatch(2);
        var shared=new java.util.concurrent.atomic.AtomicInteger();
        var observed=java.util.concurrent.ConcurrentHashMap.<Thread>newKeySet();
        Runnable task=() -> {
            observed.add(Thread.currentThread());
            entered.countDown();
            try {
                if (!release.await(5,TimeUnit.SECONDS)) throw new AssertionError("module gate");
                shared.incrementAndGet();
            } catch(InterruptedException e) {Thread.currentThread().interrupt();}
            finally {done.countDown();}
        };
        try {
            pool.submit("one",task);pool.submit("two",task);
            assertTrue(entered.await(5,TimeUnit.SECONDS));
            release.countDown();assertTrue(done.await(5,TimeUnit.SECONDS));
            pool.shutdown();assertTrue(pool.awaitTermination(5000));
            assertEquals(2,shared.get());
        } finally {
            release.countDown();pool.shutdownNow();assertTrue(pool.awaitTermination(5000));
            for(Thread thread:observed) {thread.join(5000);assertFalse(thread.isAlive());}
        }
    }

    private static final String CLIENT="""
import com.lld.learning.examples.processthreads.*;
public class IndependentClient {

    static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
    static <T extends Throwable> void rejects(Class<T> kind, Runnable action) {
        try { action.run(); } catch (Throwable e) {
            if (kind.isInstance(e)) return;
            throw new AssertionError("wrong rejection", e);
        }
        throw new AssertionError("missing rejection " + kind);
    }
    static void print(String name, Object value) { System.out.println(name + "=" + value); }
    static void clean() {
        check(Thread.getAllStackTraces().keySet().stream()
            .noneMatch(t -> t.isAlive() && t.getName().startsWith("lesson-owned-")));
        check(ProcessHandle.current().children().noneMatch(ProcessHandle::isAlive));
    }

    public static void main(String[] args) throws Exception {
        switch(args[0]) {
            case "fixtures" -> { ProcessReport r=ProcessComparison.run();
print("baseline",r.baseline());print("afterThreads",r.afterThreads());print("sameObject",r.sameObject());
print("threadSamePid",r.threadSamePid());print("childOneBefore",r.childOneBefore());print("childOneAfter",r.childOneAfter());
print("childTwoBefore",r.childTwoBefore());print("childTwoAfter",r.childTwoAfter());print("childrenDifferentFromParent",r.childrenDifferentFromParent());
print("parentAfterChildren",r.parentAfterChildren());print("workersStopped",r.workersStopped());print("childrenStopped",r.childrenStopped()); }
            case "boundaries" -> { rejects(IllegalArgumentException.class, () -> CounterChild.main(new String[]{}));
rejects(IllegalArgumentException.class, () -> CounterChild.main(new String[]{"1","2"}));
for(String bad:new String[]{"0","-1","bad","9223372036854775808"})
 rejects(IllegalArgumentException.class, () -> CounterChild.main(new String[]{bad}));
rejects(IllegalArgumentException.class, () -> new SharedCounter(-1));
rejects(IllegalArgumentException.class, () -> new SharedCounter(Integer.MIN_VALUE));
SharedCounter c=new SharedCounter(Integer.MAX_VALUE);
rejects(ArithmeticException.class, c::increment); check(c.value()==Integer.MAX_VALUE);
SharedCounter a=new SharedCounter(0), b=new SharedCounter(0); check(a.increment()==1 && b.value()==0);
check(b.increment()==1 && a.value()==1); clean(); }
            case "repeated" -> { for(int n=0;n<4;n++) {
 ProcessReport r=ProcessComparison.run();
 check(r.baseline()==10 && r.afterThreads()==12 && r.parentAfterChildren()==12);
 check(r.sameObject() && r.threadSamePid() && r.childrenDifferentFromParent());
 check(r.childOneBefore()==0 && r.childOneAfter()==1 && r.childTwoBefore()==0 && r.childTwoAfter()==1);
 check(r.workersStopped() && r.childrenStopped()); clean();
} }
            case "interruption" -> { Thread.currentThread().interrupt();
try {ProcessComparison.run();throw new AssertionError("expected interrupt");}
catch(InterruptedException expected) {check(Thread.currentThread().isInterrupted());}
finally {Thread.interrupted();}
clean(); }
            case "childFailure" -> {
                String original=System.getProperty("java.class.path");
                java.nio.file.Path empty=java.nio.file.Files.createTempDirectory("lesson-empty-classpath");
                try {
                    System.setProperty("java.class.path",empty.toString());
                    try {ProcessComparison.run();throw new AssertionError("missing child failure");}
                    catch(IllegalStateException expected) {check(expected.getMessage().startsWith("child failed:"));}
                } finally {
                    System.setProperty("java.class.path",original);
                    java.nio.file.Files.deleteIfExists(empty);
                }
                check(System.getProperty("java.class.path").equals(original));clean();
            }
            default -> throw new AssertionError("bad client mode");
        }
        clean();
    }
}
""";
    private static final String CLEANUP="""
package com.lld.learning.examples.processthreads;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public final class CleanupProbe {
    static void check(boolean value) {if(!value)throw new AssertionError("cleanup contract");}
    public static void main(String[] args) throws Exception {
        if(args[0].equals("failure")) {
            var sentinel=new IllegalArgumentException("independent failure");
            try(OwnedThreads workers=new OwnedThreads()) {
                workers.fork(() -> {throw sentinel;});
                try {workers.joinAll();throw new AssertionError("missing failure");}
                catch(IllegalStateException expected) {check(expected.getCause()==sentinel);}
                check(workers.stopped());
            }
        } else {
            CountDownLatch waiting=new CountDownLatch(1), hold=new CountDownLatch(1);
            AtomicReference<Throwable> failed=new AtomicReference<>();
            AtomicBoolean caught=new AtomicBoolean(),restored=new AtomicBoolean(),acknowledged=new AtomicBoolean();
            Thread owner=new Thread(() -> {
                try(OwnedThreads workers=new OwnedThreads()) {
                    workers.fork(() -> {
                        waiting.countDown();
                        try {OwnedThreads.await(hold);}
                        catch(InterruptedException expected) {acknowledged.set(true);Thread.currentThread().interrupt();}
                    });
                    OwnedThreads.await(waiting);
                    Thread.currentThread().interrupt(); // Interrupt an owner with an actually started waiting job.
                    try {workers.joinAll();throw new AssertionError("missing owner interruption");}
                    catch(InterruptedException expected) {caught.set(true);Thread.currentThread().interrupt();}
                } catch(Throwable e) {failed.set(e);}
                finally {restored.set(Thread.currentThread().isInterrupted());}
            },"independent-owner");
            owner.start();
            try {
                owner.join(10000);check(!owner.isAlive());check(failed.get()==null);
                check(caught.get() && restored.get() && acknowledged.get());
            } finally {
                hold.countDown();owner.interrupt();owner.join(5000);check(!owner.isAlive());
            }
        }
        check(Thread.getAllStackTraces().keySet().stream().noneMatch(t ->
            t.isAlive() && t.getName().startsWith("lesson-owned-")));
    }
}
""";
}
