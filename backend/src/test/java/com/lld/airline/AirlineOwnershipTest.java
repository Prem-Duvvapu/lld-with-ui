package com.lld.airline;

import com.lld.airline.enums.*;
import com.lld.airline.exception.*;
import com.lld.airline.model.*;
import com.lld.airline.repository.AirlineRepository;
import com.lld.airline.service.*;
import com.lld.airline.strategy.*;
import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.ReentrantLock;
import static org.junit.jupiter.api.Assertions.*;

class AirlineOwnershipTest {
    private final SeatLockManager locks = new SeatLockManager();
    private AirlineService service(RefundPolicyFactory refunds) {
        return new AirlineService(new AirlineRepository(), locks, new PaymentProcessor(), refunds,
                new PricingStrategyFactory(new ClassBasedPricingStrategy(), new DemandSurgePricingStrategy()));
    }
    private RefundPolicyFactory refunds() {
        return new RefundPolicyFactory(new TieredCancellationRefundPolicy(), new NonRefundableFarePolicy());
    }
    private Booking book(AirlineService service, Flight flight, String user) {
        service.holdSeats(flight.getFlightId(), List.of("12A"), user);
        return service.bookFlight(flight.getFlightId(), List.of("12A"),
                List.of(Passenger.builder().name(user).build()), user, "CARD", "payment-" + user);
    }

    @Test void wrongOwnerCannotClearLiveHold() {
        AirlineService service = service(refunds());
        Flight flight = service.getAllFlights().get(0);
        service.holdSeats(flight.getFlightId(), List.of("12A"), "owner");
        Seat seat = flight.getSeat("12A");
        long expiry = seat.getHoldExpiresAt(), version = seat.getVersion();
        assertThrows(HoldExpiredException.class, () -> service.bookFlight(flight.getFlightId(),
                List.of("12A"), List.of(Passenger.builder().name("intruder").build()), "intruder", "CARD", "bad"));
        assertEquals(SeatStatus.HELD, seat.getStatus());
        assertEquals("owner", seat.getHeldByUserId());
        assertEquals(expiry, seat.getHoldExpiresAt());
        assertEquals(version, seat.getVersion());
        assertTrue(service.getUserBookings("intruder").isEmpty());
        locks.confirmSeats(flight.getFlightId(), List.of("12A"), "owner", flight);
        assertEquals(SeatStatus.BOOKED, seat.getStatus());
    }

    @Test void wrongOwnerCannotClearEvenExpiredHoldDuringConfirmation() {
        AirlineService service = service(refunds());
        Flight flight = service.getAllFlights().get(0);
        locks.holdSeats(flight.getFlightId(), List.of("12A"), "owner", -1, flight);
        Seat seat = flight.getSeat("12A");
        long expiry = seat.getHoldExpiresAt();
        assertThrows(HoldExpiredException.class, () -> locks.confirmSeats(flight.getFlightId(),
                List.of("12A"), "intruder", flight));
        assertEquals(SeatStatus.HELD, seat.getStatus());
        assertEquals("owner", seat.getHeldByUserId());
        assertEquals(expiry, seat.getHoldExpiresAt());
        locks.expireStaleHolds(flight);
        assertEquals(SeatStatus.AVAILABLE, seat.getStatus());
    }

    @Test void actualOwnersExpiredHoldStillGetsCleaned() {
        AirlineService service = service(refunds());
        Flight flight = service.getAllFlights().get(0);
        locks.holdSeats(flight.getFlightId(), List.of("12A"), "owner", -1, flight);
        Seat seat = flight.getSeat("12A");
        assertThrows(HoldExpiredException.class, () -> locks.confirmSeats(flight.getFlightId(),
                List.of("12A"), "owner", flight));
        assertEquals(SeatStatus.AVAILABLE, seat.getStatus());
        assertNull(seat.getHeldByUserId());
        assertEquals(0, seat.getHoldExpiresAt());
    }

    @Test void mixedBatchFailureDoesNotConfirmEarlierSeatOrClearOtherOwnersHold() {
        AirlineService service = service(refunds());
        Flight flight = service.getAllFlights().get(0);
        locks.holdSeats(flight.getFlightId(), List.of("12A"), "owner", 300000, flight);
        locks.holdSeats(flight.getFlightId(), List.of("12B"), "other", 300000, flight);
        assertThrows(HoldExpiredException.class, () -> locks.confirmSeats(flight.getFlightId(),
                List.of("12A", "12B"), "owner", flight));
        assertEquals(SeatStatus.HELD, flight.getSeat("12A").getStatus());
        assertEquals(SeatStatus.HELD, flight.getSeat("12B").getStatus());
        assertEquals("other", flight.getSeat("12B").getHeldByUserId());
    }

    @Test void staleConcurrentCancellationCannotReleaseNewCustomersBooking() throws Exception {
        CountDownLatch firstInRefund = new CountDownLatch(1), allowFirst = new CountDownLatch(1);
        CountDownLatch secondInRefund = new CountDownLatch(1), allowSecond = new CountDownLatch(1);
        AtomicInteger calculations = new AtomicInteger();
        RefundPolicyFactory controlled = new RefundPolicyFactory(new TieredCancellationRefundPolicy(),
                new NonRefundableFarePolicy()) {
            @Override public RefundPolicy forFareType(FareType type) {
                RefundPolicy delegate = super.forFareType(type);
                return (booking, departure, now) -> {
                    calculations.incrementAndGet();
                    if (Thread.currentThread().getName().equals("airline-first-cancel")) {
                        firstInRefund.countDown(); await(allowFirst);
                    } else if (Thread.currentThread().getName().equals("airline-stale-cancel")) {
                        secondInRefund.countDown(); await(allowSecond);
                    }
                    return delegate.calculateRefund(booking, departure, now);
                };
            }
        };
        AirlineService service = service(controlled);
        Flight flight = service.getAllFlights().get(0);
        Booking original = book(service, flight, "original");
        List<ReentrantLock> handle = locks.lockSeatsInOrder(flight.getFlightId(), List.of("12A"));
        ReentrantLock seatLock = handle.get(0);
        locks.unlockSeats(handle);
        AtomicReference<Throwable> firstFailure = new AtomicReference<>(), secondFailure = new AtomicReference<>();
        Thread first = new Thread(() -> cancel(service, original, firstFailure), "airline-first-cancel");
        Thread second = new Thread(() -> cancel(service, original, secondFailure), "airline-stale-cancel");
        try {
            first.start();
            assertTrue(firstInRefund.await(5, TimeUnit.SECONDS));
            second.start();
            // On the old implementation the stale call reaches refund before locking.
            // On the correction it queues on the exact real seat lock before rechecking status.
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (secondInRefund.getCount() != 0 && !seatLock.hasQueuedThread(second)
                    && System.nanoTime() < deadline) Thread.onSpinWait();
            assertTrue(secondInRefund.getCount() == 0 || seatLock.hasQueuedThread(second),
                    "Second cancellation must reach its controlled boundary");
            allowFirst.countDown();
            first.join(5000);
            assertFalse(first.isAlive());
            assertNull(firstFailure.get());
            Booking replacement = book(service, flight, "replacement");
            allowSecond.countDown();
            second.join(5000);
            assertFalse(second.isAlive());
            assertAll(
                    () -> assertInstanceOf(InvalidCancellationException.class, secondFailure.get()),
                    () -> assertEquals(1, calculations.get(), "Only the winning cancellation calculates a refund"),
                    () -> assertEquals(BookingStatus.CONFIRMED, replacement.getStatus()),
                    () -> assertEquals(SeatStatus.BOOKED, flight.getSeat("12A").getStatus()),
                    () -> assertEquals("replacement", flight.getSeat("12A").getHeldByUserId()));
        } finally {
            allowFirst.countDown(); allowSecond.countDown();
            first.interrupt(); second.interrupt();
            first.join(5000); second.join(5000);
            assertFalse(first.isAlive()); assertFalse(second.isAlive());
        }
    }

    @Test void repeatedConcurrentCancellationHasExactlyOneWinner() throws Exception {
        AtomicInteger refunds = new AtomicInteger();
        RefundPolicyFactory factory = new RefundPolicyFactory(new TieredCancellationRefundPolicy(),
                new NonRefundableFarePolicy()) {
            @Override public RefundPolicy forFareType(FareType type) {
                RefundPolicy delegate = super.forFareType(type);
                return (booking, departure, now) -> {
                    refunds.incrementAndGet();
                    return delegate.calculateRefund(booking, departure, now);
                };
            }
        };
        AirlineService service = service(factory);
        Flight flight = service.getAllFlights().get(0);
        Booking original = book(service, flight, "original");
        CountDownLatch ready = new CountDownLatch(8), start = new CountDownLatch(1);
        AtomicInteger winners = new AtomicInteger(), rejected = new AtomicInteger();
        List<Throwable> failures = new CopyOnWriteArrayList<>();
        List<Thread> threads = new ArrayList<>();
        try {
            for (int i = 0; i < 8; i++) {
                Thread t = new Thread(() -> {
                    ready.countDown();
                    try { await(start); service.cancelBooking(original.getBookingId()); winners.incrementAndGet(); }
                    catch (InvalidCancellationException expected) { rejected.incrementAndGet(); }
                    catch (Throwable failure) { failures.add(failure); }
                }, "airline-cancel-" + i);
                threads.add(t); t.start();
            }
            assertTrue(ready.await(5, TimeUnit.SECONDS)); start.countDown();
            for (Thread t : threads) { t.join(5000); assertFalse(t.isAlive()); }
            assertTrue(failures.isEmpty(), failures.toString());
            assertEquals(1, winners.get()); assertEquals(7, rejected.get());
            assertEquals(1, refunds.get());
            assertNotNull(original.getCancelledAt());
            Booking replacement = book(service, flight, "replacement");
            assertThrows(InvalidCancellationException.class, () -> service.cancelBooking(original.getBookingId()));
            assertEquals(BookingStatus.CONFIRMED, replacement.getStatus());
            assertEquals(SeatStatus.BOOKED, flight.getSeat("12A").getStatus());
        } finally {
            start.countDown();
            for (Thread t : threads) t.interrupt();
            for (Thread t : threads) { t.join(5000); assertFalse(t.isAlive()); }
        }
    }

    @Test void invalidCancellationContractsStillHold() {
        AirlineService service = service(refunds());
        assertThrows(InvalidCancellationException.class, () -> service.cancelBooking("missing"));
        Flight flight = service.getAllFlights().get(0);
        Booking booking = book(service, flight, "owner");
        flight.setDepartureTime(LocalDateTime.now().minusHours(1));
        assertThrows(InvalidCancellationException.class, () -> service.cancelBooking(booking.getBookingId()));
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus());
        assertEquals(SeatStatus.BOOKED, flight.getSeat("12A").getStatus());
    }

    @Test void refundFailurePreservesBookingAndReleasesAllSeatLocks() throws Exception {
        RuntimeException marker = new IllegalStateException("refund failed");
        RefundPolicyFactory failing = new RefundPolicyFactory(new TieredCancellationRefundPolicy(),
                new NonRefundableFarePolicy()) {
            @Override public RefundPolicy forFareType(FareType type) {
                return (booking, departure, now) -> { throw marker; };
            }
        };
        AirlineService service = service(failing);
        Flight flight = service.getAllFlights().get(0);
        Booking original = book(service, flight, "owner");
        List<ReentrantLock> handle = locks.lockSeatsInOrder(flight.getFlightId(), List.of("12A"));
        ReentrantLock seatLock = handle.get(0);
        locks.unlockSeats(handle);
        AtomicReference<Throwable> failure = new AtomicReference<>();
        Thread worker = new Thread(() -> cancel(service, original, failure), "airline-refund-failure");
        try {
            worker.start(); worker.join(5000);
            assertFalse(worker.isAlive());
            assertSame(marker, failure.get());
            assertEquals(BookingStatus.CONFIRMED, original.getStatus());
            assertNull(original.getCancelledAt());
            assertEquals(0, original.getRefundAmount());
            assertEquals(SeatStatus.BOOKED, flight.getSeat("12A").getStatus());
            assertTrue(seatLock.tryLock(1, TimeUnit.SECONDS), "Failed refund must release the seat lock");
            try { assertEquals("owner", flight.getSeat("12A").getHeldByUserId()); }
            finally { seatLock.unlock(); }
        } finally {
            worker.interrupt(); worker.join(5000); assertFalse(worker.isAlive());
        }
    }

    private static void cancel(AirlineService service, Booking booking, AtomicReference<Throwable> failure) {
        try { service.cancelBooking(booking.getBookingId()); }
        catch (Throwable t) { failure.set(t); }
    }
    private static void await(CountDownLatch gate) {
        try { if (!gate.await(8, TimeUnit.SECONDS)) throw new AssertionError("Gate timed out"); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new AssertionError(e); }
    }
}
