package com.lld.learning.examples.proxy;

import java.util.Objects;
import java.util.function.Supplier;

/** Single-thread confined. Authorization is fixed per instance, not a revocable security system. */
public final class LazyReportProxy implements Report {
    private final boolean allowed;
    private final Supplier<? extends Report> factory;
    private Report delegate;

    public LazyReportProxy(boolean allowed, Supplier<? extends Report> factory) {
        this.allowed = allowed;
        this.factory = Objects.requireNonNull(factory, "factory");
    }

    @Override public String read(String reportId) {
        ReportStore.requireId(reportId);
        if (!allowed) throw new SecurityException("access denied");
        if (delegate == null) {
            Report candidate = factory.get();
            if (candidate == null) throw new IllegalStateException("factory returned no report");
            delegate = candidate; // Publish only successful creation, retain after read failures.
        }
        return delegate.read(reportId);
    }
}
