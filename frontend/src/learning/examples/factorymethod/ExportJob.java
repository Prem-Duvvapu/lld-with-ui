package com.lld.learning.examples.factorymethod;

/** Creator: owns the workflow, delegates product creation to an instance hook. */
public abstract class ExportJob {
    public final String export(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("title must be nonblank");
        }
        String normalized = title.strip();
        Document document = createDocument();
        if (document == null) {
            throw new IllegalStateException("creator returned no document");
        }
        return "validated -> " + document.render(normalized) + " -> ready";
    }

    protected abstract Document createDocument();
}
