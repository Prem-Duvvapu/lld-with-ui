package com.lld.learning.examples.visitor;

import java.util.Objects;

public record Article(String title, int words) implements Element {
    public Article {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("title must be nonblank");
        if (words < 0) throw new IllegalArgumentException("words must be nonnegative");
    }
    @Override public <R> R accept(Visitor<R> visitor) {
        // Here this has compile-time type Article, selecting visit(Article).
        return Objects.requireNonNull(visitor, "visitor is required").visit(this);
    }
}
