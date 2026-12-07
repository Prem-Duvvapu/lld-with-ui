package com.lld.learning.examples.umlreview;

/** A retained identity value, not authentication or an external actor object. */
public record Member(String id) {
    public Member {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("member id required");
    }
}
