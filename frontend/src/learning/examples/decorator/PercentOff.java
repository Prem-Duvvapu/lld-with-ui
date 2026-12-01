package com.lld.learning.examples.decorator;

public final class PercentOff extends QuoteDecorator {
    private final int percent;

    public PercentOff(Quote wrapped, int percent) {
        super(wrapped);
        if (percent < 0 || percent > 100) throw new IllegalArgumentException("percent must be 0..100");
        this.percent = percent;
    }

    @Override public long amountCents() {
        long amount = wrappedAmount();
        // Floor the discount in cents. Dividing first avoids overflowing amount * percent.
        long discount = (amount / 100) * percent + ((amount % 100) * percent) / 100;
        return amount - discount;
    }

    @Override public String description() { return delegate().description() + " -> off(" + percent + "%)"; }
}
