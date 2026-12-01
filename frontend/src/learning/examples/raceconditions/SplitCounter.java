package com.lld.learning.examples.raceconditions;

/** Intentionally exposes separate operations: volatile does NOT make read-modify-write atomic. */
public final class SplitCounter {
    private volatile int value;
    public int read() { return value; }
    public void write(int next) {
        if (next < 0) throw new IllegalArgumentException("negative count");
        value = next;
    }
}
