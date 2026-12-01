package com.lld.learning.examples.templatemethod;


import java.util.Map;
import java.util.Objects;
import java.util.function.LongSupplier;

/** Fixed query algorithm. Thread safety and freshness beyond this observation are external. */
public abstract class ReadTemplate<T> {
    public final T read(Map<String, Entry> entries, String key, LongSupplier clock) {
        Objects.requireNonNull(entries, "entries");
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(clock, "clock");
        if (key.isBlank()) throw new IllegalArgumentException("key must not be blank");
        Entry entry = entries.get(key); // Observe time AFTER lookup, and only for an expiring hit.
        if (entry == null) return onMissing(key);
        if (entry.expiresAt() != null) {
            long now = clock.getAsLong();
            if (now < 0) throw new IllegalArgumentException("negative time");
            if (now >= entry.expiresAt()) return onMissing(key);
        }
        return onFound(entry);
    }
    protected abstract T onMissing(String key);
    protected abstract T onFound(Entry entry);
}
