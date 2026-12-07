package com.lld.learning.examples.interpreter;

import java.util.HashMap;
import java.util.Map;

public final class InterpreterDemo {
    public static void main(String[] args) {
        // Execute the direct alternative before constructing the syntax tree.
        boolean paid = true, invited = false, blocked = false;
        System.out.println("plain eligible=" + ((paid || invited) && !blocked));
        Expression rule = new And(new Or(new Variable("paid"), new Variable("invited")),
                new Not(new Variable("blocked")));
        var bindings = new HashMap<>(Map.of("paid", paid, "invited", invited, "blocked", blocked));
        Context first = new Context(bindings);
        System.out.println("rule=" + rule.describe());
        System.out.println("first eligible=" + rule.evaluate(first));
        bindings.put("blocked", true);
        Context changed = new Context(bindings);
        System.out.println("changed eligible=" + rule.evaluate(changed));
        System.out.println("saved eligible=" + rule.evaluate(first));

        Expression skipped = new Or(new Variable("paid"), new Variable("missing"));
        System.out.println("skipped description=" + skipped.describe());
        System.out.println("skipped result=" + skipped.evaluate(first));
        try { new And(new Variable("paid"), null); }
        catch (NullPointerException e) { System.out.println("rejected: " + e.getMessage()); }
        try { new Variable("missing").evaluate(first); }
        catch (IllegalArgumentException e) { System.out.println("rejected: " + e.getMessage()); }
        System.out.println("after rejection=" + rule.evaluate(first));
    }
}
