package com.lld.learning.examples.bridge;

/** Stateless implementor; no console or file writes. */
public final class TextRenderer implements Renderer {
    @Override public String circle(int x, int y, int radius) {
        return "circle at (" + x + "," + y + "), radius=" + radius;
    }

    @Override public String rectangle(int x, int y, int width, int height) {
        return "rectangle at (" + x + "," + y + "), width=" + width + ", height=" + height;
    }
}
