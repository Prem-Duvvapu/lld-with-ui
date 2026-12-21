package com.lld.airline;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.lld.airline.enums.BookingStatus;
import com.lld.airline.enums.FareType;
import com.lld.airline.enums.SeatStatus;
import com.lld.airline.model.Booking;
import com.lld.airline.model.Flight;
import com.lld.airline.model.SimEvent;
import com.lld.airline.repository.AirlineRepository;
import com.lld.airline.service.AirlineService;
import com.lld.airline.service.PaymentProcessor;
import com.lld.airline.service.SeatLockManager;
import com.lld.airline.strategy.ClassBasedPricingStrategy;
import com.lld.airline.strategy.DemandSurgePricingStrategy;
import com.lld.airline.strategy.NonRefundableFarePolicy;
import com.lld.airline.strategy.PricingStrategyFactory;
import com.lld.airline.strategy.RefundPolicy;
import com.lld.airline.strategy.RefundPolicyFactory;
import com.lld.airline.strategy.TieredCancellationRefundPolicy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Bounded RED contract tests for sandbox cancellation only. The ordering is entirely
 * sequential: cancel A, allocate its seat to B, retry A. No sleeps or worker timing.
 * Existing live cancellation/hold ownership tests belong to the parent release.
 */
class AirlineSandboxCancellationContractTest {
    private static final String FLIGHT = "SIM-AI-202";
    private static final List<String> SEAT = List.of("12A");
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
    private final AtomicInteger refundCalculations = new AtomicInteger();
    private AirlineService service;

    @BeforeEach
    void setUp() {
        service = newService(new RefundPolicyFactory(
                new TieredCancellationRefundPolicy(), new NonRefundableFarePolicy()) {
            @Override
            public RefundPolicy forFareType(FareType type) {
                RefundPolicy actual = super.forFareType(type);
                return (booking, departure, cancellation) -> {
                    refundCalculations.incrementAndGet();
                    return actual.calculateRefund(booking, departure, cancellation);
                };
            }
        });
    }

    private AirlineService newService(RefundPolicyFactory refunds) {
        return new AirlineService(new AirlineRepository(), new SeatLockManager(), new PaymentProcessor(), refunds,
                new PricingStrategyFactory(new ClassBasedPricingStrategy(), new DemandSurgePricingStrategy()));
    }

    static Stream<Arguments> terminalFareAndReplacement() {
        return Stream.of(FareType.FLEXIBLE, FareType.BASIC)
                .flatMap(fare -> Stream.of(false, true).map(bookReplacement -> Arguments.of(fare, bookReplacement)));
    }

    @ParameterizedTest(name = "Original fare={0}; replacement booked={1}")
    @MethodSource("terminalFareAndReplacement")
    void staleCancellationMustNotReleaseAReplacementHoldOrBooking(FareType fare, boolean bookReplacement) {
        JsonNode liveBefore = json.valueToTree(service.getAllFlights());
        Booking original = book("Alice", fare);
        service.simCancel(original.getBookingId(), 25);
        assertEquals(fare == FareType.FLEXIBLE ? BookingStatus.REFUNDED : BookingStatus.CANCELLED,
                original.getStatus());
        JsonNode cancelledOriginal = json.valueToTree(original);

        service.simHold(FLIGHT, SEAT, "Bob");
        Booking replacement = bookReplacement ? finishBooking("Bob", FareType.FLEXIBLE) : null;
        Flight flight = sandboxFlight();
        assertEquals(bookReplacement ? SeatStatus.BOOKED : SeatStatus.HELD, flight.getSeat("12A").getStatus());
        assertEquals("Bob", flight.getSeat("12A").getHeldByUserId());
        JsonNode beforeRetry = inventory();
        JsonNode earlierEvents = json.valueToTree(service.getSimEvents());
        int eventCount = service.getSimEvents().size();

        // The intended sandbox refusal keeps the existing CANCEL_FAILED + snapshot convention.
        // It must happen before another refund evaluation, timestamp change or releaseSeats.
        assertAll(
                () -> assertDoesNotThrow(() -> service.simCancel(original.getBookingId(), 1)),
                () -> assertEquals(beforeRetry, inventory(), "A stale ID cannot mutate either booking or any seat"),
                () -> assertEquals(cancelledOriginal, json.valueToTree(original), "Keep the first refund and timestamp"),
                () -> assertEquals(1, refundCalculations.get(), "Terminal retry must not recalculate any refund"),
                () -> assertEquals(eventCount + 1, service.getSimEvents().size()),
                () -> assertEquals("CANCEL_FAILED", lastEvent().getType()),
                () -> assertEquals(1L, cancelledEventCount(), "Only the first cancellation may be committed"),
                () -> assertEquals(earlierEvents,
                        json.valueToTree(service.getSimEvents().subList(0, eventCount))),
                () -> assertEquals(liveBefore, json.valueToTree(service.getAllFlights())),
                () -> {
                    if (replacement != null) assertEquals(BookingStatus.CONFIRMED, replacement.getStatus());
                    JsonNode beforeThirdUser = inventory();
                    service.simHold(FLIGHT, SEAT, "Carol");
                    assertAll(
                            () -> assertEquals("HOLD_COLLISION", lastEvent().getType()),
                            () -> assertEquals(beforeThirdUser, inventory(), "Third user must still be refused"),
                            () -> assertEquals("Bob", flight.getSeat("12A").getHeldByUserId()));
                });
    }

    @ParameterizedTest
    @EnumSource(FareType.class)
    void terminalRetryWithoutReallocationAlsoKeepsTheOriginalOutcome(FareType fare) {
        Booking original = book("Alice", fare);
        service.simCancel(original.getBookingId(), 25);
        JsonNode before = inventory();
        int events = service.getSimEvents().size();
        service.simCancel(original.getBookingId(), 1);
        assertAll(
                () -> assertEquals(before, inventory()),
                () -> assertEquals(1, refundCalculations.get()),
                () -> assertEquals(events + 1, service.getSimEvents().size()),
                () -> assertEquals("CANCEL_FAILED", lastEvent().getType()),
                () -> assertEquals(1L, cancelledEventCount()),
                () -> assertEquals(SeatStatus.AVAILABLE, sandboxFlight().getSeat("12A").getStatus()));
    }

    @Test
    void unknownNonblankBookingKeepsFailureEventWithoutChangingInventory() {
        JsonNode before = inventory();
        int events = service.getSimEvents().size();
        service.simCancel("SIM-BK-NOT-FOUND", 25);
        assertAll(
                () -> assertEquals(before, inventory()),
                () -> assertEquals(0, refundCalculations.get()),
                () -> assertEquals(events + 1, service.getSimEvents().size()),
                () -> assertEquals("CANCEL_FAILED", lastEvent().getType()));
    }

    @Test
    void negativeNoticeIsRejectedBeforeRefundEventsOrInventoryChanges() {
        Booking original = book("Alice", FareType.FLEXIBLE);
        JsonNode before = inventory();
        JsonNode eventsBefore = json.valueToTree(service.getSimEvents());
        assertAll(
                () -> assertThrows(IllegalArgumentException.class,
                        () -> service.simCancel(original.getBookingId(), -1)),
                () -> assertEquals(before, inventory()),
                () -> assertEquals(eventsBefore, json.valueToTree(service.getSimEvents())),
                () -> assertEquals(0, refundCalculations.get()));
    }

    static Stream<Arguments> supportedRefundBoundaries() {
        return Stream.of(FareType.FLEXIBLE, FareType.BASIC).flatMap(fare ->
                Stream.of(25, 24, 23, 2, 1, 0, Integer.MAX_VALUE)
                        .map(hours -> Arguments.of(fare, hours)));
    }

    @ParameterizedTest(name = "fare={0}; hoursBeforeDeparture={1}")
    @MethodSource("supportedRefundBoundaries")
    void firstCancellationPreservesSupportedRefundBoundaries(FareType fare, int hours) {
        Booking booking = book("Alice", fare);
        double total = booking.getTotalAmount();
        assertTrue(total > 0, "The fixture must have a nonzero server price");
        double expected = fare == FareType.BASIC ? 0 : hours >= 24 ? total : hours >= 2 ? total / 2 : 0;
        int eventCount = service.getSimEvents().size();
        service.simCancel(booking.getBookingId(), hours);
        assertAll(
                () -> assertEquals(expected, booking.getRefundAmount(), 0.000001),
                () -> assertEquals(expected > 0 ? BookingStatus.REFUNDED : BookingStatus.CANCELLED, booking.getStatus()),
                () -> assertNotNull(booking.getCancelledAt()),
                () -> assertEquals(1, refundCalculations.get()),
                () -> assertEquals(eventCount + 1, service.getSimEvents().size()),
                () -> assertEquals("BOOKING_CANCELLED", lastEvent().getType()),
                () -> assertEquals(SeatStatus.AVAILABLE, sandboxFlight().getSeat("12A").getStatus()),
                () -> assertNull(sandboxFlight().getSeat("12A").getHeldByUserId()),
                () -> assertEquals(0L, sandboxFlight().getSeat("12A").getHoldExpiresAt()));
    }

    @Test
    void refundCalculationFailureKeepsSandboxBookingAndSeatState() {
        IllegalStateException marker = new IllegalStateException("controlled sandbox refund failure");
        service = newService(new RefundPolicyFactory(
                new TieredCancellationRefundPolicy(), new NonRefundableFarePolicy()) {
            @Override
            public RefundPolicy forFareType(FareType type) {
                return (booking, departure, cancellation) -> { throw marker; };
            }
        });
        Booking original = book("Alice", FareType.FLEXIBLE);
        JsonNode before = inventory();
        JsonNode eventsBefore = json.valueToTree(service.getSimEvents());
        assertAll(
                () -> assertSame(marker, assertThrows(IllegalStateException.class,
                        () -> service.simCancel(original.getBookingId(), 25))),
                () -> assertEquals(before, inventory()),
                () -> assertEquals(eventsBefore, json.valueToTree(service.getSimEvents())));
    }

    private Booking book(String user, FareType fare) {
        service.simHold(FLIGHT, SEAT, user);
        assertEquals(SeatStatus.HELD, sandboxFlight().getSeat("12A").getStatus(), "Successful setup hold");
        return finishBooking(user, fare);
    }

    private Booking finishBooking(String user, FareType fare) {
        service.simBook(FLIGHT, SEAT, user, user, fare);
        Booking booking = ((Collection<?>) service.getSimSnapshots().get("bookings")).stream()
                .map(Booking.class::cast).filter(b -> user.equals(b.getUserId()))
                .findFirst().orElseThrow();
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus(), "Successful setup booking");
        assertEquals(SeatStatus.BOOKED, sandboxFlight().getSeat("12A").getStatus());
        return booking;
    }

    private Flight sandboxFlight() {
        return ((Collection<?>) service.getSimSnapshots().get("flights")).stream()
                .map(Flight.class::cast).filter(f -> FLIGHT.equals(f.getFlightId())).findFirst().orElseThrow();
    }

    private long cancelledEventCount() {
        return service.getSimEvents().stream().filter(event -> "BOOKING_CANCELLED".equals(event.getType())).count();
    }

    private SimEvent lastEvent() {
        List<SimEvent> events = service.getSimEvents();
        return events.get(events.size() - 1);
    }

    private JsonNode inventory() {
        Map<String, Object> seats = new TreeMap<>();
        for (Object value : (Collection<?>) service.getSimSnapshots().get("flights")) {
            Flight flight = (Flight) value;
            seats.put(flight.getFlightId(), flight.getSeats());
        }
        // Copies current scalar fields/lists; retaining snapshot model aliases would hide mutations.
        return json.valueToTree(Map.of("seats", seats, "bookings", service.getSimSnapshots().get("bookings")));
    }
}
