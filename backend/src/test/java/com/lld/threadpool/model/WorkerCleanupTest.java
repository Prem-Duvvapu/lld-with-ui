package com.lld.threadpool.model;

import com.lld.threadpool.exception.PoolShutdownException;
import com.lld.threadpool.strategy.AbortPolicy;
import com.lld.threadpool.strategy.CallerRunsPolicy;
import com.lld.threadpool.strategy.RejectionPolicy;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class WorkerCleanupTest {
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void failedFirstTaskPropagatesAndGracefulShutdownTerminatesExactlyOnce(boolean error) throws Exception {
        Throwable failure = failure(error);
        try (TrackedPool pool = new TrackedPool(1, 0, AbortPolicy.INSTANCE)) {
            Gate task = pool.gate(failure);
            assertEquals(SubmitOutcome.ACCEPTED, pool.submit("failed", task).outcome());
            task.awaitStarted();
            pool.shutdown();
            assertFalse(pool.isTerminated());
            assertEquals(0, pool.getCompletedCount());
            task.release();
            Run run = pool.joinTask("failed");
            assertSame(failure, pool.uncaught.get(run.thread()));
            assertEquals(TaskStatus.COMPLETED, run.task().getStatus(), "execution ended, not a success assertion");
            assertEquals(1, pool.getCompletedCount());
            assertEquals(1, pool.getSubmittedCount());
            assertEquals(0, pool.getRejectedCount());
            assertEquals(0, pool.getCurrentWorkerCount());
            assertTrue(pool.awaitTermination(100));
            assertTrue(pool.isTerminated());
            assertThrows(PoolShutdownException.class, () -> pool.submit(() -> {}));
            pool.shutdown();
            assertTrue(pool.shutdownNow().isEmpty());
            assertEquals(1, pool.terminationCalls.get());
            assertEquals(0, pool.getCurrentWorkerCount());
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void immediateShutdownRejectsOnlyQueuedTasksAndCountsThrowingRunningAttemptOnce(boolean error) throws Exception {
        Throwable failure = failure(error);
        try (TrackedPool pool = new TrackedPool(1, 2, AbortPolicy.INSTANCE)) {
            Gate running = pool.gate(failure);
            pool.submit("failed", running);
            running.awaitStarted();
            AtomicInteger queuedRuns = new AtomicInteger();
            pool.submit("queued1", queuedRuns::incrementAndGet);
            pool.submit("queued2", queuedRuns::incrementAndGet);
            List<PoolTask> drained = pool.shutdownNow();
            assertEquals(List.of("queued1", "queued2"), drained.stream().map(PoolTask::getName).toList());
            drained.forEach(task -> assertEquals(TaskStatus.REJECTED, task.getStatus()));
            Run run = pool.joinTask("failed");
            assertSame(failure, pool.uncaught.get(run.thread()));
            assertTrue(running.interrupted.get());
            assertEquals(TaskStatus.COMPLETED, run.task().getStatus());
            assertEquals(0, queuedRuns.get());
            assertEquals(3, pool.getSubmittedCount());
            assertEquals(1, pool.getCompletedCount());
            assertEquals(2, pool.getRejectedCount());
            assertEquals(0, pool.getQueueSize());
            assertEquals(0, pool.getCurrentWorkerCount());
            assertTrue(pool.awaitTermination(100));
            pool.shutdownNow();
            pool.shutdown();
            assertEquals(2, pool.getRejectedCount());
            assertEquals(1, pool.terminationCalls.get());
        }
    }

    @Test
    void survivingWorkerDrainsQueueIncludingAQueuedFailureDuringGracefulShutdown() throws Exception {
        Throwable firstFailure = failure(false);
        Throwable queuedFailure = failure(true);
        try (TrackedPool pool = new TrackedPool(2, 2, AbortPolicy.INSTANCE)) {
            Gate first = pool.gate(firstFailure);
            Gate survivor = pool.gate(null);
            pool.submit("first", first);
            pool.submit("survivor", survivor);
            first.awaitStarted();
            survivor.awaitStarted();
            AtomicInteger queuedSuccess = new AtomicInteger();
            pool.submit("queued-success", queuedSuccess::incrementAndGet);
            pool.submit("queued-failure", () -> rethrow(queuedFailure));
            pool.shutdown();
            first.release();
            Run firstRun = pool.joinTask("first");
            assertSame(firstFailure, pool.uncaught.get(firstRun.thread()));
            assertEquals(1, pool.getCurrentWorkerCount());
            assertEquals(2, pool.getQueueSize());
            assertFalse(pool.awaitTermination(0));
            survivor.release();
            Run survivorRun = pool.joinTask("survivor");
            assertSame(queuedFailure, pool.uncaught.get(survivorRun.thread()));
            Run queuedRun = pool.runs.get("queued-failure");
            assertSame(survivorRun.thread(), queuedRun.thread());
            assertEquals(TaskStatus.COMPLETED, queuedRun.task().getStatus());
            assertEquals(1, queuedSuccess.get());
            assertEquals(4, pool.getSubmittedCount());
            assertEquals(4, pool.getCompletedCount());
            assertEquals(0, pool.getRejectedCount());
            assertEquals(0, pool.getQueueSize());
            assertEquals(0, pool.getCurrentWorkerCount());
            assertEquals(2, pool.terminationCalls.get());
            assertTrue(pool.awaitTermination(100));
        }
    }

    @Test
    void lastWorkerFailureDoesNotClaimGracefulTerminationOrDiscardQueuedTask() throws Exception {
        try (TrackedPool pool = new TrackedPool(1, 1, AbortPolicy.INSTANCE)) {
            Gate failed = pool.gate(failure(false));
            pool.submit("failed", failed);
            failed.awaitStarted();
            AtomicInteger queuedRuns = new AtomicInteger();
            SubmitResult queued = pool.submit("pending", queuedRuns::incrementAndGet);
            pool.shutdown();
            failed.release();
            pool.joinTask("failed");
            assertEquals(0, pool.getCurrentWorkerCount());
            assertEquals(1, pool.getQueueSize());
            assertEquals(1, pool.getCompletedCount());
            assertEquals(0, pool.getRejectedCount());
            assertFalse(pool.isTerminated(), "pending admitted work has not drained");
            assertFalse(pool.awaitTermination(0));
            pool.shutdown();
            assertFalse(pool.isTerminated(), "repeated shutdown must not hide pending work");
            List<PoolTask> drained = pool.shutdownNow();
            assertEquals(1, drained.size());
            assertEquals(queued.taskId(), drained.get(0).getId());
            assertEquals(TaskStatus.REJECTED, drained.get(0).getStatus());
            assertEquals(0, queuedRuns.get());
            assertEquals(1, pool.getRejectedCount());
            assertEquals(1, pool.getCompletedCount());
            assertEquals(1, pool.terminationCalls.get());
            assertTrue(pool.awaitTermination(100));
            assertTrue(pool.isTerminated(), "explicit drain completes previously pending shutdown");
        }
    }

    @Test
    void failedWorkerLeavesCapacityForALaterExplicitSubmissionWithoutAutomaticReplacement() throws Exception {
        try (TrackedPool pool = new TrackedPool(1, 0, AbortPolicy.INSTANCE)) {
            Gate failed = pool.gate(failure(false));
            pool.submit("failed", failed);
            failed.awaitStarted();
            failed.release();
            Run old = pool.joinTask("failed");
            assertEquals(0, pool.getCurrentWorkerCount());
            assertFalse(pool.isShuttingDown());
            assertFalse(pool.isTerminated());
            assertEquals(1, pool.threads.size());
            Gate next = pool.gate(null);
            pool.submit("next", next);
            next.awaitStarted();
            assertNotSame(old.thread(), pool.runs.get("next").thread());
            pool.shutdown();
            next.release();
            Run success = pool.joinTask("next");
            assertNull(pool.uncaught.get(success.thread()));
            assertEquals(2, pool.getCompletedCount());
            assertEquals(2, pool.terminationCalls.get());
            assertTrue(pool.awaitTermination(100));
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void callerRunFailurePropagatesOnCallerAndCountsOneFinishedAttempt(boolean error) throws Exception {
        Throwable failure = failure(error);
        try (TrackedPool pool = new TrackedPool(1, 0, CallerRunsPolicy.INSTANCE)) {
            Gate occupied = pool.gate(null);
            pool.submit("occupied", occupied);
            occupied.awaitStarted();
            Thread caller = Thread.currentThread();
            AtomicReference<Thread> executedOn = new AtomicReference<>();
            Throwable actual = assertThrows(failure.getClass(), () -> pool.submit("caller-failure", () -> {
                executedOn.set(Thread.currentThread());
                rethrow(failure);
            }));
            assertSame(failure, actual);
            assertSame(caller, executedOn.get());
            assertEquals(1, pool.getCallerRunCount());
            assertEquals(1, pool.getCompletedCount());
            assertEquals(1, pool.getCurrentWorkerCount());
            assertEquals(0, pool.terminationCalls.get());
            assertEquals(SubmitOutcome.RAN_ON_CALLER, pool.submit("caller-success", () -> {}).outcome());
            assertEquals(2, pool.getCallerRunCount());
            assertEquals(2, pool.getCompletedCount());
            assertEquals(3, pool.getSubmittedCount());
            assertEquals(0, pool.getRejectedCount());
            pool.shutdown();
            occupied.release();
            pool.joinTask("occupied");
            assertEquals(3, pool.getCompletedCount());
            assertEquals(1, pool.terminationCalls.get());
            assertTrue(pool.awaitTermination(100));
        }
    }

    @Test
    void uncheckedFailureFromTakeTaskAlsoRunsTerminationCleanup() throws Exception {
        try (TrackedPool pool = new TrackedPool(1, 0, AbortPolicy.INSTANCE)) {
            Gate first = pool.gate(null);
            pool.submit("first", first);
            first.awaitStarted();
            Throwable failure = failure(true);
            pool.takeFailure = failure;
            first.release();
            Run run = pool.joinTask("first");
            assertSame(failure, pool.uncaught.get(run.thread()));
            assertEquals(1, pool.getCompletedCount());
            assertEquals(0, pool.getCurrentWorkerCount());
            assertEquals(1, pool.terminationCalls.get());
            pool.shutdown();
            assertTrue(pool.awaitTermination(100));
        }
    }

    private static Throwable failure(boolean error) {
        return error ? new AssertionError("task failed") : new IllegalArgumentException("task failed");
    }

    private static void rethrow(Throwable failure) {
        if (failure instanceof Error e) throw e;
        if (failure instanceof RuntimeException e) throw e;
    }

    private record Run(PoolTask task, Thread thread) {}

    private static final class Gate implements Runnable {
        private final CountDownLatch started = new CountDownLatch(1);
        private final CountDownLatch release = new CountDownLatch(1);
        private final AtomicReference<Boolean> interrupted = new AtomicReference<>(false);
        private final Throwable failure;
        Gate(Throwable failure) { this.failure = failure; }
        void awaitStarted() throws InterruptedException { assertTrue(started.await(3, TimeUnit.SECONDS)); }
        void release() { release.countDown(); }
        @Override public void run() {
            started.countDown();
            try {
                release.await();
            } catch (InterruptedException e) {
                interrupted.set(true);
                Thread.currentThread().interrupt();
            }
            rethrow(failure);
        }
    }

    private static final class TrackedPool extends CustomThreadPool implements AutoCloseable {
        private final Map<String, Run> runs = new ConcurrentHashMap<>();
        private final Set<Thread> threads = ConcurrentHashMap.newKeySet();
        private final Map<Thread, Throwable> uncaught = new ConcurrentHashMap<>();
        private final AtomicInteger terminationCalls = new AtomicInteger();
        private final List<Gate> gates = new ArrayList<>();
        private volatile Throwable takeFailure;

        TrackedPool(int size, int capacity, RejectionPolicy policy) {
            super("cleanup-test", size, size, capacity, 1000, policy);
        }
        Gate gate(Throwable failure) {
            Gate gate = new Gate(failure);
            gates.add(gate);
            return gate;
        }
        @Override void runTask(PoolTask task, Worker worker) {
            Thread thread = Thread.currentThread();
            threads.add(thread);
            thread.setUncaughtExceptionHandler((failed, error) -> uncaught.put(failed, error));
            runs.put(task.getName(), new Run(task, thread));
            super.runTask(task, worker);
        }
        @Override PoolTask takeTask(Worker worker) {
            if (takeFailure != null) rethrow(takeFailure);
            return super.takeTask(worker);
        }
        @Override void workerTerminated(Worker worker) {
            terminationCalls.incrementAndGet();
            super.workerTerminated(worker);
        }
        Run joinTask(String name) throws InterruptedException {
            Run run = runs.get(name);
            assertNotNull(run, "task must start before joining its worker");
            run.thread().join(3000);
            assertFalse(run.thread().isAlive(), "owned worker must terminate");
            return run;
        }
        @Override public void close() throws InterruptedException {
            shutdownNow();
            gates.forEach(Gate::release);
            for (Thread thread : threads) thread.join(3000);
            for (Thread thread : threads) assertFalse(thread.isAlive(), "owned worker leaked");
        }
    }
}
