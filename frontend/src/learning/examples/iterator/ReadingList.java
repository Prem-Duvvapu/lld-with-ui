package com.lld.learning.examples.iterator;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Objects;

/** Insertion order, duplicates allowed. Thread confined, including snapshot creation. */
public final class ReadingList implements Iterable<String> {
    private final List<String> titles = new ArrayList<>();

    public void add(String title) {
        Objects.requireNonNull(title, "title");
        if (title.isBlank()) throw new IllegalArgumentException("title must not be blank");
        titles.add(title); // Preserve significant whitespace.
    }

    public String removeAt(int index) { return titles.remove(index); }
    public int size() { return titles.size(); }

    @Override
    public Iterator<String> iterator() {
        return new TitleIterator(titles);
    }
}
