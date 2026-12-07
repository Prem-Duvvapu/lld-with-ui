package com.lld.learning.examples.cas;

public final class CasDemo {
    private CasDemo() { }
    public static void main(String[] args) throws InterruptedException {
        CasResult r = CasExperiment.run();
        System.out.println("serial expected value=" + r.serialExpectedValue() + "; volatile value=" + r.volatileValue());
        System.out.println("taken=" + r.taken() + "; refused=" + r.refused() + "; remaining=" + r.remaining());
        System.out.println("equal reference accepted=" + r.equalReferenceAccepted() + "; ABA accepted=" + r.abaAccepted());
        System.out.println("stale version rejected=" + r.staleVersionRejected() + "; revision=" + r.revision());
        System.out.println("all stopped=" + r.allStopped());
    }
}
