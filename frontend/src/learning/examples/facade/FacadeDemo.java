package com.lld.learning.examples.facade;

public final class FacadeDemo {
    public static void main(String[] args) {
        var fees = new AdmissionFees(50);
        var plainSeats = new SeatLedger(3);
        int cents = fees.quoteCents(2);
        var plain = new VisitPass(2, cents, plainSeats.reserve(2));
        System.out.println("plain=" + plain.quotedCents() + ", remaining=" + plain.remainingAtBooking());
        var seats = new SeatLedger(3);
        var facade = new VisitFacade(fees, seats);
        var first = facade.book(2);
        System.out.println("facade=" + first.quotedCents() + ", remaining=" + first.remainingAtBooking());
        try { facade.book(2); }
        catch (IllegalStateException e) { System.out.println("rejected=" + e.getMessage() + ", remaining=" + seats.remaining()); }
        var last = facade.book(1);
        System.out.println("last=" + last.quotedCents() + ", remaining=" + last.remainingAtBooking());
        System.out.println("first still=" + first.guests() + ", " + first.quotedCents() + ", " + first.remainingAtBooking());
    }
}
