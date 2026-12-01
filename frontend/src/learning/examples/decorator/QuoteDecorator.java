package com.lld.learning.examples.decorator;

public abstract class QuoteDecorator implements Quote {
    private final Quote wrapped;

    protected QuoteDecorator(Quote wrapped) {
        if (wrapped == null) throw new IllegalArgumentException("wrapped quote is required");
        this.wrapped = wrapped;
    }

    protected final Quote delegate() { return wrapped; }

    protected final long wrappedAmount() {
        long amount = wrapped.amountCents();
        if (amount < 0) throw new IllegalArgumentException("wrapped amount must be nonnegative");
        return amount;
    }

    @Override public String description() { return wrapped.description(); }
}
