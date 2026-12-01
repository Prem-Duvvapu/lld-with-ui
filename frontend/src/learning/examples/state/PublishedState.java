package com.lld.learning.examples.state;


final class PublishedState implements PublicationState {
    @Override public String name() { return "PUBLISHED"; }
    @Override public void edit(Publication c, String title) { throw c.rejected("edit"); }
    @Override public void schedule(Publication c) { throw c.rejected("schedule"); }
    @Override public void cancel(Publication c) { throw c.rejected("cancel"); }
    @Override public void publish(Publication c) { throw c.rejected("publish"); }
    @Override public boolean allows(PublicationState next) { return false; }
}
