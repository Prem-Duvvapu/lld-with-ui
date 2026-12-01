package com.lld.learning.examples.facade;

import java.util.Objects;

/** A cohesive booking entry point over independent subsystem responsibilities. */
public final class VisitFacade {
    private final AdmissionFees fees;
    private final SeatLedger seats;

    public VisitFacade(AdmissionFees fees, SeatLedger seats) {
        this.fees = Objects.requireNonNull(fees, "fees");
        this.seats = Objects.requireNonNull(seats, "seats");
    }

    public VisitPass book(int guests) {
        int cents = fees.quoteCents(guests); // Reject invalid/overflowing quotes before mutation.
        int remaining = seats.reserve(guests); // Ledger owns atomic check-and-reserve.
        return new VisitPass(guests, cents, remaining);
    }
}
