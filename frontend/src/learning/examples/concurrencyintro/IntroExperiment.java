package com.lld.learning.examples.concurrencyintro;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/** Controlled real Java interleaving, not a frequency measurement of natural races. */
public final class IntroExperiment {
    private IntroExperiment() {}
    public static IntroReport run() throws InterruptedException {
        if (Thread.currentThread().isInterrupted()) throw new InterruptedException("caller interrupted");
        Capacity sequential = new Capacity(1);
        int sequentialWins = (sequential.tryClaim() ? 1 : 0) + (sequential.tryClaim() ? 1 : 0);
        AtomicInteger remaining = new AtomicInteger(1), wins = new AtomicInteger();
        CountDownLatch reads = new CountDownLatch(2), commit = new CountDownLatch(1);
        boolean brokenStopped;
        try (OwnedThreads workers = new OwnedThreads()) {
            for (int i = 0; i < 2; i++) workers.fork(() -> {
                int observed = remaining.get(); // Individually atomic, whole claim is not.
                reads.countDown();
                OwnedThreads.await(commit); // Both reads finish before either write.
                if (observed > 0) { remaining.set(observed - 1); wins.incrementAndGet(); }
            });
            try { OwnedThreads.await(reads); }
            finally { commit.countDown(); }
            workers.joinAll();
            brokenStopped = workers.stopped();
        }
        Capacity guarded = new Capacity(1);
        AtomicInteger guardedWins = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        boolean guardedStopped;
        try (OwnedThreads workers = new OwnedThreads()) {
            for (int i = 0; i < 2; i++) workers.fork(() -> {
                OwnedThreads.await(start);
                if (guarded.tryClaim()) guardedWins.incrementAndGet();
            });
            start.countDown();
            workers.joinAll();
            guardedStopped = workers.stopped();
        } finally { start.countDown(); }
        boolean canceled = cancelWaitingTask();
        return new IntroReport(sequentialWins, 2 - (int) reads.getCount(), wins.get(),
                remaining.get(), guardedWins.get(), guarded.remaining(), canceled,
                brokenStopped && guardedStopped);
    }
    /** Cooperative interruption: this owned task handles the request and exits. */
    public static boolean cancelWaitingTask() throws InterruptedException {
        CountDownLatch entered = new CountDownLatch(1), neverReleased = new CountDownLatch(1);
        AtomicBoolean observedInterrupt = new AtomicBoolean();
        try (OwnedThreads workers = new OwnedThreads()) {
            workers.fork(() -> {
                entered.countDown();
                try { OwnedThreads.await(neverReleased); }
                catch (InterruptedException e) {
                    observedInterrupt.set(true);
                    Thread.currentThread().interrupt();
                }
            });
            OwnedThreads.await(entered);
            workers.close(); // Sends interrupt and joins; try-with-resources also covers failure.
            return observedInterrupt.get() && workers.stopped();
        }
    }
    public static void main(String[] args) throws InterruptedException {
        IntroReport r = run();
        System.out.println("sequentialWins=" + r.sequentialWins());
        System.out.println("readsReady=" + r.readsReady());
        System.out.println("brokenWins=" + r.brokenWins() + ", remaining=" + r.brokenRemaining());
        System.out.println("guardedWins=" + r.guardedWins() + ", remaining=" + r.guardedRemaining());
        System.out.println("interruptedTaskStopped=" + r.interruptedTaskStopped() + ", workersStopped=" + r.workersStopped());
    }
}
