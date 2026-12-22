package com.lld.auction;

import com.lld.auction.exception.BidTooLowException;
import com.lld.auction.exception.InvalidAuctionOperationException;
import com.lld.auction.model.Auction;
import com.lld.auction.model.Bid;
import com.lld.auction.observer.AuctionNotifier;
import com.lld.auction.observer.InAppAuctionObserver;
import com.lld.auction.observer.OutbidEvent;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.service.AuctionService;
import com.lld.auction.strategy.BidIncrementPolicy;
import com.lld.auction.strategy.BidIncrementStrategyFactory;
import com.lld.auction.strategy.FixedIncrementStrategy;
import com.lld.auction.strategy.PercentageIncrementStrategy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class AuctionMinimumBidTest {
    private final List<OutbidEvent> delivered = new CopyOnWriteArrayList<>();
    private AuctionService service;

    @BeforeEach
    void setUp() {
        InAppAuctionObserver feed = new InAppAuctionObserver();
        service = new AuctionService(new AuctionRepository(),
                new AuctionNotifier(List.of(feed, delivered::add)), feed,
                new BidIncrementStrategyFactory(new FixedIncrementStrategy(), new PercentageIncrementStrategy()));
    }

    @ParameterizedTest
    @CsvSource({"0.01, 5, 0.02", "1, 0.01, 1.01", "1.001, 0.01, 1.01",
            "99.99, 5, 104.99", "33, 10, 36.30", "1, 0.5, 1.01"})
    void percentageUsesNearestCentButAlwaysAdvances(double current, double percent, double expected) {
        Auction auction = model(current, percent);
        assertEquals(expected, new PercentageIncrementStrategy().minNextBid(auction));
    }

    @ParameterizedTest
    @CsvSource({"0.01, 5, 0.02, 0.03", "1, 0.01, 1.01, 1.02"})
    void equalityRejectionPreservesCurrentHistoryAndBothObserverSinks(
            double starting, double percent, double first, double second) {
        Auction auction = service.createAuction("Cent boundary", "d", starting, 10, 0,
                BidIncrementPolicy.PERCENTAGE, percent);
        long alice = service.registerBidder("Alice", "alice@test").getId();
        long bob = service.registerBidder("Bob", "bob@test").getId();

        assertThrows(BidTooLowException.class, () -> service.placeBid(auction.getId(), alice, starting));
        assertEquals(starting, auction.getCurrentBid());
        assertNull(auction.getHighestBidderId());
        assertTrue(service.getBidsForAuction(auction.getId()).isEmpty());
        assertTrue(service.getNotifications().isEmpty());
        assertTrue(delivered.isEmpty());

        Bid opening = service.placeBid(auction.getId(), alice, first);
        assertThrows(BidTooLowException.class, () -> service.placeBid(auction.getId(), bob, first));
        assertEquals(first, auction.getCurrentBid());
        assertEquals(alice, auction.getHighestBidderId());
        assertEquals(List.of(opening), service.getBidsForAuction(auction.getId()));
        assertTrue(delivered.isEmpty());
        assertTrue(service.getNotifications().isEmpty());

        Bid outbid = service.placeBid(auction.getId(), bob, second);
        List<Bid> history = service.getBidsForAuction(auction.getId());
        List<OutbidEvent> notifications = service.getNotifications();
        assertEquals(2, history.size());
        assertTrue(history.containsAll(List.of(opening, outbid)));
        assertEquals(1, delivered.size());
        assertEquals(1, notifications.size());
        assertEquals(alice, notifications.get(0).getPreviousBidderId());
        assertEquals(bob, notifications.get(0).getNewBidderId());
        assertEquals(first, notifications.get(0).getPreviousAmount());
        assertEquals(second, notifications.get(0).getNewAmount());
        assertThrows(BidTooLowException.class, () -> service.placeBid(auction.getId(), alice, second));
        assertEquals(second, auction.getCurrentBid());
        assertEquals(bob, auction.getHighestBidderId());
        assertEquals(history, service.getBidsForAuction(auction.getId()));
        assertEquals(notifications, service.getNotifications());
        assertEquals(notifications, delivered);
    }

    @ParameterizedTest
    @CsvSource({"0.01, 5, 0.02", "1, 0.01, 1.01"})
    void twoOwnedBiddersContestingBoundaryProduceOneHistoryEntry(
            double starting, double percent, double offered) throws InterruptedException {
        Auction auction = service.createAuction("Contested cent", "d", starting, 10, 0,
                BidIncrementPolicy.PERCENTAGE, percent);
        long alice = service.registerBidder("Alice", "alice@test").getId();
        long bob = service.registerBidder("Bob", "bob@test").getId();
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger wins = new AtomicInteger();
        AtomicInteger rejections = new AtomicInteger();
        List<Throwable> failures = new CopyOnWriteArrayList<>();
        List<Long> winners = new CopyOnWriteArrayList<>();
        Thread[] workers = new Thread[2];
        long[] bidderIds = {alice, bob};
        for (int i = 0; i < workers.length; i++) {
            long bidderId = bidderIds[i];
            workers[i] = new Thread(() -> {
                ready.countDown();
                try {
                    if (!start.await(5, TimeUnit.SECONDS)) throw new AssertionError("Start gate timed out");
                    service.placeBid(auction.getId(), bidderId, offered);
                    winners.add(bidderId);
                    wins.incrementAndGet();
                } catch (BidTooLowException expected) {
                    rejections.incrementAndGet();
                } catch (Throwable failure) {
                    failures.add(failure);
                }
            }, "minimum-bid-boundary-" + i);
        }
        try {
            for (Thread worker : workers) worker.start();
            assertTrue(ready.await(5, TimeUnit.SECONDS), "Both owned bidders must reach the gate");
            start.countDown();
            for (Thread worker : workers) worker.join(5_000);
            for (Thread worker : workers) assertFalse(worker.isAlive(), "Owned bidder must finish");
            assertTrue(failures.isEmpty(), failures.toString());
            assertEquals(1, wins.get(), "Exactly one same-amount bid may be accepted");
            assertEquals(1, rejections.get());
            assertEquals(offered, auction.getCurrentBid());
            assertEquals(winners.get(0), auction.getHighestBidderId());
            List<Bid> history = service.getBidsForAuction(auction.getId());
            assertEquals(1, history.size());
            assertEquals(offered, history.get(0).getAmount());
            assertEquals(winners.get(0).longValue(), history.get(0).getBidderId());
            assertTrue(delivered.isEmpty(), "Rejected contender cannot publish an outbid event");
            assertTrue(service.getNotifications().isEmpty());
        } finally {
            start.countDown();
            for (Thread worker : workers) if (worker.isAlive()) worker.interrupt();
            for (Thread worker : workers) worker.join(5_000);
            for (Thread worker : workers) assertFalse(worker.isAlive(), "Fixture must leave no owned worker");
        }
    }

    @Test
    void percentageBeyondLongCentRangeIsNotSaturated() {
        assertEquals(105_000_000_000_000_000.0,
                new PercentageIncrementStrategy().minNextBid(model(100_000_000_000_000_000.0, 5)));
    }

    @ParameterizedTest
    @CsvSource({"1.0E16, 0.01", "1.7976931348623157E308, 1.7976931348623157E308"})
    void fixedCannotReturnAnUnchangedOrInfiniteMinimum(double current, double increment) {
        assertThrows(InvalidAuctionOperationException.class,
                () -> new FixedIncrementStrategy().minNextBid(model(current, increment)));
    }

    @Test
    void percentageOverflowIsTypedInsteadOfSaturatingToALowerMinimum() {
        assertThrows(InvalidAuctionOperationException.class,
                () -> new PercentageIncrementStrategy().minNextBid(model(Double.MAX_VALUE, 100)));
    }

    @ParameterizedTest
    @ValueSource(doubles = {Double.NaN, Double.POSITIVE_INFINITY, Double.NEGATIVE_INFINITY})
    void nonfiniteStrategyInputsAreTyped(double invalid) {
        for (boolean fixed : List.of(true, false)) {
            var strategy = fixed ? new FixedIncrementStrategy() : new PercentageIncrementStrategy();
            assertThrows(InvalidAuctionOperationException.class,
                    () -> strategy.minNextBid(model(invalid, 5)));
            assertThrows(InvalidAuctionOperationException.class,
                    () -> strategy.minNextBid(model(1, invalid)));
        }
    }

    @ParameterizedTest
    @EnumSource(BidIncrementPolicy.class)
    void overflowAfterAnAcceptedBidPreservesExistingHistoryAndNotifications(BidIncrementPolicy policy) {
        // Retain a notification from a different ordinary auction to detect feed clearing or publication.
        Auction ordinary = service.createAuction("Ordinary", "d", 100, 10, 0, BidIncrementPolicy.FIXED, 10);
        long alice = service.registerBidder("Alice", "alice@test").getId();
        long bob = service.registerBidder("Bob", "bob@test").getId();
        service.placeBid(ordinary.getId(), alice, 110);
        service.placeBid(ordinary.getId(), bob, 120);
        double increment = policy == BidIncrementPolicy.FIXED ? Double.MAX_VALUE / 2 : 100;
        Auction extreme = service.createAuction("Finite boundary", "d", Double.MAX_VALUE / 2,
                10, 0, policy, increment);
        Bid accepted = service.placeBid(extreme.getId(), alice, Double.MAX_VALUE);
        List<Bid> history = service.getBidsForAuction(extreme.getId());
        List<OutbidEvent> notifications = service.getNotifications();
        assertEquals(List.of(accepted), history);
        assertEquals(1, notifications.size());
        assertEquals(notifications, delivered);
        assertThrows(InvalidAuctionOperationException.class,
                () -> service.placeBid(extreme.getId(), bob, Double.MAX_VALUE));
        assertEquals(Double.MAX_VALUE, extreme.getCurrentBid());
        assertEquals(alice, extreme.getHighestBidderId());
        assertEquals(history, service.getBidsForAuction(extreme.getId()));
        assertEquals(notifications, service.getNotifications());
        assertEquals(notifications, delivered);
    }

    @Test
    void fixedLostIncrementRejectsBeforeAnyBidHistoryOrPublication() {
        Auction auction = service.createAuction("Precision boundary", "d", 1.0E16,
                10, 0, BidIncrementPolicy.FIXED, 0.01);
        long alice = service.registerBidder("Alice", "alice@test").getId();
        assertThrows(InvalidAuctionOperationException.class,
                () -> service.placeBid(auction.getId(), alice, 1.0E16));
        assertEquals(1.0E16, auction.getCurrentBid());
        assertNull(auction.getHighestBidderId());
        assertTrue(service.getBidsForAuction(auction.getId()).isEmpty());
        assertTrue(delivered.isEmpty());
        assertTrue(service.getNotifications().isEmpty());
    }

    @Test
    void percentageCentCannotCollapseWhenConvertedBackToDouble() {
        double current = 1.0E16;
        double percent = 1.0E-18;
        assertThrows(InvalidAuctionOperationException.class,
                () -> new PercentageIncrementStrategy().minNextBid(model(current, percent)));
        Auction auction = service.createAuction("Decimal conversion boundary", "d", current,
                10, 0, BidIncrementPolicy.PERCENTAGE, percent);
        long alice = service.registerBidder("Alice", "alice@test").getId();
        assertThrows(InvalidAuctionOperationException.class,
                () -> service.placeBid(auction.getId(), alice, current));
        assertEquals(current, auction.getCurrentBid());
        assertNull(auction.getHighestBidderId());
        assertTrue(service.getBidsForAuction(auction.getId()).isEmpty());
        assertTrue(service.getNotifications().isEmpty());
        assertTrue(delivered.isEmpty());
    }

    private Auction model(double current, double increment) {
        return Auction.builder().currentBid(current).incrementValue(increment).build();
    }
}
