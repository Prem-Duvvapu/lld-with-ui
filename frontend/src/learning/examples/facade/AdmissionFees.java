package com.lld.learning.examples.facade;

/** Pure fee calculation; no payment is taken. */
public final class AdmissionFees {
    private final int centsPerGuest;

    public AdmissionFees(int centsPerGuest) {
        if (centsPerGuest < 1) throw new IllegalArgumentException("price must be positive");
        this.centsPerGuest = centsPerGuest;
    }

    public int quoteCents(int guests) {
        if (guests < 1 || guests > 100) throw new IllegalArgumentException("guests must be 1..100");
        return Math.multiplyExact(guests, centsPerGuest);
    }
}
