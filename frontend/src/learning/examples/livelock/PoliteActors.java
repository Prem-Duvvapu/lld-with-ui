package com.lld.learning.examples.livelock;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

/** Deliberately controlled finite retry schedule, not a prediction of a natural scheduler. */
public final class PoliteActors {
    private PoliteActors() { }

    public static LivelockResult run(int rounds) throws InterruptedException {
        if (rounds < 1 || rounds > 20) throw new IllegalArgumentException("rounds must be 1..20");
        ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
        AtomicInteger serial = new AtomicInteger();
        work(a, b, serial); work(a, b, serial); // serial baseline does not retry
        AtomicInteger attempts = new AtomicInteger(), releases = new AtomicInteger(), progress = new AtomicInteger();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        CyclicBarrier phase = new CyclicBarrier(2);
        AtomicInteger beforePriority = new AtomicInteger(-1);
        CountDownLatch politeDone = new CountDownLatch(2);
        CountDownLatch priorityFinished = new CountDownLatch(1);
        Thread leader = RunSupport.worker("lesson-livelock-leader", failure, () -> {
            try {
                polite(a, b, rounds, phase, attempts, releases);
                politeDone.countDown(); RunSupport.await(politeDone);
                beforePriority.set(progress.get());
                work(a, b, progress);
            } finally { priorityFinished.countDown(); }
        });
        Thread follower = RunSupport.worker("lesson-livelock-follower", failure, () -> {
            polite(b, a, rounds, phase, attempts, releases);
            politeDone.countDown();
            RunSupport.await(priorityFinished); // explicit asymmetric policy, no lucky backoff
            work(a, b, progress);
        });
        try {
            leader.start(); follower.start(); RunSupport.join(leader, follower); RunSupport.check(failure);
        } finally { priorityFinished.countDown(); RunSupport.stop(leader, follower); }
        // polite never enters work: only its two post-loop calls can increase progress.
        return new LivelockResult(serial.get(), rounds, attempts.get(), releases.get(), beforePriority.get(),
                progress.get(), !leader.isAlive() && !follower.isAlive());
    }

    private static void polite(ReentrantLock own, ReentrantLock other, int rounds, CyclicBarrier phase,
                               AtomicInteger attempts, AtomicInteger releases) throws Exception {
        for (int round = 0; round < rounds; round++) {
            own.lockInterruptibly();
            try {
                RunSupport.cross(phase); // both own their first lock
                boolean acquired = other.tryLock();
                try {
                    attempts.incrementAndGet();
                    if (acquired) throw new IllegalStateException("controlled schedule violated");
                    RunSupport.cross(phase); // both attempts finish before either first lock is released
                    releases.incrementAndGet();
                } finally { if (acquired) other.unlock(); }
            } finally { own.unlock(); }
            RunSupport.cross(phase); // both released before next retry
        }
    }

    private static void work(ReentrantLock a, ReentrantLock b, AtomicInteger completed) throws InterruptedException {
        a.lockInterruptibly();
        try {
            b.lockInterruptibly();
            try { completed.incrementAndGet(); }
            finally { b.unlock(); }
        } finally { a.unlock(); }
    }
}
