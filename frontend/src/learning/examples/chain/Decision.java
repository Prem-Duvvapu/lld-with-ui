package com.lld.learning.examples.chain;

import java.util.List;
import java.util.Objects;

public record Decision(boolean accepted, String reason, List<String> visited) {
    public Decision {
        if (accepted != (reason == null)) throw new IllegalArgumentException("inconsistent decision");
        if (reason != null && reason.isBlank()) throw new IllegalArgumentException("blank reason");
        visited = List.copyOf(Objects.requireNonNull(visited));
    }
}
