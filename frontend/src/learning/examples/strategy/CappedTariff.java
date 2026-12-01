package com.lld.learning.examples.strategy;

public final class CappedTariff implements Tariff {
    private final long rateCents;
    private final long capCents;

    public CappedTariff(long rateCents, long capCents) {
        if (rateCents < 0 || capCents < 0)
            throw new IllegalArgumentException("rate and cap must be nonnegative");
        this.rateCents = rateCents;
        this.capCents = capCents;
    }

    @Override
    public long quote(long units) {
        Tariff.requireUnits(units);
        // The mathematical capped result can fit even when the uncapped product cannot.
        if (rateCents == 0) return 0;
        if (units > capCents / rateCents) return capCents;
        return units * rateCents; // Proven <= cap, hence no overflow.
    }
}
