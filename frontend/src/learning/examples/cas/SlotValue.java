package com.lld.learning.examples.cas;

import java.util.Objects;

public record SlotValue(String label, long revision) {
    public SlotValue {
        Objects.requireNonNull(label, "label");
        if (label.isBlank() || revision < 0) throw new IllegalArgumentException("nonblank label and nonnegative revision required");
    }
}
