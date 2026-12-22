package com.lld.auction;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.auction.config.AuctionInitializer;
import com.lld.auction.exception.BidTooLowException;
import com.lld.auction.exception.InvalidAuctionOperationException;
import com.lld.auction.exception.InvalidAuctionWindowException;
import com.lld.auction.model.Auction;
import com.lld.auction.model.AuctionStatus;
import com.lld.auction.model.Bidder;
import com.lld.auction.model.SimEvent;
import com.lld.auction.observer.AuctionNotifier;
import com.lld.auction.observer.InAppAuctionObserver;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.service.AuctionService;
import com.lld.auction.strategy.BidIncrementStrategyFactory;
import com.lld.auction.strategy.FixedIncrementStrategy;
import com.lld.auction.strategy.PercentageIncrementStrategy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

import static org.junit.jupiter.api.Assertions.*;

/** Real sandbox operations; reflection only installs private fixtures before starting workers.
 * No production scheduling switches or sleeps. These same tests reproduce the old split fields. */
class AuctionSandboxGenerationTest {
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();
    private AuctionService service;

    @BeforeEach
    void setUp() {
        InAppAuctionObserver liveFeed = new InAppAuctionObserver();
        service = new AuctionService(new AuctionRepository(), new AuctionNotifier(List.of(liveFeed)), liveFeed,
                new BidIncrementStrategyFactory(new FixedIncrementStrategy(), new PercentageIncrementStrategy()));
        service.simReset();
    }

    @Test
    void closeCapturedBeforeResetReturnsOldGenerationWithoutFreshTelemetry() throws Exception {
        AuctionRepository old = repository();
        JsonNode liveBefore = json.valueToTree(service.getAllAuctions());
        ReentrantLock lock = auctionLock(1);
        Call close = new Call(() -> service.simClose(1, 8));
        lock.lock();
        try {
            close.start();
            awaitQueued(lock, close);
            Map<String, Object> reset = service.simReset();
            AuctionRepository fresh = repository();
            lock.unlock();
            close.finish();
            assertAll(
                    () -> assertNull(close.failure),
                    () -> assertEquals(AuctionStatus.CLOSED, old.getAuction(1).getStatus()),
                    () -> assertEquals(AuctionStatus.CLOSED, auction(close.result, 1).getStatus()),
                    () -> assertSame(old.getAuction(1), auction(close.result, 1)),
                    () -> assertEquals(List.of("INITIALIZE", "AUCTION_CLOSED"), types(close.result)),
                    () -> assertFresh(fresh),
                    () -> assertEquals(List.of("INITIALIZE"), types(reset)),
                    () -> assertEquals(liveBefore, json.valueToTree(service.getAllAuctions())));
        } finally {
            if (lock.isHeldByCurrentThread()) lock.unlock();
            close.cleanup();
        }
    }

    @Test
    void snapshotStatusSyncCannotInsertOldAuctionIntoNewRepository() throws Exception {
        GateRepository old = installGateRepository();
        Auction pending = old.getAuction(3);
        pending.setStartTime(System.currentTimeMillis() - 60_000);
        pending.setEndTime(System.currentTimeMillis() + 600_000);
        old.pauseSnapshot = true;
        Call snapshot = new Call(service::getSimSnapshot);
        try {
            snapshot.start();
            old.snapshot.awaitEntered();
            service.simReset();
            AuctionRepository fresh = repository();
            Auction freshPending = fresh.getAuction(3);
            long freshStart = freshPending.getStartTime();
            old.snapshot.release.countDown();
            snapshot.finish();
            assertAll(
                    () -> assertNull(snapshot.failure),
                    () -> assertEquals(AuctionStatus.ACTIVE, pending.getStatus()),
                    () -> assertSame(pending, auction(snapshot.result, 3)),
                    () -> assertSame(freshPending, fresh.getAuction(3), "No old object may overwrite the fresh map"),
                    () -> assertEquals(freshStart, fresh.getAuction(3).getStartTime()),
                    () -> assertEquals(AuctionStatus.PENDING, fresh.getAuction(3).getStatus()),
                    () -> assertThrows(InvalidAuctionWindowException.class,
                            () -> service.simPlaceBid(3, 1, 100, 9)));
        } finally {
            old.snapshot.release.countDown();
            snapshot.cleanup();
            old.joinRacers();
        }
    }

    @Test
    void raceRegisteredBeforeResetKeepsRacersWorkersAndResultInOldGeneration() throws Exception {
        GateRepository old = installGateRepository();
        old.pauseLastRacer = true;
        Call race = new Call(() -> service.simRace(1, 4, 7));
        try {
            race.start();
            old.registration.awaitEntered();
            assertEquals(7, old.getAllBidders().size(), "All four racers saved before reset");
            service.simReset();
            AuctionRepository fresh = repository();
            old.registration.release.countDown();
            race.finish();
            assertAll(
                    () -> assertNull(race.failure),
                    () -> assertEquals(1, raceDetails(race.result).get("succeeded")),
                    () -> assertEquals(3, raceDetails(race.result).get("rejected")),
                    () -> assertSame(old.getAuction(1), auction(race.result, 1)),
                    () -> assertEquals(7, ((List<?>) race.result.get("bidders")).size()),
                    () -> assertEquals(1, old.getBidsForAuction(1).size()),
                    () -> assertEquals(List.of("INITIALIZE", "RACE"), types(race.result)),
                    () -> assertEquals(4, old.racers.size(), "All production racers observed in the captured repository"),
                    () -> assertFresh(fresh));
        } finally {
            old.registration.release.countDown();
            race.cleanup();
            old.joinRacers();
        }
    }

    @ParameterizedTest
    @ValueSource(doubles = {120, 110})
    void bidSuccessAndRejectionAfterResetStayWithOldEventsAndNotifier(double amount) throws Exception {
        service.simPlaceBid(1, 1, 110, 2);
        AuctionRepository old = repository();
        ReentrantLock lock = auctionLock(1);
        Call bid = new Call(() -> service.simPlaceBid(1, 2, amount, 3));
        lock.lock();
        try {
            bid.start();
            awaitQueued(lock, bid);
            service.simReset();
            AuctionRepository fresh = repository();
            lock.unlock();
            bid.finish();
            if (amount == 120) {
                assertAll(
                        () -> assertNull(bid.failure),
                        () -> assertSame(old.getAuction(1), auction(bid.result, 1)),
                        () -> assertEquals(1, ((List<?>) bid.result.get("notifications")).size()),
                        () -> assertEquals(List.of("INITIALIZE", "BID_PLACED", "BID_PLACED"), types(bid.result)));
            } else {
                assertInstanceOf(BidTooLowException.class, bid.failure);
            }
            assertFresh(fresh);
            // A new-generation outbid still uses its own observer pair and event sequence.
            service.simPlaceBid(1, 1, 110, 2);
            Map<String, Object> current = service.simPlaceBid(1, 2, 120, 3);
            assertEquals(1, ((List<?>) current.get("notifications")).size());
            assertEquals(List.of("EV-1", "EV-2", "EV-3"), events(current).stream().map(SimEvent::getId).toList());
        } finally {
            if (lock.isHeldByCurrentThread()) lock.unlock();
            bid.cleanup();
        }
    }

    @Test
    void resetReplacesEverySandboxOwnerAndKeepsLiveReferences() throws Exception {
        AuctionRepository live = (AuctionRepository) field(service, "repository");
        Object liveNotifier = field(service, "notifier");
        Object liveFeed = field(service, "inAppObserver");
        Object before = sandboxOwner();
        Object oldRepo = repository();
        Object oldNotifier = field(before, before == service ? "simNotifier" : "notifier");
        Object oldFeed = field(before, before == service ? "simInAppObserver" : "feed");
        Object oldEvents = field(before, before == service ? "simEvents" : "events");
        Object oldCounter = field(before, before == service ? "simEventIdGen" : "eventIdGen");
        service.simReset();
        Object after = sandboxOwner();
        assertAll(
                () -> assertNotSame(oldRepo, repository()),
                () -> assertNotSame(oldNotifier, field(after, after == service ? "simNotifier" : "notifier")),
                () -> assertNotSame(oldFeed, field(after, after == service ? "simInAppObserver" : "feed")),
                () -> assertNotSame(oldEvents, field(after, after == service ? "simEvents" : "events")),
                () -> assertNotSame(oldCounter, field(after, after == service ? "simEventIdGen" : "eventIdGen")),
                () -> assertSame(live, field(service, "repository")),
                () -> assertSame(liveNotifier, field(service, "notifier")),
                () -> assertSame(liveFeed, field(service, "inAppObserver")));
    }

    @Test
    void normalRaceAndInvalidCountContractsRemain() throws Exception {
        GateRepository repo = installGateRepository();
        try {
            Map<String, Object> result = service.simRace(1, 4, 7);
            assertEquals(1, raceDetails(result).get("succeeded"));
            assertEquals(3, raceDetails(result).get("rejected"));
            assertEquals(1, repo.getBidsForAuction(1).size());
            int count = service.simGetEvents().size();
            assertThrows(InvalidAuctionOperationException.class, () -> service.simRace(1, 1, 8));
            assertThrows(InvalidAuctionOperationException.class, () -> service.simRace(1, 21, 8));
            assertEquals(count, service.simGetEvents().size());
            assertEquals(List.of("EV-1", "EV-2"), service.simGetEvents().stream().map(SimEvent::getId).toList());
        } finally {
            repo.joinRacers();
        }
    }

    private void assertFresh(AuctionRepository expected) throws Exception {
        assertSame(expected, repository());
        Map<String, Object> current = service.getSimSnapshot();
        assertAll(
                () -> assertEquals(AuctionStatus.ACTIVE, expected.getAuction(1).getStatus()),
                () -> assertEquals(100, expected.getAuction(1).getCurrentBid()),
                () -> assertNull(expected.getAuction(1).getHighestBidderId()),
                () -> assertTrue(expected.getBidsForAuction(1).isEmpty()),
                () -> assertEquals(3, expected.getAllBidders().size()),
                () -> assertTrue(((List<?>) current.get("notifications")).isEmpty()),
                () -> assertEquals(List.of("INITIALIZE"), types(current)),
                () -> assertEquals(List.of("EV-1"), events(current).stream().map(SimEvent::getId).toList()));
    }

    @SuppressWarnings("unchecked")
    private static List<SimEvent> events(Map<String, Object> snapshot) {
        return (List<SimEvent>) snapshot.get("events");
    }

    private static List<String> types(Map<String, Object> snapshot) {
        return events(snapshot).stream().map(SimEvent::getEventType).toList();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> raceDetails(Map<String, Object> result) {
        return (Map<String, Object>) result.get("race");
    }

    private static Auction auction(Map<String, Object> snapshot, long id) {
        return ((List<?>) snapshot.get("auctions")).stream().map(Auction.class::cast)
                .filter(a -> a.getId() == id).findFirst().orElseThrow();
    }

    private Object sandboxOwner() throws Exception {
        try { return field(service, "sandbox"); }
        catch (NoSuchFieldException baseline) { return service; }
    }

    private AuctionRepository repository() throws Exception {
        Object owner = sandboxOwner();
        return (AuctionRepository) field(owner, owner == service ? "simRepository" : "repository");
    }

    private GateRepository installGateRepository() throws Exception {
        GateRepository repo = new GateRepository();
        AuctionInitializer.seedBidders(repo);
        AuctionInitializer.seedAuctions(repo, System.currentTimeMillis());
        Object owner = sandboxOwner();
        Field member = owner.getClass().getDeclaredField(owner == service ? "simRepository" : "repository");
        member.setAccessible(true);
        member.set(owner, repo); // fixture setup only, before any worker starts
        assertSame(repo, repository());
        return repo;
    }

    private static Object field(Object owner, String name) throws Exception {
        Field field = owner.getClass().getDeclaredField(name);
        field.setAccessible(true);
        return field.get(owner);
    }

    private ReentrantLock auctionLock(long id) throws Exception {
        Method method = AuctionService.class.getDeclaredMethod("lockFor", long.class);
        method.setAccessible(true);
        return (ReentrantLock) method.invoke(service, id);
    }

    private static void awaitQueued(ReentrantLock lock, Thread worker) {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!lock.hasQueuedThread(worker) && worker.isAlive() && System.nanoTime() < deadline) Thread.yield();
        assertTrue(lock.hasQueuedThread(worker), "Worker must capture old repository before reset");
    }

    private static final class Gate {
        final CountDownLatch entered = new CountDownLatch(1);
        final CountDownLatch release = new CountDownLatch(1);
        void stopHere() {
            entered.countDown();
            try {
                if (!release.await(10, TimeUnit.SECONDS)) throw new AssertionError("Fixture gate release timed out");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new AssertionError("Fixture gate interrupted", e);
            }
        }
        void awaitEntered() throws InterruptedException {
            assertTrue(entered.await(5, TimeUnit.SECONDS), "Operation never reached its real repository boundary");
        }
    }

    private static final class GateRepository extends AuctionRepository {
        final Gate snapshot = new Gate();
        final Gate registration = new Gate();
        final List<Thread> racers = new CopyOnWriteArrayList<>();
        volatile boolean pauseSnapshot;
        volatile boolean pauseLastRacer;
        @Override public List<Auction> getAllAuctions() {
            List<Auction> captured = super.getAllAuctions();
            if (pauseSnapshot) {
                pauseSnapshot = false;
                snapshot.stopHere();
            }
            return captured;
        }
        @Override public void saveBidder(Bidder bidder) {
            super.saveBidder(bidder);
            if (pauseLastRacer && bidder.getId() == 7) registration.stopHere();
        }
        @Override public Bidder getBidder(long id) {
            Thread worker = Thread.currentThread();
            if (worker.getName().startsWith("auction-sim-racer-") && !racers.contains(worker)) racers.add(worker);
            return super.getBidder(id);
        }
        void joinRacers() throws InterruptedException {
            for (Thread worker : racers) {
                worker.join(5_000);
                assertFalse(worker.isAlive(), "Owned production racer must terminate");
            }
        }
    }

    private static final class Call extends Thread {
        final Supplier<Map<String, Object>> operation;
        volatile Map<String, Object> result;
        volatile Throwable failure;
        Call(Supplier<Map<String, Object>> operation) {
            super("auction-generation-test-operation");
            this.operation = operation;
        }
        @Override public void run() {
            try { result = operation.get(); }
            catch (Throwable ex) { failure = ex; }
        }
        void finish() throws InterruptedException {
            join(5_000);
            assertFalse(isAlive(), "Operation must finish within fixture bound");
        }
        void cleanup() throws InterruptedException {
            if (getState() == State.NEW) return;
            join(5_000);
            if (isAlive()) interrupt();
            join(5_000);
            assertFalse(isAlive(), "Fixture must leave no owned operation thread");
        }
    }
}
