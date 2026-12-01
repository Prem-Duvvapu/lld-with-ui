package com.lld.learning.examples.command;


import java.util.Objects;

/** One successful execution per object; undo restores a saved scalar, not -delta. */
public final class ShiftCommand implements UndoableCommand {
    private final Cursor receiver;
    private final int delta;
    private int before;
    private boolean executed;
    private boolean active;

    public ShiftCommand(Cursor receiver, int delta) {
        this.receiver = Objects.requireNonNull(receiver, "receiver");
        if (delta == 0) throw new IllegalArgumentException("delta must be nonzero");
        this.delta = delta;
    }
    @Override public void execute() {
        if (executed) throw new IllegalStateException("command already executed");
        before = receiver.shift(this, delta);
        executed = true;
        active = true;
    }
    @Override public void undo() {
        if (!active) throw new IllegalStateException("command is not active");
        receiver.restore(this, before);
        active = false;
    }
    public boolean active() { return active; }
}
