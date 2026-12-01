package com.lld.learning.examples.reentrantlocks;

import java.util.concurrent.locks.ReentrantLock;

/** One lock protects the counter; nested public read reacquires the same instance. */
public final class NestedCounter {
    private final ReentrantLock lock = new ReentrantLock();
    private int value;
    public NestedCounter(int initial) { value = initial; }
    public int incrementAndRead() {
        lock.lock();
        try {
            value = Math.incrementExact(value);
            return read(); // Same thread reenters: read's unlock leaves outer hold intact.
        } finally { lock.unlock(); }
    }
    public int read() {
        lock.lock();
        try { return value; } finally { lock.unlock(); }
    }
}
