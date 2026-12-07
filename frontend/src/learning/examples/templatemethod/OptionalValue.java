package com.lld.learning.examples.templatemethod;


import java.util.Optional;

public final class OptionalValue extends ReadTemplate<Optional<String>> {
    @Override protected Optional<String> onMissing(String key) { return Optional.empty(); }
    @Override protected Optional<String> onFound(Entry entry) { return Optional.of(entry.value()); }
}
