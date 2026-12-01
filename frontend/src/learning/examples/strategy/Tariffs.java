package com.lld.learning.examples.strategy;

import java.util.Locale;

/** Selection/wiring boundary, separate from algorithm execution in QuoteDesk. */
public final class Tariffs {
    public enum Policy { METERED, CAPPED }

    public Tariff select(String name) {
        Policy policy = name == null || name.isBlank() ? Policy.METERED
                : Policy.valueOf(name.trim().toUpperCase(Locale.ROOT));
        return switch (policy) {
            case METERED -> new PerUnitTariff(40);
            case CAPPED -> new CappedTariff(40, 100);
        };
    }
}
