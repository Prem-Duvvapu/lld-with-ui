package com.lld.learning.examples.producerconsumer;

public final class ProducerConsumerDemo {
    private ProducerConsumerDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : ProducerConsumerExperiment.run()) System.out.println(row);
    }
}
