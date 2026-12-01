package com.lld.learning.examples.observer;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** An unbounded in-memory view for this small, thread-confined example. */
public final class NoticeLog implements NoticeObserver {
    private final List<String> messages = new ArrayList<>();

    @Override
    public void onNotice(Notice notice) {
        messages.add(Objects.requireNonNull(notice, "notice").text());
    }

    public List<String> messages() { return List.copyOf(messages); }
}
