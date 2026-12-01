package com.lld.learning.examples.flyweight;

import java.util.HashMap;
import java.util.Map;

/** One document's strongly retained canonical styles. Confine this mutable pool to one thread. */
public final class StylePool {
    private final Map<GlyphStyle, GlyphStyle> styles = new HashMap<>();

    public GlyphStyle get(String font, int size, boolean bold) {
        var candidate = new GlyphStyle(font, size, bold);
        return styles.computeIfAbsent(candidate, key -> key);
    }

    public int size() { return styles.size(); }
}
