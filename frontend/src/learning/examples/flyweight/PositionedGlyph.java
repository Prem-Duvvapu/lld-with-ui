package com.lld.learning.examples.flyweight;

import java.util.Objects;

/** An occurrence retains its shared style and its separate placement. */
public record PositionedGlyph(GlyphStyle style, Placement position) {
    public PositionedGlyph {
        Objects.requireNonNull(style, "style");
        Objects.requireNonNull(position, "position");
    }
    public String render() { return style.render(position); }
}
