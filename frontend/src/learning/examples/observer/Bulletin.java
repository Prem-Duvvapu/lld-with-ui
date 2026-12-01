package com.lld.learning.examples.observer;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * Synchronous, thread-confined subject. Identity-unique registration, registration order.
 * Membership is snapshotted per publish. RuntimeException is counted and dispatch continues.
 * Nested publish is rejected; subscribe/unsubscribe from a callback affects the next publish.
 * Error propagates, skipping remaining callbacks; finally still resets the publication guard.
 */
public final class Bulletin {
    private final List<NoticeObserver> observers = new ArrayList<>();
    private boolean publishing;

    public boolean subscribe(NoticeObserver observer) {
        Objects.requireNonNull(observer, "observer");
        if (observers.stream().anyMatch(existing -> existing == observer)) return false;
        observers.add(observer);
        return true;
    }

    public boolean unsubscribe(NoticeObserver observer) {
        Objects.requireNonNull(observer, "observer");
        for (int i = 0; i < observers.size(); i++) {
            if (observers.get(i) == observer) { observers.remove(i); return true; }
        }
        return false;
    }

    public int subscriberCount() { return observers.size(); }

    public int publish(Notice notice) {
        Objects.requireNonNull(notice, "notice");
        if (publishing) throw new IllegalStateException("nested publication is not allowed");
        List<NoticeObserver> recipients = List.copyOf(observers);
        publishing = true;
        try {
            int failures = 0;
            for (NoticeObserver observer : recipients) {
                try { observer.onNotice(notice); }
                catch (RuntimeException failure) { failures++; }
            }
            return failures;
        } finally {
            publishing = false;
        }
    }
}
