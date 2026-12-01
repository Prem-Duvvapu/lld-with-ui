package com.lld.concurrency.h2o;

import com.lld.concurrency.h2o.model.EventType;
import com.lld.concurrency.h2o.model.H2OBonder;
import com.lld.concurrency.h2o.model.TraceRecorder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.BrokenBarrierException;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class H2OBonderCleanupTest {
    private enum Atom {
        H, O;
        void call(H2OBonder bonder) throws InterruptedException {
            if (this == H) bonder.hydrogen(); else bonder.oxygen();
        }
    }

    @ParameterizedTest
    @EnumSource(Atom.class)
    void interruptionBeforeAcquireDoesNotAddAPermit(Atom atom) throws Exception {
        H2OBonder bonder = new H2OBonder();
        try (Workers workers = new Workers()) {
            Worker interrupted = workers.start(() -> {
                Thread.currentThread().interrupt();
                atom.call(bonder);
            });
            assertInstanceOf(InterruptedException.class, interrupted.finish());
            assertPermitsReturned(bonder);
            assertSuccessfulTrio(bonder, workers);
        }
    }

    @ParameterizedTest
    @EnumSource(Atom.class)
    void interruptedBarrierWaitReturnsPermitAndBrokenPeerReturnsItsPermit(Atom atom) throws Exception {
        H2OBonder bonder = new H2OBonder();
        try (Workers workers = new Workers()) {
            Worker interrupted = workers.start(() -> atom.call(bonder));
            Worker peer = workers.start(() -> (atom == Atom.H ? Atom.O : Atom.H).call(bonder));
            awaitWaiting(bonder, 2);
            interrupted.thread.interrupt();
            assertInstanceOf(InterruptedException.class, interrupted.finish());
            assertBroken(peer.finish());
            assertPermitsReturned(bonder);
            assertEquals(0, bonder.getMoleculesBonded());
            assertEquals("", bonder.getResult());
            // Reacquisition succeeds, but this primitive deliberately retains its broken barrier.
            assertBroken(workers.start(bonder::hydrogen).finish());
            assertBroken(workers.start(bonder::oxygen).finish());
            assertPermitsReturned(bonder);
            assertSuccessfulTrio(new H2OBonder(), workers);
        }
    }

    @ParameterizedTest
    @EnumSource(value = EventType.class, names = {"HYDROGEN_ATTEMPT", "OXYGEN_ATTEMPT",
            "HYDROGEN_ACQUIRED", "OXYGEN_ACQUIRED"})
    void recorderFailureBeforeBarrierPreservesCapacityAndAllowsNextTrio(EventType failingEvent) throws Exception {
        RuntimeException failure = new IllegalArgumentException("recorder failed");
        AtomicBoolean once = new AtomicBoolean();
        H2OBonder bonder = new H2OBonder((type, item, length) -> {
            if (type == failingEvent && once.compareAndSet(false, true)) throw failure;
        });
        Atom atom = failingEvent.name().startsWith("HYDROGEN") ? Atom.H : Atom.O;
        try (Workers workers = new Workers()) {
            assertSame(failure, workers.start(() -> atom.call(bonder)).finish());
            assertPermitsReturned(bonder);
            assertSuccessfulTrio(bonder, workers);
        }
    }

    @ParameterizedTest
    @EnumSource(value = EventType.class, names = {"HYDROGEN_DEPARTED", "OXYGEN_DEPARTED"})
    void departedRecorderFailureReturnsPermitWithoutUndoingBond(EventType failingEvent) throws Exception {
        RuntimeException failure = new IllegalStateException("departed recorder failed");
        AtomicBoolean once = new AtomicBoolean();
        H2OBonder bonder = new H2OBonder((type, item, length) -> {
            if (type == failingEvent && once.compareAndSet(false, true)) throw failure;
        });
        try (Workers workers = new Workers()) {
            List<Throwable> failures = trio(bonder, workers).stream().map(Worker::finish).toList();
            assertEquals(1, failures.stream().filter(failure::equals).count());
            assertEquals(2, failures.stream().filter(e -> e == null).count());
            assertPermitsReturned(bonder);
            assertEquals("H O H", bonder.getResult());
            assertSuccessfulTrio(bonder, workers);
            assertEquals("H O H H O H", bonder.getResult());
            assertEquals(2, bonder.getMoleculesBonded());
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void bondRecorderFailurePropagatesAndBreaksBarrierButPreservesCommittedOutput(boolean error) throws Exception {
        Throwable failure = error ? new AssertionError("bond recorder failed")
                : new IllegalArgumentException("bond recorder failed");
        TraceRecorder recorder = (type, item, length) -> {
            if (type == EventType.MOLECULE_BONDED) {
                if (failure instanceof Error e) throw e;
                throw (RuntimeException) failure;
            }
        };
        H2OBonder bonder = new H2OBonder(recorder);
        try (Workers workers = new Workers()) {
            List<Throwable> failures = trio(bonder, workers).stream().map(Worker::finish).toList();
            assertEquals(1, failures.stream().filter(failure::equals).count());
            failures.stream().filter(e -> e != failure).forEach(H2OBonderCleanupTest::assertBroken);
            assertPermitsReturned(bonder);
            assertEquals(1, bonder.getMoleculesBonded());
            assertEquals("H O H", bonder.getResult());
            assertBroken(workers.start(bonder::hydrogen).finish());
            assertBroken(workers.start(bonder::oxygen).finish());
            assertPermitsReturned(bonder);
            assertSuccessfulTrio(new H2OBonder(), workers);
        }
    }

    @Test
    void interruptionAfterAcquisitionBeforeAwaitReturnsPermit() throws Exception {
        CountDownLatch acquired = new CountDownLatch(1);
        CountDownLatch releaseRecorder = new CountDownLatch(1);
        H2OBonder bonder = new H2OBonder((type, item, length) -> {
            if (type == EventType.OXYGEN_ACQUIRED) {
                acquired.countDown();
                try {
                    assertTrue(releaseRecorder.await(3, TimeUnit.SECONDS));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        });
        try (Workers workers = new Workers()) {
            Worker oxygen = workers.start(bonder::oxygen);
            try {
                assertTrue(acquired.await(3, TimeUnit.SECONDS));
                oxygen.thread.interrupt();
                assertInstanceOf(InterruptedException.class, oxygen.finish());
                assertPermitsReturned(bonder);
            } finally {
                releaseRecorder.countDown();
            }
        }
    }

    private static List<Worker> trio(H2OBonder bonder, Workers workers) {
        return List.of(workers.start(bonder::hydrogen), workers.start(bonder::oxygen),
                workers.start(bonder::hydrogen));
    }

    private static void assertSuccessfulTrio(H2OBonder bonder, Workers workers) throws Exception {
        int before = bonder.getMoleculesBonded();
        trio(bonder, workers).forEach(worker -> assertNull(worker.finish()));
        assertEquals(before + 1, bonder.getMoleculesBonded());
        assertPermitsReturned(bonder);
    }

    private static void assertBroken(Throwable failure) {
        assertInstanceOf(BrokenBarrierException.class,
                assertInstanceOf(IllegalStateException.class, failure).getCause());
    }

    // Inspect capacity without adding a production-only diagnostic API; recovery is also
    // exercised above through actual atom calls, not just private field assertions.
    private static void assertPermitsReturned(H2OBonder bonder) throws Exception {
        assertEquals(2, ((Semaphore) field(bonder, "hydrogenSemaphore")).availablePermits());
        assertEquals(1, ((Semaphore) field(bonder, "oxygenSemaphore")).availablePermits());
    }

    private static Object field(H2OBonder bonder, String name) throws Exception {
        Field field = H2OBonder.class.getDeclaredField(name);
        field.setAccessible(true);
        return field.get(bonder);
    }

    private static void awaitWaiting(H2OBonder bonder, int count) throws Exception {
        CyclicBarrier barrier = (CyclicBarrier) field(bonder, "barrier");
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
        while (barrier.getNumberWaiting() != count && System.nanoTime() < deadline) Thread.yield();
        assertEquals(count, barrier.getNumberWaiting(), "owned atoms must reach the barrier");
    }

    @FunctionalInterface
    private interface Action { void run() throws Exception; }

    private static final class Worker {
        private final AtomicReference<Throwable> failure = new AtomicReference<>();
        private final Thread thread;
        Worker(Action action) {
            thread = new Thread(() -> {
                try { action.run(); } catch (Throwable e) { failure.set(e); }
            }, "h2o-cleanup-test");
        }
        Throwable finish() {
            try { thread.join(3000); } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new AssertionError(e);
            }
            assertFalse(thread.isAlive(), "owned atom must terminate");
            return failure.get();
        }
    }

    private static final class Workers implements AutoCloseable {
        private final List<Worker> workers = new ArrayList<>();
        Worker start(Action action) {
            Worker worker = new Worker(action);
            workers.add(worker);
            worker.thread.start();
            return worker;
        }
        @Override public void close() throws InterruptedException {
            workers.forEach(worker -> worker.thread.interrupt());
            for (Worker worker : workers) worker.thread.join(3000);
            for (Worker worker : workers) assertFalse(worker.thread.isAlive(), "owned atom leaked");
        }
    }
}
