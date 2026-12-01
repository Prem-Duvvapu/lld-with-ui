package com.lld.learning.examples.visitor;

/** Independent operation: preserves title whitespace and retains no element. */
public final class LabelVisitor implements Visitor<String> {
    @Override public String visit(Article article) {
        return "Article[" + article.title() + "]: " + article.words() + " words";
    }
    @Override public String visit(Video video) {
        return "Video[" + video.title() + "]: " + video.seconds() + " seconds";
    }
}
