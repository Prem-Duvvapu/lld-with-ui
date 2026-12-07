package com.lld.learning.examples.raceconditions;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

public final class RaceExperiment {
    private RaceExperiment() {}
    public static RaceResult run() {
        if (Thread.currentThread().isInterrupted()) throw new IllegalStateException("coordinator interrupted");
        SplitCounter plain = new SplitCounter();
        plain.write(plain.read() + 1);
        plain.write(plain.read() + 1);
        SplitCounter broken = new SplitCounter();
        CountDownLatch bothRead = new CountDownLatch(2);
        CountDownLatch writeAllowed = new CountDownLatch(1);
        boolean cleaned;
        try (OwnedThreads owned = new OwnedThreads()) {
            Runnable splitIncrement = () -> {
                int observed = broken.read();
                bothRead.countDown();
                OwnedThreads.await(writeAllowed);
                broken.write(observed + 1);
            };
            try {
                owned.create(splitIncrement).start();
                owned.create(splitIncrement).start();
                OwnedThreads.await(bothRead);
            } finally { writeAllowed.countDown(); }
            owned.finish();
            cleaned = owned.cleanedUp();
        }
        CriticalCounter safe = new CriticalCounter(0);
        CriticalCounter capacity = new CriticalCounter(0);
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        try (OwnedThreads owned = new OwnedThreads()) {
            Runnable completeOperation = () -> {
                OwnedThreads.await(start); // outside the critical section: no barrier under a needed monitor
                safe.increment();
                if (capacity.tryIncrement(1)) winners.incrementAndGet();
            };
            try {
                owned.create(completeOperation).start();
                owned.create(completeOperation).start();
            } finally { start.countDown(); }
            owned.finish();
            cleaned &= owned.cleanedUp();
        }
        return new RaceResult(plain.read(), broken.read(), safe.read(), winners.get(), capacity.read(), cleaned);
    }
}
