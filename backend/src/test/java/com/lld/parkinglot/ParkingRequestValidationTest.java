package com.lld.parkinglot;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lld.config.GlobalExceptionHandler;
import com.lld.parkinglot.config.ParkingLotInitializer;
import com.lld.parkinglot.controller.ParkingLotController;
import com.lld.parkinglot.exception.InvalidParkingRequestException;
import com.lld.parkinglot.model.Ticket;
import com.lld.parkinglot.repository.ParkingLotRepository;
import com.lld.parkinglot.service.ParkingLotService;
import com.lld.parkinglot.service.ParkingLotSimService;
import com.lld.parkinglot.strategy.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** Rejected requests must keep both the live and sandbox state, including unpaid tickets, intact. */
class ParkingRequestValidationTest {
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
    private ParkingLotRepository repository;
    private ParkingLotService live;
    private ParkingLotSimService sim;
    private MockMvc http;

    @BeforeEach
    void setUp() {
        repository = new ParkingLotRepository();
        new ParkingLotInitializer(repository).run();
        var spots = new SpotAssignmentStrategyFactory(new NearestSpotStrategy(), new FarthestSpotStrategy());
        var prices = new PricingStrategyFactory(new HourlyPricingStrategy(), new FlatRatePricingStrategy(), new DynamicPricingStrategy());
        live = new ParkingLotService(repository, spots, prices);
        sim = new ParkingLotSimService(spots, prices);
        live.entry("G1", "LIVE-RETAINED", "CAR");
        sim.entry("SIM-RETAINED", "TRUCK", "FARTHEST");
        http = MockMvcBuilders.standaloneSetup(new ParkingLotController(live, sim))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(json)).build();
    }

    static Stream<Arguments> malformedTickets() {
        return Stream.of("/exit/scan", "/exit/pay", "/sim/scan", "/sim/pay")
                .flatMap(path -> Stream.of("omitted", "null", "", " ", "\t\r\n")
                        .map(value -> Arguments.of(path, value)));
    }

    @ParameterizedTest
    @MethodSource("malformedTickets")
    void malformedTicketFieldsAreTyped400AndPreserveBothLots(String path, String value) throws Exception {
        var body = validRequest();
        setMalformedField(body, "ticketNumber", value);
        assertRejectedWithoutMutation(path, body, 400, "InvalidParkingRequestException", "Ticket number");
    }

    static Stream<Arguments> malformedGates() {
        return Stream.of("/entry", "/exit/scan", "/exit/pay", "/exit")
                .flatMap(path -> Stream.of("omitted", "null", "", " ", "\t\r\n")
                        .map(value -> Arguments.of(path, value)));
    }

    @ParameterizedTest
    @MethodSource("malformedGates")
    void malformedGateFieldsAreTyped400BeforeLookingUpOtherFields(String path, String value) throws Exception {
        var body = path.equals("/entry")
                ? json.createObjectNode().put("gateId", "G1").put("vehicleNumber", "NEW-VEHICLE").put("vehicleType", "CAR")
                : validRequest();
        setMalformedField(body, "gateId", value);
        assertRejectedWithoutMutation(path, body, 400, path.equals("/entry") ? "BAD_REQUEST" : "InvalidParkingRequestException", "Gate ID");
    }

    static Stream<Arguments> unknownTickets() {
        return Stream.of("/exit/scan", "/exit/pay", "/sim/scan", "/sim/pay")
                .flatMap(path -> Stream.of("MISSING", " TKT-00001 ").map(value -> Arguments.of(path, value)));
    }

    @ParameterizedTest
    @MethodSource("unknownTickets")
    void unknownNonblankTicketsRemain404WithoutTrimmingIdentifiers(String path, String ticket) throws Exception {
        assertRejectedWithoutMutation(path, validRequest().put("ticketNumber", ticket), 404,
                "TicketNotFoundException", ticket);
    }

    static Stream<Arguments> validationOrder() {
        return Stream.of(
                Arguments.of("/exit/scan", "MISSING", "", "INVALID", 404, "GateNotFoundException", "MISSING"),
                Arguments.of("/exit/pay", "G1", "", "INVALID", 400, "InvalidGateTypeException", "EXIT"),
                Arguments.of("/exit/scan", "G3", "", "INVALID", 400, "InvalidParkingRequestException", "Ticket number"),
                Arguments.of("/exit/pay", "G3", "", "INVALID", 400, "InvalidParkingRequestException", "Unknown pricing strategy"),
                Arguments.of("/sim/scan", "G3", "", "INVALID", 400, "InvalidParkingRequestException", "Ticket number"),
                Arguments.of("/sim/pay", "G3", "", "INVALID", 400, "InvalidParkingRequestException", "Unknown pricing strategy"),
                Arguments.of("/exit/scan", "G3", "MISSING", "INVALID", 404, "TicketNotFoundException", "MISSING"));
    }

    @ParameterizedTest
    @MethodSource("validationOrder")
    void preservesGateThenScanTicketOrPaymentPricingValidationOrder(String path, String gate, String ticket,
            String price, int status, String code, String message) throws Exception {
        assertRejectedWithoutMutation(path, validRequest().put("gateId", gate).put("ticketNumber", ticket)
                .put("pricingStrategy", price), status, code, message);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {" ", "\t\r\n"})
    void publicServiceOperationsRejectMalformedTicketIdsWithoutControllerValidation(String ticket) {
        JsonNode before = snapshot();
        assertThrows(InvalidParkingRequestException.class, () -> live.scanTicket("G3", ticket, "HOURLY"));
        assertThrows(InvalidParkingRequestException.class, () -> live.payAndExit("G3", ticket, "HOURLY", "CARD"));
        assertThrows(InvalidParkingRequestException.class, () -> live.exit("G3", ticket));
        assertThrows(InvalidParkingRequestException.class, () -> sim.scan(ticket, "HOURLY"));
        assertThrows(InvalidParkingRequestException.class, () -> sim.pay(ticket, "HOURLY", "CARD"));
        assertEquals(before, snapshot());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {" ", "\t\r\n"})
    void publicLiveOperationsRejectMalformedGatesWithoutControllerValidation(String gate) {
        JsonNode before = snapshot();
        assertThrows(InvalidParkingRequestException.class, () -> live.entry(gate, "NEW", "CAR"));
        assertThrows(InvalidParkingRequestException.class, () -> live.scanTicket(gate, "TKT-00001", "HOURLY"));
        assertThrows(InvalidParkingRequestException.class, () -> live.payAndExit(gate, "TKT-00001", "HOURLY", "CARD"));
        assertThrows(InvalidParkingRequestException.class, () -> live.exit(gate, "TKT-00001"));
        assertEquals(before, snapshot());
    }

    private ObjectNode validRequest() {
        return json.createObjectNode().put("gateId", "G3").put("ticketNumber", "TKT-00001")
                .put("pricingStrategy", "HOURLY").put("paymentMethod", "CARD");
    }

    private void setMalformedField(ObjectNode body, String field, String value) {
        if ("omitted".equals(value)) body.remove(field);
        else if ("null".equals(value)) body.putNull(field);
        else body.put(field, value);
    }

    private void assertRejectedWithoutMutation(String path, ObjectNode body, int status, String code,
            String message) throws Exception {
        JsonNode before = snapshot();
        var response = http.perform(post("/api/parking" + path).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(body))).andReturn().getResponse();
        assertEquals(status, response.getStatus(), response.getContentAsString());
        JsonNode error = json.readTree(response.getContentAsByteArray());
        assertEquals(code, error.path("code").asText());
        assertEquals(status, error.path("status").asInt());
        assertTrue(error.path("error").asText().contains(message), error.toString());
        assertFalse(error.path("timestamp").asText().isBlank());
        assertEquals(before, snapshot(), "A rejected request must not charge, release, create or log anything");
        Ticket retained = repository.getTicket("TKT-00001");
        assertEquals(Ticket.PaymentStatus.UNPAID, retained.getPaymentStatus());
        assertEquals(0.0, retained.getAmount());
        assertNull(retained.getExitTime());
        assertTrue(repository.getSpot(retained.getSpotId()).isOccupied());
    }

    private JsonNode snapshot() {
        ObjectNode state = json.createObjectNode();
        state.set("liveFloors", json.valueToTree(live.getFloors()));
        state.set("liveTickets", json.valueToTree(live.getActiveTickets()));
        state.set("sandbox", json.valueToTree(sim.getState()));
        removeClockDerivedFields(state);
        return state;
    }

    private void removeClockDerivedFields(JsonNode value) {
        if (value instanceof ObjectNode object) object.remove("elapsedMinutes");
        value.forEach(this::removeClockDerivedFields);
    }
}
