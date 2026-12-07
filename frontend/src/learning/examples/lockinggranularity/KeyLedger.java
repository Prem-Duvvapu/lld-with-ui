package com.lld.learning.examples.lockinggranularity;

import java.util.concurrent.locks.ReentrantLock;

/** Two fixed accounts; ordered pair acquisition keeps transfers atomic with reads. */
public final class KeyLedger {
    private final ReentrantLock[] locks = {new ReentrantLock(), new ReentrantLock()};
    private final long[] balances;

    public KeyLedger(long first, long second) {
        if (first < 0 || second < 0) throw new IllegalArgumentException("negative balance");
        Math.addExact(first, second);
        balances = new long[]{first, second};
    }
    private static void key(int key) {
        if (key < 0 || key > 1) throw new IllegalArgumentException("key must be 0 or 1");
    }
    public long balance(int key) {
        key(key); locks[key].lock();
        try { return balances[key]; } finally { locks[key].unlock(); }
    }
    public void transfer(int from, int to, long amount) {
        key(from); key(to);
        if (amount < 0) throw new IllegalArgumentException("negative amount");
        // Always acquire low key first, regardless of transfer direction.
        int low = Math.min(from, to), high = Math.max(from, to);
        locks[low].lock();
        try {
            if (high != low) locks[high].lock();
            try {
                if (balances[from] < amount) throw new IllegalStateException("insufficient balance");
                if (from == to) return; // Validated no-op: no double acquisition needed.
                long debit = Math.subtractExact(balances[from], amount);
                long credit = Math.addExact(balances[to], amount);
                balances[from] = debit; balances[to] = credit;
            } finally { if (high != low) locks[high].unlock(); }
        } finally { locks[low].unlock(); }
    }
    /** One consistent pair snapshot; two separate balance calls are not a snapshot. */
    public long total() {
        locks[0].lock();
        try {
            locks[1].lock();
            try { return Math.addExact(balances[0], balances[1]); }
            finally { locks[1].unlock(); }
        } finally { locks[0].unlock(); }
    }
}
