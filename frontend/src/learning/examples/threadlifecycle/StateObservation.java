package com.lld.learning.examples.threadlifecycle;

/** Immutable historical observation; cleanedUp is measured after joining its worker. */
public record StateObservation(String mechanism, Thread.State observed, boolean interrupted, boolean cleanedUp) {}
