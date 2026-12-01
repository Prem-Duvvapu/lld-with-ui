package com.lld.learning.examples.decorator;

public final class BaseQuote implements Quote {
    private final long cents;

    public BaseQuote(long cents) {
        if (cents < 0) throw new IllegalArgumentException("base cents must be nonnegative");
        this.cents = cents;
    }

    @Override public long amountCents() { return cents; }
    @Override public String description() { return "base"; }
}
