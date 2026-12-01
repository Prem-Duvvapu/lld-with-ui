package com.lld.learning.examples.interpreter;

import java.util.Objects;

/** Binary NonterminalExpression; a true left value skips the right subtree. */
public record Or(Expression left, Expression right) implements Expression {
    public Or {
        Objects.requireNonNull(left, "left is required");
        Objects.requireNonNull(right, "right is required");
    }
    @Override public boolean evaluate(Context context) {
        Objects.requireNonNull(context, "context is required");
        return left.evaluate(context) || right.evaluate(context);
    }
    @Override public String describe() {
        return "(" + left.describe() + " OR " + right.describe() + ")";
    }
}
