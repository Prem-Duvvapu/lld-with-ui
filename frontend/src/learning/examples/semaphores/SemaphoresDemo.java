package com.lld.learning.examples.semaphores;

public final class SemaphoresDemo {
    private SemaphoresDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : SemaphoreExperiment.run()) System.out.println(row);
    }
}
