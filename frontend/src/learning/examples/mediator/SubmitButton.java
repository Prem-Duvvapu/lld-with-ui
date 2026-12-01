package com.lld.learning.examples.mediator;

import java.util.Objects;

public final class SubmitButton {
    private final FormMediator mediator;
    private boolean enabled;
    public SubmitButton(FormMediator mediator) { this.mediator = Objects.requireNonNull(mediator); }
    public void click() { mediator.clicked(this); }
    public boolean enabled() { return enabled; }
    void enable(boolean enabled) { this.enabled = enabled; }
}
