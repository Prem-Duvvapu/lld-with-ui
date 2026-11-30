package com.lld.learning.examples.abstractfactory;

/** Client: retains one abstract factory; products are local to each render call. */
public final class Checkout {
    private final CheckoutKitFactory factory;

    public Checkout(CheckoutKitFactory factory) {
        if (factory == null) throw new IllegalArgumentException("factory is required");
        this.factory = factory;
    }

    public String render(int totalCents, int itemCount) {
        if (totalCents < 0 || totalCents > 10000) {
            throw new IllegalArgumentException("totalCents must be 0..10000");
        }
        if (itemCount < 1 || itemCount > 4) {
            throw new IllegalArgumentException("itemCount must be 1..4");
        }
        Receipt receipt = factory.createReceipt();
        Label label = factory.createLabel();
        if (receipt == null || label == null || receipt.family() == null
                || receipt.family() != label.family()) {
            throw new IllegalStateException("incompatible checkout kit");
        }
        return receipt.render(totalCents) + " | " + label.render(itemCount);
    }
}
