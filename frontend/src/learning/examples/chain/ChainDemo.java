package com.lld.learning.examples.chain;

import java.util.ArrayList;

public final class ChainDemo {
    public static Decision plain(Parcel parcel) {
        var visited = new ArrayList<String>(); visited.add("weight");
        if (parcel.grams() > 1000) return new Decision(false, "too heavy", visited);
        visited.add("fragile");
        if (parcel.fragile() && parcel.grams() > 500) return new Decision(false, "fragile exceeds 500g", visited);
        visited.add("prepaid");
        return parcel.prepaid() ? new Decision(true, null, visited) : new Decision(false, "prepayment required", visited);
    }
    public static void main(String[] args) {
        System.out.println("plain=" + plain(new Parcel(1200, true, false)));
        Gate chain = new WeightGate(1000, new FragileGate(new PrepaidGate(null)));
        System.out.println("weight=" + chain.check(new Parcel(1200, true, false)));
        System.out.println("fragile=" + chain.check(new Parcel(700, true, false)));
        System.out.println("prepaid=" + chain.check(new Parcel(500, true, false)));
        System.out.println("accepted=" + chain.check(new Parcel(500, true, true)));
    }
}
