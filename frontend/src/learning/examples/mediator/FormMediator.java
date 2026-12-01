package com.lld.learning.examples.mediator;

public interface FormMediator {
    void changed(TextField sender, String text);
    void clicked(SubmitButton sender);
}
