package com.lld.learning.examples.raceconditions;

/** Every access uses this same object's monitor. Overflow is checked before assignment. */
public final class CriticalCounter {
    private int value;
    public CriticalCounter(int initial) {
        if (initial < 0) throw new IllegalArgumentException("negative initial");
        value = initial;
    }
    public synchronized int read() { return value; }
    public synchronized void increment() { value = Math.incrementExact(value); }
    public synchronized boolean tryIncrement(int limit) {
        if (limit < 0) throw new IllegalArgumentException("negative limit");
        if (value >= limit) return false;
        value = Math.incrementExact(value);
        return true;
    }
}
