package com.lld.learning.examples.umlreview;

import java.util.Objects;

/** One room R1 reservation, sequential calls only; no room-wide availability rule. */
public final class Reservation {
    private final Member member;
    private ReservationState state = ReservationState.DRAFT;
    private int attendees;

    public Reservation(Member member) {
        this.member = Objects.requireNonNull(member, "member required");
    }

    public Outcome request(int attendees) {
        // State takes precedence over input validation. Neither rejection writes.
        if (state != ReservationState.DRAFT) return rejected("Request requires DRAFT");
        if (attendees < 1 || attendees > 4) return rejected("Attendees must be 1..4");
        this.attendees = attendees;
        state = ReservationState.REQUESTED;
        return accepted();
    }

    public Outcome approve() {
        if (state != ReservationState.REQUESTED) return rejected("Approve requires REQUESTED");
        state = ReservationState.APPROVED;
        return accepted();
    }

    public Outcome cancel() {
        if (state != ReservationState.REQUESTED && state != ReservationState.APPROVED)
            return rejected("Cancel requires REQUESTED or APPROVED");
        state = ReservationState.CANCELLED;
        return accepted();
    }

    public Member member() { return member; }
    public String roomId() { return "R1"; }
    public ReservationState state() { return state; }
    public int attendees() { return attendees; }
    public boolean isComplete() { return state == ReservationState.CANCELLED; }
    private Outcome accepted() { return new Outcome(true, state, null); }
    private Outcome rejected(String reason) { return new Outcome(false, state, reason); }
}
