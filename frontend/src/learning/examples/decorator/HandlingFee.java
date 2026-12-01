package com.lld.learning.examples.decorator;

public final class HandlingFee extends QuoteDecorator {
    private final long cents;

    public HandlingFee(Quote wrapped, long cents) {
        super(wrapped);
        if (cents < 0) throw new IllegalArgumentException("fee cents must be nonnegative");
        this.cents = cents;
    }

    @Override public long amountCents() { return Math.addExact(wrappedAmount(), cents); }
    @Override public String description() { return delegate().description() + " -> fee(" + cents + ")"; }
}
