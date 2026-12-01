package com.lld.learning.examples.observer;

import java.util.ArrayList;
import java.util.List;

public final class ObserverDemo {
    public static void main(String[] args) {
        // Plain direct calls: easy for a fixed pair of sinks.
        List<String> directFeed = new ArrayList<>(), directAudit = new ArrayList<>();
        directFeed.add("  Open  "); directAudit.add("  Open  ");
        System.out.println("plain: " + directFeed + " / " + directAudit);
        Bulletin board = new Bulletin();
        NoticeLog feed = new NoticeLog(), audit = new NoticeLog(), late = new NoticeLog();
        board.subscribe(feed); board.subscribe(audit);
        System.out.println("duplicate added: " + board.subscribe(feed));
        System.out.println("first failures: " + board.publish(new Notice("  Open  ")));
        NoticeObserver changes = notice -> { board.unsubscribe(audit); board.subscribe(late); };
        board.unsubscribe(feed); board.unsubscribe(audit);
        board.subscribe(changes); board.subscribe(feed); board.subscribe(audit);
        System.out.println("change failures: " + board.publish(new Notice("Change")));
        System.out.println("during change: " + feed.messages() + " / " + audit.messages() + " / " + late.messages());
        board.unsubscribe(changes);
        System.out.println("next failures: " + board.publish(new Notice("Next")));
        NoticeObserver nested = notice -> board.publish(new Notice("Nested"));
        board.unsubscribe(feed); board.unsubscribe(late);
        board.subscribe(nested); board.subscribe(feed); board.subscribe(late);
        System.out.println("nested failures: " + board.publish(new Notice("Final")));
        System.out.println("final: " + feed.messages() + " / " + audit.messages() + " / " + late.messages());
    }
}
