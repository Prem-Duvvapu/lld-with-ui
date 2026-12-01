package com.lld.learning.examples.cas;

import java.util.concurrent.atomic.AtomicInteger;

/** One-field stock invariant, bounded retry. No payment or multi-product transaction. */
public final class StockCounter {
    private final AtomicInteger stock;
    public StockCounter(int initial) {
        if (initial < 0) throw new IllegalArgumentException("stock must be nonnegative");
        stock = new AtomicInteger(initial);
    }
    public int remaining() { return stock.get(); }
    public TakeResult take(int quantity, int maxAttempts) {
        if (quantity <= 0 || maxAttempts < 1 || maxAttempts > 1000)
            throw new IllegalArgumentException("positive quantity; attempts must be 1..1000");
        for (int i = 0; i < maxAttempts; i++) {
            if (Thread.currentThread().isInterrupted()) return TakeResult.CANCELLED;
            int seen = stock.get();
            if (seen < quantity) return TakeResult.INSUFFICIENT;
            if (stock.compareAndSet(seen, seen - quantity)) return TakeResult.TAKEN;
        }
        return TakeResult.CONTENDED; // retry budget exhausted, not proof of insufficient stock
    }
}
