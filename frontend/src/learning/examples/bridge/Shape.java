package com.lld.learning.examples.bridge;

import java.util.Objects;

/** Abstraction: shape state and movement, independent of an output format. */
public abstract class Shape {
    private final Renderer renderer;
    private int x;
    private int y;

    protected Shape(Renderer renderer, int x, int y) {
        this.renderer = Objects.requireNonNull(renderer, "renderer is required");
        moveTo(x, y);
    }

    public final void moveTo(int x, int y) {
        if (x < 0 || y < 0) throw new IllegalArgumentException("coordinates must be nonnegative");
        this.x = x;
        this.y = y;
    }

    public final int x() { return x; }
    public final int y() { return y; }
    protected final Renderer renderer() { return renderer; }
    public abstract String draw();
}
