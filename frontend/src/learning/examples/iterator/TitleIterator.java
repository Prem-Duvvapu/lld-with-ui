package com.lld.learning.examples.iterator;

import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

/** One independent cursor over immutable String elements captured at creation. */
public final class TitleIterator implements Iterator<String> {
    private final List<String> snapshot;
    private int cursor;

    // Only the collection's package constructs traversal objects.
    TitleIterator(List<String> titles) { snapshot = List.copyOf(titles); }

    @Override
    public boolean hasNext() { return cursor < snapshot.size(); }

    @Override
    public String next() {
        if (!hasNext()) throw new NoSuchElementException("reading list exhausted");
        return snapshot.get(cursor++);
    }

    @Override
    public void remove() {
        throw new UnsupportedOperationException("snapshot is read-only");
    }
}
