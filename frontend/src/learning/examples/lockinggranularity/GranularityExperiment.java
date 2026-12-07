package com.lld.learning.examples.lockinggranularity;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

/** Immediate acquisition outcomes under a controlled held key; no timing benchmark. */
public final class GranularityExperiment {
    private GranularityExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        var rows = new ArrayList<Map<String, Object>>();
        long[] plain = {10, 10}; plain[0] -= 3; plain[1] += 3;
        rows.add(row("plainFirst", plain[0], "plainSecond", plain[1], "plainTotal", plain[0] + plain[1]));
        var coarse = otherKeyCanProceed(false);
        rows.add(row("fineGrained", false, "otherKeyAcquired", coarse.get("acquired")));
        var fine = otherKeyCanProceed(true);
        rows.add(row("fineGrained", true, "otherKeyAcquired", fine.get("acquired")));
        var ledger = new KeyLedger(10, 10); ledger.transfer(0, 1, 3);
        rows.add(row("first", ledger.balance(0), "second", ledger.balance(1), "total", ledger.total()));
        boolean rejected = false;
        try { ledger.transfer(0, 1, 8); } catch (IllegalStateException expected) { rejected = true; }
        rows.add(row("rejected", rejected, "first", ledger.balance(0), "second", ledger.balance(1), "total", ledger.total(), "allStopped", coarse.get("stopped") && fine.get("stopped")));
        return List.copyOf(rows);
    }
    private static Map<String, Boolean> otherKeyCanProceed(boolean fineGrained) throws InterruptedException {
        var first = new ReentrantLock();
        var second = fineGrained ? new ReentrantLock() : first;
        var outcome = new AtomicReference<Boolean>();
        var failure = new AtomicReference<Throwable>();
        Thread other = new Thread(() -> {
            boolean acquired = second.tryLock();
            try { outcome.set(acquired); }
            catch (Throwable e) { failure.set(e); }
            finally { if (acquired) second.unlock(); }
        }, "disjoint-key-attempt");
        first.lock();
        try {
            other.start(); other.join(5000);
            if (other.isAlive()) throw new AssertionError("attempt deadline");
            if (failure.get() != null) throw new AssertionError(failure.get());
            return Map.of("acquired", Boolean.TRUE.equals(outcome.get()), "stopped", !other.isAlive());
        } finally {
            first.unlock(); other.interrupt();
            boolean restore = Thread.interrupted();
            long started = System.nanoTime();
            try {
                while (other.isAlive() && System.nanoTime() - started < TimeUnit.SECONDS.toNanos(5)) {
                    try { other.join(100); } catch (InterruptedException e) { restore = true; }
                }
                if (other.isAlive()) throw new AssertionError("cleanup failed");
            } finally { if (restore) Thread.currentThread().interrupt(); }
        }
    }
    private static Map<String, Object> row(Object... pairs) {
        var result = new LinkedHashMap<String, Object>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return java.util.Collections.unmodifiableMap(result);
    }
}
