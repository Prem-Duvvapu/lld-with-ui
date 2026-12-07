package com.lld.learning.examples.cas;

import java.util.ArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

public final class CasExperiment {
    private CasExperiment() { }
    private static final class VolatileCounter { private volatile int value = 1; }

    public static CasResult run() throws InterruptedException {
        VolatileCounter plain = new VolatileCounter();
        CyclicBarrier readTogether = new CyclicBarrier(2);
        AtomicReference<Throwable> failure = new AtomicReference<>();
        Thread a = RunSupport.worker("lesson-cas-volatile-a", failure, () -> increment(plain, readTogether));
        Thread b = RunSupport.worker("lesson-cas-volatile-b", failure, () -> increment(plain, readTogether));
        try { a.start(); b.start(); RunSupport.join(a, b); RunSupport.check(failure); }
        finally { RunSupport.stop(a, b); }

        StockCounter stock = new StockCounter(4);
        AtomicInteger taken = new AtomicInteger(), refused = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        var workers = new ArrayList<Thread>();
        for (int i = 0; i < 8; i++) {
            workers.add(RunSupport.worker("lesson-cas-stock-" + i, failure, () -> {
                RunSupport.await(start);
                TakeResult result = stock.take(1, 1000);
                if (result == TakeResult.TAKEN) taken.incrementAndGet();
                else if (result == TakeResult.INSUFFICIENT) refused.incrementAndGet();
                else throw new IllegalStateException("unexpected finite monotonic-decrement outcome: " + result);
            }));
        }
        Thread[] threads = workers.toArray(Thread[]::new);
        try {
            for (Thread thread : threads) thread.start();
            start.countDown(); RunSupport.join(threads); RunSupport.check(failure);
        } finally { start.countDown(); RunSupport.stop(threads); }

        // Explicit sequential history: it demonstrates what a stale observer cannot detect.
        String original = new String("A");
        AtomicReference<String> raw = new AtomicReference<>(original);
        boolean equalAccepted = raw.compareAndSet(new String("A"), "C");
        if (!raw.compareAndSet(original, "B") || !raw.compareAndSet("B", original))
            throw new IllegalStateException("controlled ABA history failed");
        boolean abaAccepted = raw.compareAndSet(original, "C");
        VersionedSlot slot = new VersionedSlot("A", 0);
        SlotValue old = slot.snapshot();
        if (!slot.replace(old, "B") || !slot.replace(slot.snapshot(), "A"))
            throw new IllegalStateException("controlled versioned history failed");
        boolean rejected = !slot.replace(old, "C");
        boolean stopped = !a.isAlive() && !b.isAlive() && workers.stream().noneMatch(Thread::isAlive);
        return new CasResult(3, plain.value, taken.get(), refused.get(), stock.remaining(), equalAccepted,
                abaAccepted, rejected, slot.snapshot().revision(), stopped);
    }

    private static void increment(VolatileCounter counter, CyclicBarrier bothRead) throws Exception {
        int observed = counter.value;
        RunSupport.cross(bothRead); // both read 1 before either writes 2
        counter.value = observed + 1;
    }
}
