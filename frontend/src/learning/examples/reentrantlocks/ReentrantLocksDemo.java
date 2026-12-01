package com.lld.learning.examples.reentrantlocks;

public final class ReentrantLocksDemo {
    private ReentrantLocksDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : ReentranceExperiment.run()) System.out.println(row);
    }
}
