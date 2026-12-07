package com.lld.learning.examples.semaphores;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

/** Controlled interleaving, not a scheduler or throughput experiment. */
public final class SemaphoreExperiment {
    private SemaphoreExperiment() {}

    public static List<Map<String, Object>> run() throws Exception {
        var rows = new ArrayList<Map<String, Object>>();
        int plainCompleted = 0;
        plainCompleted++; plainCompleted++; // Executed sequential baseline needs no semaphore.
        rows.add(row("plainCompleted", plainCompleted));
        var gate = new PermitGate(2);
        var entered = new CountDownLatch(2);
        var depart = new CountDownLatch(1);
        var completed = new AtomicInteger();
        var failure = new AtomicReference<Throwable>();
        var interrupted = new AtomicInteger();
        var unexpectedCalls = new AtomicInteger();
        var workers = new ArrayList<Thread>();
        try {
            for (int i = 0; i < 2; i++) {
                Thread worker = new Thread(() -> {
                    try {
                        gate.call(() -> {
                            entered.countDown();
                            await(depart);
                            completed.incrementAndGet();
                            return null;
                        });
                    } catch (Throwable e) { failure.compareAndSet(null, e); }
                }, "permit-holder-" + i);
                workers.add(worker); worker.start();
            }
            await(entered);
            rows.add(row("admitted", 2 - entered.getCount(), "available", gate.availablePermits(), "completed", completed.get()));
            // Pre-interruption makes rejection deterministic, independent of queue scheduling.
            Thread rejected = new Thread(() -> {
                Thread.currentThread().interrupt();
                try { gate.call(() -> unexpectedCalls.incrementAndGet()); }
                catch (InterruptedException expected) { interrupted.incrementAndGet(); }
                catch (Throwable e) { failure.compareAndSet(null, e); }
            }, "pre-interrupted-acquirer");
            workers.add(rejected); rejected.start(); join(rejected);
            rows.add(row("interrupted", interrupted.get() == 1, "taskCalls", unexpectedCalls.get(), "available", gate.availablePermits()));
            depart.countDown();
            for (Thread worker : workers) join(worker);
            if (failure.get() != null) throw new AssertionError(failure.get());
            rows.add(row("completed", completed.get(), "available", gate.availablePermits(), "allStopped", workers.stream().noneMatch(Thread::isAlive)));
            boolean failed = false;
            try { gate.call(() -> { throw new IllegalStateException("task failed"); }); }
            catch (IllegalStateException expected) { failed = true; }
            var raw = new Semaphore(1);
            raw.acquire();
            boolean reacquired = raw.tryAcquire(); // false: permits do not track recursive ownership.
            Thread nonOwner = new Thread(raw::release, "non-owner-release");
            workers.add(nonOwner); nonOwner.start(); join(nonOwner);
            boolean afterOtherRelease = raw.tryAcquire();
            raw.release(); raw.release(); // Deliberately unbalanced raw use can exceed initial capacity.
            rows.add(row("taskFailed", failed, "available", gate.availablePermits(), "sameThreadReacquired", reacquired,
                    "acquiredAfterOtherRelease", afterOtherRelease, "rawOverReleased", raw.availablePermits()));
        } finally {
            depart.countDown();
            stop(workers);
        }
        return List.copyOf(rows);
    }

    private static Map<String, Object> row(Object... pairs) {
        var result = new LinkedHashMap<String, Object>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return java.util.Collections.unmodifiableMap(result);
    }
    private static void await(CountDownLatch latch) throws InterruptedException {
        if (!latch.await(5, TimeUnit.SECONDS)) throw new AssertionError("coordination deadline");
    }
    private static void join(Thread thread) throws InterruptedException {
        thread.join(5000);
        if (thread.isAlive()) throw new AssertionError("worker did not stop");
    }
    private static void stop(List<Thread> workers) throws InterruptedException {
        boolean restore = Thread.interrupted();
        try {
            for (Thread worker : workers) if (worker.isAlive()) worker.interrupt();
            for (Thread worker : workers) {
                long started = System.nanoTime();
                while (worker.isAlive() && System.nanoTime() - started < TimeUnit.SECONDS.toNanos(5)) {
                    try { worker.join(100); } catch (InterruptedException e) { restore = true; }
                }
                if (worker.isAlive()) throw new AssertionError("cleanup failed");
            }
        } finally { if (restore) Thread.currentThread().interrupt(); }
    }
}
