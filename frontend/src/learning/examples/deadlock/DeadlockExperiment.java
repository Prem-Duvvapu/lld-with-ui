package com.lld.learning.examples.deadlock;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.LockSupport;
import java.util.concurrent.locks.ReentrantLock;

public final class DeadlockExperiment {
    private DeadlockExperiment() { }

    public static DeadlockResult run() throws InterruptedException {
        OrderedPair pair = new OrderedPair();
        AtomicInteger serial = new AtomicInteger();
        pair.withBoth(0, 1, serial::incrementAndGet);
        pair.withBoth(1, 0, serial::incrementAndGet); // executed plain serial baseline
        ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
        CountDownLatch firstHeld = new CountDownLatch(2);
        AtomicInteger completed = new AtomicInteger(), cancelled = new AtomicInteger();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        Thread left = RunSupport.worker("lesson-deadlock-left", failure,
                () -> opposite(a, b, firstHeld, completed, cancelled));
        Thread right = RunSupport.worker("lesson-deadlock-right", failure,
                () -> opposite(b, a, firstHeld, completed, cancelled));
        boolean cycle;
        int before;
        try {
            left.start(); right.start();
            RunSupport.await(firstHeld);
            long start = System.nanoTime();
            // Stable closed cycle: each owns its first lock until second acquisition or interruption.
            // Inspection is evidence only, never a replacement for the acquisition protocol.
            while (!(a.hasQueuedThread(right) && b.hasQueuedThread(left))) {
                if (Thread.interrupted()) throw new InterruptedException();
                RunSupport.check(failure);
                if (System.nanoTime() - start >= TimeUnit.SECONDS.toNanos(8))
                    throw new IllegalStateException("cycle not observed before deadline");
                LockSupport.parkNanos(TimeUnit.MILLISECONDS.toNanos(1));
            }
            cycle = true;
            before = completed.get();
            left.interrupt(); // designated recovery, releases A in finally
            RunSupport.join(left, right);
            RunSupport.check(failure);
        } finally { RunSupport.stop(left, right); }

        AtomicInteger ordered = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        Thread one = RunSupport.worker("lesson-deadlock-ordered-1", failure, () -> {
            RunSupport.await(start); pair.withBoth(0, 1, ordered::incrementAndGet);
        });
        Thread two = RunSupport.worker("lesson-deadlock-ordered-2", failure, () -> {
            RunSupport.await(start); pair.withBoth(1, 0, ordered::incrementAndGet);
        });
        try {
            one.start(); two.start(); start.countDown();
            RunSupport.join(one, two); RunSupport.check(failure);
        } finally { start.countDown(); RunSupport.stop(one, two); }
        return new DeadlockResult(serial.get(), cycle, before, cancelled.get(), completed.get(), ordered.get(),
                !left.isAlive() && !right.isAlive() && !one.isAlive() && !two.isAlive());
    }

    private static void opposite(ReentrantLock first, ReentrantLock second, CountDownLatch held,
                                 AtomicInteger completed, AtomicInteger cancelled) throws InterruptedException {
        first.lockInterruptibly();
        try {
            held.countDown(); RunSupport.await(held);
            try {
                second.lockInterruptibly();
                try { completed.incrementAndGet(); }
                finally { second.unlock(); }
            } catch (InterruptedException expectedRecovery) {
                cancelled.incrementAndGet(); Thread.currentThread().interrupt();
            }
        } finally { first.unlock(); }
    }
}
