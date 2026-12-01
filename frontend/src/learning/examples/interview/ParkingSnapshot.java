package com.lld.learning.examples.interview;

public record ParkingSnapshot(int capacity, int active, int completed) {
    public ParkingSnapshot {
        if (capacity < 0 || active < 0 || active > capacity || completed < 0)
            throw new IllegalArgumentException("invalid snapshot");
    }
    public int available() { return capacity - active; }
}
