package com.lld.learning.examples.interview;

import java.util.List;
import java.util.Map;

public final class InterviewWalkthrough {
    private InterviewWalkthrough() {}
    public static List<Map<String, Object>> run() {
        int plainAvailable = 1;
        plainAvailable--; plainAvailable++; // sequential baseline: one entry and exit
        var lot = new InterviewParkingLot(1, 25);
        var first = lot.enter("Ada");
        var occupied = lot.snapshot();
        boolean fullRejected = false;
        try { lot.enter("Ben"); } catch (IllegalStateException expected) { fullRejected = true; }
        var preview = lot.preview(first.id());
        var afterPreview = lot.snapshot();
        var closed = lot.completeExit(first.id());
        var exited = lot.snapshot();
        boolean duplicateRejected = false;
        try { lot.completeExit(first.id()); } catch (IllegalStateException expected) { duplicateRejected = true; }
        var next = lot.enter("Ben");
        return List.of(
            Map.of("available", plainAvailable, "fee", 25),
            Map.of("ticketId", first.id(), "active", occupied.active(), "available", occupied.available(), "closed", first.closed()),
            Map.of("fullRejected", fullRejected, "previewFee", preview.fee(), "active", afterPreview.active(), "available", afterPreview.available()),
            Map.of("closed", closed.closed(), "active", exited.active(), "available", exited.available(), "completed", exited.completed()),
            Map.of("duplicateRejected", duplicateRejected, "nextTicketId", next.id(), "active", lot.snapshot().active(), "completed", lot.snapshot().completed())
        );
    }
}
