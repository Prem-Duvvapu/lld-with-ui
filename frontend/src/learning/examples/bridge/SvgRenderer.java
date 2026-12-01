package com.lld.learning.examples.bridge;

/** Returns numeric-only SVG fragments, not a complete SVG document or a browser drawing. */
public final class SvgRenderer implements Renderer {
    @Override public String circle(int x, int y, int radius) {
        return "<circle cx=\"" + x + "\" cy=\"" + y + "\" r=\"" + radius + "\" />";
    }

    @Override public String rectangle(int x, int y, int width, int height) {
        return "<rect x=\"" + x + "\" y=\"" + y + "\" width=\"" + width + "\" height=\"" + height + "\" />";
    }
}
