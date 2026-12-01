package com.lld.learning.examples.umlreview;

/** Snapshot of a normally returned command result. Null rejection means accepted. */
public record Outcome(boolean accepted, ReservationState state, String rejection) { }
