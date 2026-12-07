package com.lld.concurrency.concurrenthashmap;

import com.lld.concurrency.concurrenthashmap.model.EventType;
import com.lld.concurrency.concurrenthashmap.model.StripedHashMap;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.lang.reflect.Field;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

class StripedHashMapRecorderCleanupTest {
    static Stream<Arguments> operations() {
        return Stream.of("put", "get", "remove", "merge", "compute")
                .flatMap(op -> Stream.of(Arguments.of(op, false), Arguments.of(op, true)));
    }

    @ParameterizedTest(name = "{0}, Error={1}")
    @MethodSource("operations")
    void releaseRecorderFailureUnlocksAndRetainsCommittedState(String operation, boolean error) throws Exception {
        verify(operation, error, false);
    }

    static Stream<Arguments> failures() {
        return Stream.of(Arguments.of("merge", false), Arguments.of("compute", true));
    }

    @ParameterizedTest(name = "body failure {0}, release Error={1}")
    @MethodSource("failures")
    void releaseFailureStillWinsOverBodyFailureWithoutStrandingLock(String operation, boolean error) throws Exception {
        verify(operation, error, true);
    }

    private void verify(String operation, boolean error, boolean bodyFailure) throws Exception {
        String ownerName = "cleanup-owner-" + operation + "-" + error + "-" + bodyFailure;
        Throwable marker = error ? new AssertionError("release failure") : new IllegalStateException("release failure");
        AtomicInteger releaseCalls = new AtomicInteger();
        AtomicInteger callbackCalls = new AtomicInteger();
        AtomicReference<Throwable> observed = new AtomicReference<>();
        AtomicReference<Throwable> backgroundFailure = new AtomicReference<>();
        AtomicReference<String> read = new AtomicReference<>();
        CountDownLatch failed = new CountDownLatch(1);
        CountDownLatch releaseOwner = new CountDownLatch(1);
        CountDownLatch readerStarted = new CountDownLatch(1);
        CountDownLatch readerDone = new CountDownLatch(1);
        StripedHashMap<String, String> map = new StripedHashMap<>(1, (type, key, value, segment, size, total) -> {
            if (type == EventType.SEGMENT_LOCK_RELEASED && Thread.currentThread().getName().equals(ownerName)) {
                releaseCalls.incrementAndGet();
                if (marker instanceof Error e) throw e;
                throw (RuntimeException) marker;
            }
        });
        if (!operation.equals("compute")) map.put("target", "before");
        String expected = bodyFailure ? operation.equals("compute") ? null : "before"
                : switch (operation) {
                    case "put" -> "after";
                    case "remove" -> null;
                    case "merge" -> "before+delta";
                    case "compute" -> "computed";
                    default -> "before";
                };
        Thread owner = new Thread(() -> {
            try {
                try {
                    switch (operation) {
                        case "put" -> map.put("target", "after");
                        case "get" -> map.get("target");
                        case "remove" -> map.remove("target");
                        case "merge" -> map.merge("target", "delta", (old, delta) -> {
                            callbackCalls.incrementAndGet();
                            if (bodyFailure) throw new IllegalArgumentException("body failure");
                            return old + "+" + delta;
                        });
                        case "compute" -> map.computeIfAbsent("target", key -> {
                            callbackCalls.incrementAndGet();
                            if (bodyFailure) throw new IllegalArgumentException("body failure");
                            return "computed";
                        });
                        default -> throw new AssertionError(operation);
                    }
                } catch (Throwable failure) {
                    observed.set(failure);
                } finally {
                    failed.countDown();
                }
                if (!releaseOwner.await(10, TimeUnit.SECONDS)) throw new AssertionError("owner cleanup gate timed out");
            } catch (Throwable failure) {
                backgroundFailure.set(failure);
            } finally {
                // Red-run recovery only: the owning thread can release the old implementation's
                // leaked lock, letting the public reader finish before either thread is joined.
                try {
                    Field field = StripedHashMap.class.getDeclaredField("locks");
                    field.setAccessible(true);
                    for (ReentrantLock lock : (ReentrantLock[]) field.get(map)) {
                        while (lock.isHeldByCurrentThread()) lock.unlock();
                    }
                } catch (Throwable failure) {
                    backgroundFailure.set(failure);
                }
            }
        }, ownerName);
        Thread reader = new Thread(() -> {
            readerStarted.countDown();
            try {
                read.set(map.get("target"));
            } catch (Throwable failure) {
                backgroundFailure.set(failure);
            } finally {
                readerDone.countDown();
            }
        }, "cleanup-reader-" + operation);
        assertFalse(owner.isDaemon());
        assertFalse(reader.isDaemon());
        try {
            owner.start();
            assertTrue(failed.await(3, TimeUnit.SECONDS), "operation did not reach release");
            assertSame(marker, observed.get(), "preserve release exception identity/precedence");
            assertEquals(1, releaseCalls.get());
            if (operation.equals("merge") || operation.equals("compute")) assertEquals(1, callbackCalls.get());
            reader.start();
            assertTrue(readerStarted.await(3, TimeUnit.SECONDS));
            assertTrue(readerDone.await(2, TimeUnit.SECONDS),
                    "public get must reacquire the segment while the failed operation's owner remains alive");
            assertEquals(expected, read.get(), "release instrumentation must not roll back committed state");
            assertNull(backgroundFailure.get());
        } finally {
            releaseOwner.countDown();
            owner.join(3000);
            if (owner.isAlive()) { owner.interrupt(); owner.join(3000); }
            reader.join(3000);
            assertFalse(owner.isAlive(), "owned owner must terminate even on red");
            assertFalse(reader.isAlive(), "owned reader must terminate even on red");
        }
        assertNull(backgroundFailure.get());
        assertEquals(expected, map.get("target"));
    }
}
