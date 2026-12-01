package com.lld.learning.examples.threadlifecycle;

import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.locks.ReentrantLock;

/** These are controlled observations on separate owned threads, not one required state path. */
public final class StateExperiment {
    private StateExperiment() {}
    public static List<StateObservation> observe() {
        if (Thread.currentThread().isInterrupted()) throw new IllegalStateException("observer interrupted");
        return List.of(runnable(false), runnable(true), monitor(), waiting(false), waiting(true), acquisition(), terminated());
    }
    private static StateObservation runnable(boolean start) {
        AtomicBoolean stop = new AtomicBoolean();
        Thread.State state;
        try (OwnedThreads owned = new OwnedThreads()) {
            Thread worker = owned.create(() -> {
                long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(10);
                while (!stop.get() && !Thread.currentThread().isInterrupted()) {
                    if (System.nanoTime() - end >= 0) throw new IllegalStateException("spin deadline");
                    Thread.onSpinWait();
                }
            });
            if (start) worker.start();
            try {
                if (start) OwnedThreads.until(() -> worker.getState() == Thread.State.RUNNABLE);
                state = worker.getState();
                if (state != (start ? Thread.State.RUNNABLE : Thread.State.NEW))
                    throw new IllegalStateException("state changed before observation");
            } finally { stop.set(true); }
            owned.finish();
            return new StateObservation(start ? "bounded runnable loop" : "before start", state, false, owned.cleanedUp());
        }
    }
    private static StateObservation monitor() {
        Object monitor = new Object();
        Thread.State state;
        try (OwnedThreads owned = new OwnedThreads()) {
            Thread worker = owned.create(() -> { synchronized (monitor) { /* acquire only after owner releases */ } });
            // Never join while holding the monitor the worker needs.
            synchronized (monitor) {
                worker.start();
                OwnedThreads.until(() -> worker.getState() == Thread.State.BLOCKED);
                state = worker.getState();
            }
            owned.finish();
            if (worker.getState() != Thread.State.TERMINATED) throw new IllegalStateException("not terminated");
            return new StateObservation("intrinsic monitor", state, false, owned.cleanedUp());
        }
    }
    private static StateObservation waiting(boolean timed) {
        CountDownLatch release = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        try (OwnedThreads owned = new OwnedThreads()) {
            Thread worker = owned.create(() -> {
                try {
                    if (timed) {
                        if (!release.await(20, TimeUnit.SECONDS)) throw new IllegalStateException("wait deadline");
                    } else release.await(); // owner always releases or interrupts and joins in finally
                } catch (InterruptedException e) {
                    interrupted.set(true);
                    Thread.currentThread().interrupt();
                }
            });
            Thread.State state;
            try {
                worker.start();
                Thread.State expected = timed ? Thread.State.TIMED_WAITING : Thread.State.WAITING;
                OwnedThreads.until(() -> worker.getState() == expected);
                state = worker.getState();
                worker.interrupt(); // actual cooperative cancellation, not browser cancellation
                owned.finish();
            } finally { release.countDown(); }
            return new StateObservation(timed ? "timed latch await" : "latch await", state, interrupted.get(), owned.cleanedUp());
        }
    }
    private static StateObservation terminated() {
        try (OwnedThreads owned = new OwnedThreads()) {
            Thread worker = owned.create(() -> {});
            worker.start();
            owned.finish();
            return new StateObservation("after join", worker.getState(), false, owned.cleanedUp());
        }
    }
    private static StateObservation acquisition() {
        ReentrantLock lock = new ReentrantLock();
        try (OwnedThreads owned = new OwnedThreads()) {
            AtomicBoolean interrupted = new AtomicBoolean();
            Thread worker = owned.create(() -> {
                try {
                    lock.lockInterruptibly();
                    try { throw new IllegalStateException("owner should still hold lock"); }
                    finally { lock.unlock(); }
                } catch (InterruptedException e) {
                    interrupted.set(true);
                    Thread.currentThread().interrupt();
                }
            });
            Thread.State state;
            lock.lock();
            try {
                worker.start();
                OwnedThreads.until(() -> lock.hasQueuedThread(worker) && worker.getState() == Thread.State.WAITING);
                state = worker.getState(); // AQS parking, not intrinsic-monitor BLOCKED
                worker.interrupt();
                owned.finish(); // safe: interruptible waiter needs no acquisition to terminate
            } finally { lock.unlock(); }
            return new StateObservation("AQS lock acquisition", state, interrupted.get(),
                    owned.cleanedUp() && worker.getState() == Thread.State.TERMINATED);
        }
    }
}
