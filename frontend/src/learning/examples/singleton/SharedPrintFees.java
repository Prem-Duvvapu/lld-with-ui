package com.lld.learning.examples.singleton;

/** Eager instance, scoped to this loaded class. No request state is stored. */
public final class SharedPrintFees implements PrintFees {
    private static final SharedPrintFees INSTANCE = new SharedPrintFees();

    private SharedPrintFees() {}

    public static SharedPrintFees instance() {
        return INSTANCE;
    }

    @Override
    public int feeCents(int pages) {
        if (pages < 1 || pages > 20) {
            throw new IllegalArgumentException("pages must be 1..20");
        }
        return pages * 50;
    }
}
