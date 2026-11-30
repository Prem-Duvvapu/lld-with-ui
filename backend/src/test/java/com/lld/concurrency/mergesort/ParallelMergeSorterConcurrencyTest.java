package com.lld.concurrency.mergesort;

import com.lld.concurrency.mergesort.exception.RunExecutionException;
import com.lld.concurrency.mergesort.model.EventType;
import com.lld.concurrency.mergesort.model.ParallelMergeSorter;
import com.lld.concurrency.mergesort.model.TraceEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ForkJoinWorkerThread;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Coordinates real recorder callbacks after the root forks its right task. Both
 * workers must reach the rendezvous before either continues, so the parallelism
 * proof does not depend on a short task happening to be stolen before it finishes.
 */
class ParallelMergeSorterConcurrencyTest {

    private static final int ARRAY_SIZE = 512;
    private static final int SEQUENTIAL_THRESHOLD = 4;
    private static final int PARALLELISM = 8;

    @Test
    @Timeout(30)
    void parallelSortUsesMoreThanOneRealThread() throws InterruptedException {
        for (int iteration = 0; iteration < 5; iteration++) {
            assertParallelSort(iteration, PARALLELISM);
        }
    }

    @Test
    @Timeout(15)
    void singleWorkerFailsTheRendezvousAndTerminates() {
        RunExecutionException failure = assertThrows(RunExecutionException.class,
                () -> assertParallelSort(0, 1));
        assertThat(failure).hasRootCauseInstanceOf(AssertionError.class)
                .hasStackTraceContaining("root and forked right task must rendezvous");
    }

    private void assertParallelSort(int iteration, int parallelism) throws InterruptedException {
        Random random = new Random(iteration * 31L + 7);
        int[] input = random.ints(ARRAY_SIZE, -5000, 5000).toArray();
        int[] original = input.clone();
        int[] expected = input.clone();
        Arrays.sort(expected);

        List<TraceEvent> trace = new ArrayList<>();
        AtomicLong sequence = new AtomicLong(0);
        long start = System.nanoTime();
        CountDownLatch participants = new CountDownLatch(2);
        AtomicReference<ForkJoinWorkerThread> rootWorker = new AtomicReference<>();
        AtomicReference<ForkJoinWorkerThread> rightWorker = new AtomicReference<>();

        ParallelMergeSorter sorter = new ParallelMergeSorter(parallelism, SEQUENTIAL_THRESHOLD,
                (type, lo, hi, mid, position, value, sourceSide) -> {
                    synchronized (trace) {
                        trace.add(new TraceEvent(
                                sequence.incrementAndGet(),
                                java.time.Instant.now(),
                                System.nanoTime() - start,
                                Thread.currentThread().getName(),
                                type, lo, hi, mid, position, value, sourceSide));
                    }

                    boolean rootFork = type == EventType.FORK_RIGHT && lo == 0 && hi == ARRAY_SIZE - 1;
                    boolean rightPartition = type == EventType.PARTITION
                            && lo == ARRAY_SIZE / 2 && hi == ARRAY_SIZE - 1;
                    if (rootFork || rightPartition) {
                        (rootFork ? rootWorker : rightWorker).set(
                                assertInstanceOf(ForkJoinWorkerThread.class, Thread.currentThread()));
                        participants.countDown();
                        // right.fork() precedes FORK_RIGHT: either callback may arrive first.
                        // Never wait while holding trace's monitor; the other worker must record too.
                        try {
                            assertTrue(participants.await(5, TimeUnit.SECONDS),
                                    "root and forked right task must rendezvous on distinct workers");
                        } catch (InterruptedException e) {
                            Thread.currentThread().interrupt();
                            throw new AssertionError("worker rendezvous interrupted", e);
                        }
                    }
                });

        try {
            int[] actual = sorter.sort(input);

            assertArrayEquals(expected, actual, "iteration " + iteration + ": sorted output must match reference");
            assertArrayEquals(original, input, "sort must leave its input unchanged");
            assertNotSame(rootWorker.get(), rightWorker.get(), "forked work must run on a distinct JVM worker");
            assertSame(rootWorker.get().getPool(), rightWorker.get().getPool(),
                    "both callbacks must come from the sorter's own pool");
            assertTrue(trace.stream().anyMatch(event -> event.type() == EventType.FORK_RIGHT
                    && event.lo() == 0 && event.hi() == ARRAY_SIZE - 1), "root must really fork");
            assertTrue(trace.stream().anyMatch(event -> event.type() == EventType.MERGE_COMPLETE
                    && event.lo() == ARRAY_SIZE / 2 && event.hi() == ARRAY_SIZE - 1
                    && event.threadName().equals(rightWorker.get().getName())),
                    "the second worker must complete the forked right sort");

            Set<String> distinctThreads = trace.stream()
                    .map(TraceEvent::threadName)
                    .collect(Collectors.toSet());
            assertTrue(distinctThreads.size() > 1,
                    "iteration " + iteration + ": expected more than one real worker thread to participate, "
                            + "got only " + distinctThreads);
        } finally {
            // Release either callback even if sorting or an assertion failed, then bound pool cleanup.
            participants.countDown();
            participants.countDown();
            ForkJoinWorkerThread worker = rootWorker.get() != null ? rootWorker.get() : rightWorker.get();
            if (worker != null) {
                assertTrue(worker.getPool().awaitTermination(5, TimeUnit.SECONDS),
                        "sort workers must terminate after success or recorder failure");
            }
        }
    }

    @Test
    @Timeout(15)
    void forkRightEventsAreRecordedWhenTaskExceedsThreshold() {
        Random random = new Random(42);
        int[] input = random.ints(ARRAY_SIZE, 0, 1000).toArray();

        List<TraceEvent> trace = new ArrayList<>();
        AtomicLong sequence = new AtomicLong(0);
        long start = System.nanoTime();

        ParallelMergeSorter sorter = new ParallelMergeSorter(PARALLELISM, SEQUENTIAL_THRESHOLD,
                (type, lo, hi, mid, position, value, sourceSide) -> {
                    synchronized (trace) {
                        trace.add(new TraceEvent(
                                sequence.incrementAndGet(),
                                java.time.Instant.now(),
                                System.nanoTime() - start,
                                Thread.currentThread().getName(),
                                type, lo, hi, mid, position, value, sourceSide));
                    }
                });

        sorter.sort(input);

        long forkEvents = trace.stream()
                .filter(e -> e.type() == com.lld.concurrency.mergesort.model.EventType.FORK_RIGHT)
                .count();
        assertTrue(forkEvents > 0, "expected at least one FORK_RIGHT event for a " + ARRAY_SIZE
                + "-element array with sequentialThreshold=" + SEQUENTIAL_THRESHOLD);
    }
}
