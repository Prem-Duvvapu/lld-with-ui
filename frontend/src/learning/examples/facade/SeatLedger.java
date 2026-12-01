package com.lld.learning.examples.facade;

import java.util.concurrent.locks.ReentrantLock;

/** Owns the complete availability check and reservation invariant. */
public final class SeatLedger {
    private final int capacity;
    private final ReentrantLock lock = new ReentrantLock();
    private int reserved;

    public SeatLedger(int capacity) {
        if (capacity < 1 || capacity > 100) throw new IllegalArgumentException("capacity must be 1..100");
        this.capacity = capacity;
    }

    public int reserve(int guests) {
        if (guests < 1 || guests > 100) throw new IllegalArgumentException("guests must be 1..100");
        lock.lock();
        try {
            if (guests > capacity - reserved) throw new IllegalStateException("not enough seats");
            reserved += guests;
            return capacity - reserved;
        } finally {
            lock.unlock();
        }
    }

    public int remaining() {
        lock.lock();
        try { return capacity - reserved; }
        finally { lock.unlock(); }
    }
}
