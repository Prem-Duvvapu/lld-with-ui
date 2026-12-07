package com.lld.learning.examples.threadpoolpattern;

public final class ThreadPoolPatternDemo {
    private ThreadPoolPatternDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : ThreadPoolPatternExperiment.run()) System.out.println(row);
    }
}
