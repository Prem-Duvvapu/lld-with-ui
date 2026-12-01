package com.lld.learning.examples.threadpoolpattern;

import java.util.*;
import java.util.concurrent.*;

/** Fixed workers + bounded FIFO waiting queue + abort rejection. Owns non-daemon threads. */
public final class OwnedPool implements AutoCloseable {
    private final List<Thread> threads = Collections.synchronizedList(new ArrayList<>());
    private final ThreadPoolExecutor executor;
    public OwnedPool(int workers, int capacity) {
        if (workers <= 0 || capacity <= 0) throw new IllegalArgumentException("positive workers and capacity required");
        executor = new ThreadPoolExecutor(workers, workers, 0, TimeUnit.MILLISECONDS,
                new ArrayBlockingQueue<>(capacity), task -> {
                    Thread thread = new Thread(task);
                    thread.setDaemon(false);
                    threads.add(thread);
                    return thread;
                }, new ThreadPoolExecutor.AbortPolicy());
    }
    public Future<?> submit(Runnable task) { return executor.submit(Objects.requireNonNull(task, "task")); }
    public int queued() { return executor.getQueue().size(); }
    public void shutdown() { executor.shutdown(); }
    public boolean awaitTermination(long timeout, TimeUnit unit) throws InterruptedException {
        Objects.requireNonNull(unit, "unit");
        if (timeout < 0) throw new IllegalArgumentException("negative timeout");
        return executor.awaitTermination(timeout, unit);
    }
    public boolean stopped() {
        synchronized (threads) { return executor.isTerminated() && threads.stream().noneMatch(Thread::isAlive); }
    }
    private void interruptAndCancelQueued() {
        // shutdownNow returns wrappers removed before execution; it does not finish their Futures.
        for (Runnable discarded : executor.shutdownNow()) {
            if (discarded instanceof Future<?> future) future.cancel(false);
        }
    }
    /** Graceful shutdown first; bounded interruption fallback, never a rollback guarantee.
     * Forced cleanup discards unstarted accepted work and makes its Future terminal/cancelled.
     * Running work receives interruption; its Future reflects its own return or failure.
     * Arbitrary tasks that ignore interruption can outlive the deadline; close then fails visibly.
     */
    @Override public void close() {
        boolean interrupted = Thread.interrupted();
        executor.shutdown();
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        try {
            try {
                if (!executor.awaitTermination(1, TimeUnit.SECONDS)) interruptAndCancelQueued();
            } catch (InterruptedException e) { interrupted = true; interruptAndCancelQueued(); }
            while (!executor.isTerminated() && System.nanoTime() < deadline) {
                try { executor.awaitTermination(100, TimeUnit.MILLISECONDS); }
                catch (InterruptedException e) { interrupted = true; interruptAndCancelQueued(); }
            }
            List<Thread> copy;
            synchronized (threads) { copy = List.copyOf(threads); }
            for (Thread thread : copy) {
                while (thread.isAlive() && System.nanoTime() < deadline) {
                    try { thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime()))); }
                    catch (InterruptedException e) { interrupted = true; interruptAndCancelQueued(); }
                }
            }
        } finally { if (interrupted) Thread.currentThread().interrupt(); }
        if (!stopped()) throw new IllegalStateException("pool cleanup deadline; task may ignore interruption");
    }
}
