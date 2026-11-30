package com.lld.learning.examples.builder;

import java.util.ArrayList;
import java.util.List;

/** A value describing an export; building it performs no file I/O. */
public final class ExportPlan {
    private final String filename;
    private final int chunkRows;
    private final boolean gzip;
    private final List<String> columns;

    /** A constructor is sufficient when all four arguments are available together. */
    public ExportPlan(String filename, int chunkRows, boolean gzip, List<String> columns) {
        if (filename == null || filename.isBlank()) {
            throw new IllegalArgumentException("filename is required");
        }
        requireChunkRows(chunkRows);
        if (gzip && !filename.endsWith(".gz")) {
            throw new IllegalArgumentException("gzip requires a .gz filename");
        }
        if (columns == null || columns.isEmpty()) {
            throw new IllegalArgumentException("at least one column is required");
        }
        for (String column : columns) requireColumn(column);
        this.filename = filename;
        this.chunkRows = chunkRows;
        this.gzip = gzip;
        // Strings are immutable; copy membership and forbid later list edits.
        this.columns = List.copyOf(columns);
    }

    public String filename() { return filename; }
    public int chunkRows() { return chunkRows; }
    public boolean gzip() { return gzip; }
    public List<String> columns() { return columns; }
    public static Builder builder() { return new Builder(); }

    private static void requireChunkRows(int rows) {
        if (rows < 1 || rows > 1000) {
            throw new IllegalArgumentException("chunkRows must be 1..1000");
        }
    }

    private static void requireColumn(String column) {
        if (column == null || column.isBlank()) {
            throw new IllegalArgumentException("column must be nonblank");
        }
    }

    /** Mutable, reusable, and confined to one thread. build never resets this draft. */
    public static final class Builder {
        private String filename;
        private int chunkRows = 100;
        private boolean gzip;
        private final List<String> columns = new ArrayList<>();

        private Builder() { }
        // Required/cross-field checks wait for build, allowing either setter order.
        public Builder filename(String value) { filename = value; return this; }
        public Builder gzip(boolean value) { gzip = value; return this; }
        public Builder chunkRows(int value) {
            requireChunkRows(value); // Check before mutation: a rejected setter preserves the draft.
            chunkRows = value;
            return this;
        }
        public Builder addColumn(String value) {
            requireColumn(value);
            columns.add(value);
            return this;
        }
        public ExportPlan build() {
            return new ExportPlan(filename, chunkRows, gzip, columns);
        }
    }
}
