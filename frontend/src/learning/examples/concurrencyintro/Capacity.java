package com.lld.learning.examples.concurrencyintro;

/** One shared instance protects its full check-and-decrement invariant with its monitor. */
public final class Capacity {
    private int remaining;
    public Capacity(int remaining) {
        if (remaining < 0) throw new IllegalArgumentException("capacity must be nonnegative");
        this.remaining = remaining;
    }
    public synchronized boolean tryClaim() {
        if (remaining == 0) return false;
        remaining--;
        return true;
    }
    public synchronized int remaining() { return remaining; }
}
