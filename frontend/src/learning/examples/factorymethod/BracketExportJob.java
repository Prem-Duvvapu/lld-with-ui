package com.lld.learning.examples.factorymethod;

public final class BracketExportJob extends ExportJob {
    @Override protected Document createDocument() { return new BracketDocument(); }
}
