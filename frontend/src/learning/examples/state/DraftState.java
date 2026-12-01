package com.lld.learning.examples.state;


final class DraftState implements PublicationState {
    @Override public String name() { return "DRAFT"; }
    @Override public void edit(Publication c, String title) { c.replaceTitle(title); }
    @Override public void schedule(Publication c) { c.transition(new ScheduledState()); }
    @Override public void cancel(Publication c) { throw c.rejected("cancel"); }
    @Override public void publish(Publication c) { throw c.rejected("publish"); }
    @Override public boolean allows(PublicationState next) { return next instanceof ScheduledState; }
}
