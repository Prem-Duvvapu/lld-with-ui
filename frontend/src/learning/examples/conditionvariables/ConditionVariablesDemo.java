package com.lld.learning.examples.conditionvariables;

public final class ConditionVariablesDemo {
    private ConditionVariablesDemo() {}
    public static void main(String[] args) throws Exception {
        for (var row : ConditionExperiment.run()) System.out.println(row);
    }
}
