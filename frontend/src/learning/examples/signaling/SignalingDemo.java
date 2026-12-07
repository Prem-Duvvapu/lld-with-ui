package com.lld.learning.examples.signaling;

public final class SignalingDemo {
    private SignalingDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : SignalingExperiment.run()) System.out.println(row);
    }
}
