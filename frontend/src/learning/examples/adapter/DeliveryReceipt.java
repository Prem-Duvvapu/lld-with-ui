package com.lld.learning.examples.adapter;

/** Value returned through the target interface; no mutable payload escapes. */
public record DeliveryReceipt(boolean accepted, String destination) { }
