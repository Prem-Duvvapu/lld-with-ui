package com.lld.learning.examples.deadlock;

import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

/** All clients of this pair acquire IDs in ascending order, even for reverse requests. */
public final class OrderedPair {
    private final ReentrantLock[] locks = {new ReentrantLock(), new ReentrantLock()};

    public void withBoth(int first, int second, Runnable action) throws InterruptedException {
        if (first < 0 || first > 1 || second < 0 || second > 1 || first == second)
            throw new IllegalArgumentException("request two distinct IDs from 0 and 1");
        Objects.requireNonNull(action, "action");
        ReentrantLock low = locks[Math.min(first, second)], high = locks[Math.max(first, second)];
        low.lockInterruptibly();
        try {
            high.lockInterruptibly();
            try { action.run(); }
            finally { high.unlock(); }
        } finally { low.unlock(); }
    }
}
