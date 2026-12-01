package com.lld.learning.examples.visitor;

/** Stable family: adding an element requires changing this permits list and Visitor. */
public sealed interface Element permits Article, Video {
    <R> R accept(Visitor<R> visitor);
}
