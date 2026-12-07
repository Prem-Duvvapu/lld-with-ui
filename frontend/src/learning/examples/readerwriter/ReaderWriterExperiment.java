package com.lld.learning.examples.readerwriter;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public final class ReaderWriterExperiment {
    private ReaderWriterExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        List<Thread> owned = new ArrayList<>();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        CountDownLatch releaseReaders = new CountDownLatch(1), readersIn = new CountDownLatch(2);
        SnapshotStore store = new SnapshotStore();
        try {
            Map<String, Integer> plain = new HashMap<>();
            plain.put("stock", 1);
            rows.add(row("plainStock", plain.get("stock"), "workerCreated", false));
            store.replace(Map.of("stock", 1));
            AtomicInteger readers = new AtomicInteger();
            for (int n = 0; n < 2; n++) start(owned, failure, () -> {
                try (var lease = store.read()) {
                    check(lease.snapshot().get("stock") == 1);
                    readers.incrementAndGet(); readersIn.countDown();
                    await(releaseReaders);
                }
            });
            await(readersIn);
            rows.add(row("heldReaders", readers.get(), "writerAcquired", store.tryReplace(Map.of("stock", 2))));
            releaseReaders.countDown();
            for (Thread thread : owned) joined(thread);
            AtomicBoolean readRefused = new AtomicBoolean(), writeRefused = new AtomicBoolean();
            try (var exclusive = store.write(Map.of("stock", 2))) {
                Thread contender = start(owned, failure, () -> {
                    readRefused.set(store.trySnapshot().isEmpty());
                    writeRefused.set(!store.tryReplace(Map.of("stock", 3)));
                });
                joined(contender);
            }
            try (var lease = store.read()) {
                boolean upgradeRefused = false;
                try { store.replace(Map.of("stock", 3)); }
                catch (IllegalStateException e) { upgradeRefused = true; }
                rows.add(row("stock", lease.snapshot().get("stock"), "unsafeUpgradeRefused", upgradeRefused,
                        "writerHeldReadRefused", readRefused.get(), "writerHeldWriteRefused", writeRefused.get()));
            }
            try (var lease = store.replaceAndDowngrade(Map.of("stock", 4))) {
                AtomicBoolean competing = new AtomicBoolean(true);
                Thread writer = start(owned, failure, () -> competing.set(store.tryReplace(Map.of("stock", 5))));
                joined(writer);
                rows.add(row("downgradedStock", lease.snapshot().get("stock"), "competingWriterAcquired", competing.get()));
            }
            store.replace(Map.of("stock", 6));
            Map<String, Integer> retained;
            try (var lease = store.read()) { retained = lease.snapshot(); }
            store.replace(Map.of("stock", 7));
            boolean immutable = false;
            try { retained.put("stock", 99); } catch (UnsupportedOperationException e) { immutable = true; }
            try (var lease = store.read()) {
                rows.add(row("retainedStock", retained.get("stock"), "currentStock", lease.snapshot().get("stock"),
                        "snapshotImmutable", immutable, "ownedThreadsStopped", owned.stream().noneMatch(Thread::isAlive)));
            }
            if (failure.get() != null) throw new IllegalStateException("worker failed", failure.get());
            return List.copyOf(rows);
        } finally { releaseReaders.countDown(); cleanup(owned); }
    }
    private interface Work { void run() throws Exception; }
    private static Thread start(List<Thread> owned, AtomicReference<Throwable> failure, Work work) {
        Thread thread = new Thread(() -> {
            try { work.run(); } catch (Throwable e) { failure.compareAndSet(null, e); }
        });
        owned.add(thread);
        thread.start();
        return thread;
    }
    private static void await(CountDownLatch latch) throws InterruptedException {
        if (!latch.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("latch deadline");
    }
    private static void joined(Thread thread) throws InterruptedException {
        thread.join(5000);
        if (thread.isAlive()) throw new IllegalStateException("join deadline");
    }
    private static void check(boolean value) {
        if (!value) throw new IllegalStateException("experiment invariant failed");
    }
    private static Map<String, Object> row(Object... pairs) {
        Map<String, Object> result = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return result;
    }
    /** Interrupt first; join all even if the coordinator was interrupted; then restore its flag. */
    private static void cleanup(List<Thread> owned) {
        boolean interrupted = Thread.interrupted();
        owned.forEach(Thread::interrupt);
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread thread : owned) {
            while (thread.isAlive() && System.nanoTime() < deadline) {
                try { thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime()))); }
                catch (InterruptedException e) { interrupted = true; }
            }
        }
        if (interrupted) Thread.currentThread().interrupt();
        if (owned.stream().anyMatch(Thread::isAlive)) throw new IllegalStateException("owned thread leaked");
    }
}
