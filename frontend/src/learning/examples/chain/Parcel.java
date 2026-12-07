package com.lld.learning.examples.chain;

/** Immutable request; every positive int weight is representable, including MAX_VALUE. */
public record Parcel(int grams, boolean fragile, boolean prepaid) {
    public Parcel { if (grams <= 0) throw new IllegalArgumentException("grams must be positive"); }
}
