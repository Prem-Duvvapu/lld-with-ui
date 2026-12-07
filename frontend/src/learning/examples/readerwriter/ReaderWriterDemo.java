package com.lld.learning.examples.readerwriter;

public final class ReaderWriterDemo {
    private ReaderWriterDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : ReaderWriterExperiment.run()) System.out.println(row);
    }
}
