package com.lld.learning.examples.proxy;

import java.util.Map;
import java.util.function.Supplier;

public final class ProxyDemo {
    public static void main(String[] args) {
        int[] attempts = {0};
        Supplier<Report> factory = () -> {
            attempts[0]++;
            if (attempts[0] == 1) throw new IllegalStateException("source unavailable");
            return new ReportStore(Map.of("audit", "Audit ready"));
        };
        Report denied = new LazyReportProxy(false, factory);
        try { denied.read("audit"); }
        catch (SecurityException e) { System.out.println("denied=" + e.getMessage() + ", attempts=" + attempts[0]); }
        Report report = new LazyReportProxy(true, factory);
        System.out.println("before first read attempts=" + attempts[0]);
        try { report.read("audit"); }
        catch (IllegalStateException e) { System.out.println("failed=" + e.getMessage() + ", attempts=" + attempts[0]); }
        System.out.println("retry=" + report.read("audit") + ", attempts=" + attempts[0]);
        try { report.read("missing"); }
        catch (IllegalArgumentException e) { System.out.println("missing=" + e.getMessage() + ", attempts=" + attempts[0]); }
        System.out.println("again=" + report.read("audit") + ", attempts=" + attempts[0]);
    }
}
