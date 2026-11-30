package com.lld.learning.examples.abstractfactory;

public final class BoxedKitFactory implements CheckoutKitFactory {
    @Override public Receipt createReceipt() { return new BoxedReceipt(); }
    @Override public Label createLabel() { return new BoxedLabel(); }

    public static final class BoxedReceipt implements Receipt {
        @Override public Family family() { return Family.BOXED; }
        @Override public String render(int totalCents) { return "[receipt " + totalCents + "]"; }
    }

    public static final class BoxedLabel implements Label {
        @Override public Family family() { return Family.BOXED; }
        @Override public String render(int itemCount) { return "[label x" + itemCount + "]"; }
    }
}
