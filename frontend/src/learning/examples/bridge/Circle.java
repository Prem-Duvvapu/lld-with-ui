package com.lld.learning.examples.bridge;

public final class Circle extends Shape {
    private final int radius;

    public Circle(Renderer renderer, int x, int y, int radius) {
        super(renderer, x, y);
        if (radius <= 0) throw new IllegalArgumentException("radius must be positive");
        this.radius = radius;
    }

    public int radius() { return radius; }
    @Override public String draw() { return renderer().circle(x(), y(), radius); }
}
