package com.lld.learning.examples.factorymethod;

public final class TextDocument implements Document {
    @Override public String render(String title) { return "text: " + title; }
}
