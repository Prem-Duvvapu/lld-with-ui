package com.lld.learning.examples.memento;

import java.util.ArrayList;
import java.util.List;

public final class MementoDemo {
    public static void main(String[] args) {
        // Plain alternative: a caller copies scalars/list values and reconstructs state itself.
        var plain = new ArrayList<>(List.of("  seed  ")); var backup = new ArrayList<>(plain);
        int cursor = 1, savedCursor = cursor;
        plain.add("later"); cursor++; plain = new ArrayList<>(backup); cursor = savedCursor;
        System.out.println("plain=" + plain + " cursor=" + cursor);
        var input = new ArrayList<>(List.of("  seed  "));
        var editor = new Editor(); editor.replace(input, 1); var history = new History(editor);
        history.checkpoint(); input.set(0, "external"); editor.insert("next");
        System.out.println("edited=" + editor.lines() + " cursor=" + editor.cursor() + " history=" + history.size());
        history.checkpoint(); editor.replace(List.of("branch"), 0); history.undo();
        System.out.println("undo1=" + editor.lines() + " cursor=" + editor.cursor() + " history=" + history.size());
        history.undo();
        System.out.println("undo2=" + editor.lines() + " cursor=" + editor.cursor() + " history=" + history.size());
        try { editor.restore(new Editor().save()); }
        catch (IllegalArgumentException e) { System.out.println("rejected=" + e.getMessage() + " lines=" + editor.lines()); }
    }
}
