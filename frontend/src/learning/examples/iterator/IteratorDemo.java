package com.lld.learning.examples.iterator;

import java.util.Iterator;

public final class IteratorDemo {
    public static void main(String[] args) {
        // Plain indexed traversal is enough for a fixed local array.
        String[] plain = {"  Maps  ", "Locks"};
        System.out.println("plain: " + plain[0] + " | " + plain[1]);
        ReadingList shelf = new ReadingList();
        shelf.add(plain[0]); shelf.add(plain[1]);
        Iterator<String> old = shelf.iterator();
        System.out.println("peek: " + old.hasNext() + ", " + old.hasNext());
        System.out.println("first: [" + old.next() + "]");
        shelf.removeAt(0); shelf.add("Queues");
        Iterator<String> fresh = shelf.iterator();
        System.out.println("old: " + old.next());
        System.out.println("fresh: " + fresh.next() + " | " + fresh.next());
        try { old.next(); }
        catch (java.util.NoSuchElementException e) { System.out.println("exhausted: " + e.getMessage()); }
        try { fresh.remove(); }
        catch (UnsupportedOperationException e) { System.out.println("remove: " + e.getMessage()); }
        System.out.println("remaining: " + old.hasNext() + ", size=" + shelf.size());
    }
}
