package com.lld.auction.model;

/** A server observation, not a reservation. A later bid revalidates under the auction lock.
 * A null minimum carries an explicit reason when the configured double range cannot advance. */
public record BidQuote(long auctionId, double currentBid, Double minimumAmount, String unavailableReason) {}
