package com.lld.learning.examples.conditionvariables;

import java.util.Objects;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** One-shot immutable publication; every access to text uses the same lock. */
public final class Publication {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition published = lock.newCondition();
    private String text;

    public void publish(String value) {
        Objects.requireNonNull(value, "value");
        lock.lock();
        try {
            if (text != null) throw new IllegalStateException("already published");
            text = value; // Empty and whitespace-only publication are valid.
            published.signalAll();
        } finally { lock.unlock(); }
    }

    /** Timeout budgets condition waiting, not initial acquisition or later reacquisition. */
    public String awaitText(long timeoutMillis) throws InterruptedException, TimeoutException {
        if (timeoutMillis < 0) throw new IllegalArgumentException("negative timeout");
        long remaining = TimeUnit.MILLISECONDS.toNanos(timeoutMillis);
        lock.lockInterruptibly();
        try {
            while (text == null) {
                if (remaining <= 0) throw new TimeoutException("not published");
                remaining = published.awaitNanos(remaining);
            }
            return text;
        } finally { lock.unlock(); }
    }
}
