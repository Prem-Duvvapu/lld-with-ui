package com.lld.learning.examples.visitor;

/** A separate operation must handle every element kind. No catch-all overload. */
public interface Visitor<R> {
    R visit(Article article);
    R visit(Video video);
}
