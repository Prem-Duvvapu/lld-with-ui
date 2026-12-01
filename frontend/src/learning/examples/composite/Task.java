package com.lld.learning.examples.composite;

/** Leaf: immutable, nonnegative whole-minute work. Names retain significant whitespace. */
public final class Task implements WorkItem {
    private final String name;
    private final int duration;

    public Task(String name, int duration) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name must be nonblank");
        if (duration < 0) throw new IllegalArgumentException("minutes must be nonnegative");
        this.name = name;
        this.duration = duration;
    }

    @Override public int minutes() { return duration; }
    @Override public String outline() { return name + " (" + duration + " min)"; }
}
