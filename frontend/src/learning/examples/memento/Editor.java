package com.lld.learning.examples.memento;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Thread-confined originator. Limits are 20 lines and 80 UTF-16 units per line. */
public final class Editor {
    private final Object owner = new Object();
    private List<String> lines = new ArrayList<>();
    private int cursor;
    public List<String> lines() { return List.copyOf(lines); }
    public int cursor() { return cursor; }
    public void replace(List<String> value, int cursor) {
        var copy = new ArrayList<>(Objects.requireNonNull(value, "lines"));
        if (copy.size() > 20) throw new IllegalArgumentException("at most 20 lines");
        for (String line : copy) validateLine(line);
        if (cursor < 0 || cursor > copy.size()) throw new IllegalArgumentException("cursor outside lines");
        this.lines = copy;
        this.cursor = cursor;
    }
    public void insert(String line) {
        validateLine(line);
        if (lines.size() == 20) throw new IllegalStateException("editor full");
        lines.add(cursor, line);
        cursor++; // At most 20, so no integer overflow.
    }
    private static void validateLine(String line) {
        Objects.requireNonNull(line, "line");
        if (line.length() > 80) throw new IllegalArgumentException("line exceeds 80 UTF-16 units");
    }
    public Snapshot save() { return new Snapshot(owner, List.copyOf(lines), cursor); }
    public void restore(Snapshot snapshot) {
        Objects.requireNonNull(snapshot, "snapshot");
        if (snapshot.owner != owner) throw new IllegalArgumentException("foreign snapshot");
        var restored = new ArrayList<>(snapshot.lines);
        lines = restored;
        cursor = snapshot.cursor;
    }
    /** Opaque to ordinary clients: only the enclosing originator reads its payload. */
    public static final class Snapshot {
        private final Object owner;
        private final List<String> lines;
        private final int cursor;
        private Snapshot(Object owner, List<String> lines, int cursor) {
            this.owner = owner; this.lines = lines; this.cursor = cursor;
        }
    }
}
