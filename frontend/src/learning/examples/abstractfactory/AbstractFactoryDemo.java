package com.lld.learning.examples.abstractfactory;

public final class AbstractFactoryDemo {
    public static void main(String[] args) {
        Checkout plain = new Checkout(new PlainKitFactory());
        Checkout boxed = new Checkout(new BoxedKitFactory());
        System.out.println(plain.render(800, 2));
        System.out.println(boxed.render(800, 2));
        // Legal Java implementation, deliberately violates the family promise.
        Checkout mixed = new Checkout(new CheckoutKitFactory() {
            @Override public Receipt createReceipt() { return new PlainKitFactory.PlainReceipt(); }
            @Override public Label createLabel() { return new BoxedKitFactory.BoxedLabel(); }
        });
        try {
            System.out.println(mixed.render(800, 2));
        } catch (IllegalStateException rejected) {
            System.out.println("IllegalStateException: " + rejected.getMessage());
        }
        try {
            System.out.println(plain.render(-1, 0));
        } catch (IllegalArgumentException rejected) {
            System.out.println("IllegalArgumentException: " + rejected.getMessage());
        }
        System.out.println(plain.render(0, 4));
    }
}
