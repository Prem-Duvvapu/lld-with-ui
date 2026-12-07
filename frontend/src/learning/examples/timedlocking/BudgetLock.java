package com.lld.learning.examples.timedlocking;

import java.time.Duration;
import java.util.Objects;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/** Acquisition budget only. A callback must have its own termination/side-effect contract. */
public final class BudgetLock {
    private final ReentrantLock lock = new ReentrantLock(true);

    public boolean tryRun(Runnable action) {
        Objects.requireNonNull(action, "action");
        if (!lock.tryLock()) return false; // deliberately immediate; may barge on a fair lock
        try { action.run(); return true; }
        finally { lock.unlock(); }
    }

    public boolean runWithin(Duration budget, Runnable action) throws InterruptedException {
        Objects.requireNonNull(budget, "budget");
        Objects.requireNonNull(action, "action");
        if (budget.isNegative() || budget.compareTo(Duration.ofSeconds(1)) > 0)
            throw new IllegalArgumentException("acquisition budget must be 0..1 second");
        long nanos = budget.toNanos(), start = System.nanoTime();
        long remaining = Math.max(0, nanos - (System.nanoTime() - start));
        if (!lock.tryLock(remaining, TimeUnit.NANOSECONDS)) return false;
        try { action.run(); return true; }
        finally { lock.unlock(); }
    }
}
