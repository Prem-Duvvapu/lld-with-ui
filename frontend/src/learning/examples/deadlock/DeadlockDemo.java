package com.lld.learning.examples.deadlock;

public final class DeadlockDemo {
    private DeadlockDemo() { }
    public static void main(String[] args) throws InterruptedException {
        DeadlockResult r = DeadlockExperiment.run();
        System.out.println("serial completions=" + r.serialCompletions());
        System.out.println("cycle observed=" + r.cycleObserved() + "; before recovery=" + r.beforeRecovery());
        System.out.println("cancelled=" + r.cancelled() + "; recovered completions=" + r.recoveredCompletions());
        System.out.println("ordered completions=" + r.orderedCompletions());
        System.out.println("all stopped=" + r.allStopped());
    }
}
