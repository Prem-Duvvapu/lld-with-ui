package com.lld.learning.examples.timedlocking;

import java.time.Duration;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

public final class TimedLockExperiment {
    private TimedLockExperiment() { }
    public static TimedLockResult run() throws InterruptedException {
        BudgetLock gate = new BudgetLock();
        AtomicInteger edits = new AtomicInteger();
        AtomicBoolean cancelled = new AtomicBoolean(), cleared = new AtomicBoolean();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        CountDownLatch ownerEntered = new CountDownLatch(1), releaseOwner = new CountDownLatch(1);
        Thread owner = RunSupport.worker("lesson-timed-owner", failure, () -> {
            if (!gate.tryRun(() -> {
                ownerEntered.countDown();
                try { RunSupport.await(releaseOwner); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new IllegalStateException(e); }
            })) throw new IllegalStateException("owner could not acquire empty gate");
        });
        Thread waiter = RunSupport.worker("lesson-timed-waiter", failure, () -> {
            Thread.currentThread().interrupt(); // controlled pre-existing cancellation
            try {
                gate.runWithin(Duration.ofSeconds(1), edits::incrementAndGet);
                throw new IllegalStateException("expected interruption");
            } catch (InterruptedException expected) {
                cancelled.set(true); cleared.set(!Thread.currentThread().isInterrupted());
                Thread.currentThread().interrupt(); // boundary policy: restore after recording
            }
        });
        boolean immediate, timed, after;
        int whileHeld;
        try {
            owner.start(); RunSupport.await(ownerEntered);
            immediate = gate.tryRun(edits::incrementAndGet);
            timed = gate.runWithin(Duration.ofMillis(25), edits::incrementAndGet);
            whileHeld = edits.get();
            waiter.start();
            RunSupport.join(waiter); RunSupport.check(failure);
            // Owner remains gated until all held-lock attempts have returned/terminated.
            releaseOwner.countDown(); RunSupport.join(owner); RunSupport.check(failure);
            after = gate.runWithin(Duration.ofSeconds(1), edits::incrementAndGet);
        } finally { releaseOwner.countDown(); RunSupport.stop(owner, waiter); }
        return new TimedLockResult(immediate, timed, whileHeld, cancelled.get(), cleared.get(), after,
                edits.get(), !owner.isAlive() && !waiter.isAlive());
    }
}
