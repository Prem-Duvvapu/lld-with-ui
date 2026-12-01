package com.lld.learning.examples.chain;

public final class PrepaidGate extends Gate {
    public PrepaidGate(Gate next) { super("prepaid", next); }
    @Override protected String rejection(Parcel parcel) { return parcel.prepaid() ? null : "prepayment required"; }
}
