package com.lld.learning.examples.parallelism;

import java.util.Objects;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

/** One sequential worker or two real workers held at an explicit completion gate. */
public final class WorkComparison {
    private WorkComparison() {}
    public static WorkReport sequential(TaskPlan plan) throws InterruptedException { return execute(plan, false); }
    public static WorkReport overlapping(TaskPlan plan) throws InterruptedException { return execute(plan, true); }
    private static WorkReport execute(TaskPlan plan, boolean overlap) throws InterruptedException {
        Objects.requireNonNull(plan, "plan");
        if (Thread.currentThread().isInterrupted()) throw new InterruptedException("caller interrupted");
        AtomicInteger started = new AtomicInteger(), completed = new AtomicInteger();
        AtomicInteger active = new AtomicInteger(), peak = new AtomicInteger(), sum = new AtomicInteger();
        CountDownLatch bothStarted = new CountDownLatch(2), finish = new CountDownLatch(1);
        try (OwnedThreads workers = new OwnedThreads()) {
            if (overlap) {
                workers.fork(() -> task(plan.left(), started, completed, active, peak, sum, bothStarted, finish));
                workers.fork(() -> task(plan.right(), started, completed, active, peak, sum, bothStarted, finish));
                try { OwnedThreads.await(bothStarted); }
                finally { finish.countDown(); }
            } else {
                finish.countDown(); // Waiting for two active tasks on one worker would deadlock.
                workers.fork(() -> {
                    task(plan.left(), started, completed, active, peak, sum, bothStarted, finish);
                    task(plan.right(), started, completed, active, peak, sum, bothStarted, finish);
                });
            }
            workers.joinAll();
            return new WorkReport(overlap ? 2 : 1, started.get(), completed.get(),
                    peak.get(), sum.get(), workers.stopped());
        } finally { finish.countDown(); }
    }
    private static void task(int value, AtomicInteger started, AtomicInteger completed,
                             AtomicInteger active, AtomicInteger peak, AtomicInteger sum,
                             CountDownLatch entered, CountDownLatch finish) throws InterruptedException {
        started.incrementAndGet();
        int unfinished = active.incrementAndGet();
        peak.accumulateAndGet(unfinished, Math::max);
        entered.countDown();
        try {
            OwnedThreads.await(finish);
            sum.addAndGet(value * value);
            completed.incrementAndGet();
        } finally { active.decrementAndGet(); }
    }
    public static void main(String[] args) throws InterruptedException {
        TaskPlan plan = new TaskPlan(3, 4);
        WorkReport one = sequential(plan), two = overlapping(plan);
        System.out.println("expectedSum=" + plan.expectedSum());
        System.out.println("one: workers=" + one.workers() + ", peakUnfinished=" + one.peakUnfinished());
        System.out.println("two: workers=" + two.workers() + ", peakUnfinished=" + two.peakUnfinished());
        System.out.println("completed=" + one.completed() + "/" + two.completed() + ", sums=" + one.sum() + "/" + two.sum());
        System.out.println("workersStopped=" + (one.workersStopped() && two.workersStopped()));
    }
}
