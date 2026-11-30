package com.lld.learning.examples.abstractfactory;

/** Product role: accepts a validated item count of 1..4. */
public interface Label {
    Family family();
    String render(int itemCount);
}
