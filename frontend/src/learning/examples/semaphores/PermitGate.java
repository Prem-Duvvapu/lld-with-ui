package com.lld.learning.examples.semaphores;

import java.util.Objects;
import java.util.concurrent.Callable;
import java.util.concurrent.Semaphore;

/** Admission bound only: does not assign resource identity or make task state safe. */
public final class PermitGate {
    private final Semaphore permits;

    public PermitGate(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("capacity must be positive");
        permits = new Semaphore(capacity);
    }

    public <T> T call(Callable<T> task) throws Exception {
        Objects.requireNonNull(task, "task");
        permits.acquire(); // If interrupted here, no release is owed.
        try {
            return task.call();
        } finally {
            permits.release(); // Also runs when the admitted task fails.
        }
    }

    /** Observation, not a reservation or a safe check-then-act admission API. */
    public int availablePermits() { return permits.availablePermits(); }
}
