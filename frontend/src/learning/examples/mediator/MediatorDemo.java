package com.lld.learning.examples.mediator;

public final class MediatorDemo {
    public static void main(String[] args) {
        var plain = new PlainForm(); plain.field.edit("  draft  "); plain.button.click();
        System.out.println("plain submitted=[" + plain.button.lastSubmitted() + "] enabled=" + plain.button.enabled());
        var form = new ReviewForm(); form.field().edit("  draft  ");
        System.out.println("edited=[" + form.field().text() + "] enabled=" + form.button().enabled());
        try { form.changed(new TextField(form), "intruder"); }
        catch (IllegalArgumentException e) { System.out.println("rejected=" + e.getMessage() + " text=[" + form.field().text() + "]"); }
        form.button().click();
        System.out.println("submitted=[" + form.lastSubmitted() + "] text=[" + form.field().text() + "] enabled=" + form.button().enabled());
        try { form.button().click(); }
        catch (IllegalStateException e) { System.out.println("rejected=" + e.getMessage() + " last=[" + form.lastSubmitted() + "]"); }
    }
}
