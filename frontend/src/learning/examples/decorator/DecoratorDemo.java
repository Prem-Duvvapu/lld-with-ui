package com.lld.learning.examples.decorator;

public final class DecoratorDemo {
    public static long checkout(Quote quote) { return quote.amountCents(); }

    public static void main(String[] args) {
        Quote base = new BaseQuote(1000);
        print("plain", base);
        Quote feeThenOff = new PercentOff(new HandlingFee(base, 200), 20);
        print("fee then off", feeThenOff);
        Quote offThenFee = new HandlingFee(new PercentOff(base, 20), 200);
        print("off then fee", offThenFee);
        Quote twice = new HandlingFee(new HandlingFee(base, 200), 200);
        print("two fees", twice);
        try {
            new PercentOff(base, 101);
        } catch (IllegalArgumentException rejected) {
            System.out.println("rejected: " + rejected.getMessage());
        }
        print("base retained", base);
    }

    private static void print(String label, Quote quote) {
        System.out.println(label + ": " + quote.description() + " = " + checkout(quote) + " cents");
    }
}
