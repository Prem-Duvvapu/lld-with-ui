package com.lld.learning.examples.interpreter;

import java.util.Map;
import java.util.Objects;

/** Immutable snapshot of Boolean bindings; absent variables are errors if read. */
public final class Context {
    private final Map<String, Boolean> values;

    public Context(Map<String, Boolean> values) {
        Objects.requireNonNull(values, "values are required");
        for (String name : values.keySet()) Variable.requireName(name);
        this.values = Map.copyOf(values); // Rejects null Boolean values and copies membership.
    }
    public boolean read(String name) {
        Variable.requireName(name);
        Boolean value = values.get(name);
        if (value == null) throw new IllegalArgumentException("Unknown variable: " + name);
        return value;
    }
}
