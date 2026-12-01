package com.lld.learning.examples.strategy;

import java.util.Objects;

public final class QuoteDesk {
    private final Tariff tariff;

    public QuoteDesk(Tariff tariff) { this.tariff = Objects.requireNonNull(tariff, "tariff"); }
    public long quote(long units) { return tariff.quote(units); }
}
