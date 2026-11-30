package com.lld.learning.examples.factorymethod;

public final class FactoryMethodDemo {
    public static void main(String[] args) {
        ExportJob text = new TextExportJob();
        ExportJob bracket = new BracketExportJob();
        System.out.println(text.export(" Ada "));
        System.out.println(bracket.export(" Ada "));
        try {
            text.export("  ");
        } catch (IllegalArgumentException rejected) {
            System.out.println("IllegalArgumentException: " + rejected.getMessage());
        }
        System.out.println(text.export("Lin"));
        Document simple = new SimpleDocumentFactory().create("BRACKET");
        System.out.println(simple.render("Ada"));
    }
}
