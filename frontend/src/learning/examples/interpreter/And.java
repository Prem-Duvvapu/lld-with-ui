package com.lld.learning.examples.interpreter;

import java.util.Objects;

/** Binary NonterminalExpression; left-to-right short-circuit evaluation. */
public record And(Expression left, Expression right) implements Expression {
    public And {
        Objects.requireNonNull(left, "left is required");
        Objects.requireNonNull(right, "right is required");
    }
    @Override public boolean evaluate(Context context) {
        Objects.requireNonNull(context, "context is required");
        return left.evaluate(context) && right.evaluate(context);
    }
    @Override public String describe() {
        return "(" + left.describe() + " AND " + right.describe() + ")";
    }
}
