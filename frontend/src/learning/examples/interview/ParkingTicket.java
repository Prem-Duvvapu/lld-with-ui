package com.lld.learning.examples.interview;

/** Immutable receipt for the teaching model; closed means logical finalization, not an external charge. */
public record ParkingTicket(long id, String vehicle, long fee, boolean closed) {
    public ParkingTicket {
        if (id <= 0 || vehicle == null || vehicle.isBlank() || fee < 0)
            throw new IllegalArgumentException("invalid ticket");
    }
}
