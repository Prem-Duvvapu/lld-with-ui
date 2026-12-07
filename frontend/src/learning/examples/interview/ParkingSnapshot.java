package com.lld.learning.examples.interview;

/** Immutable historical counts, not a future bay reservation or proof of origin. */
public record ParkingSnapshot(int capacity, int active, int completed) {
    public ParkingSnapshot {
        if (capacity < 0 || active < 0 || active > capacity || completed < 0)
            throw new IllegalArgumentException("invalid snapshot");
    }
    public int available() { return capacity - active; }
}
