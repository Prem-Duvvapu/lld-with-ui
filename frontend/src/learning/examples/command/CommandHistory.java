package com.lld.learning.examples.command;


import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Invoker owns scheduling/history. Receiver separately enforces global undo order. */
public final class CommandHistory {
    private final Deque<UndoableCommand> history = new ArrayDeque<>();
    public void submit(UndoableCommand command) {
        Objects.requireNonNull(command, "command").execute();
        history.push(command); // Only success enters history.
    }
    public boolean undo() {
        if (history.isEmpty()) return false;
        history.peek().undo(); // A refusal leaves the history entry in place.
        history.pop();
        return true;
    }
    public int size() { return history.size(); }
}
