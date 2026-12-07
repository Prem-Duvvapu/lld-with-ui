package com.lld.learning.examples.conditionvariables;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

/** Deliberate advisory signal without predicate change, not proof of a spurious wakeup. */
public final class ConditionExperiment {
    private ConditionExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        var rows = new ArrayList<Map<String, Object>>();
        String plainText = "  ready  "; // Sequential local baseline needs no condition.
        var baseline = new Publication(); baseline.publish(plainText);
        String readyText = baseline.awaitText(0);
        rows.add(row("plainReady", plainText.equals(readyText), "text", readyText));
        var lock = new ReentrantLock();
        var changed = lock.newCondition();
        boolean[] ready = {false}; // Guarded only by lock, not volatile.
        int[] checks = {0};
        var firstWait = new CountDownLatch(1);
        var rechecked = new CountDownLatch(1);
        var done = new CountDownLatch(1);
        var failure = new AtomicReference<Throwable>();
        Thread reader = new Thread(() -> {
            try {
                lock.lockInterruptibly();
                try {
                    long remaining = TimeUnit.SECONDS.toNanos(5);
                    while (!ready[0]) {
                        checks[0]++;
                        if (checks[0] == 1) firstWait.countDown();
                        if (checks[0] >= 2) rechecked.countDown();
                        if (remaining <= 0) throw new AssertionError("predicate deadline");
                        remaining = changed.awaitNanos(remaining);
                    }
                } finally { lock.unlock(); }
            } catch (Throwable e) { failure.compareAndSet(null, e); }
            finally { done.countDown(); }
        }, "predicate-reader");
        try {
            reader.start(); await(firstWait);
            lock.lockInterruptibly();
            try {
                rows.add(row("controllerAcquired", lock.isHeldByCurrentThread(), "ready", ready[0], "readerCompleted", done.getCount() == 0));
                changed.signalAll(); // An advisory notification; readiness is still false.
                rows.add(row("signaled", true, "ready", ready[0], "controllerStillOwns", lock.isHeldByCurrentThread(), "readerCompleted", done.getCount() == 0));
            } finally { lock.unlock(); }
            await(rechecked);
            lock.lockInterruptibly();
            try {
                rows.add(row("recheckedFalse", checks[0] >= 2, "ready", ready[0], "readerCompleted", done.getCount() == 0));
                ready[0] = true;
                changed.signalAll();
            } finally { lock.unlock(); }
            reader.join(5000);
            if (reader.isAlive()) throw new AssertionError("reader did not stop");
            if (failure.get() != null) throw new AssertionError(failure.get());
            rows.add(row("ready", ready[0], "readerCompleted", done.getCount() == 0, "allStopped", !reader.isAlive()));
        } finally {
            // Cancellation does not manufacture a true predicate.
            reader.interrupt();
            boolean restore = Thread.interrupted();
            long started = System.nanoTime();
            try {
                while (reader.isAlive() && System.nanoTime() - started < TimeUnit.SECONDS.toNanos(5)) {
                    try { reader.join(100); } catch (InterruptedException e) { restore = true; }
                }
                if (reader.isAlive()) throw new AssertionError("cleanup failed");
            } finally { if (restore) Thread.currentThread().interrupt(); }
        }
        return List.copyOf(rows);
    }
    private static void await(CountDownLatch latch) throws InterruptedException {
        if (!latch.await(5, TimeUnit.SECONDS)) throw new AssertionError("coordination deadline");
    }
    private static Map<String, Object> row(Object... pairs) {
        var result = new LinkedHashMap<String, Object>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return java.util.Collections.unmodifiableMap(result);
    }
}
