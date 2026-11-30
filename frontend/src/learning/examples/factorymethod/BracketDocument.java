package com.lld.learning.examples.factorymethod;

public final class BracketDocument implements Document {
    @Override public String render(String title) { return "[" + title + "]"; }
}
