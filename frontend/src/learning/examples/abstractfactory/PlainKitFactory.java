package com.lld.learning.examples.abstractfactory;

public final class PlainKitFactory implements CheckoutKitFactory {
    @Override public Receipt createReceipt() { return new PlainReceipt(); }
    @Override public Label createLabel() { return new PlainLabel(); }

    public static final class PlainReceipt implements Receipt {
        @Override public Family family() { return Family.PLAIN; }
        @Override public String render(int totalCents) { return "plain receipt " + totalCents; }
    }

    public static final class PlainLabel implements Label {
        @Override public Family family() { return Family.PLAIN; }
        @Override public String render(int itemCount) { return "plain label x" + itemCount; }
    }
}
