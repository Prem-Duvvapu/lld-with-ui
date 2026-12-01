package com.lld.learning.examples.mediator;

import java.util.Objects;

/** Executed direct-peer alternative. Enough for a tiny form with one fixed rule. */
public final class PlainForm {
    public final Field field = new Field();
    public final Button button = new Button(field);
    public PlainForm() { field.button = button; }
    public static final class Field {
        private Button button;
        private String text = "";
        public String text() { return text; }
        public void edit(String value) {
            Objects.requireNonNull(value, "text");
            if (value.length() > 80) throw new IllegalArgumentException("text exceeds 80 UTF-16 units");
            text = value;
            button.enabled = !value.isBlank();
        }
    }
    public static final class Button {
        private final Field field;
        private boolean enabled;
        private String lastSubmitted;
        private Button(Field field) { this.field = field; }
        public boolean enabled() { return enabled; }
        public String lastSubmitted() { return lastSubmitted; }
        public void click() {
            if (!enabled) throw new IllegalStateException("nothing to submit");
            lastSubmitted = field.text;
            field.text = "";
            enabled = false;
        }
    }
}
