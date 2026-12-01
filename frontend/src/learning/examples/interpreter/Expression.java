package com.lld.learning.examples.interpreter;

/** AST grammar: variable | (expression AND expression) | (expression OR expression)
 * | NOT(expression). There is no text parser or executable source language. */
public sealed interface Expression permits Variable, And, Or, Not {
    boolean evaluate(Context context);
    String describe();
}
