package com.lld.auction.strategy;

import com.lld.auction.exception.InvalidAuctionOperationException;
import com.lld.auction.model.Auction;
import org.springframework.stereotype.Component;

/**
 * Next bid must clear the current bid by a fixed currency amount.
 * The existing double addition is retained; overflow or an increment too small to
 * produce a strictly larger representable value is rejected before bid mutation.
 */
@Component
public class FixedIncrementStrategy implements BidIncrementStrategy {

    @Override
    public String name() {
        return "FixedIncrement";
    }

    @Override
    public double minNextBid(Auction auction) {
        double current = auction.getCurrentBid();
        double increment = auction.getIncrementValue();
        if (!Double.isFinite(current) || current <= 0
                || !Double.isFinite(increment) || increment <= 0) {
            throw new InvalidAuctionOperationException("Current bid and increment must be finite and positive");
        }
        double minimum = current + increment;
        if (!Double.isFinite(minimum) || minimum <= current) {
            throw new InvalidAuctionOperationException(
                    "Fixed increment cannot produce a finite minimum greater than the current bid");
        }
        return minimum;
    }
}
