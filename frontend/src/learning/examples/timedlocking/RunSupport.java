package com.lld.learning.examples.timedlocking;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Bounded harness plumbing; not a scheduling or production timeout policy. */
final class RunSupport {
    private RunSupport() { }
    interface Task { void run() throws Exception; }
    static void await(CountDownLatch latch) throws InterruptedException {
        if (!latch.await(8, TimeUnit.SECONDS)) throw new IllegalStateException("coordination deadline");
    }
    static void cross(CyclicBarrier barrier) throws Exception {
        barrier.await(8, TimeUnit.SECONDS);
    }
    static Thread worker(String name, AtomicReference<Throwable> failure, Task task) {
        return new Thread(() -> {
            try { task.run(); }
            catch (Throwable e) { failure.compareAndSet(null, e); }
        }, name);
    }
    static void check(AtomicReference<Throwable> failure) {
        if (failure.get() != null) throw new IllegalStateException("worker failed", failure.get());
    }
    static void join(Thread... threads) throws InterruptedException {
        long start = System.nanoTime();
        for (Thread thread : threads) {
            while (thread.isAlive()) {
                long left = TimeUnit.SECONDS.toNanos(8) - (System.nanoTime() - start);
                if (left <= 0) throw new IllegalStateException("join deadline");
                TimeUnit.NANOSECONDS.timedJoin(thread, left);
            }
        }
    }
    static void stop(Thread... threads) {
        // Even an interrupted coordinator must finish owning its workers.
        boolean interrupted = Thread.interrupted();
        for (Thread thread : threads) if (thread.isAlive()) thread.interrupt();
        long start = System.nanoTime();
        try {
            for (Thread thread : threads) {
                while (thread.isAlive()) {
                    long left = TimeUnit.SECONDS.toNanos(8) - (System.nanoTime() - start);
                    if (left <= 0) throw new IllegalStateException("worker did not terminate: " + thread.getName());
                    try { TimeUnit.NANOSECONDS.timedJoin(thread, left); }
                    catch (InterruptedException e) { interrupted = true; }
                }
            }
        } finally { if (interrupted) Thread.currentThread().interrupt(); }
    }
}
