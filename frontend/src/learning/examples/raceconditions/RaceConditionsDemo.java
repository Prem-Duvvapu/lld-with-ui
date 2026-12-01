package com.lld.learning.examples.raceconditions;

public final class RaceConditionsDemo {
    private RaceConditionsDemo() {}
    public static void main(String[] args) {
        RaceResult result = RaceExperiment.run();
        System.out.println("sequential increments: " + result.sequential());
        System.out.println("controlled split increments: " + result.lostUpdate());
        System.out.println("complete critical sections: " + result.protectedCount());
        System.out.println("capacity winners: " + result.winners() + ", count=" + result.finalCount());
        System.out.println("owned workers cleanedUp: " + result.cleanedUp());
    }
}
