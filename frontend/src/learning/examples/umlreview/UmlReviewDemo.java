package com.lld.learning.examples.umlreview;

public final class UmlReviewDemo {
    public static void main(String[] args) {
        var reservation = new Reservation(new Member("M1"));
        var client = new ReservationClient(reservation);
        show("initial", reservation, null);
        show("request(0)", reservation, client.request(0));
        show("request(2)", reservation, client.request(2));
        show("approve()", reservation, client.approve());
        show("cancel()", reservation, client.cancel());
        show("approve() after cancel", reservation, client.approve());
    }
    private static void show(String command, Reservation reservation, Outcome result) {
        System.out.println(command + ": state=" + reservation.state()
                + " attendees=" + reservation.attendees()
                + " accepted=" + (result == null ? null : result.accepted())
                + " rejection=" + (result == null ? null : result.rejection()));
    }
}
