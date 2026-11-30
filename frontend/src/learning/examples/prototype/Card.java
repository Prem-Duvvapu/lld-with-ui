package com.lld.learning.examples.prototype;

/**
 * copy returns a distinct object of the same concrete class with current values.
 * Every mutable part owned by a card must be independent of the source and other copies.
 * These cards are finite acyclic values: there are no external resources or business IDs.
 */
public interface Card {
    String title();
    void rename(String title);
    Card copy();
}
