package com.lld.learning.examples.composite;

/** Component: clients may query a leaf or a group through this same protocol. */
public sealed interface WorkItem permits Task, TaskGroup {
    int minutes();
    String outline();
}
