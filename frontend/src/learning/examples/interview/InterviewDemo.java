package com.lld.learning.examples.interview;

public final class InterviewDemo {
    private InterviewDemo() {}
    public static void main(String[] args) {
        var lot = new InterviewParkingLot(1, 25);
        int plainAvailable = 1; plainAvailable--; plainAvailable++;
        System.out.println("plain entry then exit: available=" + plainAvailable + ", fee=25");
        var first = lot.enter("Ada");
        System.out.println("entry: id=" + first.id() + ", active=" + lot.snapshot().active() + ", available=" + lot.snapshot().available());
        boolean fullRejected = false;
        try { lot.enter("Ben"); } catch (IllegalStateException expected) { fullRejected = true; }
        System.out.println("full rejected=" + fullRejected + ", preview fee=" + lot.preview(first.id()).fee() + ", active=" + lot.snapshot().active());
        var closed = lot.completeExit(first.id());
        System.out.println("exit: closed=" + closed.closed() + ", available=" + lot.snapshot().available() + ", completed=" + lot.snapshot().completed());
        boolean duplicateRejected = false;
        try { lot.completeExit(first.id()); } catch (IllegalStateException expected) { duplicateRejected = true; }
        var next = lot.enter("Ben");
        System.out.println("duplicate rejected=" + duplicateRejected + ", next id=" + next.id() + ", active=" + lot.snapshot().active());
    }
}
