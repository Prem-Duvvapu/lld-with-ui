package com.lld.learning.examples.adapter;

import java.util.Objects;

/** Knows the target interface, never mailbox integers, byte arrays or status codes. */
public final class AlertClient {
    private final MessageSender sender;

    public AlertClient(MessageSender sender) {
        this.sender = Objects.requireNonNull(sender, "sender");
    }

    public String notify(String recipient, String message) {
        DeliveryReceipt receipt = sender.send(recipient, message);
        return (receipt.accepted() ? "queued for " : "busy for ") + receipt.destination();
    }
}
