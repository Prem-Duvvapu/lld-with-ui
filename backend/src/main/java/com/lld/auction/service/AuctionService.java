package com.lld.auction.service;

import com.lld.auction.config.AuctionInitializer;
import com.lld.auction.exception.AuctionClosedException;
import com.lld.auction.exception.AuctionException;
import com.lld.auction.exception.AuctionRaceIncompleteException;
import com.lld.auction.exception.AuctionNotFoundException;
import com.lld.auction.exception.BidTooLowException;
import com.lld.auction.exception.BidderNotFoundException;
import com.lld.auction.exception.InvalidAuctionOperationException;
import com.lld.auction.exception.InvalidAuctionWindowException;
import com.lld.auction.model.Auction;
import com.lld.auction.model.AuctionStatus;
import com.lld.auction.model.Bid;
import com.lld.auction.model.BidQuote;
import com.lld.auction.model.Bidder;
import com.lld.auction.model.SimEvent;
import com.lld.auction.observer.AuctionNotifier;
import com.lld.auction.observer.InAppAuctionObserver;
import com.lld.auction.observer.LoggingAuctionObserver;
import com.lld.auction.observer.OutbidEvent;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.strategy.BidIncrementPolicy;
import com.lld.auction.strategy.BidIncrementStrategy;
import com.lld.auction.strategy.BidIncrementStrategyFactory;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Facade the controller delegates to wholesale. Owns the live {@link AuctionRepository} plus a
 * completely separate, isolated sandbox (repository + notifier + observers) for the
 * {@code /sim/*} engine, rebuilt from scratch on every {@link #simReset()} so a demo run can
 * never leak into another and never touches live data — the same shape as
 * {@code InventoryService} and {@code TrafficSignalService}.
 *
 * <h2>Concurrency</h2>
 * A fair {@link ReentrantLock} per auction id (never nested — exactly one auction lock is ever
 * held at a time, so no lock-ordering rule is needed, the same argument as
 * {@code InventoryService}'s per-product locks) guards every bid. The current-highest-bid check
 * and the write that supersedes it happen inside the SAME critical section
 * ({@link #doPlaceBid}), which is what stops two concurrent equal-amount bids from both believing
 * they are leading — the classic check-then-act race. Live and sim bids share one lock map keyed
 * by auction id, mirroring {@code InventoryService.productLocks}.
 */
@Service
public class AuctionService {

    private final AuctionRepository repository;
    private final AuctionNotifier notifier;
    private final InAppAuctionObserver inAppObserver;
    private final BidIncrementStrategyFactory strategyFactory;

    /**
     * A request keeps its captured generation across reset, including telemetry and its response.
     * Publication isolates generations; snapshots within one generation remain mutable/non-atomic.
     */
    private volatile SandboxState sandbox;

    private static final class SandboxState {
        private final AuctionRepository repository = new AuctionRepository();
        private final InAppAuctionObserver feed = new InAppAuctionObserver();
        private final AuctionNotifier notifier =
                new AuctionNotifier(List.of(feed, new LoggingAuctionObserver()));
        private final List<SimEvent> events = new java.util.concurrent.CopyOnWriteArrayList<>();
        private final AtomicInteger eventIdGen = new AtomicInteger(1);
    }

    /** Per-auction fair locks, shared by the live and sim paths (see class javadoc). */
    private final ConcurrentHashMap<Long, ReentrantLock> auctionLocks = new ConcurrentHashMap<>();

    public AuctionService(AuctionRepository repository,
                           AuctionNotifier notifier,
                           InAppAuctionObserver inAppObserver,
                           BidIncrementStrategyFactory strategyFactory) {
        this.repository = repository;
        this.notifier = notifier;
        this.inAppObserver = inAppObserver;
        this.strategyFactory = strategyFactory;

        AuctionInitializer.seedBidders(repository);
        AuctionInitializer.seedAuctions(repository, now());

        sandbox = newSandbox(false);
    }

    // =========================================================================
    // LIVE API
    // =========================================================================

    public Auction createAuction(String itemName, String description, double startingBid,
                                  long durationMinutes, long startDelayMinutes,
                                  BidIncrementPolicy incrementPolicy, double incrementValue) {
        return doCreateAuction(repository, itemName, description, startingBid,
                durationMinutes, startDelayMinutes, incrementPolicy, incrementValue);
    }

    public Bidder registerBidder(String name, String email) {
        return doRegisterBidder(repository, name, email);
    }

    public Bid placeBid(long auctionId, long bidderId, double amount) {
        return doPlaceBid(repository, notifier, auctionId, bidderId, amount);
    }

    public Auction getAuction(long auctionId) {
        Auction auction = requireAuction(repository, auctionId);
        syncStatus(repository, auction, now());
        return auction;
    }

    public BidQuote getBidQuote(long auctionId) {
        return bidQuote(repository, auctionId);
    }

    private BidQuote bidQuote(AuctionRepository repo, long auctionId) {
        requireAuction(repo, auctionId); // Unknown reads must not allocate lock-map entries.
        ReentrantLock lock = lockFor(auctionId);
        lock.lock();
        try {
            Auction auction = requireAuction(repo, auctionId);
            double current = auction.getCurrentBid();
            try {
                double minimum = requireStrategy(auction.getIncrementPolicy()).minNextBid(auction);
                return new BidQuote(auctionId, current, minimum, null);
            } catch (InvalidAuctionOperationException unsupported) {
                return new BidQuote(auctionId, current, null, unsupported.getMessage());
            }
        } finally {
            lock.unlock();
        }
    }

    public List<Auction> getAllAuctions() {
        long now = now();
        List<Auction> all = repository.getAllAuctions();
        all.forEach(a -> syncStatus(repository, a, now));
        return all;
    }

    public Auction closeAuction(long auctionId) {
        return doCloseAuction(repository, auctionId);
    }

    public List<Bid> getBidsForAuction(long auctionId) {
        requireAuction(repository, auctionId);
        return repository.getBidsForAuction(auctionId);
    }

    public List<Bidder> getAllBidders() {
        return repository.getAllBidders();
    }

    public List<OutbidEvent> getNotifications() {
        return inAppObserver.recentEvents();
    }

    // =========================================================================
    // ISOLATED SIMULATION ENGINE
    // =========================================================================

    public synchronized Map<String, Object> simReset() {
        SandboxState state = newSandbox(true);
        sandbox = state;
        return getSimSnapshot(state);
    }

    public Map<String, Object> getSimSnapshot() {
        SandboxState state = sandbox;
        return getSimSnapshot(state);
    }

    private Map<String, Object> getSimSnapshot(SandboxState state) {
        long now = now();
        List<Auction> auctions = state.repository.getAllAuctions();
        auctions.forEach(a -> syncStatus(state.repository, a, now));
        Map<String, Object> snapshot = new LinkedHashMap<>();
        snapshot.put("auctions", auctions);
        snapshot.put("bidQuotes", auctions.stream().map(a -> bidQuote(state.repository, a.getId())).toList());
        snapshot.put("bidders", state.repository.getAllBidders());
        snapshot.put("notifications", state.feed.recentEvents());
        snapshot.put("events", List.copyOf(state.events));
        return snapshot;
    }

    public Map<String, Object> simPlaceBid(long auctionId, long bidderId, double amount, int step) {
        SandboxState state = sandbox;
        try {
            Bid bid = doPlaceBid(state.repository, state.notifier, auctionId, bidderId, amount);
            state.events.add(SimEvent.builder()
                    .id("EV-" + state.eventIdGen.getAndIncrement())
                    .stepNumber(step).eventType("BID_PLACED").status("SUCCESS")
                    .title("Bid Accepted")
                    .description("Bidder #" + bidderId + " bid " + amount + " on auction #" + auctionId + ".")
                    .build()
                    .addDetail("bidId", bid.getId()));
        } catch (AuctionException ex) {
            state.events.add(SimEvent.builder()
                    .id("EV-" + state.eventIdGen.getAndIncrement())
                    .stepNumber(step).eventType(ex.getClass().getSimpleName().toUpperCase()).status("ERROR")
                    .title("Bid Rejected")
                    .description(ex.getMessage())
                    .build());
            throw ex;
        }
        return getSimSnapshot(state);
    }

    public Map<String, Object> simClose(long auctionId, int step) {
        SandboxState state = sandbox;
        try {
            doCloseAuction(state.repository, auctionId);
            state.events.add(SimEvent.builder()
                    .id("EV-" + state.eventIdGen.getAndIncrement())
                    .stepNumber(step).eventType("AUCTION_CLOSED").status("SUCCESS")
                    .title("Auction Closed")
                    .description("Auction #" + auctionId + " closed by seller.")
                    .build());
        } catch (AuctionException ex) {
            state.events.add(SimEvent.builder()
                    .id("EV-" + state.eventIdGen.getAndIncrement())
                    .stepNumber(step).eventType(ex.getClass().getSimpleName().toUpperCase()).status("ERROR")
                    .title("Close Rejected")
                    .description(ex.getMessage())
                    .build());
            throw ex;
        }
        return getSimSnapshot(state);
    }

    /**
     * Fires equal offers from owned workers against one captured sandbox generation.
     * Success includes only final outcomes, after every worker has terminated. The five-second
     * completion deadline triggers cancellation, not a hard response-time bound: cleanup waits
     * for termination, including any bid already committing. Cancellation never rolls back a bid.
     */
    public Map<String, Object> simRace(long auctionId, int bidderCount, int step) {
        SandboxState state = sandbox;
        if (bidderCount < 2 || bidderCount > 20) {
            throw new InvalidAuctionOperationException("bidderCount must be between 2 and 20");
        }
        Auction auction = requireAuction(state.repository, auctionId);
        BidIncrementStrategy strategy = requireStrategy(auction.getIncrementPolicy());
        double amount = strategy.minNextBid(auction);

        long[] racerIds = new long[bidderCount];
        for (int i = 0; i < bidderCount; i++) {
            Bidder racer = Bidder.builder().id(state.repository.nextBidderId())
                    .name("Racer-" + (i + 1)).email("racer" + (i + 1) + "@sim.local").build();
            state.repository.saveBidder(racer);
            racerIds[i] = racer.getId();
        }

        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(bidderCount);
        AtomicInteger succeeded = new AtomicInteger();
        AtomicInteger rejected = new AtomicInteger();
        AtomicReference<Throwable> workerFailure = new AtomicReference<>();
        Thread[] threads = new Thread[bidderCount];
        boolean completed = false;
        boolean interrupted = false;
        Throwable ownerFailure = null;
        try {
            for (int i = 0; i < bidderCount; i++) {
                long racerId = racerIds[i];
                threads[i] = new Thread(() -> {
                    try {
                        start.await();
                        placeRaceBid(state, auctionId, racerId, amount);
                        succeeded.incrementAndGet();
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    } catch (AuctionException e) {
                        rejected.incrementAndGet();
                    } catch (RuntimeException | Error e) {
                        workerFailure.compareAndSet(null, e);
                    } finally {
                        done.countDown();
                    }
                }, "auction-sim-racer-" + i);
                threads[i].start();
            }
            start.countDown();
            completed = done.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            interrupted = true;
            ownerFailure = e;
        } catch (RuntimeException | Error e) {
            ownerFailure = e;
        } finally {
            interrupted |= finishRaceWorkers(threads, !completed || workerFailure.get() != null);
            if (interrupted) Thread.currentThread().interrupt();
        }
        if (!completed || interrupted || workerFailure.get() != null
                || succeeded.get() + rejected.get() != bidderCount) {
            String reason = interrupted ? "owner interrupted"
                    : ownerFailure != null || workerFailure.get() != null ? "worker execution failed"
                    : !completed ? "completion deadline exceeded" : "a worker was cancelled";
            throw new AuctionRaceIncompleteException(reason,
                    ownerFailure != null ? ownerFailure : workerFailure.get());
        }

        Auction after = requireAuction(state.repository, auctionId);
        state.events.add(SimEvent.builder()
                .id("EV-" + state.eventIdGen.getAndIncrement())
                .stepNumber(step).eventType("RACE").status("SUCCESS")
                .title("Concurrent Bid Race")
                .description(bidderCount + " bidders raced to offer " + amount + " on auction #" + auctionId
                        + " at the same instant: " + succeeded.get() + " succeeded, " + rejected.get()
                        + " rejected. Winning bidder #" + after.getHighestBidderId() + " at " + after.getCurrentBid() + ".")
                .build()
                .addDetail("succeeded", succeeded.get())
                .addDetail("rejected", rejected.get())
                .addDetail("askAmount", amount));

        Map<String, Object> result = new LinkedHashMap<>(getSimSnapshot(state));
        Map<String, Object> race = new LinkedHashMap<>();
        race.put("bidderCount", bidderCount);
        race.put("askAmount", amount);
        race.put("succeeded", succeeded.get());
        race.put("rejected", rejected.get());
        race.put("winningBidderId", after.getHighestBidderId());
        race.put("finalBid", after.getCurrentBid());
        result.put("race", race);
        return result;
    }

    /** Interruptible ownership boundary only for racers; ordinary bid locking stays unchanged.
     * The existing bid operation reenters this same lock, preserving its one mutation path. */
    private void placeRaceBid(SandboxState state, long auctionId, long bidderId, double amount)
            throws InterruptedException {
        ReentrantLock lock = lockFor(auctionId);
        lock.lockInterruptibly();
        try {
            if (Thread.currentThread().isInterrupted()) throw new InterruptedException("Race cancelled");
            doPlaceBid(state.repository, state.notifier, auctionId, bidderId, amount);
        } finally {
            lock.unlock();
        }
    }

    /** Joins actual thread termination, not just the done latch. Interrupted cleanup continues
     * joining and returns the flag for restoration by the owner. An in-flight commit may finish;
     * a pathological non-cooperative callback can delay this wait beyond the completion deadline. */
    private boolean finishRaceWorkers(Thread[] threads, boolean cancel) {
        boolean interrupted = Thread.interrupted();
        if (cancel || interrupted) interruptRaceWorkers(threads);
        for (Thread thread : threads) {
            if (thread == null) continue;
            while (thread.isAlive()) {
                try {
                    thread.join();
                } catch (InterruptedException e) {
                    interrupted = true;
                    interruptRaceWorkers(threads);
                }
            }
        }
        return Thread.interrupted() | interrupted;
    }

    private void interruptRaceWorkers(Thread[] threads) {
        for (Thread thread : threads) {
            if (thread != null) thread.interrupt();
        }
    }

    public List<SimEvent> simGetEvents() {
        SandboxState state = sandbox;
        return List.copyOf(state.events);
    }

    // =========================================================================
    // SHARED INTERNALS — one path for live and sim alike
    // =========================================================================

    private Auction doCreateAuction(AuctionRepository repo, String itemName, String description, double startingBid,
                                     long durationMinutes, long startDelayMinutes,
                                     BidIncrementPolicy incrementPolicy, double incrementValue) {
        if (itemName == null || itemName.isBlank()) {
            throw new InvalidAuctionOperationException("Item name is required");
        }
        if (!Double.isFinite(startingBid) || startingBid <= 0) {
            throw new InvalidAuctionOperationException("Starting bid must be positive");
        }
        if (durationMinutes <= 0) {
            throw new InvalidAuctionWindowException("Duration must be positive");
        }
        if (startDelayMinutes < 0) {
            throw new InvalidAuctionWindowException("Start delay cannot be negative");
        }
        BidIncrementPolicy policy = incrementPolicy == null ? BidIncrementPolicy.FIXED : incrementPolicy;
        requireStrategy(policy); // throws InvalidAuctionOperationException if the policy is somehow unregistered
        if (!Double.isFinite(incrementValue)) {
            throw new InvalidAuctionOperationException("Increment value must be finite");
        }
        double incValue = incrementValue > 0 ? incrementValue
                : (policy == BidIncrementPolicy.PERCENTAGE ? 5.0 : 10.0);

        long now = now();
        long startTime;
        long endTime;
        try {
            startTime = Math.addExact(now, Math.multiplyExact(startDelayMinutes, 60_000L));
            endTime = Math.addExact(startTime, Math.multiplyExact(durationMinutes, 60_000L));
        } catch (ArithmeticException ex) {
            throw new InvalidAuctionWindowException("Auction window exceeds the supported time range");
        }

        Auction auction = Auction.builder()
                .id(repo.nextAuctionId())
                .itemName(itemName)
                .description(description)
                .startingBid(startingBid)
                .currentBid(startingBid)
                .highestBidderId(null)
                .status(startDelayMinutes > 0 ? AuctionStatus.PENDING : AuctionStatus.ACTIVE)
                .incrementPolicy(policy)
                .incrementValue(incValue)
                .createdAt(now)
                .startTime(startTime)
                .endTime(endTime)
                .build();
        repo.saveAuction(auction);
        return auction;
    }

    private Bidder doRegisterBidder(AuctionRepository repo, String name, String email) {
        if (name == null || name.isBlank()) {
            throw new InvalidAuctionOperationException("Name is required");
        }
        if (email == null || email.isBlank()) {
            throw new InvalidAuctionOperationException("Email is required");
        }
        Bidder bidder = Bidder.builder().id(repo.nextBidderId()).name(name).email(email).build();
        repo.saveBidder(bidder);
        return bidder;
    }

    /**
     * The ONE bid-mutation path for live and sim alike. Acquires the per-auction lock, re-checks
     * the lifecycle window and the current-highest-bid INSIDE that lock, and only then writes —
     * so two threads racing to place the same amount can never both observe themselves as
     * leading.
     */
    private Bid doPlaceBid(AuctionRepository repo, AuctionNotifier targetNotifier,
                            long auctionId, long bidderId, double amount) {
        if (!Double.isFinite(amount) || amount <= 0) {
            throw new InvalidAuctionOperationException("Bid amount must be positive");
        }
        ReentrantLock lock = lockFor(auctionId);
        lock.lock();
        try {
            Auction auction = requireAuction(repo, auctionId);
            requireBidder(repo, bidderId);
            requireBiddable(auction, now());

            BidIncrementStrategy strategy = requireStrategy(auction.getIncrementPolicy());
            double minNextBid = strategy.minNextBid(auction);
            if (amount < minNextBid) {
                throw new BidTooLowException(auctionId, amount, minNextBid);
            }

            double previousAmount = auction.getCurrentBid();
            Long previousBidderId = auction.getHighestBidderId();

            auction.setCurrentBid(amount);
            auction.setHighestBidderId(bidderId);
            repo.updateAuction(auction);

            Bid bid = Bid.builder()
                    .id(repo.nextBidId())
                    .auctionId(auctionId)
                    .bidderId(bidderId)
                    .amount(amount)
                    .timestamp(now())
                    .build();
            repo.saveBid(bid);

            if (previousBidderId != null && previousBidderId != bidderId) {
                Bidder previousBidder = repo.getBidder(previousBidderId);
                Bidder newBidder = repo.getBidder(bidderId);
                targetNotifier.publish(OutbidEvent.builder()
                        .auctionId(auctionId)
                        .itemName(auction.getItemName())
                        .previousBidderId(previousBidderId)
                        .previousBidderName(previousBidder != null ? previousBidder.getName() : "Bidder #" + previousBidderId)
                        .previousAmount(previousAmount)
                        .newBidderId(bidderId)
                        .newBidderName(newBidder != null ? newBidder.getName() : "Bidder #" + bidderId)
                        .newAmount(amount)
                        .timestamp(now())
                        .message((previousBidder != null ? previousBidder.getName() : "Bidder #" + previousBidderId)
                                + " has been outbid on \"" + auction.getItemName() + "\" — new leading bid "
                                + amount + " by " + (newBidder != null ? newBidder.getName() : "Bidder #" + bidderId))
                        .build());
            }
            return bid;
        } finally {
            lock.unlock();
        }
    }

    private Auction doCloseAuction(AuctionRepository repo, long auctionId) {
        ReentrantLock lock = lockFor(auctionId);
        lock.lock();
        try {
            Auction auction = requireAuction(repo, auctionId);
            if (auction.getStatus() == AuctionStatus.CLOSED) {
                throw new AuctionClosedException("Auction " + auctionId + " is already closed");
            }
            auction.setStatus(AuctionStatus.CLOSED);
            repo.updateAuction(auction);
            return auction;
        } finally {
            lock.unlock();
        }
    }

    /** Rejects a bid outside the auction's active window: not yet started, or already ended/closed. */
    private void requireBiddable(Auction auction, long now) {
        if (auction.getStatus() == AuctionStatus.CLOSED || auction.hasEnded(now)) {
            throw new AuctionClosedException("Auction " + auction.getId() + " (\"" + auction.getItemName()
                    + "\") has already closed — no further bids are accepted");
        }
        if (!auction.hasStarted(now)) {
            throw new InvalidAuctionWindowException("Auction " + auction.getId() + " (\"" + auction.getItemName()
                    + "\") has not started yet — bidding opens at " + auction.getStartTime());
        }
    }

    /** Flips PENDING -> ACTIVE / * -> CLOSED based on wall-clock time, under the auction's own
     *  lock so the write is never torn against a concurrent bid. Purely cosmetic bookkeeping —
     *  {@link #requireBiddable} never trusts this field, it re-derives the window from time
     *  directly, so a late sync can never let an invalid bid through. */
    private void syncStatus(AuctionRepository repo, Auction auction, long now) {
        if (auction.getStatus() == AuctionStatus.CLOSED) {
            return;
        }
        boolean shouldClose = auction.hasEnded(now);
        boolean shouldActivate = auction.getStatus() == AuctionStatus.PENDING && auction.hasStarted(now);
        if (!shouldClose && !shouldActivate) {
            return;
        }
        ReentrantLock lock = lockFor(auction.getId());
        lock.lock();
        try {
            if (auction.getStatus() == AuctionStatus.CLOSED) {
                return;
            }
            if (auction.hasEnded(now)) {
                auction.setStatus(AuctionStatus.CLOSED);
            } else if (auction.getStatus() == AuctionStatus.PENDING && auction.hasStarted(now)) {
                auction.setStatus(AuctionStatus.ACTIVE);
            }
            repo.updateAuction(auction);
        } finally {
            lock.unlock();
        }
    }

    private Auction requireAuction(AuctionRepository repo, long auctionId) {
        Auction auction = repo.getAuction(auctionId);
        if (auction == null) {
            throw new AuctionNotFoundException(auctionId);
        }
        return auction;
    }

    private Bidder requireBidder(AuctionRepository repo, long bidderId) {
        Bidder bidder = repo.getBidder(bidderId);
        if (bidder == null) {
            throw new BidderNotFoundException(bidderId);
        }
        return bidder;
    }

    private BidIncrementStrategy requireStrategy(BidIncrementPolicy policy) {
        BidIncrementStrategy strategy = strategyFactory.forPolicy(policy);
        if (strategy == null) {
            throw new InvalidAuctionOperationException("Unknown increment policy: " + policy);
        }
        return strategy;
    }

    private ReentrantLock lockFor(long auctionId) {
        return auctionLocks.computeIfAbsent(auctionId, id -> new ReentrantLock(true));
    }

    private long now() {
        return System.currentTimeMillis();
    }

    private SandboxState newSandbox(boolean initializeEvent) {
        SandboxState state = new SandboxState();
        AuctionInitializer.seedBidders(state.repository);
        AuctionInitializer.seedAuctions(state.repository, now());
        if (initializeEvent) {
            state.events.add(SimEvent.builder()
                    .id("EV-" + state.eventIdGen.getAndIncrement())
                    .stepNumber(1).eventType("INITIALIZE").status("SUCCESS")
                    .title("Sandbox Reset")
                    .description("Sim repository reseeded with 3 bidders (Alice, Bob, Charlie) and 4 auctions: "
                            + "\"Vintage Guitar\" (ACTIVE, fixed +10), \"Antique Pocket Watch\" (ACTIVE, +5%), "
                            + "\"Rare Stamp Collection\" (PENDING, +5%), \"Antique Clock\" (CLOSED).")
                    .build());
        }
        return state;
    }
}
