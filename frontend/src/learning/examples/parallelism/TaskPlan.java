package com.lld.learning.examples.parallelism;

/** Two independent bounded values; no mutable caller data is retained. */
public record TaskPlan(int left, int right) {
    public TaskPlan {
        if (left < 0 || left > 1000 || right < 0 || right > 1000)
            throw new IllegalArgumentException("values must be in 0..1000");
    }
    public int expectedSum() { return left * left + right * right; }
}
