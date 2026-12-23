package com.lld.auction.controller;

import com.lld.auction.model.Auction;
import com.lld.auction.exception.InvalidAuctionOperationException;
import java.math.BigDecimal;
import java.util.Locale;
import com.lld.auction.model.Bid;
import com.lld.auction.model.BidQuote;
import com.lld.auction.model.Bidder;
import com.lld.auction.model.SimEvent;
import com.lld.auction.observer.OutbidEvent;
import com.lld.auction.service.AuctionService;
import com.lld.auction.strategy.BidIncrementPolicy;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Translates HTTP only — every call delegates straight to {@link AuctionService}. Validation and
 *  every domain rule live in the service, which throws typed {@code AuctionException}s that
 *  {@code GlobalExceptionHandler} turns into the right status code. */
@RestController
@RequestMapping("/api/auction")
@CrossOrigin(origins = "*")
public class AuctionController {

    private final AuctionService service;

    public AuctionController(AuctionService service) {
        this.service = service;
    }

    // =========================================================================
    // PRODUCTION REST ENDPOINTS
    // =========================================================================

    @PostMapping("/auctions")
    public ResponseEntity<Auction> createAuction(@RequestBody Map<String, Object> request) {
        String itemName = text(request, "itemName");
        String description = text(request, "description");
        double startingBid = number(request, "startingBid").doubleValue();
        long durationMinutes = integer(request, "durationMinutes");
        long startDelayMinutes = request.get("startDelayMinutes") == null
                ? 0 : integer(request, "startDelayMinutes");
        BidIncrementPolicy incrementPolicy = request.get("incrementPolicy") == null
                ? null : policy(request.get("incrementPolicy"));
        double incrementValue = request.get("incrementValue") == null
                ? 0 : number(request, "incrementValue").doubleValue();
        Auction auction = service.createAuction(itemName, description, startingBid,
                durationMinutes, startDelayMinutes, incrementPolicy, incrementValue);
        return ResponseEntity.ok(auction);
    }

    @GetMapping("/auctions")
    public ResponseEntity<List<Auction>> getAllAuctions() {
        return ResponseEntity.ok(service.getAllAuctions());
    }

    @GetMapping("/auctions/{id}")
    public ResponseEntity<Auction> getAuction(@PathVariable long id) {
        return ResponseEntity.ok(service.getAuction(id));
    }

    @GetMapping("/auctions/{id}/bid-quote")
    public ResponseEntity<BidQuote> getBidQuote(@PathVariable long id) {
        return ResponseEntity.ok(service.getBidQuote(id));
    }

    @PostMapping("/bidders")
    public ResponseEntity<Bidder> registerBidder(@RequestBody Map<String, String> request) {
        Bidder bidder = service.registerBidder(request.get("name"), request.get("email"));
        return ResponseEntity.ok(bidder);
    }

    @GetMapping("/bidders")
    public ResponseEntity<List<Bidder>> getAllBidders() {
        return ResponseEntity.ok(service.getAllBidders());
    }

    @PostMapping("/bids")
    public ResponseEntity<Bid> placeBid(@RequestBody Map<String, Object> request) {
        long auctionId = integer(request, "auctionId");
        long bidderId = integer(request, "bidderId");
        double amount = number(request, "amount").doubleValue();
        return ResponseEntity.ok(service.placeBid(auctionId, bidderId, amount));
    }

    @GetMapping("/auctions/{id}/bids")
    public ResponseEntity<List<Bid>> getBidsForAuction(@PathVariable long id) {
        return ResponseEntity.ok(service.getBidsForAuction(id));
    }

    @PostMapping("/auctions/{id}/close")
    public ResponseEntity<Auction> closeAuction(@PathVariable long id) {
        return ResponseEntity.ok(service.closeAuction(id));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<OutbidEvent>> getNotifications() {
        return ResponseEntity.ok(service.getNotifications());
    }

    // =========================================================================
    // ISOLATED SIMULATION ENDPOINTS
    // =========================================================================

    @PostMapping("/sim/reset")
    public ResponseEntity<?> simReset() {
        return ResponseEntity.ok(service.simReset());
    }

    @GetMapping("/sim/snapshot")
    public ResponseEntity<?> simSnapshot() {
        return ResponseEntity.ok(service.getSimSnapshot());
    }

    @PostMapping("/sim/bid")
    public ResponseEntity<?> simPlaceBid(@RequestBody Map<String, Object> body) {
        long auctionId = integer(body, "auctionId");
        long bidderId = integer(body, "bidderId");
        double amount = number(body, "amount").doubleValue();
        int step = smallInteger(body, "step", 0);
        return ResponseEntity.ok(service.simPlaceBid(auctionId, bidderId, amount, step));
    }

    @PostMapping("/sim/close")
    public ResponseEntity<?> simClose(@RequestBody Map<String, Object> body) {
        long auctionId = integer(body, "auctionId");
        int step = smallInteger(body, "step", 0);
        return ResponseEntity.ok(service.simClose(auctionId, step));
    }

    @PostMapping("/sim/race")
    public ResponseEntity<?> simRace(@RequestBody Map<String, Object> body) {
        long auctionId = integer(body, "auctionId");
        int bidderCount = smallInteger(body, "bidderCount", 8);
        int step = smallInteger(body, "step", 0);
        return ResponseEntity.ok(service.simRace(auctionId, bidderCount, step));
    }

    @GetMapping("/sim/events")
    public ResponseEntity<List<SimEvent>> simGetEvents() {
        return ResponseEntity.ok(service.simGetEvents());
    }

    // Parse HTTP shapes without truncating fractional identifiers or leaking cast/null exceptions.
    private static Number number(Map<String, Object> body, String field) {
        Object value = body.get(field);
        if (!(value instanceof Number number) || !Double.isFinite(number.doubleValue())) {
            throw new InvalidAuctionOperationException(field + " must be a finite number");
        }
        return number;
    }

    private static long integer(Map<String, Object> body, String field) {
        Number value = number(body, field);
        try {
            return new BigDecimal(value.toString()).longValueExact();
        } catch (ArithmeticException | NumberFormatException ex) {
            throw new InvalidAuctionOperationException(field + " must be a whole number within the long range");
        }
    }

    private static int smallInteger(Map<String, Object> body, String field, int fallback) {
        if (!body.containsKey(field)) return fallback;
        long value = integer(body, field);
        if (value < Integer.MIN_VALUE || value > Integer.MAX_VALUE) {
            throw new InvalidAuctionOperationException(field + " is outside the integer range");
        }
        return (int) value;
    }

    private static String text(Map<String, Object> body, String field) {
        Object value = body.get(field);
        if (value == null) return null;
        if (value instanceof String string) return string;
        throw new InvalidAuctionOperationException(field + " must be text");
    }

    private static BidIncrementPolicy policy(Object value) {
        if (value instanceof String name) {
            try {
                return BidIncrementPolicy.valueOf(name.toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ignored) {
                // Report the same typed request failure for an unknown policy and a wrong shape.
            }
        }
        throw new InvalidAuctionOperationException("Unknown increment policy");
    }
}
