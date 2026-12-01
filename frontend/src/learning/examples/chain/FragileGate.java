package com.lld.learning.examples.chain;

public final class FragileGate extends Gate {
    public FragileGate(Gate next) { super("fragile", next); }
    @Override protected String rejection(Parcel parcel) {
        return parcel.fragile() && parcel.grams() > 500 ? "fragile exceeds 500g" : null;
    }
}
