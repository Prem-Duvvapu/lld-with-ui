package com.lld.threadpool.model;

import com.lld.threadpool.strategy.AbortPolicy;
import org.junit.jupiter.api.Test;
import java.lang.reflect.Field;
import java.util.Set;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;

class ZeroCorePoolTest {
    @Test void firstQueuedSubmissionStartsAWorkerWithoutAnotherArrival() throws Exception {
        CustomThreadPool pool = new CustomThreadPool("zero-core", 0, 1, 2, 1000, AbortPolicy.INSTANCE);
        CountDownLatch started = new CountDownLatch(1), release = new CountDownLatch(1);
        List<Thread> owned = List.of();
        try {
            assertEquals(SubmitOutcome.ACCEPTED, pool.submit("only-task", () -> {
                started.countDown();
                try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }).outcome());
            owned = threads(pool);
            // Structural liveness proof: an admitted queue cannot be left with zero consumers.
            assertEquals(1, pool.getCurrentWorkerCount(), "accepted first task must have a consumer");
            assertTrue(started.await(3, TimeUnit.SECONDS));
            pool.shutdown();
            release.countDown();
            assertTrue(pool.awaitTermination(3000));
            assertEquals(1, pool.getCompletedCount());
        } finally {
            release.countDown(); pool.shutdownNow();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
        }
    }
    @Test void submissionAtNormalIdleRetirementStillHasAConsumer() throws Exception {
        CountDownLatch retiring = new CountDownLatch(1), allowExit = new CountDownLatch(1);
        java.util.Set<Thread> owned = java.util.concurrent.ConcurrentHashMap.newKeySet();
        CustomThreadPool pool = new CustomThreadPool("retire", 0, 1, 2, 1, AbortPolicy.INSTANCE) {
            @Override void runTask(PoolTask task, Worker worker) {
                owned.add(Thread.currentThread()); super.runTask(task, worker);
            }
            @Override PoolTask takeTask(Worker worker) {
                PoolTask result = super.takeTask(worker);
                if (result == null && !isShuttingDown()) {
                    retiring.countDown();
                    try { allowExit.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                }
                return result;
            }
        };
        CountDownLatch nextStarted = new CountDownLatch(1), release = new CountDownLatch(1);
        try {
            pool.submit("first", () -> {});
            assertTrue(retiring.await(3, TimeUnit.SECONDS), "observe actual idle retirement boundary");
            pool.submit("next", () -> {
                nextStarted.countDown();
                try { release.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
            assertEquals(1, pool.getCurrentWorkerCount(), "old worker remains tracked until its callback");
            assertEquals(1, pool.getQueueSize());
            pool.shutdown();
            assertFalse(pool.awaitTermination(0));
            allowExit.countDown();
            assertTrue(nextStarted.await(3, TimeUnit.SECONDS), "normal retirement must leave a queue consumer");
            release.countDown();
            assertTrue(pool.awaitTermination(3000));
        } finally {
            allowExit.countDown(); release.countDown(); pool.shutdownNow();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
        }
    }
    @Test void shutdownOwnsAPausedRetiringWorkerUntilItsFinalCallback() throws Exception {
        CountDownLatch retiring = new CountDownLatch(1), allowExit = new CountDownLatch(1), interrupted = new CountDownLatch(1);
        java.util.concurrent.atomic.AtomicInteger callbacks = new java.util.concurrent.atomic.AtomicInteger();
        java.util.Set<Thread> owned = java.util.concurrent.ConcurrentHashMap.newKeySet();
        CustomThreadPool pool = new CustomThreadPool("retire-shutdown", 0, 1, 2, 1, AbortPolicy.INSTANCE) {
            @Override void runTask(PoolTask task, Worker worker) { owned.add(Thread.currentThread()); super.runTask(task, worker); }
            @Override PoolTask takeTask(Worker worker) {
                PoolTask result = super.takeTask(worker);
                if (result == null && !isShuttingDown()) {
                    retiring.countDown();
                    boolean restore = false;
                    while (allowExit.getCount() != 0) {
                        try { allowExit.await(); }
                        catch (InterruptedException e) { interrupted.countDown(); restore = true; }
                    }
                    if (restore) Thread.currentThread().interrupt();
                }
                return result;
            }
            @Override void workerTerminated(Worker worker) { callbacks.incrementAndGet(); super.workerTerminated(worker); }
        };
        try {
            pool.submit("first", () -> {});
            assertTrue(retiring.await(3, TimeUnit.SECONDS));
            // The old worker is paused outside the pool lock, still owned and not at its final callback.
            pool.shutdownNow();
            assertFalse(pool.isTerminated(), "owned retiring thread is still alive");
            assertFalse(pool.awaitTermination(0));
            assertTrue(interrupted.await(3, TimeUnit.SECONDS), "shutdownNow must still reach the retiring handle");
            assertEquals(1, pool.getCurrentWorkerCount()); assertEquals(0, callbacks.get());
            allowExit.countDown();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
            assertTrue(pool.awaitTermination(100)); assertTrue(pool.isTerminated());
            assertEquals(1, callbacks.get()); assertEquals(0, pool.getCurrentWorkerCount());
        } finally {
            allowExit.countDown(); pool.shutdownNow();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
        }
    }
    @Test void uncheckedFailureAfterRetirementDecisionDoesNotAutomaticallyReplaceWorker() throws Exception {
        CountDownLatch retiring = new CountDownLatch(1), allowFailure = new CountDownLatch(1);
        java.util.concurrent.atomic.AtomicReference<Thread> owned = new java.util.concurrent.atomic.AtomicReference<>();
        java.util.concurrent.atomic.AtomicReference<Throwable> uncaught = new java.util.concurrent.atomic.AtomicReference<>();
        IllegalStateException failure = new IllegalStateException("failure after idle decision");
        CustomThreadPool pool = new CustomThreadPool("retire-failure", 0, 1, 2, 1, AbortPolicy.INSTANCE) {
            @Override void runTask(PoolTask task, Worker worker) {
                Thread thread = Thread.currentThread(); owned.set(thread);
                thread.setUncaughtExceptionHandler((_thread, cause) -> uncaught.set(cause));
                super.runTask(task, worker);
            }
            @Override PoolTask takeTask(Worker worker) {
                PoolTask result = super.takeTask(worker);
                if (result == null && !isShuttingDown()) {
                    retiring.countDown();
                    try { allowFailure.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                    throw failure;
                }
                return result;
            }
        };
        java.util.concurrent.atomic.AtomicInteger pendingRuns = new java.util.concurrent.atomic.AtomicInteger();
        try {
            pool.submit("first", () -> {}); assertTrue(retiring.await(3, TimeUnit.SECONDS));
            SubmitResult next = pool.submit("pending", pendingRuns::incrementAndGet);
            allowFailure.countDown(); owned.get().join(3000); assertFalse(owned.get().isAlive());
            assertSame(failure, uncaught.get()); assertEquals(0, pool.getCurrentWorkerCount());
            assertEquals(1, pool.getQueueSize()); assertEquals(0, pendingRuns.get());
            pool.shutdown(); assertFalse(pool.awaitTermination(0));
            List<PoolTask> drained = pool.shutdownNow(); assertEquals(1, drained.size());
            assertEquals(next.taskId(), drained.get(0).getId()); assertEquals(TaskStatus.REJECTED, drained.get(0).getStatus());
            assertTrue(pool.awaitTermination(100)); assertEquals(1, pool.getCompletedCount());
        } finally {
            allowFailure.countDown(); pool.shutdownNow();
            if (owned.get() != null) { owned.get().join(3000); assertFalse(owned.get().isAlive()); }
        }
    }
    private static List<Thread> threads(CustomThreadPool pool) throws Exception {
        Field field = CustomThreadPool.class.getDeclaredField("workers"); field.setAccessible(true);
        @SuppressWarnings("unchecked") Set<Worker> workers = (Set<Worker>) field.get(pool);
        return workers.stream().map(Worker::getThread).toList();
    }
}
