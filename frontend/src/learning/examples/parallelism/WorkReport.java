package com.lld.learning.examples.parallelism;

/** Unfinished tasks includes gate waiters; this is not CPU occupancy. */
public record WorkReport(int workers, int started, int completed, int peakUnfinished,
                         int sum, boolean workersStopped) {}
