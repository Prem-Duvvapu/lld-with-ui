package com.lld.learning.examples.proxy;

import java.util.Map;

/** Immutable in-memory stand-in for an expensive report source. No file or socket is opened. */
public final class ReportStore implements Report {
    private final Map<String, String> reports;

    public ReportStore(Map<String, String> reports) {
        this.reports = Map.copyOf(reports);
        for (String id : this.reports.keySet()) requireId(id);
    }

    static void requireId(String id) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("reportId is required");
    }

    @Override public String read(String reportId) {
        requireId(reportId);
        String result = reports.get(reportId);
        if (result == null) throw new IllegalArgumentException("unknown report");
        return result;
    }
}
