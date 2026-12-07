package com.lld.learning.examples.lockinggranularity;

public final class LockingGranularityDemo {
    private LockingGranularityDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : GranularityExperiment.run()) System.out.println(row);
    }
}
