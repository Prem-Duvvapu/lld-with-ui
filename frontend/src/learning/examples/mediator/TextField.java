package com.lld.learning.examples.mediator;

import java.util.Objects;

public final class TextField {
    private final FormMediator mediator;
    private String text = "";
    public TextField(FormMediator mediator) { this.mediator = Objects.requireNonNull(mediator); }
    public void edit(String text) { mediator.changed(this, text); }
    public String text() { return text; }
    void display(String text) { this.text = text; }
}
