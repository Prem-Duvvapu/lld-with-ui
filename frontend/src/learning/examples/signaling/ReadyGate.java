package com.lld.learning.examples.signaling;

import java.util.Objects;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** One-shot broadcast: ready is durable, notifications are not stored permits. */
public final class ReadyGate {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition readyChanged = lock.newCondition();
    private final Condition observed = lock.newCondition();
    private boolean ready;
    private int waitCycles;

    public boolean awaitReady(long timeout, TimeUnit unit) throws InterruptedException {
        Objects.requireNonNull(unit, "unit");
        if (timeout < 0) throw new IllegalArgumentException("negative timeout");
        long remaining = unit.toNanos(timeout);
        lock.lockInterruptibly();
        try {
            while (!ready) {
                if (remaining <= 0) return false;
                waitCycles++;
                observed.signalAll();
                remaining = readyChanged.awaitNanos(remaining);
            }
            return true;
        } finally { lock.unlock(); }
    }

    public void publish() {
        lock.lock();
        try { ready = true; readyChanged.signalAll(); }
        finally { lock.unlock(); }
    }

    /** Deliberate notification without changing the predicate, for protocol inspection. */
    public void nudge() {
        lock.lock();
        try { readyChanged.signalAll(); }
        finally { lock.unlock(); }
    }

    public boolean ready() {
        lock.lock();
        try { return ready; }
        finally { lock.unlock(); }
    }

    /** Bounded observer handshake. A cycle counts entry into await, not a JVM Thread.State. */
    public void awaitCycles(int minimum) throws InterruptedException {
        if (minimum < 1) throw new IllegalArgumentException("minimum must be positive");
        long remaining = TimeUnit.SECONDS.toNanos(5);
        lock.lockInterruptibly();
        try {
            while (waitCycles < minimum) {
                if (remaining <= 0) throw new IllegalStateException("observer deadline");
                remaining = observed.awaitNanos(remaining);
            }
        } finally { lock.unlock(); }
    }
}
