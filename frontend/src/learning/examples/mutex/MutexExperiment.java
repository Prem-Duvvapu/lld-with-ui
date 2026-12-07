package com.lld.learning.examples.mutex;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

public final class MutexExperiment {
    private MutexExperiment() {}
    public static MutexResult run() throws InterruptedException {
        if (Thread.interrupted()) throw new InterruptedException("coordinator interrupted");
        int plainAvailable = 1;
        if (plainAvailable > 0) plainAvailable--; // one-thread baseline needs no mutex
        if (plainAvailable > 0) plainAvailable--;
        ReentrantLock narrow = new ReentrantLock();
        int[] available = {1};
        CountDownLatch checked = new CountDownLatch(2), update = new CountDownLatch(1);
        boolean cleaned;
        try (OwnedThreads owned = new OwnedThreads()) {
            Runnable staleCheck = () -> {
                boolean sawRoom = available[0] > 0; // deliberately outside required mutex
                checked.countDown();
                OwnedThreads.await(update); // both reads complete before either write
                narrow.lock();
                try { if (sawRoom) available[0]--; }
                finally { narrow.unlock(); }
            };
            try {
                owned.create(staleCheck).start();
                owned.create(staleCheck).start();
                OwnedThreads.await(checked);
            } finally { update.countDown(); }
            owned.finish(); cleaned = owned.cleanedUp();
        }
        ReservationLedger ledger = new ReservationLedger(1);
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        try (OwnedThreads owned = new OwnedThreads()) {
            Runnable reserve = () -> {
                OwnedThreads.await(start);
                try { if (ledger.reserve(1)) winners.incrementAndGet(); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new IllegalStateException(e); }
            };
            try { owned.create(reserve).start(); owned.create(reserve).start(); }
            finally { start.countDown(); }
            owned.finish(); cleaned &= owned.cleanedUp();
        }
        LedgerSnapshot snapshot = ledger.snapshot();
        boolean failurePreserved;
        try { ledger.release(2); throw new AssertionError("expected rejection"); }
        catch (IllegalStateException expected) { failurePreserved = ledger.snapshot().equals(snapshot); }
        AtomicBoolean progressed = new AtomicBoolean();
        try (OwnedThreads owned = new OwnedThreads()) {
            owned.create(() -> {
                try { ledger.release(1); progressed.set(ledger.reserve(1)); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new IllegalStateException(e); }
            }).start();
            owned.finish(); cleaned &= owned.cleanedUp();
        }
        ReentrantLock mutex = new ReentrantLock();
        AtomicBoolean nonOwnerRejected = new AtomicBoolean(), interrupted = new AtomicBoolean();
        AtomicBoolean acquired = new AtomicBoolean(), restored = new AtomicBoolean();
        try (OwnedThreads owned = new OwnedThreads()) {
            Thread stranger = owned.create(() -> {
                try { mutex.unlock(); }
                catch (IllegalMonitorStateException expected) { nonOwnerRejected.set(true); }
            });
            Thread waiter = owned.create(() -> {
                try {
                    mutex.lockInterruptibly();
                    try { acquired.set(true); }
                    finally { mutex.unlock(); }
                } catch (InterruptedException expected) {
                    interrupted.set(true); // catch clears interrupt status; restore at this task boundary
                    Thread.currentThread().interrupt();
                    restored.set(Thread.currentThread().isInterrupted());
                }
            });
            mutex.lock();
            try {
                stranger.start(); waiter.start();
                OwnedThreads.until(() -> mutex.hasQueuedThread(waiter));
                waiter.interrupt(); owned.finish(); // owner still holds mutex; acquisition cannot win
            } finally { mutex.unlock(); }
            cleaned &= owned.cleanedUp();
        }
        return new MutexResult(plainAvailable, available[0], winners.get(), snapshot,
                failurePreserved, progressed.get(), nonOwnerRejected.get(), interrupted.get(),
                acquired.get(), restored.get(), cleaned);
    }
}
