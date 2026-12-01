package com.lld.learning.examples.adapter;

import java.nio.charset.StandardCharsets;
import java.util.Objects;

/** Object Adapter: realizes the target and retains an incompatible adaptee. */
public final class PagerAdapter implements MessageSender {
    private final LegacyPager pager;

    public PagerAdapter(LegacyPager pager) {
        this.pager = Objects.requireNonNull(pager, "pager");
    }

    @Override public DeliveryReceipt send(String recipient, String message) {
        // Rejection precedence is part of this integration contract.
        if (recipient == null || !recipient.matches("box:[1-9][0-9]?"))
            throw new IllegalArgumentException("recipient must be box:1..box:99");
        if (message == null || message.isBlank())
            throw new IllegalArgumentException("message must be nonblank");
        // Reject malformed UTF-16 instead of silently substituting replacement bytes.
        if (!StandardCharsets.UTF_8.newEncoder().canEncode(message))
            throw new IllegalArgumentException("message must be valid Unicode");
        byte[] payload = message.getBytes(StandardCharsets.UTF_8);
        if (payload.length > 12) throw new IllegalArgumentException("message exceeds 12 UTF-8 bytes");

        int mailbox = Integer.parseInt(recipient.substring(4));
        int status = pager.post(payload, mailbox);
        // Fixed legacy API returns only these codes. A future unknown code is a broken
        // integration promise, not a successful delivery or a retryable busy response.
        return switch (status) {
            case 202 -> new DeliveryReceipt(true, recipient);
            case 429 -> new DeliveryReceipt(false, recipient);
            default -> throw new IllegalStateException("unknown pager status: " + status);
        };
    }
}
