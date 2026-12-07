package com.lld.learning.examples.concurrencyintro;

/** Immutable observations; readsReady counts completed reads, not CPU execution. */
public record IntroReport(int sequentialWins, int readsReady, int brokenWins,
                          int brokenRemaining, int guardedWins, int guardedRemaining,
                          boolean interruptedTaskStopped, boolean workersStopped) {}
