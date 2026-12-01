package com.lld.learning.examples.state;


final class ScheduledState implements PublicationState {
    @Override public String name() { return "SCHEDULED"; }
    @Override public void edit(Publication c, String title) { throw c.rejected("edit"); }
    @Override public void schedule(Publication c) { throw c.rejected("schedule"); }
    @Override public void cancel(Publication c) { c.transition(new DraftState()); }
    @Override public void publish(Publication c) { c.transition(new PublishedState()); }
    @Override public boolean allows(PublicationState next) {
        return next instanceof DraftState || next instanceof PublishedState;
    }
}
