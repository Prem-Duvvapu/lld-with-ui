package com.lld.learning.examples.concurrencyintro;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Owns only bounded, interruptible lesson jobs, never arbitrary application work. */
final class OwnedThreads implements AutoCloseable {
    @FunctionalInterface interface Job { void run() throws InterruptedException; }
    private final List<Thread> threads = new ArrayList<>();
    private final AtomicReference<Throwable> failure = new AtomicReference<>();
    void fork(Job job) {
        Thread thread = new Thread(() -> {
            try { job.run(); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); failure.compareAndSet(null, e); }
            catch (Throwable e) { failure.compareAndSet(null, e); }
        }, "lesson-owned-" + threads.size());
        threads.add(thread);
        thread.start();
    }
    static void await(CountDownLatch signal) throws InterruptedException {
        if (!signal.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("coordination deadline");
    }
    void joinAll() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : threads) {
            long remaining = deadline - System.nanoTime();
            if (remaining <= 0) throw new IllegalStateException("join deadline");
            TimeUnit.NANOSECONDS.timedJoin(thread, remaining);
            if (thread.isAlive()) throw new IllegalStateException("worker did not stop");
        }
        Throwable problem = failure.get();
        if (problem != null) throw new IllegalStateException("worker failed", problem);
    }
    boolean stopped() { return threads.stream().noneMatch(Thread::isAlive); }
    @Override public void close() {
        boolean interrupted = Thread.interrupted();
        for (Thread thread : threads) if (thread.isAlive()) thread.interrupt();
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        try {
            for (Thread thread : threads) {
                while (thread.isAlive()) {
                    long remaining = deadline - System.nanoTime();
                    if (remaining <= 0) throw new IllegalStateException("cleanup deadline");
                    try { TimeUnit.NANOSECONDS.timedJoin(thread, remaining); }
                    catch (InterruptedException e) { interrupted = true; }
                }
            }
        } finally { if (interrupted) Thread.currentThread().interrupt(); }
    }
}
