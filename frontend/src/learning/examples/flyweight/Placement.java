package com.lld.learning.examples.flyweight;

/** Per-use extrinsic context. This teaching alphabet is deliberately only A..Z. */
public record Placement(char glyph, int x, int y) {
    public Placement {
        if (glyph < 'A' || glyph > 'Z') throw new IllegalArgumentException("glyph must be A..Z");
        if (x < 0 || x > 1000 || y < 0 || y > 1000) throw new IllegalArgumentException("position must be 0..1000");
    }
}
