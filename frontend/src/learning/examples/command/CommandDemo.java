package com.lld.learning.examples.command;


public final class CommandDemo {
    public static void main(String[] args) {
        int plain = 10;
        int saved = plain;
        plain = Math.addExact(plain, 4);
        System.out.println("plain shifted=" + plain);
        plain = saved;
        System.out.println("plain undone=" + plain);
        var cursor = new Cursor(10);
        var history = new CommandHistory();
        var first = new ShiftCommand(cursor, 4);
        history.submit(first);
        System.out.println("first position=" + cursor.position() + ", history=" + history.size());
        history.submit(new ShiftCommand(cursor, -3));
        System.out.println("second position=" + cursor.position() + ", history=" + history.size());
        try { first.undo(); }
        catch (IllegalStateException ex) { System.out.println("rejected=" + ex.getMessage()); }
        System.out.println("unchanged position=" + cursor.position() + ", history=" + history.size());
        history.undo();
        System.out.println("undo position=" + cursor.position() + ", history=" + history.size());
        history.undo();
        System.out.println("restored position=" + cursor.position() + ", history=" + history.size());
    }
}
