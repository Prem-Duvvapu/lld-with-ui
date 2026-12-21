package com.lld.airline;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lld.airline.controller.AirlineController;
import com.lld.airline.enums.FareType;
import com.lld.airline.model.Booking;
import com.lld.airline.model.Flight;
import com.lld.airline.model.Payment;
import com.lld.airline.model.Passenger;
import com.lld.airline.repository.AirlineRepository;
import com.lld.airline.service.AirlineService;
import com.lld.airline.service.PaymentProcessor;
import com.lld.airline.service.SeatLockManager;
import com.lld.airline.strategy.ClassBasedPricingStrategy;
import com.lld.airline.strategy.DemandSurgePricingStrategy;
import com.lld.airline.strategy.NonRefundableFarePolicy;
import com.lld.airline.strategy.PricingStrategyFactory;
import com.lld.airline.strategy.RefundPolicyFactory;
import com.lld.airline.strategy.TieredCancellationRefundPolicy;
import com.lld.config.GlobalExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Bounded request contract RED tests against the preserved baseline.
 * Uses the real controller, service, strategies and processor;
 * standalone MockMvc never opens a socket or starts scheduled cleanup.
 */
class AirlineRequestContractTest {
    private static final String USER = "request-user";
    private static final String SIM_FLIGHT = "SIM-AI-202";
    private static final String LIVE_HOLD = "/api/airline/flights/{flightId}/hold";
    private static final String LIVE_BOOK = "/api/airline/bookings";
    private static final String SIM_HOLD = "/api/airline/sim/hold";
    private static final String SIM_BOOK = "/api/airline/sim/book";
    private static final String SIM_CANCEL = "/api/airline/sim/cancel";
    private static final String MISSING = "<omitted>";

    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
    private final AtomicInteger paymentCalls = new AtomicInteger();
    private final List<Payment> processedPayments = new ArrayList<>();
    private AirlineRepository repository;
    private AirlineService service;
    private MockMvc mvc;
    private Flight liveFlight;

    @BeforeEach
    void setUp() {
        repository = new AirlineRepository();
        PaymentProcessor payments = new PaymentProcessor() {
            @Override
            public Payment processPayment(String bookingId, double amount, String method, String key) {
                paymentCalls.incrementAndGet();
                Payment result = super.processPayment(bookingId, amount, method, key);
                processedPayments.add(result);
                return result;
            }
        };
        service = new AirlineService(repository, new SeatLockManager(), payments,
                new RefundPolicyFactory(new TieredCancellationRefundPolicy(), new NonRefundableFarePolicy()),
                new PricingStrategyFactory(new ClassBasedPricingStrategy(), new DemandSurgePricingStrategy()));
        liveFlight = service.getAllFlights().stream()
                .filter(f -> f.getSeat("12A") != null && f.getSeat("12B") != null)
                .findFirst().orElseThrow();
        mvc = MockMvcBuilders.standaloneSetup(new AirlineController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(json))
                .build();
    }

    static Stream<Arguments> invalidSeatFields() {
        return Stream.of(LIVE_HOLD, LIVE_BOOK, SIM_HOLD, SIM_BOOK).flatMap(path ->
                Stream.of(MISSING, "null", "\"\"", "\"12A\"", "{}", "[]",
                                "[null]", "[7]", "[true]", "[\"\"]", "[\" \"]",
                                "[\"12A\",null]", "[\"12A\",7]", "[\"12A\",\"12A\"]")
                        .map(value -> Arguments.of(path, value)));
    }

    @ParameterizedTest(name = "{0}: seatNumbers={1}")
    @MethodSource("invalidSeatFields")
    void malformedOrDuplicateSeatNumbersAre400WithoutMutation(String path, String value) throws Exception {
        prepareBookingHold(path);
        ObjectNode body = validBody(path);
        replace(body, "seatNumbers", value);
        rejectUnchanged(path, json.writeValueAsString(body));
    }

    static Stream<Arguments> invalidStringFields() {
        Stream<Arguments> users = Stream.of(LIVE_HOLD, LIVE_BOOK, SIM_HOLD, SIM_BOOK)
                .flatMap(path -> invalidStrings().map(value -> Arguments.of(path, "userId", value)));
        Stream<Arguments> flights = Stream.of(LIVE_BOOK, SIM_HOLD, SIM_BOOK)
                .flatMap(path -> invalidStrings().map(value -> Arguments.of(path, "flightId", value)));
        return Stream.concat(users, flights);
    }

    private static Stream<String> invalidStrings() {
        return Stream.of("null", "7", "true", "{}", "[]", "\"\"", "\" \"");
    }

    @ParameterizedTest(name = "{0}: {1}={2}")
    @MethodSource("invalidStringFields")
    void malformedIdentifiersCannotReachLookupOrHoldMutation(String path, String field, String value)
            throws Exception {
        prepareBookingHold(path);
        ObjectNode body = validBody(path);
        replace(body, field, value);
        rejectUnchanged(path, json.writeValueAsString(body));
    }

    @Test
    void missingLiveBookingFlightIdIs400BeforeLookup() throws Exception {
        service.holdSeats(liveFlight.getFlightId(), List.of("12A"), USER);
        ObjectNode body = validBody(LIVE_BOOK);
        body.remove("flightId");
        rejectUnchanged(LIVE_BOOK, json.writeValueAsString(body));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "\"passenger\"", "{}", "[null]", "[7]", "[\"Alice\"]",
            "[{\"name\":7}]", "[{\"name\":null}]", "[{\"email\":false}]",
            "[{\"passportOrId\":{}}]", "[{\"passengerId\":[]}]",
            "[{\"email\":null}]", "[{\"passportOrId\":null}]", "[{\"passengerId\":null}]"
    })
    void malformedNestedPassengersAre400BeforeSeatConfirmation(String passengers) throws Exception {
        prepareBookingHold(LIVE_BOOK);
        ObjectNode body = validBody(LIVE_BOOK);
        body.set("passengers", json.readTree(passengers));
        rejectUnchanged(LIVE_BOOK, json.writeValueAsString(body));
    }

    static Stream<Arguments> invalidOptionalTextShapes() {
        Stream<Arguments> live = Stream.of("paymentMethod", "idempotencyKey", "fareType")
                .flatMap(field -> Stream.of("null", "7", "true", "{}", "[]")
                        .filter(value -> !field.equals("fareType") || !value.equals("null"))
                        .map(value -> Arguments.of(LIVE_BOOK, field, value)));
        Stream<Arguments> sim = Stream.of("passengerName", "fareType")
                .flatMap(field -> Stream.of("null", "7", "true", "{}", "[]")
                        .filter(value -> !field.equals("fareType") || !value.equals("null"))
                        .map(value -> Arguments.of(SIM_BOOK, field, value)));
        return Stream.concat(live, sim);
    }

    @ParameterizedTest(name = "{0}: {1}={2}")
    @MethodSource("invalidOptionalTextShapes")
    void suppliedOptionalTextMustHaveTheCorrectShape(String path, String field, String value)
            throws Exception {
        prepareBookingHold(path);
        ObjectNode body = validBody(path);
        replace(body, field, value);
        rejectUnchanged(path, json.writeValueAsString(body));
    }

    static Stream<Arguments> malformedBodies() {
        return Stream.of(LIVE_HOLD, LIVE_BOOK, SIM_HOLD, SIM_BOOK, SIM_CANCEL)
                .flatMap(path -> Stream.of("", "{}", "null", "[]", "7", "{")
                        .map(body -> Arguments.of(path, body)));
    }

    @ParameterizedTest(name = "{0}: body={1}")
    @MethodSource("malformedBodies")
    void missingOrUnreadableRequiredDataReturnsStructured400(String path, String body) throws Exception {
        rejectUnchanged(path, body);
    }

    @ParameterizedTest
    @ValueSource(strings = {"null", "7", "true", "{}", "[]", "\"\"", "\" \""})
    void malformedSandboxCancellationBookingIdIs400(String value) throws Exception {
        ObjectNode body = json.createObjectNode();
        body.set("bookingId", json.readTree(value));
        rejectUnchanged(SIM_CANCEL, json.writeValueAsString(body));
    }

    @ParameterizedTest
    @ValueSource(strings = {"-1", "-2147483648", "1.5", "true", "{}", "[]", "2147483648", "\"tomorrow\""})
    void malformedSandboxCancellationHoursPreserveConfirmedBooking(String value) throws Exception {
        Booking booking = sandboxBooking();
        ObjectNode body = json.createObjectNode().put("bookingId", booking.getBookingId());
        body.set("hoursBeforeDeparture", json.readTree(value));
        rejectUnchanged(SIM_CANCEL, json.writeValueAsString(body));
    }

    @ParameterizedTest
    @ValueSource(strings = {LIVE_BOOK, SIM_BOOK})
    void unknownNonblankFareIsRejectedBeforeConfirmationOrPayment(String path) throws Exception {
        prepareBookingHold(path);
        ObjectNode body = validBody(path).put("fareType", "BASCI");
        rejectUnchanged(path, json.writeValueAsString(body));
    }

    @ParameterizedTest
    @ValueSource(strings = {MISSING, "null", "\"\"", "\" \"", "\" flexible \"", "\" basic \""})
    void liveSupportedFareSpellingsKeepTheirExistingDefaults(String fare) throws Exception {
        prepareBookingHold(LIVE_BOOK);
        ObjectNode body = validBody(LIVE_BOOK);
        replace(body, "fareType", fare);
        MvcResult result = mvc.perform(post(LIVE_BOOK).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body)))
                .andExpect(status().isOk()).andReturn();
        JsonNode booking = json.readTree(result.getResponse().getContentAsString());
        assertEquals(fare.contains("basic") ? "BASIC" : "FLEXIBLE", booking.path("fareType").asText());
        assertEquals(1, paymentCalls.get());
    }

    @ParameterizedTest
    @ValueSource(strings = {LIVE_BOOK})
    void passengerCountMismatchIs400BeforeConfirmation(String path) throws Exception {
        prepareBookingHold(path);
        ObjectNode body = validBody(path);
        body.set("passengers", json.readTree("[{},{}]"));
        rejectUnchanged(path, json.writeValueAsString(body));
    }

    static Stream<Arguments> invalidDirectSeatSelections() {
        return Stream.of(LIVE_HOLD, LIVE_BOOK, SIM_HOLD, SIM_BOOK).flatMap(path ->
                Stream.<List<?>>of(null, Collections.singletonList(null), List.of(7), List.of("12A", "12A"))
                        .map(seats -> Arguments.of(path, seats)));
    }

    @ParameterizedTest(name = "direct {0}: seats={1}")
    @MethodSource("invalidDirectSeatSelections")
    @SuppressWarnings("unchecked")
    void directServiceSeatPreconditionsAlsoPrecedeMutation(String path, List<?> seats) {
        prepareBookingHold(path);
        JsonNode before = state();
        assertAll(
                () -> assertThrows(IllegalArgumentException.class,
                        () -> directSelection(path, (List<String>) seats, USER)),
                () -> assertEquals(before, state()),
                () -> assertEquals(0, paymentCalls.get()));
    }

    @ParameterizedTest
    @ValueSource(strings = {LIVE_HOLD, LIVE_BOOK, SIM_HOLD, SIM_BOOK})
    void directNullUserCannotMutateSeatsOrSimulationEvents(String path) {
        prepareBookingHold(path);
        JsonNode before = state();
        assertAll(
                () -> assertThrows(IllegalArgumentException.class,
                        () -> directSelection(path, List.of("12A"), null)),
                () -> assertEquals(before, state()),
                () -> assertEquals(0, paymentCalls.get()));
    }

    @Test
    void directNullPassengerIsRejectedBeforeConfirmation() {
        prepareBookingHold(LIVE_BOOK);
        JsonNode before = state();
        assertAll(
                () -> assertThrows(IllegalArgumentException.class, () -> service.bookFlight(
                        liveFlight.getFlightId(), List.of("12A"), Collections.singletonList(null),
                        USER, "CARD", "null-passenger", FareType.FLEXIBLE)),
                () -> assertEquals(before, state()),
                () -> assertEquals(0, paymentCalls.get()));
    }

    private void directSelection(String path, List<String> seats, String user) {
        switch (path) {
            case LIVE_HOLD -> service.holdSeats(liveFlight.getFlightId(), seats, user);
            case LIVE_BOOK -> service.bookFlight(liveFlight.getFlightId(), seats,
                    List.of(new Passenger("P1", "Alice", "not-an-email", "ID1")),
                    user, "CARD", "direct", FareType.FLEXIBLE);
            case SIM_HOLD -> service.simHold(SIM_FLIGHT, seats, user);
            case SIM_BOOK -> service.simBook(SIM_FLIGHT, seats, "Alice", user, FareType.FLEXIBLE);
            default -> fail("Unsupported test path " + path);
        }
    }

    @Test
    void textualPassengerAndPaymentValuesHaveNoNewPolicyOrEmailRestriction() throws Exception {
        prepareBookingHold(LIVE_BOOK);
        ObjectNode body = validBody(LIVE_BOOK).put("paymentMethod", "custom-payment");
        body.set("passengers", json.readTree(
                "[{\"name\":\"  Alice  \",\"email\":\"not-an-email\"}]"));
        MvcResult result = mvc.perform(post(LIVE_BOOK).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body)))
                .andExpect(status().isOk()).andReturn();
        JsonNode booking = json.readTree(result.getResponse().getContentAsString());
        assertEquals("  Alice  ", booking.path("passengers").get(0).path("name").asText());
        assertEquals("not-an-email", booking.path("passengers").get(0).path("email").asText());
        assertEquals("custom-payment", processedPayments.get(0).getPaymentMethod());
    }

    @ParameterizedTest
    @ValueSource(strings = {MISSING, "null", "[]"})
    void defaultGeneratedPassengersAndLiveBookingDefaultsRemainUsable(String passengers) throws Exception {
        List<String> seats = List.of("12B", "12A");
        double expected = liveFlight.getSeat("12A").getBasePrice() + liveFlight.getSeat("12B").getBasePrice();
        ObjectNode hold = json.createObjectNode();
        hold.set("seatNumbers", json.valueToTree(seats));
        JsonNode simBefore = json.valueToTree(service.getSimSnapshots());

        mvc.perform(post(route(LIVE_HOLD)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(hold)))
                .andExpect(status().isOk());
        assertEquals("guest-user", liveFlight.getSeat("12A").getHeldByUserId());

        ObjectNode body = json.createObjectNode().put("flightId", liveFlight.getFlightId());
        body.set("seatNumbers", json.valueToTree(seats));
        replace(body, "passengers", passengers);
        MvcResult result = mvc.perform(post(LIVE_BOOK).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body)))
                .andExpect(status().isOk()).andReturn();
        JsonNode booked = json.readTree(result.getResponse().getContentAsString());
        assertAll(
                () -> assertEquals("CONFIRMED", booked.path("status").asText()),
                () -> assertEquals("guest-user", booked.path("userId").asText()),
                () -> assertEquals("FLEXIBLE", booked.path("fareType").asText()),
                () -> assertEquals(json.valueToTree(seats), booked.get("seatNumbers")),
                () -> assertEquals(2, booked.path("passengers").size()),
                () -> assertEquals("Passenger 12B", booked.path("passengers").get(0).path("name").asText()),
                () -> assertEquals("Passenger 12A", booked.path("passengers").get(1).path("name").asText()),
                () -> assertEquals(expected, booked.path("totalAmount").asDouble(), 0.000001),
                () -> assertEquals(1, paymentCalls.get()),
                () -> assertEquals(1, service.getUserBookings("guest-user").size()),
                () -> assertEquals(simBefore, json.valueToTree(service.getSimSnapshots())));
        Payment payment = processedPayments.get(0);
        assertAll(
                () -> assertEquals("CARD", payment.getPaymentMethod()),
                () -> assertNotNull(payment.getIdempotencyKey()),
                () -> assertFalse(payment.getIdempotencyKey().isBlank()),
                () -> assertEquals(expected, payment.getAmount(), 0.000001));
    }

    @Test
    void omittedPassengerFieldsKeepTheirExistingGeneratedDefaults() throws Exception {
        prepareBookingHold(LIVE_BOOK);
        ObjectNode body = validBody(LIVE_BOOK);
        body.set("passengers", json.readTree("[{}]"));
        MvcResult result = mvc.perform(post(LIVE_BOOK).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body)))
                .andExpect(status().isOk()).andReturn();
        JsonNode passenger = json.readTree(result.getResponse().getContentAsString()).path("passengers").get(0);
        assertEquals("Passenger", passenger.path("name").asText());
        assertEquals("passenger@air.com", passenger.path("email").asText());
        assertFalse(passenger.path("passengerId").asText().isBlank());
        assertTrue(passenger.path("passportOrId").asText().startsWith("ID-"));
    }

    @ParameterizedTest
    @ValueSource(strings = {MISSING, "null", "\"\"", "\" \"", "\" flexible \"", "\" basic \""})
    void sandboxDefaultsAndSupportedFareSpellingsArePreserved(String fare) throws Exception {
        ObjectNode body = json.createObjectNode();
        body.set("seatNumbers", json.readTree("[\"12A\"]"));
        mvc.perform(post(SIM_HOLD).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body))).andExpect(status().isOk());
        replace(body, "fareType", fare);
        mvc.perform(post(SIM_BOOK).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body))).andExpect(status().isOk());
        Booking booking = findSandboxBooking("Sim-User-1");
        assertEquals("SIM-AI-202", booking.getFlightId());
        assertEquals(FareType.valueOf(fare.contains("basic") ? "BASIC" : "FLEXIBLE"), booking.getFareType());
        assertEquals("Sim Passenger (12A)", booking.getPassengers().get(0).getName());
        assertEquals(0, paymentCalls.get(), "Sandbox must not call the live processor");
        assertTrue(repository.getBookingsByUser("Sim-User-1").isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {MISSING, "null", "25", "\"25\""})
    void sandboxCancellationKeepsDefaultHoursAndQuotedIntegerCompatibility(String hours) throws Exception {
        Booking booking = sandboxBooking();
        ObjectNode body = json.createObjectNode().put("bookingId", booking.getBookingId());
        replace(body, "hoursBeforeDeparture", hours);
        mvc.perform(post(SIM_CANCEL).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body))).andExpect(status().isOk());
        assertEquals(booking.getTotalAmount(), booking.getRefundAmount(), 0.000001);
        assertEquals("REFUNDED", booking.getStatus().name());
        assertEquals("BOOKING_CANCELLED", service.getSimEvents().get(service.getSimEvents().size() - 1).getType());
    }

    @ParameterizedTest
    @ValueSource(strings = {LIVE_HOLD, LIVE_BOOK})
    void validUnknownFlightStillUsesTheDomain404Contract(String path) throws Exception {
        JsonNode before = state();
        ObjectNode body = validBody(path).put("flightId", "UNKNOWN-FLIGHT");
        String route = LIVE_HOLD.equals(path) ? "/api/airline/flights/UNKNOWN-FLIGHT/hold" : path;
        mvc.perform(post(route).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(body)))
                .andExpect(status().isNotFound());
        assertEquals(before, state());
        assertEquals(0, paymentCalls.get());
    }

    @Test
    void terminalSandboxCancellationKeepsThe200FailureEventSnapshotContract() throws Exception {
        Booking original = sandboxBooking();
        service.simCancel(original.getBookingId(), 25);
        service.simHold(SIM_FLIGHT, List.of("12A"), "replacement-user");
        JsonNode before = json.valueToTree(service.getSimSnapshots());
        MvcResult result = mvc.perform(post(SIM_CANCEL).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(json.createObjectNode()
                                .put("bookingId", original.getBookingId()).put("hoursBeforeDeparture", 1))))
                .andExpect(status().isOk()).andReturn();
        JsonNode response = json.readTree(result.getResponse().getContentAsString());
        // Normalize only JSON numeric node width when comparing HTTP parsing with valueToTree.
        assertEquals(json.readTree(json.writeValueAsString(before.path("flights"))), response.path("flights"));
        assertEquals(json.readTree(json.writeValueAsString(before.path("bookings"))), response.path("bookings"));
        assertEquals(before.path("events").size() + 1, response.path("events").size());
        assertEquals("CANCEL_FAILED", response.path("events").get(response.path("events").size() - 1).path("type").asText());
        assertEquals(0, paymentCalls.get());
    }

    @Test
    void unknownNonblankSandboxBookingKeepsTheFailureEventContract() throws Exception {
        mvc.perform(post(SIM_CANCEL).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingId\":\"SIM-MISSING\"}"))
                .andExpect(status().isOk());
        assertEquals("CANCEL_FAILED", service.getSimEvents().get(service.getSimEvents().size() - 1).getType());
        assertEquals(0, paymentCalls.get());
    }

    private void prepareBookingHold(String path) {
        if (LIVE_BOOK.equals(path)) service.holdSeats(liveFlight.getFlightId(), List.of("12A"), USER);
        if (SIM_BOOK.equals(path)) service.simHold(SIM_FLIGHT, List.of("12A"), USER);
    }

    private Booking sandboxBooking() {
        service.simHold(SIM_FLIGHT, List.of("12A"), USER);
        service.simBook(SIM_FLIGHT, List.of("12A"), "Alice", USER, FareType.FLEXIBLE);
        return findSandboxBooking(USER);
    }

    private Booking findSandboxBooking(String user) {
        return ((Collection<?>) service.getSimSnapshots().get("bookings")).stream()
                .map(Booking.class::cast).filter(b -> user.equals(b.getUserId())).findFirst().orElseThrow();
    }

    private ObjectNode validBody(String path) {
        ObjectNode body = json.createObjectNode()
                .put("flightId", (LIVE_HOLD.equals(path) || LIVE_BOOK.equals(path))
                        ? liveFlight.getFlightId() : SIM_FLIGHT)
                .put("userId", USER);
        body.set("seatNumbers", json.valueToTree(List.of("12A")));
        return body;
    }

    private void replace(ObjectNode body, String field, String raw) throws Exception {
        if (MISSING.equals(raw)) body.remove(field);
        else body.set(field, json.readTree(raw));
    }

    private String route(String path) {
        return path.replace("{flightId}", liveFlight.getFlightId());
    }

    private void rejectUnchanged(String path, String body) {
        JsonNode before = state(); // valueToTree copies mutable models, lists and maps NOW.
        int callsBefore = paymentCalls.get();
        assertAll("Rejected request: " + path + " " + body,
                () -> {
                    MvcResult result = mvc.perform(post(route(path)).contentType(MediaType.APPLICATION_JSON)
                                    .content(body)).andExpect(status().isBadRequest()).andReturn();
                    assertTrue(result.getResponse().getContentType().startsWith(MediaType.APPLICATION_JSON_VALUE));
                    JsonNode error = json.readTree(result.getResponse().getContentAsString());
                    assertAll(
                            () -> assertEquals(400, error.path("status").asInt()),
                            () -> assertFalse(error.path("error").asText().isBlank()),
                            () -> assertFalse(error.path("code").asText().isBlank()),
                            () -> assertDoesNotThrow(() -> Instant.parse(error.path("timestamp").asText())));
                },
                () -> assertEquals(before, state(), "Rejected input must preserve both live and sandbox state/events"),
                () -> assertEquals(callsBefore, paymentCalls.get(), "Rejected input must not attempt payment"));
    }

    private JsonNode state() {
        Map<String, Object> liveBookings = new TreeMap<>();
        for (String user : List.of(USER, "guest-user", "Sim-User-1", "", " ")) {
            liveBookings.put(user, repository.getBookingsByUser(user));
        }
        Map<String, Object> state = new TreeMap<>();
        state.put("liveSeats", flightSeats(service.getAllFlights()));
        state.put("liveBookings", liveBookings);
        state.put("simSeats", flightSeats((Collection<?>) service.getSimSnapshots().get("flights")));
        state.put("simBookings", service.getSimSnapshots().get("bookings"));
        state.put("simEvents", service.getSimEvents());
        return json.valueToTree(state);
    }

    private Map<String, Object> flightSeats(Collection<?> flights) {
        Map<String, Object> seats = new TreeMap<>();
        for (Object entry : flights) {
            Flight flight = (Flight) entry;
            seats.put(flight.getFlightId(), flight.getSeats());
        }
        // Avoid time-derived available-seat counters; assert persisted seat fields instead.
        return seats;
    }
}
