package com.lld.learning.examples.cas;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;

/** Never republishes an old snapshot; checked revision increment prevents wraparound. */
public final class VersionedSlot {
    private final AtomicReference<SlotValue> current;
    public VersionedSlot(String label, long initialRevision) {
        current = new AtomicReference<>(new SlotValue(label, initialRevision));
    }
    public SlotValue snapshot() { return current.get(); }
    public boolean replace(SlotValue expected, String nextLabel) {
        Objects.requireNonNull(expected, "expected");
        // Validate candidate and overflow before attempting CAS; even stale bad candidates throw.
        SlotValue next = new SlotValue(nextLabel, Math.addExact(expected.revision(), 1));
        return current.compareAndSet(expected, next); // reference identity, not record equals
    }
}
