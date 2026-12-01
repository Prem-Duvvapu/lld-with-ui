package com.lld.learning.examples.command;


import java.util.ArrayDeque;
import java.util.Deque;

/** Single-threaded receiver. No public mutation bypasses its command protocol. */
public final class Cursor {
    private int position;
    private final Deque<ShiftCommand> applied = new ArrayDeque<>();

    public Cursor(int position) { this.position = position; }
    public int position() { return position; }

    int shift(ShiftCommand command, int delta) {
        int next = Math.addExact(position, delta); // Check before changing either field.
        int before = position;
        applied.push(command);
        position = next;
        return before;
    }
    void restore(ShiftCommand command, int before) {
        if (applied.peek() != command) throw new IllegalStateException("undo newest first");
        position = before;
        applied.pop();
    }
}
