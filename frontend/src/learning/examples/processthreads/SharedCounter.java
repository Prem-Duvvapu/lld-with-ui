package com.lld.learning.examples.processthreads;

/** Guards one in-process object; this monitor is not a cross-process lock. */
public final class SharedCounter {
    private int value;
    public SharedCounter(int value) {
        if (value < 0) throw new IllegalArgumentException("value must be nonnegative");
        this.value = value;
    }
    public synchronized int increment() {
        int next = Math.incrementExact(value); // Reject overflow before mutation.
        value = next;
        return value;
    }
    public synchronized int value() { return value; }
}
