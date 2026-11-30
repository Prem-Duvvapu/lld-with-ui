package com.lld.learning.examples.singleton;

/** Ordinary immutable alternative: composition decides how many instances exist. */
public final class ConfiguredPrintFees implements PrintFees {
    private final int maxPages;
    private final int centsPerPage;

    public ConfiguredPrintFees(int maxPages, int centsPerPage) {
        if (maxPages < 1 || maxPages > 1000) {
            throw new IllegalArgumentException("maxPages must be 1..1000");
        }
        if (centsPerPage < 1 || centsPerPage > 1000) {
            throw new IllegalArgumentException("centsPerPage must be 1..1000");
        }
        this.maxPages = maxPages;
        this.centsPerPage = centsPerPage;
    }

    @Override
    public int feeCents(int pages) {
        if (pages < 1 || pages > maxPages) {
            throw new IllegalArgumentException("pages must be 1.." + maxPages);
        }
        return pages * centsPerPage;
    }
}
