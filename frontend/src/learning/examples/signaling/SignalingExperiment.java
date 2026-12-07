package com.lld.learning.examples.signaling;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** Controlled interleavings, not claims about an uncontrolled scheduler. */
public final class SignalingExperiment {
    private SignalingExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        List<Thread> owned = new ArrayList<>();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        try {
            boolean plainReady = false;
            plainReady = true; // A direct sequential baseline has no wait or cross-thread handoff.
            rows.add(row("plainReady", plainReady, "workerCreated", false));

            ReadyGate gate = new ReadyGate();
            AtomicBoolean passed = new AtomicBoolean();
            Thread waiter = start(owned, failure, () -> passed.set(gate.awaitReady(5, TimeUnit.SECONDS)));
            gate.awaitCycles(1);
            rows.add(row("ready", gate.ready(), "passed", passed.get(), "waitEntered", true));
            gate.nudge();
            gate.awaitCycles(2); // Main can acquire the lock only after the waiter releases it again.
            rows.add(row("ready", gate.ready(), "passed", passed.get(), "rechecked", true));
            gate.publish();
            joined(waiter);
            check(passed.get());
            rows.add(row("ready", gate.ready(), "passed", passed.get(),
                    "lateArrivalPasses", gate.awaitReady(0, TimeUnit.SECONDS)));

            ReadyGate cancelledGate = new ReadyGate();
            AtomicBoolean interrupted = new AtomicBoolean();
            Thread cancelled = start(owned, failure, () -> {
                try { cancelledGate.awaitReady(5, TimeUnit.SECONDS); }
                catch (InterruptedException e) { interrupted.set(true); Thread.currentThread().interrupt(); }
            });
            cancelledGate.awaitCycles(1);
            cancelled.interrupt();
            joined(cancelled);
            check(interrupted.get());
            rows.add(row("interrupted", interrupted.get(), "ready", cancelledGate.ready(),
                    "ownedThreadsStopped", owned.stream().noneMatch(Thread::isAlive)));
            if (failure.get() != null) throw new IllegalStateException("worker failed", failure.get());
            return List.copyOf(rows);
        } finally { cleanup(owned); }
    }
    private interface Work { void run() throws Exception; }
    private static Thread start(List<Thread> owned, AtomicReference<Throwable> failure, Work work) {
        Thread thread = new Thread(() -> {
            try { work.run(); } catch (Throwable e) { failure.compareAndSet(null, e); }
        });
        owned.add(thread);
        thread.start();
        return thread;
    }
    private static void await(CountDownLatch latch) throws InterruptedException {
        if (!latch.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("latch deadline");
    }
    private static void joined(Thread thread) throws InterruptedException {
        thread.join(5000);
        if (thread.isAlive()) throw new IllegalStateException("join deadline");
    }
    private static void check(boolean value) {
        if (!value) throw new IllegalStateException("experiment invariant failed");
    }
    private static Map<String, Object> row(Object... pairs) {
        Map<String, Object> result = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return result;
    }
    /** Interrupt first; join all even if the coordinator was interrupted; then restore its flag. */
    private static void cleanup(List<Thread> owned) {
        boolean interrupted = Thread.interrupted();
        owned.forEach(Thread::interrupt);
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : owned) {
            while (thread.isAlive() && System.nanoTime() < deadline) {
                try { thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime()))); }
                catch (InterruptedException e) { interrupted = true; }
            }
        }
        if (interrupted) Thread.currentThread().interrupt();
        if (owned.stream().anyMatch(Thread::isAlive)) throw new IllegalStateException("owned thread leaked");
    }
}
