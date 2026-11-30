package com.lld.learning.examples.singleton;

public final class SingletonDemo {
    public static void main(String[] args) {
        SharedPrintFees first = SharedPrintFees.instance();
        SharedPrintFees second = SharedPrintFees.instance();
        System.out.println("lookup: same=" + (first == second) + ", twoPages=" + first.feeCents(2));
        PrintDesk a = new PrintDesk(first);
        PrintDesk b = new PrintDesk(second);
        System.out.println("shared desks: samePolicy=" + a.sharesPolicyWith(b)
                + ", quotes=" + a.quoteCents(2) + "," + b.quoteCents(2));
        PrintDesk cheap = new PrintDesk(new ConfiguredPrintFees(20, 30));
        PrintDesk premium = new PrintDesk(new ConfiguredPrintFees(20, 70));
        System.out.println("configured desks: samePolicy=" + cheap.sharesPolicyWith(premium)
                + ", quotes=" + cheap.quoteCents(2) + "," + premium.quoteCents(2));
        try {
            a.quoteCents(21);
        } catch (IllegalArgumentException rejected) {
            System.out.println("rejected: " + rejected.getMessage());
        }
        System.out.println("after rejection: same=" + (first == SharedPrintFees.instance())
                + ", threePages=" + b.quoteCents(3));
        PrintDesk equalA = new PrintDesk(new ConfiguredPrintFees(20, 50));
        PrintDesk equalB = new PrintDesk(new ConfiguredPrintFees(20, 50));
        System.out.println("equal config: samePolicy=" + equalA.sharesPolicyWith(equalB)
                + ", quotes=" + equalA.quoteCents(2) + "," + equalB.quoteCents(2));
    }
}
