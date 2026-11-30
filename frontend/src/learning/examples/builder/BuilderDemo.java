package com.lld.learning.examples.builder;

import java.util.List;

public final class BuilderDemo {
    public static void main(String[] args) {
        ExportPlan direct = new ExportPlan("plain.csv", 100, false, List.of("id"));
        print("constructor", direct);

        ExportPlan.Builder draft = ExportPlan.builder().gzip(true).addColumn("id");
        try { draft.build(); }
        catch (IllegalArgumentException rejected) { System.out.println("unfinished: " + rejected.getMessage()); }

        draft.filename("audit.csv");
        try { draft.build(); }
        catch (IllegalArgumentException rejected) { System.out.println("mismatch: " + rejected.getMessage()); }

        ExportPlan first = draft.filename("audit.csv.gz").build();
        print("first", first);
        ExportPlan second = draft.chunkRows(50).addColumn("total").build();
        print("second", second);
        print("first again", first);
        try { draft.chunkRows(0); }
        catch (IllegalArgumentException rejected) { System.out.println("setter: " + rejected.getMessage()); }
        print("after rejection", draft.build());
        System.out.println("fresh product: " + (second != draft.build()));
    }

    private static void print(String label, ExportPlan plan) {
        System.out.println(label + ": " + plan.filename() + " rows=" + plan.chunkRows()
                + " gzip=" + plan.gzip() + " columns=" + String.join(",", plan.columns()));
    }
}
