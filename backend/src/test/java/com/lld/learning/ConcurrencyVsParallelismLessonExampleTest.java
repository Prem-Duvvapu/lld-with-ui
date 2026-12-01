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
class ConcurrencyVsParallelismLessonExampleTest {
    private static final Path EXAMPLES=Path.of("..","frontend","src","learning","examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static final ObjectMapper JSON=new ObjectMapper();
    @BeforeAll static void compileExactSourcesAndIndependentClients() throws Exception {
        var args=new ArrayList<>(List.of("--release","17","-d",classes.toString()));
        try(var paths=Files.list(EXAMPLES.resolve("parallelism"))) {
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
        String expected=Files.readString(EXAMPLES.resolve("concurrency-vs-parallelism-output.txt"));
        String actual=execute("com.lld.learning.examples.parallelism.WorkComparison");
        assertEquals(expected.replace("\r\n","\n"),actual.replace("\r\n","\n"));
    }
    @Test void everyRecordedNamedScalarIsCheckedAgainstActualPublicCalls() throws Exception {
        var actual=new LinkedHashMap<String,String>();
        for(String line:execute("IndependentClient","fixtures").replace("\r\n","\n").split("\n")) {
            String[] pair=line.split("=",2);assertEquals(2,pair.length,line);
            assertNull(actual.put(pair[0],pair[1]),"duplicate actual field");
        }
        var snapshots=JSON.readTree(EXAMPLES.resolve("concurrency-vs-parallelism-snapshots.json").toFile());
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
    @Test void alreadyInterruptedOwnerRejectsBeforeResourceCreation() throws Exception {execute("IndependentClient","interruption");}
    @Test void controlledMidWaitInterruptionJoinsOwnedWorkersAndRestoresCallerFlag() throws Exception {
        execute("com.lld.learning.examples.parallelism.CleanupProbe","interrupt");
    }
    @Test void workerFailurePropagatesAfterJoinedCleanup() throws Exception {
        execute("com.lld.learning.examples.parallelism.CleanupProbe","failure");
    }
    @Test void externalCompilerCannotBypassPrivateOrPackageState() throws Exception {
        for(String member:List.of("void bypass(TaskPlan p) { p.left = -1; }","void bypass(WorkReport r) { r.sum = 0; }","void bypass() { OwnedThreads x = null; }")) {
            Path probe=scratch.resolve("Probe.java");
            Files.writeString(probe,"import com.lld.learning.examples.parallelism.*; public class Probe {"+member+"}");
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

    @Test void actualMergeSortPreservesInputAndResultWithoutCpuOrSpeedClaim() {
        int[] input = {7,-2,7,0,4,1,-8,9}, original=input.clone(), expected=input.clone();
        java.util.Arrays.sort(expected);
        for(int workers:new int[]{1,2}) {
            var sorter=new com.lld.concurrency.mergesort.model.ParallelMergeSorter(workers,2);
            int[] actual=sorter.sort(input);
            assertArrayEquals(expected,actual);
            assertArrayEquals(original,input);
            assertNotSame(input,actual);
        }
    }

    private static final String CLIENT="""
import com.lld.learning.examples.parallelism.*;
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
            case "fixtures" -> { TaskPlan p=new TaskPlan(3,4); WorkReport a=WorkComparison.sequential(p), b=WorkComparison.overlapping(p);
print("expectedSum",p.expectedSum()); print("oneWorkers",a.workers()); print("onePeak",a.peakUnfinished());
print("twoWorkers",b.workers()); print("twoPeak",b.peakUnfinished()); print("oneCompleted",a.completed());
print("twoCompleted",b.completed()); print("oneSum",a.sum()); print("twoSum",b.sum());
print("oneStopped",a.workersStopped()); print("twoStopped",b.workersStopped()); }
            case "boundaries" -> { for (int bad:new int[]{Integer.MIN_VALUE,-1,1001,Integer.MAX_VALUE}) {
 rejects(IllegalArgumentException.class, () -> new TaskPlan(bad,0));
 rejects(IllegalArgumentException.class, () -> new TaskPlan(0,bad));
}
rejects(NullPointerException.class, () -> { try { WorkComparison.sequential(null); } catch(InterruptedException e) {throw new AssertionError(e);} });
rejects(NullPointerException.class, () -> { try { WorkComparison.overlapping(null); } catch(InterruptedException e) {throw new AssertionError(e);} });
for (TaskPlan p:new TaskPlan[]{new TaskPlan(0,0),new TaskPlan(1000,1000),new TaskPlan(7,11)}) {
 int expected=p.left()*p.left()+p.right()*p.right();
 WorkReport a=WorkComparison.sequential(p), b=WorkComparison.overlapping(p);
 check(a.sum()==expected && b.sum()==expected && p.expectedSum()==expected);
 check(a.started()==2 && a.completed()==2 && b.started()==2 && b.completed()==2);
 check(a.peakUnfinished()==1 && b.peakUnfinished()==2);
 check(a.workersStopped() && b.workersStopped()); clean();
} }
            case "repeated" -> { for(int n=0;n<8;n++) {
 TaskPlan p=new TaskPlan(n,13-n); WorkReport a=WorkComparison.sequential(p),b=WorkComparison.overlapping(p);
 check(a.workers()==1 && b.workers()==2 && a.peakUnfinished()==1 && b.peakUnfinished()==2);
 check(a.sum()==n*n+(13-n)*(13-n) && a.sum()==b.sum() && a.completed()==2 && b.completed()==2);
 check(p.left()==n && p.right()==13-n); clean();
} }
            case "interruption" -> { for(boolean two:new boolean[]{false,true}) {
 Thread.currentThread().interrupt();
 try {
  if(two) WorkComparison.overlapping(new TaskPlan(1,2)); else WorkComparison.sequential(new TaskPlan(1,2));
  throw new AssertionError("expected interrupt");
 } catch(InterruptedException expected) {check(Thread.currentThread().isInterrupted());}
 finally {Thread.interrupted();}
 clean();
} }
            default -> throw new AssertionError("bad client mode");
        }
        clean();
    }
}
""";
    private static final String CLEANUP="""
package com.lld.learning.examples.parallelism;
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
