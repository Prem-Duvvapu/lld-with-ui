package com.lld.learning.examples.producerconsumer;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public final class ProducerConsumerExperiment {
    private ProducerConsumerExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        List<Thread> owned = new ArrayList<>();
        AtomicReference<Throwable> failure = new AtomicReference<>();
        CountDownLatch finishFirst = new CountDownLatch(1);
        BoundedChannel<String> queue = new BoundedChannel<>(1);
        BoundedChannel<String> cancelledQueue = new BoundedChannel<>(1);
        try {
            ArrayDeque<String> plain = new ArrayDeque<>();
            plain.addLast("local");
            rows.add(row("plainRemoved", plain.removeFirst(), "plainSize", plain.size()));
            queue.put("A", 0, TimeUnit.SECONDS);
            AtomicBoolean inserted = new AtomicBoolean();
            Thread producer = start(owned, failure, () -> {
                queue.put("B", 5, TimeUnit.SECONDS); inserted.set(true);
            });
            queue.awaitBlocked(true);
            rows.add(row("size", queue.size(), "producerCompleted", inserted.get(), "backpressure", true));
            String first = queue.take(0, TimeUnit.SECONDS);
            joined(producer); check(inserted.get());
            rows.add(row("firstRemoved", first, "size", queue.size(), "producerCompleted", inserted.get()));

            List<String> completed = Collections.synchronizedList(new ArrayList<>());
            AtomicReference<String> b = new AtomicReference<>();
            CountDownLatch removedB = new CountDownLatch(1);
            Thread consumerB = start(owned, failure, () -> {
                b.set(queue.take(5, TimeUnit.SECONDS)); removedB.countDown();
                await(finishFirst); completed.add(b.get());
            });
            await(removedB);
            queue.put("C", 0, TimeUnit.SECONDS);
            AtomicReference<String> c = new AtomicReference<>();
            Thread consumerC = start(owned, failure, () -> {
                c.set(queue.take(5, TimeUnit.SECONDS)); completed.add(c.get());
            });
            joined(consumerC); finishFirst.countDown(); joined(consumerB);
            rows.add(row("dequeueOrder", b.get() + "," + c.get(),
                    "completionOrder", String.join(",", completed), "size", queue.size()));

            AtomicBoolean interrupted = new AtomicBoolean();
            Thread consumer = start(owned, failure, () -> {
                try { cancelledQueue.take(5, TimeUnit.SECONDS); }
                catch (InterruptedException e) { interrupted.set(true); Thread.currentThread().interrupt(); }
            });
            cancelledQueue.awaitBlocked(false); consumer.interrupt(); joined(consumer);
            queue.close();
            boolean refused = false;
            try { queue.put("D", 0, TimeUnit.SECONDS); }
            catch (IllegalStateException e) { refused = true; }
            rows.add(row("closedDrained", queue.take(0, TimeUnit.SECONDS) == null, "putRefused", refused,
                    "interrupted", interrupted.get(), "ownedThreadsStopped", owned.stream().noneMatch(Thread::isAlive)));
            check(interrupted.get() && refused);
            if (failure.get() != null) throw new IllegalStateException("worker failed", failure.get());
            return List.copyOf(rows);
        } finally {
            finishFirst.countDown(); queue.close(); cancelledQueue.close(); cleanup(owned);
        }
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
