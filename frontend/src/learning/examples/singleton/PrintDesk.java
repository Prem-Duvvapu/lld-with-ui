package com.lld.learning.examples.singleton;

import java.util.Objects;

/** The caller supplies lifetime; this consumer never locates the singleton. */
public final class PrintDesk {
    private final PrintFees fees;

    public PrintDesk(PrintFees fees) {
        this.fees = Objects.requireNonNull(fees, "fees");
    }

    public int quoteCents(int pages) {
        return fees.feeCents(pages);
    }

    public boolean sharesPolicyWith(PrintDesk other) {
        return fees == Objects.requireNonNull(other, "other").fees;
    }
}
