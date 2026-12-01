package com.lld.learning.examples.templatemethod;


import java.util.NoSuchElementException;

public final class RequireValue extends ReadTemplate<String> {
    @Override protected String onMissing(String key) {
        throw new NoSuchElementException("missing: " + key);
    }
    @Override protected String onFound(Entry entry) { return entry.value(); }
}
