package com.lld.learning.examples.reentrantlocks;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

public final class ReentranceExperiment {
    private ReentranceExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        var rows = new ArrayList<Map<String, Object>>();
        int plain = 0; plain++;
        var counter = new NestedCounter(0);
        rows.add(row("plainValue", plain, "nestedValue", counter.incrementAndRead()));
        var lock = new ReentrantLock();
        var failure = new AtomicReference<Throwable>();
        var excluded = new AtomicBoolean();
        var wrongUnlockRejected = new AtomicBoolean();
        var interruptibleRejected = new AtomicBoolean();
        var plainAcquired = new AtomicBoolean();
        var interruptPreserved = new AtomicBoolean();
        var workers = new ArrayList<Thread>();
        try {
            lock.lock();
            try {
                rows.add(row("holdCount", lock.getHoldCount(), "owner", lock.isHeldByCurrentThread()));
                lock.lock();
                try {
                    Thread probe = new Thread(() -> {
                        try {
                            try { lock.unlock(); }
                            catch (IllegalMonitorStateException expected) { wrongUnlockRejected.set(true); }
                            boolean acquired = lock.tryLock();
                            try { excluded.set(!acquired); }
                            finally { if (acquired) lock.unlock(); }
                            Thread.currentThread().interrupt();
                            try { lock.lockInterruptibly();
                                try { throw new AssertionError("unexpected interruptible acquisition"); }
                                finally { lock.unlock(); }
                            } catch (InterruptedException expected) { interruptibleRejected.set(true); }
                        } catch (Throwable e) { failure.compareAndSet(null, e); }
                    }, "non-owner-probe");
                    workers.add(probe); probe.start(); join(probe);
                    rows.add(row("holdCount", lock.getHoldCount(), "otherExcluded", excluded.get(),
                            "wrongUnlockRejected", wrongUnlockRejected.get(), "interruptibleRejected", interruptibleRejected.get()));
                } finally { lock.unlock(); }
                rows.add(row("holdCount", lock.getHoldCount(), "owner", lock.isHeldByCurrentThread()));
                Thread plainWaiter = new Thread(() -> {
                    Thread.currentThread().interrupt();
                    lock.lock(); // Does not cancel acquisition because of interrupt status.
                    try { plainAcquired.set(true); interruptPreserved.set(Thread.currentThread().isInterrupted()); }
                    catch (Throwable e) { failure.compareAndSet(null, e); }
                    finally { lock.unlock(); }
                }, "ordinary-lock-acquirer");
                workers.add(plainWaiter); plainWaiter.start();
            } finally { lock.unlock(); }
            for (Thread worker : workers) join(worker);
            if (failure.get() != null) throw new AssertionError(failure.get());
            rows.add(row("holdCount", lock.getHoldCount(), "plainAcquired", plainAcquired.get(),
                    "interruptPreserved", interruptPreserved.get(), "allStopped", workers.stream().noneMatch(Thread::isAlive)));
        } finally {
            // No acquisition remains held by the controller before joining an ordinary lock waiter.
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
        return List.copyOf(rows);
    }
    private static void join(Thread worker) throws InterruptedException {
        worker.join(5000);
        if (worker.isAlive()) throw new AssertionError("worker deadline");
    }
    private static Map<String, Object> row(Object... pairs) {
        var result = new LinkedHashMap<String, Object>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return java.util.Collections.unmodifiableMap(result);
    }
}
