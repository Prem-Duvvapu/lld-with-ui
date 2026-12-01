package com.lld.learning.examples.processthreads;

/** Bounded owned child with no network, files or descendants. */
public final class CounterChild {
    private static final SharedCounter COUNTER = new SharedCounter(0);
    private CounterChild() {}
    public static void main(String[] args) {
        if (args.length != 1) throw new IllegalArgumentException("one positive parent pid required");
        long parentPid = Long.parseLong(args[0]);
        if (parentPid <= 0) throw new IllegalArgumentException("positive parent pid required");
        System.out.println(COUNTER.value() + "," + COUNTER.increment() + ","
                + (ProcessHandle.current().pid() != parentPid));
    }
}
