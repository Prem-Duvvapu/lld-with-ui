package com.lld.learning.examples.interpreter;

import java.util.Objects;

/** TerminalExpression: a named Boolean fact, not an operator with child expressions. */
public record Variable(String name) implements Expression {
    public Variable { requireName(name); }
    static void requireName(String name) {
        if (name == null || !name.matches("[A-Za-z][A-Za-z0-9_]*"))
            throw new IllegalArgumentException("name must match [A-Za-z][A-Za-z0-9_]*");
    }
    @Override public boolean evaluate(Context context) {
        return Objects.requireNonNull(context, "context is required").read(name);
    }
    @Override public String describe() { return name; }
}
