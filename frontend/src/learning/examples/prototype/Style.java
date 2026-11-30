package com.lld.learning.examples.prototype;

/** Mutable leaf owned by a TextCard; String color values can safely be shared. */
public final class Style {
    private String color;
    private int borderWidth;

    public Style(String color, int borderWidth) {
        color(color);
        borderWidth(borderWidth);
    }
    public String color() { return color; }
    public void color(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("color is required");
        color = value;
    }
    public int borderWidth() { return borderWidth; }
    public void borderWidth(int value) {
        if (value < 0 || value > 10) throw new IllegalArgumentException("borderWidth must be 0..10");
        borderWidth = value;
    }
    public Style copy() { return new Style(color, borderWidth); }
}
