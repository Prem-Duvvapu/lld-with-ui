package com.lld.learning.examples.chain;

public final class WeightGate extends Gate {
    private final int maxGrams;
    public WeightGate(int maxGrams, Gate next) {
        super("weight", next);
        if (maxGrams <= 0) throw new IllegalArgumentException("maxGrams must be positive");
        this.maxGrams = maxGrams;
    }
    @Override protected String rejection(Parcel parcel) {
        return parcel.grams() > maxGrams ? "too heavy" : null;
    }
}
