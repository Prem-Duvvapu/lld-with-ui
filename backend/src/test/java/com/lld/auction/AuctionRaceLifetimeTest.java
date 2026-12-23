package com.lld.auction;

import com.lld.auction.config.AuctionInitializer;
import com.lld.auction.exception.AuctionException;
import com.lld.auction.model.Bid;
import com.lld.auction.model.Bidder;
import com.lld.auction.model.SimEvent;
import com.lld.auction.observer.AuctionNotifier;
import com.lld.auction.observer.InAppAuctionObserver;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.service.AuctionService;
import com.lld.auction.strategy.BidIncrementStrategyFactory;
import com.lld.auction.strategy.FixedIncrementStrategy;
import com.lld.auction.strategy.PercentageIncrementStrategy;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.LockSupport;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

import static org.junit.jupiter.api.Assertions.*;

/** Actual service/auction lock; reflection only installs private fixtures before worker start.
 * Every test owns and finally joins its owner and all racers, including on the old failing code. */
class AuctionRaceLifetimeTest {
    @Test
    void interruptedOwnerCancelsLockWaitersBeforeReturningAndRestoresFlag() throws Exception {
        AuctionService service = service();
        AuctionRepository repo = repository(service);
        ReentrantLock lock = lock(service);
        Call owner = new Call(() -> service.simRace(1, 4, 7));
        Set<Thread> racers = ConcurrentHashMap.newKeySet();
        lock.lock();
        try {
            owner.start();
            awaitQueuedRacers(lock, racers, 4);
            owner.thread.interrupt();
            owner.finish(2);
            assertIncomplete(owner);
            assertTrue(owner.interrupted, "Owner interrupt must survive cleanup");
            assertStopped(racers);
            assertEquals(0, repo.getBidsForAuction(1).size());
            assertNoSuccessRace(service);
            lock.unlock();
            join(racers);
            assertEquals(0, repo.getBidsForAuction(1).size(), "No delayed racer may bid after failure return");
        } finally {
            if (lock.isHeldByCurrentThread()) lock.unlock();
            owner.cleanup();
            cleanupRacers(racers);
        }
    }

    @Test
    void actualFiveSecondTimeoutCancelsHeldLockWaitersInsteadOfSamplingSuccess() throws Exception {
        AuctionService service = service();
        AuctionRepository repo = repository(service);
        ReentrantLock lock = lock(service);
        Call owner = new Call(() -> service.simRace(1, 3, 7));
        Set<Thread> racers = ConcurrentHashMap.newKeySet();
        lock.lock();
        try {
            owner.start();
            awaitQueuedRacers(lock, racers, 3);
            owner.finish(7);
            assertIncomplete(owner);
            assertFalse(owner.interrupted, "Timeout alone must not interrupt owner");
            assertStopped(racers);
            assertNoSuccessRace(service);
            assertTrue(repo.getBidsForAuction(1).isEmpty());
            lock.unlock();
            join(racers);
            assertTrue(repo.getBidsForAuction(1).isEmpty(), "Cancelled contenders cannot commit later");
        } finally {
            if (lock.isHeldByCurrentThread()) lock.unlock();
            owner.cleanup();
            cleanupRacers(racers);
        }
    }

    @Test
    void preInterruptedOwnerReportsFailureAndRetainsInterrupt() throws Exception {
        AuctionService service = service();
        Call owner = new Call(() -> {
            Thread.currentThread().interrupt();
            return service.simRace(1, 4, 7);
        });
        Set<Thread> racers = ConcurrentHashMap.newKeySet();
        try {
            owner.start();
            owner.finish(3);
            racers.addAll(racers());
            assertIncomplete(owner);
            assertTrue(owner.interrupted);
            assertStopped(racers);
            assertNoSuccessRace(service);
        } finally {
            owner.cleanup();
            cleanupRacers(racers);
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void unexpectedWorkerRuntimeOrErrorCannotBecomeSuccessfulRejectedOutcome(boolean error) throws Exception {
        AuctionService service = service();
        ObservedRepository repo = install(service);
        Throwable failure = error ? new AssertionError("controlled racer failure")
                : new IllegalStateException("controlled racer failure");
        repo.failure = failure;
        Call owner = new Call(() -> service.simRace(1, 4, 7));
        try {
            owner.start();
            owner.finish(3);
            assertIncomplete(owner);
            assertSame(failure, owner.failure.getCause());
            assertEquals(4, repo.workers.size());
            assertStopped(repo.workers);
            assertTrue(repo.getBidsForAuction(1).isEmpty());
            assertNoSuccessRace(service);
        } finally {
            owner.cleanup();
            cleanupRacers(repo.workers);
        }
    }

    @Test
    void workerFailureAfterCommittedBidReportsIncompleteWithoutPretendingRollback() throws Exception {
        AuctionService service = service();
        ObservedRepository repo = install(service);
        repo.failAfterSave = true;
        Call owner = new Call(() -> service.simRace(1, 4, 7));
        try {
            owner.start();
            owner.finish(3);
            assertIncomplete(owner);
            assertSame(repo.afterSaveFailure, owner.failure.getCause());
            assertEquals(4, repo.workers.size());
            assertStopped(repo.workers);
            assertEquals(1, repo.getBidsForAuction(1).size(), "Cancellation is not a transaction rollback");
            assertEquals(110, repo.getAuction(1).getCurrentBid());
            assertNotNull(repo.getAuction(1).getHighestBidderId());
            assertNoSuccessRace(service);
            join(repo.workers);
            assertEquals(1, repo.getBidsForAuction(1).size(), "No unaccounted bid after return");
        } finally {
            owner.cleanup();
            cleanupRacers(repo.workers);
        }
    }

    @Test
    void normalEightBidderPayloadAccountsEveryTerminatedWorker() throws Exception {
        AuctionService service = service();
        ObservedRepository repo = install(service);
        Call owner = new Call(() -> service.simRace(1, 8, 7));
        try {
            owner.start();
            owner.finish(3);
            assertNull(owner.failure);
            Map<?, ?> race = (Map<?, ?>) owner.result.get("race");
            assertEquals(8, race.get("bidderCount"));
            assertEquals(1, race.get("succeeded"));
            assertEquals(7, race.get("rejected"));
            assertEquals(110.0, race.get("askAmount"));
            assertEquals(110.0, race.get("finalBid"));
            assertNotNull(race.get("winningBidderId"));
            assertEquals(8, repo.workers.size());
            assertStopped(repo.workers);
            assertEquals(1, repo.getBidsForAuction(1).size());
            assertEquals(1, service.simGetEvents().stream()
                    .filter(e -> e.getEventType().equals("RACE") && e.getStatus().equals("SUCCESS")).count());
        } finally {
            owner.cleanup();
            cleanupRacers(repo.workers);
        }
    }

    @Test
    void ordinaryLiveBidKeepsItsExistingNonInterruptibleLockContract() throws Exception {
        AuctionService service = service();
        ReentrantLock lock = lock(service);
        Call bid = new Call(() -> Map.of("bid", service.placeBid(1, 1, 110)));
        lock.lock();
        try {
            bid.start();
            await(() -> lock.hasQueuedThread(bid.thread), 2, "Live bidder did not queue");
            bid.thread.interrupt();
            assertTrue(bid.thread.isAlive());
            lock.unlock();
            bid.finish(3);
            assertNull(bid.failure);
            assertTrue(bid.interrupted);
            assertEquals(1, service.getBidsForAuction(1).size());
        } finally {
            if (lock.isHeldByCurrentThread()) lock.unlock();
            bid.cleanup();
        }
    }

    private static AuctionService service() {
        InAppAuctionObserver feed = new InAppAuctionObserver();
        AuctionService service = new AuctionService(new AuctionRepository(), new AuctionNotifier(List.of(feed)),
                feed, new BidIncrementStrategyFactory(new FixedIncrementStrategy(), new PercentageIncrementStrategy()));
        service.simReset();
        return service;
    }

    private static ObservedRepository install(AuctionService service) throws Exception {
        ObservedRepository repo = new ObservedRepository();
        AuctionInitializer.seedBidders(repo);
        AuctionInitializer.seedAuctions(repo, System.currentTimeMillis());
        Object sandbox = field(service, "sandbox");
        Field f = sandbox.getClass().getDeclaredField("repository");
        f.setAccessible(true);
        f.set(sandbox, repo);
        return repo;
    }

    private static AuctionRepository repository(AuctionService service) throws Exception {
        return (AuctionRepository) field(field(service, "sandbox"), "repository");
    }

    private static Object field(Object target, String name) throws Exception {
        Field field = target.getClass().getDeclaredField(name);
        field.setAccessible(true);
        return field.get(target);
    }

    private static ReentrantLock lock(AuctionService service) throws Exception {
        Method method = AuctionService.class.getDeclaredMethod("lockFor", long.class);
        method.setAccessible(true);
        return (ReentrantLock) method.invoke(service, 1L);
    }

    private static Set<Thread> racers() {
        Set<Thread> result = ConcurrentHashMap.newKeySet();
        for (Thread thread : Thread.getAllStackTraces().keySet()) {
            if (thread.getName().startsWith("auction-sim-racer-")) result.add(thread);
        }
        return result;
    }

    private static void awaitQueuedRacers(ReentrantLock lock, Set<Thread> racers, int count) throws Exception {
        await(() -> {
            racers.addAll(racers());
            return racers.stream().filter(lock::hasQueuedThread).count() == count;
        }, 3, "Expected all production racers to wait on the held real auction lock");
    }

    private static void assertIncomplete(Call owner) {
        assertNull(owner.result, "Incomplete race must not return sampled SUCCESS");
        assertInstanceOf(AuctionException.class, owner.failure);
        assertEquals("AuctionRaceIncompleteException", owner.failure.getClass().getSimpleName());
        ResponseStatus status = owner.failure.getClass().getAnnotation(ResponseStatus.class);
        assertNotNull(status);
        assertEquals(HttpStatus.CONFLICT, status.value());
    }

    private static void assertNoSuccessRace(AuctionService service) {
        assertTrue(service.simGetEvents().stream().noneMatch(e -> e.getEventType().equals("RACE")
                && e.getStatus().equals("SUCCESS")), "Incomplete race must not publish SUCCESS telemetry");
    }

    private static void assertStopped(Set<Thread> workers) {
        assertTrue(workers.stream().noneMatch(Thread::isAlive), "All owned workers must end before owner returns");
    }

    private static void await(Supplier<Boolean> condition, int seconds, String message) throws Exception {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds);
        while (!condition.get() && System.nanoTime() < deadline) LockSupport.parkNanos(100_000);
        assertTrue(condition.get(), message);
    }

    private static void join(Set<Thread> workers) throws Exception {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
        for (Thread worker : workers) {
            long remaining = deadline - System.nanoTime();
            if (remaining > 0) TimeUnit.NANOSECONDS.timedJoin(worker, remaining);
        }
        assertStopped(workers);
    }

    private static void cleanupRacers(Set<Thread> workers) throws Exception {
        workers.addAll(racers());
        workers.forEach(Thread::interrupt);
        join(workers);
    }

    private static final class Call {
        final Thread thread;
        volatile Map<String, Object> result;
        volatile Throwable failure;
        volatile boolean interrupted;
        Call(Supplier<Map<String, Object>> body) {
            thread = new Thread(() -> {
                try { result = body.get(); }
                catch (Throwable error) { failure = error; }
                finally { interrupted = Thread.currentThread().isInterrupted(); }
            }, "auction-race-test-owner");
        }
        void start() { thread.start(); }
        void finish(int seconds) throws Exception {
            thread.join(TimeUnit.SECONDS.toMillis(seconds));
            assertFalse(thread.isAlive(), "Race owner did not finish within bounded test wait");
        }
        void cleanup() throws Exception {
            thread.interrupt();
            finish(8);
        }
    }

    private static final class ObservedRepository extends AuctionRepository {
        final Set<Thread> workers = ConcurrentHashMap.newKeySet();
        volatile Throwable failure;
        boolean failAfterSave;
        final IllegalStateException afterSaveFailure = new IllegalStateException("saved bid then failed");
        @Override public Bidder getBidder(long id) {
            if (Thread.currentThread().getName().startsWith("auction-sim-racer-")) {
                workers.add(Thread.currentThread());
                if (failure instanceof Error error) throw error;
                if (failure instanceof RuntimeException error) throw error;
            }
            return super.getBidder(id);
        }
        @Override public void saveBid(Bid bid) {
            super.saveBid(bid);
            if (failAfterSave) throw afterSaveFailure;
        }
    }
}
