package com.lld.learning.examples.bridge;

public final class Rectangle extends Shape {
    private final int width;
    private final int height;

    public Rectangle(Renderer renderer, int x, int y, int width, int height) {
        super(renderer, x, y);
        if (width <= 0 || height <= 0) throw new IllegalArgumentException("dimensions must be positive");
        this.width = width;
        this.height = height;
    }

    public int width() { return width; }
    public int height() { return height; }
    @Override public String draw() { return renderer().rectangle(x(), y(), width, height); }
}
