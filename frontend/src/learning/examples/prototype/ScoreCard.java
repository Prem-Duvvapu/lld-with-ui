package com.lld.learning.examples.prototype;

public final class ScoreCard implements Card {
    private String title;
    private int score;

    public ScoreCard(String title, int score) {
        rename(title);
        if (score < 0) throw new IllegalArgumentException("score must be nonnegative");
        this.score = score;
    }
    @Override public String title() { return title; }
    @Override public void rename(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("title is required");
        title = value;
    }
    public int score() { return score; }
    public void increment() { score = Math.addExact(score, 1); }
    @Override public ScoreCard copy() { return new ScoreCard(title, score); }
}
