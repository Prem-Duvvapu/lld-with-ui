package com.lld.auction;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.auction.controller.AuctionController;
import com.lld.auction.observer.AuctionNotifier;
import com.lld.auction.observer.InAppAuctionObserver;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.service.AuctionService;
import com.lld.auction.strategy.*;
import com.lld.config.GlobalExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuctionBidQuoteTest {
    private AuctionService service;
    private MockMvc mvc;
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();

    @BeforeEach void setup() {
        var feed = new InAppAuctionObserver();
        service = new AuctionService(new AuctionRepository(), new AuctionNotifier(List.of(feed)), feed,
                new BidIncrementStrategyFactory(new FixedIncrementStrategy(), new PercentageIncrementStrategy()));
        mvc = MockMvcBuilders.standaloneSetup(new AuctionController(service))
                .setControllerAdvice(new GlobalExceptionHandler()).build();
    }

    @ParameterizedTest
    @CsvSource({"0.01,5,0.02", "1,0.01,1.01", "100,5,105", "33,10,36.30"})
    void percentageQuotesUseTheServerStrategyWithoutPlacingABid(double current, double percent, double expected) throws Exception {
        var auction = service.createAuction("Quote", "Read only", current, 10, 0, BidIncrementPolicy.PERCENTAGE, percent);
        mvc.perform(get("/api/auction/auctions/{id}/bid-quote", auction.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.auctionId").value(auction.getId()))
                .andExpect(jsonPath("$.currentBid").value(current))
                .andExpect(jsonPath("$.minimumAmount").value(expected));
        assertEquals(current, service.getAuction(auction.getId()).getCurrentBid());
        assertNull(auction.getHighestBidderId());
        assertTrue(service.getBidsForAuction(auction.getId()).isEmpty());
        assertTrue(service.getNotifications().isEmpty());
    }

    @Test void fixedQuoteIsAnObservationAndChangesAfterAnAcceptedBid() throws Exception {
        var auction = service.createAuction("Fixed", "Quote", 100, 10, 0, BidIncrementPolicy.FIXED, 10);
        var bidder = service.registerBidder("Alice", "alice@test");
        var before = mvc.perform(get("/api/auction/auctions/{id}/bid-quote", auction.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.minimumAmount").value(110.0)).andReturn();
        service.placeBid(auction.getId(), bidder.getId(), 110);
        mvc.perform(get("/api/auction/auctions/{id}/bid-quote", auction.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.currentBid").value(110.0))
                .andExpect(jsonPath("$.minimumAmount").value(120.0));
        assertEquals(110, json.readTree(before.getResponse().getContentAsString()).get("minimumAmount").asDouble());
        assertEquals(1, service.getBidsForAuction(auction.getId()).size());
    }

    @Test void unavailableRepresentableMinimumIsExplicitWithoutHidingTheAuction() throws Exception {
        var auction = service.createAuction("Precision", "Boundary", 1.0E16, 10, 0, BidIncrementPolicy.FIXED, 0.01);
        var response = mvc.perform(get("/api/auction/auctions/{id}/bid-quote", auction.getId()))
                .andExpect(status().isOk()).andReturn();
        JsonNode quote = json.readTree(response.getResponse().getContentAsString());
        assertTrue(quote.get("minimumAmount").isNull());
        assertFalse(quote.get("unavailableReason").asText().isBlank());
        assertEquals(1.0E16, service.getAuction(auction.getId()).getCurrentBid());
        assertTrue(service.getBidsForAuction(auction.getId()).isEmpty());
    }

    @Test void unknownAuctionUsesTheExistingTypedErrorContract() throws Exception {
        mvc.perform(get("/api/auction/auctions/999999/bid-quote"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("AuctionNotFoundException"));
    }

    @Test void sandboxAcknowledgementsCarryTheirOwnQuotesAndRetainOldQuoteValues() {
        int liveAuctions = service.getAllAuctions().size();
        JsonNode first = json.valueToTree(service.simReset());
        assertTrue(first.path("bidQuotes").isArray());
        JsonNode before = findQuote(first, 1);
        assertEquals(100, before.path("currentBid").asDouble());
        assertEquals(110, before.path("minimumAmount").asDouble());
        JsonNode second = json.valueToTree(service.simPlaceBid(1, 1, 110, 2));
        assertEquals(120, findQuote(second, 1).path("minimumAmount").asDouble());
        assertEquals(110, before.path("minimumAmount").asDouble());
        assertEquals(liveAuctions, service.getAllAuctions().size());
        assertTrue(service.getBidsForAuction(1).isEmpty(), "Sandbox bids must not mutate live history");
    }

    private JsonNode findQuote(JsonNode snapshot, long id) {
        for (JsonNode quote : snapshot.path("bidQuotes")) if (quote.path("auctionId").asLong() == id) return quote;
        fail("Missing server quote for auction " + id); return null;
    }
}
