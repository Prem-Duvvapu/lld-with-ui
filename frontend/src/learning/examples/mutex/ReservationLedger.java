package com.lld.learning.examples.mutex;

import java.util.concurrent.locks.ReentrantLock;

public final class ReservationLedger {
    private final ReentrantLock mutex = new ReentrantLock();
    private final int capacity;
    private int available;
    private int reserved;
    public ReservationLedger(int capacity) {
        if (capacity < 0) throw new IllegalArgumentException("negative capacity");
        this.capacity = capacity;
        available = capacity;
    }
    public boolean reserve(int units) throws InterruptedException {
        requireUnits(units);
        mutex.lockInterruptibly(); // not acquired when this throws: do not unlock in that path
        try {
            if (units > available) return false;
            available -= units;
            reserved += units; // both remain bounded by capacity, no overflow
            return true;
        } finally { mutex.unlock(); }
    }
    public void release(int units) throws InterruptedException {
        requireUnits(units);
        mutex.lockInterruptibly();
        try {
            if (units > reserved) throw new IllegalStateException("release exceeds reserved");
            reserved -= units;
            available += units;
        } finally { mutex.unlock(); }
    }
    public LedgerSnapshot snapshot() {
        mutex.lock();
        try { return new LedgerSnapshot(capacity, available, reserved); }
        finally { mutex.unlock(); }
    }
    private static void requireUnits(int units) {
        if (units <= 0) throw new IllegalArgumentException("units must be positive");
    }
}
