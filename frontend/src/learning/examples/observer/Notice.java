package com.lld.learning.examples.observer;

import java.util.Objects;

/** Immutable event value; the exact nonblank text is retained. */
public record Notice(String text) {
    public Notice {
        Objects.requireNonNull(text, "text");
        if (text.isBlank()) throw new IllegalArgumentException("text must not be blank");
    }
}
