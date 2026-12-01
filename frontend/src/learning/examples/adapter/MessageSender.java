package com.lld.learning.examples.adapter;

/** Client-facing contract. Invalid requests throw before any delivery attempt. */
public interface MessageSender {
    // Canonical box:1..box:99; nonblank, well-formed text of at most 12 UTF-8 bytes.
    // Preserve message whitespace. Busy is a normal result, not an exception.
    DeliveryReceipt send(String recipient, String message);
}
