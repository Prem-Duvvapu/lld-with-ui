package com.lld.learning.examples.state;


/** Package protocol; clients send events to Publication, not arbitrary state setters. */
interface PublicationState {
    String name();
    void edit(Publication context, String title);
    void schedule(Publication context);
    void cancel(Publication context);
    void publish(Publication context);
    boolean allows(PublicationState next);
}
