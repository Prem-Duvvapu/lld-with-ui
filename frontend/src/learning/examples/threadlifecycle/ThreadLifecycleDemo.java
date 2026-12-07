package com.lld.learning.examples.threadlifecycle;

public final class ThreadLifecycleDemo {
    private ThreadLifecycleDemo() {}
    public static void main(String[] args) {
        for (StateObservation observation : StateExperiment.observe())
            System.out.println(observation.mechanism() + ": " + observation.observed()
                    + ", interrupted=" + observation.interrupted() + ", cleanedUp=" + observation.cleanedUp());
    }
}
