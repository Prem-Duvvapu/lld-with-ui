package com.lld.learning.examples.mutex;

public final class MutexDemo {
    private MutexDemo() {}
    public static void main(String[] args) throws InterruptedException {
        MutexResult result = MutexExperiment.run();
        System.out.println("plain sequential available: " + result.plainAvailable());
        System.out.println("stale check with locked writes: " + result.staleAvailable());
        System.out.println("whole invariant winners: " + result.winners() + ", available="
                + result.snapshot().available() + ", reserved=" + result.snapshot().reserved());
        System.out.println("rejection preserved: " + result.failurePreserved() + ", next worker progressed=" + result.progressedAfterFailure());
        System.out.println("non-owner rejected: " + result.nonOwnerRejected() + ", waiter interrupted=" + result.waiterInterrupted()
                + ", acquired=" + result.waiterAcquired() + ", restored=" + result.interruptRestored());
        System.out.println("owned workers cleanedUp: " + result.cleanedUp());
    }
}
