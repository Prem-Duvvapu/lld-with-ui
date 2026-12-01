package com.lld.learning.examples.strategy;

/**
 * For nonnegative units, return a nonnegative exact cost in cents.
 * Reject negative units; throw ArithmeticException if the exact result cannot fit in long.
 * Implementations must not mutate caller state. No I/O or currency conversion is specified.
 */
@FunctionalInterface
public interface Tariff {
    long quote(long units);

    static void requireUnits(long units) {
        if (units < 0) throw new IllegalArgumentException("units must be nonnegative");
    }
}
