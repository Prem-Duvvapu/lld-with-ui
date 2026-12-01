package com.lld.learning.examples.templatemethod;


import java.util.Objects;

/** Immutable value; null expiry means no TTL. Logical times are nonnegative milliseconds. */
public record Entry(String value, Long expiresAt) {
    public Entry {
        Objects.requireNonNull(value, "value");
        if (expiresAt != null && expiresAt < 0) throw new IllegalArgumentException("negative expiry");
    }
}
