package com.lld.learning.examples.threadpoolpattern;

import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public final class ThreadPoolPatternExperiment {
    private ThreadPoolPatternExperiment() {}
    public static List<Map<String, Object>> run() throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        AtomicInteger plain = new AtomicInteger();
        Runnable direct = plain::incrementAndGet;
        direct.run(); direct.run();
        rows.add(row("plainCompleted", plain.get(), "workerCreated", false));
        OwnedPool pool = new OwnedPool(2, 1);
        OwnedPool failurePool = new OwnedPool(1, 1);
        CountDownLatch entered = new CountDownLatch(2), release = new CountDownLatch(1);
        Set<Thread> workers = ConcurrentHashMap.newKeySet();
        AtomicInteger completed = new AtomicInteger();
        AtomicBoolean reused = new AtomicBoolean();
        try {
            Runnable held = () -> {
                workers.add(Thread.currentThread()); entered.countDown();
                try {
                    if (!release.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("task deadline");
                    completed.incrementAndGet();
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new CompletionException(e); }
            };
            Future<?> a = pool.submit(held), b = pool.submit(held);
            check(entered.await(5, TimeUnit.SECONDS));
            rows.add(row("distinctWorkers", workers.size(), "completed", completed.get(), "heldTasks", 2));
            Future<?> c = pool.submit(() -> {
                reused.set(workers.contains(Thread.currentThread())); completed.incrementAndGet();
            });
            boolean refused = rejected(pool);
            rows.add(row("queued", pool.queued(), "saturatedRefused", refused, "completed", completed.get()));
            pool.shutdown();
            boolean afterShutdown = rejected(pool);
            release.countDown();
            a.get(5, TimeUnit.SECONDS); b.get(5, TimeUnit.SECONDS); c.get(5, TimeUnit.SECONDS);
            check(pool.awaitTermination(5, TimeUnit.SECONDS)); pool.close();
            rows.add(row("completed", completed.get(), "queuedTaskReusedWorker", reused.get(),
                    "shutdownRefused", afterShutdown, "stopped", pool.stopped()));

            AtomicReference<Thread> failedWorker = new AtomicReference<>();
            Future<?> broken = failurePool.submit(() -> {
                failedWorker.set(Thread.currentThread()); throw new IllegalArgumentException("bad task");
            });
            boolean reported = false;
            try { broken.get(5, TimeUnit.SECONDS); }
            catch (ExecutionException e) { reported = e.getCause() instanceof IllegalArgumentException; }
            AtomicBoolean survived = new AtomicBoolean();
            failurePool.submit(() -> survived.set(failedWorker.get() == Thread.currentThread())).get(5, TimeUnit.SECONDS);
            failurePool.close();
            rows.add(row("failureReported", reported, "sameWorkerContinued", survived.get(),
                    "ownedThreadsStopped", pool.stopped() && failurePool.stopped()));
            check(refused && afterShutdown && reported && survived.get());
            return List.copyOf(rows);
        } finally {
            release.countDown();
            try { pool.close(); } finally { failurePool.close(); }
        }
    }
    private static boolean rejected(OwnedPool pool) {
        try { pool.submit(() -> {}); return false; }
        catch (RejectedExecutionException e) { return true; }
    }
    private static void check(boolean ok) { if (!ok) throw new IllegalStateException("experiment invariant failed"); }
    private static Map<String, Object> row(Object... pairs) {
        Map<String, Object> result = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return result;
    }
}
