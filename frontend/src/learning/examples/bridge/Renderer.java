package com.lld.learning.examples.bridge;

/** Primitive contract: coordinates are nonnegative, sizes positive; return text only. */
public interface Renderer {
    String circle(int x, int y, int radius);
    String rectangle(int x, int y, int width, int height);
}
