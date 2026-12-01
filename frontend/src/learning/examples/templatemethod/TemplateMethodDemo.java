package com.lld.learning.examples.templatemethod;


import java.util.HashMap;

public final class TemplateMethodDemo {
    public static void main(String[] args) {
        var entries = new HashMap<String, Entry>();
        entries.put("map", new Entry("  north  ", 100L));
        Entry plain = entries.get("map");
        String direct = plain == null || (plain.expiresAt() != null && 99 >= plain.expiresAt())
                ? null : plain.value();
        System.out.println("plain value=[" + direct + "]");
        var required = new RequireValue();
        var optional = new OptionalValue();
        System.out.println("required live=[" + required.read(entries, "map", () -> 99) + "]");
        System.out.println("optional live=[" + optional.read(entries, "map", () -> 99).orElseThrow() + "]");
        System.out.println("expired optional=" + optional.read(entries, "map", () -> 100));
        try { required.read(entries, "map", () -> 100); }
        catch (java.util.NoSuchElementException ex) { System.out.println("required rejected=" + ex.getMessage()); }
        System.out.println("retained entries=" + entries.size() + ", expiresAt=" + entries.get("map").expiresAt());
    }
}
