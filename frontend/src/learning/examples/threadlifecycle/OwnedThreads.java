package com.lld.learning.examples.threadlifecycle;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;

/** Owns every non-daemon worker; deadlines detect failure, never prove scheduling. */
final class OwnedThreads implements AutoCloseable {
    private final List<Thread> threads = new ArrayList<>();
    private final AtomicReference<Throwable> failure = new AtomicReference<>();
    Thread create(Runnable action) {
        Thread thread = new Thread(() -> {
            try { action.run(); }
            catch (Throwable problem) { failure.compareAndSet(null, problem); }
        }, "threadlifecycle-owned-" + threads.size());
        threads.add(thread);
        return thread;
    }
    static void await(CountDownLatch latch) {
        try {
            if (!latch.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("coordination deadline");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("coordinator interrupted", e);
        }
    }
    static void until(BooleanSupplier predicate) {
        long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!predicate.getAsBoolean()) {
            if (Thread.currentThread().isInterrupted()) throw new IllegalStateException("observer interrupted");
            if (System.nanoTime() - end >= 0) throw new IllegalStateException("observation deadline");
            Thread.onSpinWait();
        }
    }
    void finish() {
        boolean interrupted = Thread.interrupted();
        long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        try {
            for (Thread thread : threads) {
                while (thread.isAlive() && System.nanoTime() - end < 0) {
                    try { thread.join(25); }
                    catch (InterruptedException e) { interrupted = true; }
                }
            }
            if (!cleanedUp()) throw new IllegalStateException("worker termination deadline");
            checkFailure();
        } finally { if (interrupted) Thread.currentThread().interrupt(); }
    }
    boolean cleanedUp() { return threads.stream().noneMatch(Thread::isAlive); }
    void checkFailure() {
        if (failure.get() != null) throw new IllegalStateException("worker failed", failure.get());
    }
    @Override public void close() {
        for (Thread thread : threads) if (thread.isAlive()) thread.interrupt();
        finish();
    }
}
