package com.lld.learning.examples.proxy;

/** Nonblank IDs are exact keys, not stripped. Implementations may refuse access or be unavailable.
 * No call mutates report content; no automatic retry or fresh-object promise is imposed. */
public interface Report {
    String read(String reportId);
}
