package com.lld.learning.examples.decorator;

/** A repeatable, side-effect-free quote in whole cents; successful amounts are nonnegative. */
public interface Quote {
    long amountCents();
    String description();
}
