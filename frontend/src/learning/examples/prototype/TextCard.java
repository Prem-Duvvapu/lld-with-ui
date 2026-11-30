package com.lld.learning.examples.prototype;

public final class TextCard implements Card {
    private String title;
    private final Style style;

    public TextCard(String title, String color, int borderWidth) {
        this(title, new Style(color, borderWidth));
    }
    private TextCard(String title, Style style) {
        rename(title);
        this.style = style;
    }
    @Override public String title() { return title; }
    @Override public void rename(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("title is required");
        title = value;
    }
    /** Returns a borrowed mutable part for editing; callers can retain this alias. */
    public Style style() { return style; }
    @Override public TextCard copy() { return new TextCard(title, style.copy()); }
    /** Counterexample only: distinct root, shared mutable style; NOT the Card.copy contract. */
    public TextCard shallowCopy() { return new TextCard(title, style); }
}
