package com.lld.learning.examples.state;


public final class StateDemo {
    public static void main(String[] args) {
        String plain = "DRAFT";
        if (!plain.equals("DRAFT")) throw new IllegalStateException("cannot schedule");
        plain = "SCHEDULED";
        System.out.println("plain phase=" + plain);
        var story = new Publication("  Map room  ");
        story.schedule();
        System.out.println("scheduled phase=" + story.phase() + ", title=[" + story.title() + "]");
        try { story.edit("Changed"); }
        catch (IllegalStateException ex) { System.out.println("rejected=" + ex.getMessage()); }
        System.out.println("unchanged phase=" + story.phase() + ", title=[" + story.title() + "]");
        story.cancel();
        story.edit("Evening map");
        System.out.println("edited phase=" + story.phase() + ", title=[" + story.title() + "]");
        story.schedule();
        story.publish();
        System.out.println("published phase=" + story.phase() + ", title=[" + story.title() + "]");
    }
}
