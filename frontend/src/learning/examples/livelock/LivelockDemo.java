package com.lld.learning.examples.livelock;

public final class LivelockDemo {
    private LivelockDemo() { }
    public static void main(String[] args) throws InterruptedException {
        LivelockResult r = PoliteActors.run(4);
        System.out.println("serial completions=" + r.serialCompletions());
        System.out.println("controlled rounds=" + r.rounds() + "; attempts=" + r.attempts());
        System.out.println("releases without work=" + r.releasesWithoutWork() + "; progress=" + r.progressBeforePriority());
        System.out.println("priority completions=" + r.priorityCompletions());
        System.out.println("all stopped=" + r.allStopped());
    }
}
