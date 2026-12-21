package com.lld.auction;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.auction.controller.AuctionController;
import com.lld.auction.service.AuctionService;
import com.lld.auction.repository.AuctionRepository;
import com.lld.auction.observer.*;
import com.lld.auction.strategy.*;
import com.lld.auction.exception.*;
import com.lld.config.GlobalExceptionHandler;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
class AuctionRequestContractTest {
 AuctionService service; MockMvc mvc;
 @BeforeEach void setup(){ var feed=new InAppAuctionObserver(); service=new AuctionService(new AuctionRepository(),new AuctionNotifier(List.of(feed)),feed,new BidIncrementStrategyFactory(new FixedIncrementStrategy(),new PercentageIncrementStrategy())); mvc=MockMvcBuilders.standaloneSetup(new AuctionController(service)).setControllerAdvice(new GlobalExceptionHandler()).build(); }
 @ParameterizedTest @ValueSource(strings={"{}","{\"auctionId\":null,\"bidderId\":1,\"amount\":110}","{\"auctionId\":1.9,\"bidderId\":1,\"amount\":110}","{\"auctionId\":\"1\",\"bidderId\":1,\"amount\":110}","{\"auctionId\":1,\"bidderId\":true,\"amount\":110}","{\"auctionId\":1,\"bidderId\":1,\"amount\":null}"})
 void malformedBidHasTyped400WithoutMutation(String body)throws Exception { var a=service.createAuction("Item","d",100,10,0,BidIncrementPolicy.FIXED,10);service.registerBidder("Alice","a@x"); mvc.perform(post("/api/auction/bids").contentType("application/json").content(body)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("InvalidAuctionOperationException"));assertTrue(service.getBidsForAuction(a.getId()).isEmpty());assertEquals(100,a.getCurrentBid()); }
 @ParameterizedTest @ValueSource(strings={"{}","{\"itemName\":123,\"startingBid\":100,\"durationMinutes\":10}","{\"itemName\":\"Item\",\"startingBid\":100,\"durationMinutes\":1.5}","{\"itemName\":\"Item\",\"startingBid\":100,\"durationMinutes\":10,\"incrementPolicy\":\"missing\"}","{\"itemName\":\"Item\",\"startingBid\":100,\"durationMinutes\":9223372036854775807}"})
 void malformedCreationDoesNotCreate(String body)throws Exception{ int before=service.getAllAuctions().size(); mvc.perform(post("/api/auction/auctions").contentType("application/json").content(body)).andExpect(status().isBadRequest());assertEquals(before,service.getAllAuctions().size()); }
 @ParameterizedTest @ValueSource(doubles={Double.NaN,Double.POSITIVE_INFINITY,Double.NEGATIVE_INFINITY}) void nonfiniteMoneyRejected(double value){ assertThrows(InvalidAuctionOperationException.class,()->service.createAuction("Item","d",value,10,0,BidIncrementPolicy.FIXED,10));var a=service.createAuction("Item","d",100,10,0,BidIncrementPolicy.FIXED,10);var b=service.registerBidder("Alice","a@x");assertThrows(InvalidAuctionOperationException.class,()->service.placeBid(a.getId(),b.getId(),value));assertEquals(100,a.getCurrentBid());assertTrue(service.getBidsForAuction(a.getId()).isEmpty()); }
 @Test void actualLifecycleAndFixture()throws Exception{ var a=service.createAuction("Item","d",100,10,0,BidIncrementPolicy.FIXED,10);var b=service.registerBidder("Alice","a@x");mvc.perform(post("/api/auction/bids").contentType("application/json").content("{\"auctionId\":"+a.getId()+",\"bidderId\":"+b.getId()+",\"amount\":110}")).andExpect(status().isOk()).andExpect(jsonPath("$.amount").value(110)); service.closeAuction(a.getId());assertThrows(AuctionClosedException.class,()->service.placeBid(a.getId(),b.getId(),120)); }

 @ParameterizedTest @ValueSource(strings={
 "/sim/bid|{}", "/sim/bid|{\"auctionId\":1,\"bidderId\":1,\"amount\":110,\"step\":null}",
 "/sim/close|{\"auctionId\":1.2}", "/sim/close|{\"auctionId\":1,\"step\":2147483648}",
 "/sim/race|{\"auctionId\":1,\"bidderCount\":2.5}", "/sim/race|{\"auctionId\":1,\"bidderCount\":null}"
 })
 void malformedSandboxShapesDoNotAddEvents(String input)throws Exception {
   String[] parts=input.split("\\|",2);
   int before=service.simGetEvents().size();
   mvc.perform(post("/api/auction"+parts[0]).contentType("application/json").content(parts[1])).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("InvalidAuctionOperationException"));
   assertEquals(before,service.simGetEvents().size());
 }
 @Test void windowOverflowPreservesDirectory() {
   int before=service.getAllAuctions().size();
   assertThrows(InvalidAuctionWindowException.class,()->service.createAuction("Item","d",100,Long.MAX_VALUE,0,BidIncrementPolicy.FIXED,10));
   assertThrows(InvalidAuctionWindowException.class,()->service.createAuction("Item","d",100,1,Long.MAX_VALUE,BidIncrementPolicy.FIXED,10));
   assertEquals(before,service.getAllAuctions().size());
 }
}
