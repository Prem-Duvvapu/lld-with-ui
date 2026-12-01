package com.lld.learning.examples.facade;

/** Immutable result, not a paid receipt or a reservation authority. */
public record VisitPass(int guests, int quotedCents, int remainingAtBooking) { }
