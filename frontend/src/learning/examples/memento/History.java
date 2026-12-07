package com.lld.learning.examples.memento;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Caretaker stores opaque snapshots; it neither reconstructs nor edits their payloads. */
public final class History {
    private final Editor editor;
    private final Deque<Editor.Snapshot> saved = new ArrayDeque<>();
    public History(Editor editor) { this.editor = Objects.requireNonNull(editor); }
    public int size() { return saved.size(); }
    public void checkpoint() {
        if (saved.size() == 3) throw new IllegalStateException("history full");
        saved.push(editor.save());
    }
    public void undo() {
        if (saved.isEmpty()) throw new IllegalStateException("history empty");
        editor.restore(saved.peek());
        saved.pop(); // Consume only after restoration succeeds.
    }
}
