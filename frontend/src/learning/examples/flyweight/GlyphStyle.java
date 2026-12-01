package com.lld.learning.examples.flyweight;

import java.util.Objects;

/** Immutable intrinsic state; all three components participate in pool key equality. */
public record GlyphStyle(String font, int size, boolean bold) {
    public GlyphStyle {
        if (font == null || font.isBlank()) throw new IllegalArgumentException("font is required");
        if (size < 1 || size > 72) throw new IllegalArgumentException("size must be 1..72");
    }

    public String render(Placement context) {
        Objects.requireNonNull(context, "context");
        return context.glyph() + "@" + context.x() + "," + context.y() + " " + font + ":" + size + ":" + bold;
    }
}
