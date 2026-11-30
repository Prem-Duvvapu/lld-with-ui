package com.lld.learning.examples.factorymethod;

/** Comparison only: centralized selection, with no inherited creator workflow. */
public final class SimpleDocumentFactory {
    public Document create(String style) {
        if (style == null) throw new IllegalArgumentException("style must be TEXT or BRACKET");
        return switch (style) {
            case "TEXT" -> new TextDocument();
            case "BRACKET" -> new BracketDocument();
            default -> throw new IllegalArgumentException("style must be TEXT or BRACKET");
        };
    }
}
