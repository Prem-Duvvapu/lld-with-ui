package com.lld.learning.examples.factorymethod;

/** Product: render a nonblank, already stripped title. No I/O or stored state. */
public interface Document {
    String render(String title);
}
