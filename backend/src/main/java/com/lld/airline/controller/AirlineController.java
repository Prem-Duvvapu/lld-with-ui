package com.lld.airline.controller;

import com.lld.airline.enums.FareType;
import com.lld.airline.model.Booking;
import com.lld.airline.model.Flight;
import com.lld.airline.model.Passenger;
import com.lld.airline.model.Seat;
import com.lld.airline.model.SimEvent;
import com.lld.airline.service.AirlineService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/airline")
@CrossOrigin(origins = "*")
public class AirlineController {

    private final AirlineService airlineService;

    public AirlineController(AirlineService airlineService) {
        this.airlineService = airlineService;
    }

    // =========================================================================
    // FLIGHTS & SEATS
    // =========================================================================

    @GetMapping("/flights")
    public ResponseEntity<List<Flight>> getAllFlights() {
        return ResponseEntity.ok(airlineService.getAllFlights());
    }

    @GetMapping("/flights/search")
    public ResponseEntity<List<Flight>> searchFlights(
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(airlineService.searchFlights(source, destination, date));
    }

    @GetMapping("/flights/{flightId}")
    public ResponseEntity<Flight> getFlight(@PathVariable String flightId) {
        return ResponseEntity.ok(airlineService.getFlight(flightId));
    }

    @GetMapping("/flights/{flightId}/seats")
    public ResponseEntity<List<Seat>> getFlightSeats(@PathVariable String flightId) {
        Flight flight = airlineService.getFlight(flightId);
        return ResponseEntity.ok(flight.getAllSeats());
    }

    // =========================================================================
    // HOLD & BOOKING WORKFLOWS
    // =========================================================================

    @PostMapping("/flights/{flightId}/hold")
    public ResponseEntity<Map<String, Object>> holdSeats(
            @PathVariable String flightId,
            @RequestBody Map<String, Object> body) {
        List<String> seatNumbers = seatNumbers(body.get("seatNumbers"));
        String userId = identifier(textField(body, "userId", "guest-user"), "userId");

        airlineService.holdSeats(flightId, seatNumbers, userId);
        return ResponseEntity.ok(Map.of(
                "status", "HELD",
                "flightId", flightId,
                "seatNumbers", seatNumbers,
                "holdDurationSeconds", 300
        ));
    }

    @PostMapping("/bookings")
    public ResponseEntity<Booking> bookFlight(@RequestBody Map<String, Object> body) {
        String flightId = identifier(body.get("flightId"), "flightId");
        String userId = identifier(textField(body, "userId", "guest-user"), "userId");
        String paymentMethod = textField(body, "paymentMethod", "CARD");
        String idempotencyKey = textField(body, "idempotencyKey", UUID.randomUUID().toString());
        FareType fareType = parseFareType(body.get("fareType"));
        List<String> seatNumbers = seatNumbers(body.get("seatNumbers"));
        List<Passenger> passengers = passengers(body.get("passengers"), seatNumbers);

        Booking booking = airlineService.bookFlight(flightId, seatNumbers, passengers, userId, paymentMethod, idempotencyKey, fareType);
        return ResponseEntity.ok(booking);
    }

    @PostMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<Booking> cancelBooking(@PathVariable String bookingId) {
        Booking cancelled = airlineService.cancelBooking(bookingId);
        return ResponseEntity.ok(cancelled);
    }

    @GetMapping("/users/{userId}/bookings")
    public ResponseEntity<List<Booking>> getUserBookings(@PathVariable String userId) {
        return ResponseEntity.ok(airlineService.getUserBookings(userId));
    }

    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<Booking> getBooking(@PathVariable String bookingId) {
        return ResponseEntity.ok(airlineService.getBooking(bookingId));
    }

    // =========================================================================
    // ISOLATED SIMULATION ENDPOINTS
    // =========================================================================

    @PostMapping("/sim/reset")
    public ResponseEntity<Map<String, Object>> simReset() {
        airlineService.simReset();
        return ResponseEntity.ok(airlineService.getSimSnapshots());
    }

    @PostMapping("/sim/hold")
    public ResponseEntity<Map<String, Object>> simHold(@RequestBody Map<String, Object> body) {
        String flightId = identifier(textField(body, "flightId", "SIM-AI-202"), "flightId");
        String userId = identifier(textField(body, "userId", "Sim-User-1"), "userId");
        List<String> seats = seatNumbers(body.get("seatNumbers"));
        return ResponseEntity.ok(airlineService.simHold(flightId, seats, userId));
    }

    @PostMapping("/sim/book")
    public ResponseEntity<Map<String, Object>> simBook(@RequestBody Map<String, Object> body) {
        String flightId = identifier(textField(body, "flightId", "SIM-AI-202"), "flightId");
        String userId = identifier(textField(body, "userId", "Sim-User-1"), "userId");
        String passengerName = textField(body, "passengerName", "Sim Passenger");
        FareType fareType = parseFareType(body.get("fareType"));
        List<String> seats = seatNumbers(body.get("seatNumbers"));
        return ResponseEntity.ok(airlineService.simBook(flightId, seats, passengerName, userId, fareType));
    }

    @PostMapping("/sim/cancel")
    public ResponseEntity<Map<String, Object>> simCancel(@RequestBody Map<String, Object> body) {
        String bookingId = identifier(body.get("bookingId"), "bookingId");
        int hours = body.get("hoursBeforeDeparture") != null ?
                Integer.parseInt(body.get("hoursBeforeDeparture").toString()) : 25;
        return ResponseEntity.ok(airlineService.simCancel(bookingId, hours));
    }

    @PostMapping("/sim/expire")
    public ResponseEntity<Map<String, Object>> simExpire(@RequestBody(required = false) Map<String, String> body) {
        String flightId = body != null ? body.getOrDefault("flightId", "SIM-AI-202") : "SIM-AI-202";
        return ResponseEntity.ok(airlineService.simExpireHold(flightId));
    }

    @GetMapping("/sim/snapshots")
    public ResponseEntity<Map<String, Object>> simGetSnapshots() {
        return ResponseEntity.ok(airlineService.getSimSnapshots());
    }

    @GetMapping("/sim/events")
    public ResponseEntity<List<SimEvent>> simGetEvents() {
        return ResponseEntity.ok(airlineService.getSimEvents());
    }

    private String identifier(Object value, String field) {
        String text = text(value, field);
        if (text.isBlank()) throw new IllegalArgumentException(field + " must not be blank");
        return text;
    }

    private String text(Object value, String field) {
        if (!(value instanceof String text)) {
            throw new IllegalArgumentException(field + " must be a string");
        }
        return text;
    }

    private String textField(Map<?, ?> body, String field, String defaultValue) {
        return body.containsKey(field) ? text(body.get(field), field) : defaultValue;
    }

    private List<String> seatNumbers(Object value) {
        if (!(value instanceof List<?> values) || values.isEmpty()) {
            throw new IllegalArgumentException("seatNumbers must be a non-empty list");
        }
        List<String> seats = new ArrayList<>();
        var unique = new HashSet<String>();
        for (Object entry : values) {
            String seat = identifier(entry, "seatNumbers entry");
            if (!unique.add(seat)) throw new IllegalArgumentException("seatNumbers must not contain duplicates");
            seats.add(seat);
        }
        return seats;
    }

    private List<Passenger> passengers(Object value, List<String> seats) {
        if (value != null && !(value instanceof List<?>)) {
            throw new IllegalArgumentException("passengers must be a list");
        }
        if (value == null || ((List<?>) value).isEmpty()) {
            return seats.stream().map(seat -> Passenger.builder()
                    .passengerId("P-" + seat).name("Passenger " + seat)
                    .email("p" + seat + "@air.com").passportOrId("ID-" + seat).build()).toList();
        }
        List<Passenger> passengers = new ArrayList<>();
        for (Object entry : (List<?>) value) {
            if (!(entry instanceof Map<?, ?> fields)) {
                throw new IllegalArgumentException("Each passenger must be an object");
            }
            passengers.add(Passenger.builder()
                    .passengerId(textField(fields, "passengerId", UUID.randomUUID().toString().substring(0, 8)))
                    .name(textField(fields, "name", "Passenger"))
                    .email(textField(fields, "email", "passenger@air.com"))
                    .passportOrId(textField(fields, "passportOrId", "ID-" + UUID.randomUUID().toString().substring(0, 6)))
                    .build());
        }
        return passengers;
    }

    private FareType parseFareType(Object value) {
        if (value == null) return FareType.FLEXIBLE;
        String raw = text(value, "fareType");
        if (raw.isBlank()) return FareType.FLEXIBLE;
        try {
            return FareType.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unknown fareType: " + raw);
        }
    }
}
