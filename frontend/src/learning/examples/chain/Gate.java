package com.lld.learning.examples.chain;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Reject-and-stop, pass-and-continue. A passed final gate means accepted. */
public abstract class Gate {
    private final String name;
    private final Gate next;
    protected Gate(String name, Gate next) {
        this.name = Objects.requireNonNull(name);
        if (name.isBlank()) throw new IllegalArgumentException("blank gate name");
        this.next = next;
    }
    public final Decision check(Parcel parcel) {
        Objects.requireNonNull(parcel, "parcel");
        return walk(parcel, new ArrayList<>());
    }
    private Decision walk(Parcel parcel, List<String> visited) {
        visited.add(name);
        String reason = rejection(parcel);
        if (reason != null) return new Decision(false, reason, visited);
        return next == null ? new Decision(true, null, visited) : next.walk(parcel, visited);
    }
    /** Null means continue; a nonblank string means reject. Must be side-effect-free here. */
    protected abstract String rejection(Parcel parcel);
}
