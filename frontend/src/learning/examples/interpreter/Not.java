package com.lld.learning.examples.interpreter;

import java.util.Objects;

/** Unary NonterminalExpression; negates one child without changing context. */
public record Not(Expression child) implements Expression {
    public Not { Objects.requireNonNull(child, "child is required"); }
    @Override public boolean evaluate(Context context) {
        Objects.requireNonNull(context, "context is required");
        return !child.evaluate(context);
    }
    @Override public String describe() { return "NOT(" + child.describe() + ")"; }
}
