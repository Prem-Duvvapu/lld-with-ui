package com.lld.learning.examples.factorymethod;

public final class TextExportJob extends ExportJob {
    @Override protected Document createDocument() { return new TextDocument(); }
}
