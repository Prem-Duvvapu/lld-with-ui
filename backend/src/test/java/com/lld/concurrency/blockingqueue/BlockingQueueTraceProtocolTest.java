package com.lld.concurrency.blockingqueue;

import com.lld.concurrency.blockingqueue.model.BoundedBlockingQueue;
import com.lld.concurrency.blockingqueue.model.EventType;
import com.lld.concurrency.blockingqueue.model.TraceEvent;
import com.lld.concurrency.blockingqueue.model.TraceRecorder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.EnumSet;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Covers schedule-dependent narration with real queue operations, not fabricated events. */
class BlockingQueueTraceProtocolTest {

    @Test
    @Timeout(20)
    void controlledFullAndEmptyWaitsRecordAllEightEventTypesAndPreserveFifo() throws InterruptedException {
        CountDownLatch full = new CountDownLatch(1);
        CountDownLatch empty = new CountDownLatch(1);
        List<TraceEvent> trace = new CopyOnWriteArrayList<>();
        AtomicLong sequence = new AtomicLong();
        long started = System.nanoTime();
        TraceRecorder recorder = (type, item, size) -> {
            trace.add(new TraceEvent(sequence.incrementAndGet(), Instant.now(), System.nanoTime() - started,
                    Thread.currentThread().getName(), type, item, size, 1));
            // These callbacks hold the queue lock: signal only, never await or
            // invoke a complementary queue operation from inside the callback.
            if (type == EventType.ENQUEUE_BLOCKED) full.countDown();
            if (type == EventType.DEQUEUE_BLOCKED) empty.countDown();
        };
        BoundedBlockingQueue<String> queue = new BoundedBlockingQueue<>(1, recorder);
        AtomicReference<String> delivered = new AtomicReference<>();
        OwnedWorker producer = new OwnedWorker("trace-full-producer", () -> queue.put("B"));
        OwnedWorker consumer = new OwnedWorker("trace-empty-consumer", () -> delivered.set(queue.take()));
        List<OwnedWorker> workers = List.of(producer, consumer);
        try {
            workers.forEach(w -> w.thread.start());
            queue.put("A");
            producer.start.countDown();
            await(full, "producer did not enter the full-queue wait path");
            // size() acquires the same lock after the recorder callback, so this
            // observation cannot race the callback immediately preceding await().
            assertEquals(1, queue.size());
            assertEquals(1L, producer.finished.getCount(), "put must not finish before capacity is freed");
            assertEquals("A", queue.take());
            producer.joinSuccessfully();
            assertEquals(1, queue.size());
            assertEquals("B", queue.take());
            assertEquals(0, queue.size());

            consumer.start.countDown();
            await(empty, "consumer did not enter the empty-queue wait path");
            assertEquals(0, queue.size());
            assertEquals(1L, consumer.finished.getCount(), "take must not finish before an item is supplied");
            assertNull(delivered.get());
            queue.put(" C ");
            consumer.joinSuccessfully();
            assertEquals(" C ", delivered.get(), "deliver the actual item without rewriting its label");
            assertEquals(0, queue.size());

            assertTraceProtocol(trace);
            assertBefore(trace, EventType.ENQUEUE_BLOCKED, "B", EventType.DEQUEUE_SUCCESS, "A");
            assertBefore(trace, EventType.DEQUEUE_SUCCESS, "A", EventType.ENQUEUE_SUCCESS, "B");
            assertBefore(trace, EventType.DEQUEUE_BLOCKED, null, EventType.ENQUEUE_SUCCESS, " C ");
            assertBefore(trace, EventType.ENQUEUE_SUCCESS, " C ", EventType.DEQUEUE_SUCCESS, " C ");
        } finally {
            // Own every non-daemon thread even when an earlier assertion fails.
            workers.forEach(w -> w.thread.interrupt());
            boolean interrupted = Thread.interrupted();
            for (OwnedWorker worker : workers) {
                long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
                while (worker.thread.isAlive() && System.nanoTime() < deadline) {
                    try {
                        TimeUnit.NANOSECONDS.timedJoin(worker.thread, Math.max(1, deadline - System.nanoTime()));
                    } catch (InterruptedException e) {
                        interrupted = true;
                        worker.thread.interrupt();
                    }
                }
            }
            if (interrupted) Thread.currentThread().interrupt();
            for (OwnedWorker worker : workers) {
                assertFalse(worker.thread.isAlive(), worker.thread.getName() + " leaked after cleanup");
            }
        }
    }

    private static void assertTraceProtocol(List<TraceEvent> trace) {
        EnumSet<EventType> observed = EnumSet.noneOf(EventType.class);
        Deque<String> buffer = new ArrayDeque<>();
        long previousElapsed = -1;
        for (int i = 0; i < trace.size(); i++) {
            TraceEvent event = trace.get(i);
            observed.add(event.type());
            assertEquals(i + 1L, event.sequence(), "callback order must have no gaps or duplicates");
            assertNotNull(event.timestamp());
            assertTrue(event.elapsedNanos() >= previousElapsed, "monotonic elapsed time must follow callback order");
            previousElapsed = event.elapsedNanos();
            assertNotNull(event.threadName());
            assertEquals(1, event.capacity());
            assertTrue(event.queueSize() >= 0 && event.queueSize() <= event.capacity());
            switch (event.type()) {
                case ENQUEUE_SUCCESS -> {
                    assertTrue(buffer.isEmpty(), "a successful put must have capacity");
                    buffer.addLast(event.item());
                }
                case DEQUEUE_SUCCESS -> assertEquals(buffer.removeFirst(), event.item(), "actual FIFO item");
                case ENQUEUE_BLOCKED -> {
                    assertEquals(EventType.QUEUE_FULL, trace.get(i - 1).type());
                    assertEquals("trace-full-producer", event.threadName());
                    assertEquals("B", event.item());
                    assertEquals(1, buffer.size());
                }
                case DEQUEUE_BLOCKED -> {
                    assertEquals(EventType.QUEUE_EMPTY, trace.get(i - 1).type());
                    assertEquals("trace-empty-consumer", event.threadName());
                    assertNull(event.item());
                    assertTrue(buffer.isEmpty());
                }
                case QUEUE_FULL -> assertEquals(1, buffer.size());
                case QUEUE_EMPTY -> assertTrue(buffer.isEmpty());
                default -> { }
            }
            assertEquals(buffer.size(), event.queueSize(), "narrated occupancy must match actual successful operations");
        }
        assertEquals(EnumSet.allOf(EventType.class), observed, "both controlled real wait paths must be covered");
        for (EventType type : List.of(EventType.ENQUEUE_ATTEMPT, EventType.ENQUEUE_SUCCESS)) {
            assertEquals(List.of("A", "B", " C "), items(trace, type), "exactly one " + type + " per supplied item");
        }
        assertEquals(3L, trace.stream().filter(e -> e.type() == EventType.DEQUEUE_ATTEMPT).count());
        assertEquals(List.of("A", "B", " C "), items(trace, EventType.DEQUEUE_SUCCESS));
        assertTrue(buffer.isEmpty());
    }

    private static List<String> items(List<TraceEvent> trace, EventType type) {
        return trace.stream().filter(e -> e.type() == type).map(TraceEvent::item).toList();
    }

    private static void assertBefore(List<TraceEvent> trace, EventType first, String firstItem,
                                     EventType second, String secondItem) {
        long firstSequence = trace.stream().filter(e -> e.type() == first && java.util.Objects.equals(firstItem, e.item()))
                .findFirst().orElseThrow().sequence();
        long secondSequence = trace.stream().filter(e -> e.type() == second && java.util.Objects.equals(secondItem, e.item()))
                .findFirst().orElseThrow().sequence();
        assertTrue(firstSequence < secondSequence, first + " must precede " + second);
    }

    private static void await(CountDownLatch latch, String failure) throws InterruptedException {
        assertTrue(latch.await(3, TimeUnit.SECONDS), failure);
    }

    @FunctionalInterface
    private interface InterruptibleAction {
        void run() throws InterruptedException;
    }

    private static final class OwnedWorker {
        private final CountDownLatch start = new CountDownLatch(1);
        private final CountDownLatch finished = new CountDownLatch(1);
        private final AtomicReference<Throwable> failure = new AtomicReference<>();
        private final Thread thread;

        private OwnedWorker(String name, InterruptibleAction action) {
            thread = new Thread(() -> {
                try {
                    start.await();
                    action.run();
                } catch (Throwable e) {
                    failure.set(e);
                    if (e instanceof InterruptedException) Thread.currentThread().interrupt();
                } finally {
                    finished.countDown();
                }
            }, name);
            thread.setDaemon(false);
        }

        private void joinSuccessfully() throws InterruptedException {
            thread.join(3_000);
            assertFalse(thread.isAlive(), thread.getName() + " did not finish after its complementary operation");
            assertNull(failure.get(), () -> thread.getName() + " failed: " + failure.get());
            assertEquals(0L, finished.getCount());
        }
    }
}
