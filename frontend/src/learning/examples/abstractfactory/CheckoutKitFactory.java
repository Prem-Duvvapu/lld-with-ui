package com.lld.learning.examples.abstractfactory;

/** Abstract Factory: each implementation promises one compatible family. */
public interface CheckoutKitFactory {
    Receipt createReceipt();
    Label createLabel();
}
