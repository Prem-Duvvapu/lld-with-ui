package com.lld.learning.examples.singleton;

/** A quote only: no print job, payment or mutable usage counter. */
public interface PrintFees {
    int feeCents(int pages);
}
