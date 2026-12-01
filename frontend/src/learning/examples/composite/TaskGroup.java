package com.lld.learning.examples.composite;

import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Set;

/** Composite: mutable, single-thread-confined, acyclic graph with occurrence-based totals. */
public final class TaskGroup implements WorkItem {
    private final String name;
    private final List<WorkItem> children = new ArrayList<>();

    public TaskGroup(String name) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name must be nonblank");
        this.name = name;
    }

    public TaskGroup add(WorkItem child) {
        if (child == null) throw new IllegalArgumentException("child is required");
        // Search from the proposed child toward this parent BEFORE changing membership.
        Set<TaskGroup> visited = Collections.newSetFromMap(new IdentityHashMap<>());
        if (reaches(child, this, visited)) throw new IllegalArgumentException("cycle is not allowed");
        children.add(child);
        return this;
    }

    private static boolean reaches(WorkItem node, TaskGroup target, Set<TaskGroup> visited) {
        if (node == target) return true;
        if (!(node instanceof TaskGroup group) || !visited.add(group)) return false;
        for (WorkItem child : group.children) if (reaches(child, target, visited)) return true;
        return false;
    }

    /** Unmodifiable membership snapshot; the child objects themselves remain shared. */
    public List<WorkItem> children() { return List.copyOf(children); }

    @Override public int minutes() {
        int total = 0;
        // No visited set here: a repeated child represents a repeated occurrence of work.
        for (WorkItem child : children) total = Math.addExact(total, child.minutes());
        return total;
    }

    @Override public String outline() {
        var result = new StringBuilder(name);
        for (WorkItem child : children)
            result.append("\n  ").append(child.outline().replace("\n", "\n  "));
        return result.toString();
    }
}
