package com.lld.learning.examples.mediator;

import java.util.Objects;

/** Single-threaded peer coordination, with no listeners or external side effects. */
public final class ReviewForm implements FormMediator {
    private final TextField field = new TextField(this);
    private final SubmitButton button = new SubmitButton(this);
    private String lastSubmitted;
    public TextField field() { return field; }
    public SubmitButton button() { return button; }
    public String lastSubmitted() { return lastSubmitted; }
    @Override public void changed(TextField sender, String text) {
        if (sender != field) throw new IllegalArgumentException("foreign field");
        Objects.requireNonNull(text, "text");
        if (text.length() > 80) throw new IllegalArgumentException("text exceeds 80 UTF-16 units");
        field.display(text);
        button.enable(!text.isBlank());
    }
    @Override public void clicked(SubmitButton sender) {
        if (sender != button) throw new IllegalArgumentException("foreign button");
        if (!button.enabled()) throw new IllegalStateException("nothing to submit");
        lastSubmitted = field.text();
        field.display("");
        button.enable(false);
    }
}
