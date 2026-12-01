package com.lld.learning.examples.state;


import java.util.Objects;

/** Single-threaded context: every public event dispatches to its current state object. */
public final class Publication {
    private PublicationState state = new DraftState();
    private String title;
    public Publication(String title) { this.title = validTitle(title); }
    public String phase() { return state.name(); }
    public String title() { return title; }
    public void edit(String title) { state.edit(this, title); }
    public void schedule() { state.schedule(this); }
    public void cancel() { state.cancel(this); }
    public void publish() { state.publish(this); }

    void replaceTitle(String title) { this.title = validTitle(title); }
    void transition(PublicationState next) {
        Objects.requireNonNull(next, "next");
        if (!state.allows(next)) throw rejected("transition to " + next.name());
        state = next; // Only assignment after initialization; no public setter.
    }
    IllegalStateException rejected(String event) {
        return new IllegalStateException(event + " rejected in " + phase());
    }
    private static String validTitle(String title) {
        Objects.requireNonNull(title, "title");
        if (title.isBlank()) throw new IllegalArgumentException("title must not be blank");
        return title; // Preserve significant whitespace.
    }
}
