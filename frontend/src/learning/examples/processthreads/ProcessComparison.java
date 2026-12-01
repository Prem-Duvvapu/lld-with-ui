package com.lld.learning.examples.processthreads;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/** Two short child JVMs launched sequentially, not a process-parallelism experiment. */
public final class ProcessComparison {
    private ProcessComparison() {}
    private record ChildResult(int before, int after, boolean differentFromParent, boolean stopped) {}
    public static ProcessReport run() throws IOException, InterruptedException {
        if (Thread.currentThread().isInterrupted()) throw new InterruptedException("caller interrupted");
        SharedCounter counter = new SharedCounter(10);
        int baseline = counter.value();
        long parentPid = ProcessHandle.current().pid();
        SharedCounter[] seen = new SharedCounter[2]; // Separate slots, read only after joins.
        AtomicBoolean samePid = new AtomicBoolean(true);
        CountDownLatch start = new CountDownLatch(1);
        boolean stopped;
        try (OwnedThreads workers = new OwnedThreads()) {
            for (int i = 0; i < 2; i++) {
                final int slot = i; // Each invocation has a separate local slot.
                workers.fork(() -> {
                    OwnedThreads.await(start);
                    seen[slot] = counter; // Both references reach the same heap object.
                    if (ProcessHandle.current().pid() != parentPid) samePid.set(false);
                    counter.increment();
                });
            }
            start.countDown();
            workers.joinAll();
            stopped = workers.stopped();
        } finally { start.countDown(); }
        int afterThreads = counter.value();
        ChildResult one = child(parentPid), two = child(parentPid);
        return new ProcessReport(baseline, afterThreads, seen[0] == counter && seen[1] == counter,
                samePid.get(), one.before(), one.after(), two.before(), two.after(),
                one.differentFromParent() && two.differentFromParent(),
                counter.value(), stopped, one.stopped() && two.stopped());
    }
    private static ChildResult child(long parentPid) throws IOException, InterruptedException {
        Process process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", System.getProperty("java.class.path"), CounterChild.class.getName(),
                Long.toString(parentPid)).redirectErrorStream(true).start();
        try {
            process.getOutputStream().close();
            if (!process.waitFor(5, TimeUnit.SECONDS)) throw new IllegalStateException("child deadline");
            String text = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            if (process.exitValue() != 0) throw new IllegalStateException("child failed: " + text);
            // Tiny fixed protocol from our canonical child, never arbitrary process output.
            String[] fields = text.replace("\r\n", "\n").strip().split(",", -1);
            if (fields.length != 3 || !fields[2].equals("true"))
                throw new IllegalStateException("unexpected child response");
            return new ChildResult(Integer.parseInt(fields[0]), Integer.parseInt(fields[1]),
                    Boolean.parseBoolean(fields[2]), !process.isAlive());
        } finally {
            boolean interrupted = Thread.interrupted();
            try {
                if (process.isAlive()) process.destroyForcibly();
                long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
                while (process.isAlive()) {
                    long remaining = deadline - System.nanoTime();
                    if (remaining <= 0) throw new IllegalStateException("child cleanup deadline");
                    try { process.waitFor(remaining, TimeUnit.NANOSECONDS); }
                    catch (InterruptedException e) { interrupted = true; }
                }
            } finally {
                try { process.getInputStream().close(); }
                finally {
                    try { process.getErrorStream().close(); }
                    finally { if (interrupted) Thread.currentThread().interrupt(); }
                }
            }
        }
    }
    public static void main(String[] args) throws IOException, InterruptedException {
        ProcessReport r = run();
        System.out.println("baseline=" + r.baseline());
        System.out.println("threads=" + r.afterThreads() + ", sameObject=" + r.sameObject() + ", samePid=" + r.threadSamePid());
        System.out.println("childOne=" + r.childOneBefore() + "->" + r.childOneAfter());
        System.out.println("childTwo=" + r.childTwoBefore() + "->" + r.childTwoAfter() + ", differentFromParent=" + r.childrenDifferentFromParent());
        System.out.println("parentAfterChildren=" + r.parentAfterChildren() + ", workersStopped=" + r.workersStopped() + ", childrenStopped=" + r.childrenStopped());
    }
}
