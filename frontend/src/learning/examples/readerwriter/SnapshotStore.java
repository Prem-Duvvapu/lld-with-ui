package com.lld.learning.examples.readerwriter;

import java.util.*;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** Immutable detached snapshots; all data writes are exclusive. Fair admission is not scheduling fairness. */
public final class SnapshotStore {
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock(true);
    private Map<String, Integer> values = Map.of();

    public final class ReadLease implements AutoCloseable {
        private final Thread owner = Thread.currentThread();
        private final Map<String, Integer> snapshot = Map.copyOf(values);
        private boolean closed;
        private ReadLease() {}
        public Map<String, Integer> snapshot() {
            if (Thread.currentThread() != owner || closed) throw new IllegalStateException("inactive or foreign lease");
            return snapshot;
        }
        @Override public void close() {
            if (Thread.currentThread() != owner) throw new IllegalStateException("foreign lease");
            if (!closed) { closed = true; lock.readLock().unlock(); }
        }
    }
    public final class WriteLease implements AutoCloseable {
        private final Thread owner = Thread.currentThread();
        private boolean closed;
        private WriteLease() {}
        @Override public void close() {
            if (Thread.currentThread() != owner) throw new IllegalStateException("foreign lease");
            if (!closed) { closed = true; lock.writeLock().unlock(); }
        }
    }
    /** Scoped exclusive access. Owner must close before attempting work that waits for other readers. */
    public WriteLease write(Map<String, Integer> next) throws InterruptedException {
        Map<String, Integer> copy = validated(next);
        if (lock.getReadHoldCount() > 0 && !lock.isWriteLockedByCurrentThread())
            throw new IllegalStateException("release read lease before writing");
        lock.writeLock().lockInterruptibly();
        try { values = copy; return new WriteLease(); }
        catch (RuntimeException | Error e) { lock.writeLock().unlock(); throw e; }
    }
    /** Empty means admission refused; a successful result contains an immutable snapshot. */
    public Optional<Map<String, Integer>> trySnapshot() {
        if (!lock.readLock().tryLock()) return Optional.empty();
        try { return Optional.of(Map.copyOf(values)); }
        finally { lock.readLock().unlock(); }
    }
    public ReadLease read() throws InterruptedException {
        lock.readLock().lockInterruptibly();
        try { return new ReadLease(); }
        catch (RuntimeException | Error e) { lock.readLock().unlock(); throw e; }
    }
    public void replace(Map<String, Integer> next) throws InterruptedException {
        Map<String, Integer> copy = validated(next);
        if (lock.getReadHoldCount() > 0 && !lock.isWriteLockedByCurrentThread())
            throw new IllegalStateException("release read lease before writing");
        lock.writeLock().lockInterruptibly();
        try { values = copy; }
        finally { lock.writeLock().unlock(); }
    }
    /** Nonblocking attempt: false while another thread holds read, or this caller holds
     * only read. A caller already owning write may reenter write even with its own read hold. */
    public boolean tryReplace(Map<String, Integer> next) {
        Map<String, Integer> copy = validated(next);
        if (!lock.writeLock().tryLock()) return false;
        try { values = copy; return true; }
        finally { lock.writeLock().unlock(); }
    }
    /** Acquire read BEFORE releasing write; caller must close the returned lease on this thread. */
    public ReadLease replaceAndDowngrade(Map<String, Integer> next) throws InterruptedException {
        Map<String, Integer> copy = validated(next);
        if (lock.getReadHoldCount() > 0 && !lock.isWriteLockedByCurrentThread())
            throw new IllegalStateException("release read lease before writing");
        lock.writeLock().lockInterruptibly();
        try {
            values = copy;
            return read();
        } finally { lock.writeLock().unlock(); }
    }
    private static Map<String, Integer> validated(Map<String, Integer> next) {
        Map<String, Integer> copy = Map.copyOf(Objects.requireNonNull(next, "values"));
        copy.forEach((key, value) -> {
            if (key.isBlank() || value < 0) throw new IllegalArgumentException("nonblank keys and nonnegative values required");
        });
        return copy;
    }
}
