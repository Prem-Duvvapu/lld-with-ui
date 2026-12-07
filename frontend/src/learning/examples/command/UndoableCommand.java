package com.lld.learning.examples.command;


/** Implementations must leave receiver state unchanged on ordinary rejection. */
public interface UndoableCommand {
    void execute();
    void undo();
}
