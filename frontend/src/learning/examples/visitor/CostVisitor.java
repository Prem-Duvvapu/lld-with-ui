package com.lld.learning.examples.visitor;

/** Pure integer-cent quote, not payment. Overflow throws; no partial state is retained. */
public final class CostVisitor implements Visitor<Integer> {
    private final int centsPerWord;
    private final int centsPerSecond;

    public CostVisitor(int centsPerWord, int centsPerSecond) {
        if (centsPerWord < 0 || centsPerSecond < 0)
            throw new IllegalArgumentException("rates must be nonnegative");
        this.centsPerWord = centsPerWord;
        this.centsPerSecond = centsPerSecond;
    }
    @Override public Integer visit(Article article) {
        return Math.multiplyExact(article.words(), centsPerWord);
    }
    @Override public Integer visit(Video video) {
        return Math.multiplyExact(video.seconds(), centsPerSecond);
    }
}
