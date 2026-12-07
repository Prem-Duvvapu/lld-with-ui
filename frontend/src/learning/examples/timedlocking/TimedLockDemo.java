package com.lld.learning.examples.timedlocking;

public final class TimedLockDemo {
    private TimedLockDemo() { }
    public static void main(String[] args) throws InterruptedException {
        TimedLockResult r = TimedLockExperiment.run();
        System.out.println("immediate while held=" + r.immediateWhileHeld());
        System.out.println("timed while held=" + r.timedWhileHeld() + "; edits=" + r.editsWhileHeld());
        System.out.println("interrupted=" + r.interrupted() + "; flag cleared on catch=" + r.interruptClearedOnCatch());
        System.out.println("after release=" + r.afterRelease() + "; final edits=" + r.finalEdits());
        System.out.println("all stopped=" + r.allStopped());
    }
}
