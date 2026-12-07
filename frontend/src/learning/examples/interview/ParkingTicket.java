package com.lld.learning.examples.interview;

/** Immutable value: public construction validates fields, not origin or authorization.
 * closed means logical finalization, not an external charge. No mutable component is retained.
 */
public record ParkingTicket(long id, String vehicle, long fee, boolean closed) {
    public ParkingTicket {
        if (id <= 0 || vehicle == null || vehicle.isBlank() || fee < 0)
            throw new IllegalArgumentException("invalid ticket");
    }
}
