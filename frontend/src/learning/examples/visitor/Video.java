package com.lld.learning.examples.visitor;

import java.util.Objects;

public record Video(String title, int seconds) implements Element {
    public Video {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("title must be nonblank");
        if (seconds < 0) throw new IllegalArgumentException("seconds must be nonnegative");
    }
    @Override public <R> R accept(Visitor<R> visitor) {
        // Here this has compile-time type Video, selecting visit(Video).
        return Objects.requireNonNull(visitor, "visitor is required").visit(this);
    }
}
