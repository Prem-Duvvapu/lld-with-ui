package com.lld.learning.examples.strategy;

public final class StrategyDemo {
    public static void main(String[] args) {
        // Plain direct formula for the currently fixed requirement.
        System.out.println("plain: " + Math.multiplyExact(3L, 40L));
        Tariffs selection = new Tariffs();
        QuoteDesk metered = new QuoteDesk(selection.select(null));
        QuoteDesk capped = new QuoteDesk(selection.select(" capped "));
        System.out.println("three: " + metered.quote(3) + " / " + capped.quote(3));
        System.out.println("zero: " + metered.quote(0) + " / " + capped.quote(0));
        try { metered.quote(-1); }
        catch (IllegalArgumentException e) { System.out.println("rejected: " + e.getMessage()); }
        try { metered.quote(Long.MAX_VALUE); }
        catch (ArithmeticException e) { System.out.println("overflow: " + e.getClass().getSimpleName()); }
        System.out.println("extreme capped: " + capped.quote(Long.MAX_VALUE));
        try { selection.select("free"); }
        catch (IllegalArgumentException e) { System.out.println("unknown: " + e.getClass().getSimpleName()); }
        System.out.println("after rejection: " + metered.quote(2) + " / " + capped.quote(2));
    }
}
