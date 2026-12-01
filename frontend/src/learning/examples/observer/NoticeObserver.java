package com.lld.learning.examples.observer;

@FunctionalInterface
public interface NoticeObserver {
    void onNotice(Notice notice);
}
