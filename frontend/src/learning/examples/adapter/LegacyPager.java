package com.lld.learning.examples.adapter;

import java.nio.charset.StandardCharsets;

/** Simulated external API. Treat this source as fixed when integrating the client. */
public final class LegacyPager {
    private final boolean busy;
    private int calls;
    private int lastMailbox;
    private byte[] lastPayload;

    public LegacyPager(boolean busy) { this.busy = busy; }

    // Incompatible API: bytes first, integer mailbox second, numeric response.
    // Records an attempt, including busy attempts. No actual notification is sent.
    public int post(byte[] payload, int mailbox) {
        if (mailbox < 1 || mailbox > 99) throw new IllegalArgumentException("mailbox must be 1..99");
        if (payload == null || payload.length < 1 || payload.length > 12)
            throw new IllegalArgumentException("payload must be 1..12 bytes");
        byte[] copy = payload.clone();
        lastPayload = copy;
        lastMailbox = mailbox;
        calls++;
        return busy ? 429 : 202;
    }

    public int calls() { return calls; }
    public int lastMailbox() { return lastMailbox; }
    public int lastByteCount() { return lastPayload == null ? 0 : lastPayload.length; }
    public String lastText() {
        return lastPayload == null ? null : new String(lastPayload, StandardCharsets.UTF_8);
    }
}
