package com.lld.learning.examples.producerconsumer;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.*;

/** FIFO references, bounded capacity, explicit close-and-drain. No item copying or rollback. */
public final class BoundedChannel<E> {
    private final int capacity;
    private final ArrayDeque<E> queue = new ArrayDeque<>();
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notEmpty = lock.newCondition();
    private final Condition notFull = lock.newCondition();
    private final Condition observed = lock.newCondition();
    private boolean closed;
    private int blockedPuts;
    private int blockedTakes;

    public BoundedChannel(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("capacity must be positive");
        this.capacity = capacity;
    }
    public void put(E item, long timeout, TimeUnit unit) throws InterruptedException, TimeoutException {
        Objects.requireNonNull(item, "item");
        long left = nanos(timeout, unit);
        lock.lockInterruptibly();
        try {
            while (queue.size() == capacity && !closed) {
                if (left <= 0) throw new TimeoutException("full");
                blockedPuts++; observed.signalAll();
                try { left = notFull.awaitNanos(left); }
                finally { blockedPuts--; }
            }
            if (closed) throw new IllegalStateException("closed");
            queue.addLast(item);
            notEmpty.signal();
        } finally { lock.unlock(); }
    }
    /** null means closed and drained; timeout is a distinct failure. */
    public E take(long timeout, TimeUnit unit) throws InterruptedException, TimeoutException {
        long left = nanos(timeout, unit);
        lock.lockInterruptibly();
        try {
            while (queue.isEmpty() && !closed) {
                if (left <= 0) throw new TimeoutException("empty");
                blockedTakes++; observed.signalAll();
                try { left = notEmpty.awaitNanos(left); }
                finally { blockedTakes--; }
            }
            if (queue.isEmpty()) return null;
            E value = queue.removeFirst();
            notFull.signal();
            return value;
        } finally { lock.unlock(); }
    }
    public void close() {
        lock.lock();
        try { closed = true; notEmpty.signalAll(); notFull.signalAll(); }
        finally { lock.unlock(); }
    }
    public int size() {
        lock.lock();
        try { return queue.size(); }
        finally { lock.unlock(); }
    }
    /** Bounded protocol observer, not a Thread.State or exclusive waiter-ownership claim. */
    public void awaitBlocked(boolean producer) throws InterruptedException {
        long left = TimeUnit.SECONDS.toNanos(5);
        lock.lockInterruptibly();
        try {
            while ((producer ? blockedPuts : blockedTakes) == 0) {
                if (left <= 0) throw new IllegalStateException("observer deadline");
                left = observed.awaitNanos(left);
            }
        } finally { lock.unlock(); }
    }
    private static long nanos(long timeout, TimeUnit unit) {
        Objects.requireNonNull(unit, "unit");
        if (timeout < 0) throw new IllegalArgumentException("negative timeout");
        return unit.toNanos(timeout);
    }
}
