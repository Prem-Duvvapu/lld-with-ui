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
    public static List<Thread> threads(CustomThreadPool pool) throws Exception {
        Field field = CustomThreadPool.class.getDeclaredField("workers"); field.setAccessible(true);
        @SuppressWarnings("unchecked") Set<Worker> workers = (Set<Worker>) field.get(pool);
        return workers.stream().map(Worker::getThread).toList();
    }
}
