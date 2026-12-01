package com.lld.learning.examples.strategy;

public final class PerUnitTariff implements Tariff {
    private final long rateCents;

    public PerUnitTariff(long rateCents) {
        if (rateCents < 0) throw new IllegalArgumentException("rate must be nonnegative");
        this.rateCents = rateCents;
    }

    @Override
    public long quote(long units) {
        Tariff.requireUnits(units);
        return Math.multiplyExact(units, rateCents);
    }
}
