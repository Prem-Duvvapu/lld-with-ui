package com.lld.learning.examples.abstractfactory;

/** Product role: accepts a validated total of 0..10000 integer cents. */
public interface Receipt {
    Family family();
    String render(int totalCents);
}
