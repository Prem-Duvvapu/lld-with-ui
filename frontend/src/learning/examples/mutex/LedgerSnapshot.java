package com.lld.learning.examples.mutex;

/** Immutable point-in-time values, copied while holding the ledger's mutex. */
public record LedgerSnapshot(int capacity, int available, int reserved) {
    public boolean consistent() { return capacity >= 0 && available >= 0 && reserved >= 0 && (long) capacity == (long) available + reserved; }
}
