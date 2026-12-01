package com.lld.learning.examples.umlreview;

import java.util.Objects;

/** Ordinary Java caller; this adapter does not authenticate Member or Coordinator. */
public final class ReservationClient {
    private final Reservation reservation;
    public ReservationClient(Reservation reservation) {
        this.reservation = Objects.requireNonNull(reservation, "reservation required");
    }
    public Outcome request(int attendees) { return reservation.request(attendees); }
    public Outcome approve() { return reservation.approve(); }
    public Outcome cancel() { return reservation.cancel(); }
}
