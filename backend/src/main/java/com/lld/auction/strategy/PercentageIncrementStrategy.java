package com.lld.auction.strategy;

import com.lld.auction.exception.InvalidAuctionOperationException;
import com.lld.auction.model.Auction;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Percentage minimum, rounded to the nearest cent with decimal HALF_UP.
 * If that rounding does not exceed the current bid, require the next cent above it.
 * Decimal arithmetic avoids Math.round's long saturation; the returned double must
 * still be finite and strictly increasing, otherwise the operation is rejected.
 */
@Component
public class PercentageIncrementStrategy implements BidIncrementStrategy {

    @Override
    public String name() {
        return "PercentageIncrement";
    }

    @Override
    public double minNextBid(Auction auction) {
        double current = auction.getCurrentBid();
        double percent = auction.getIncrementValue();
        if (!Double.isFinite(current) || current <= 0
                || !Double.isFinite(percent) || percent <= 0) {
            throw new InvalidAuctionOperationException("Current bid and percentage must be finite and positive");
        }
        BigDecimal currentMoney = BigDecimal.valueOf(current);
        BigDecimal multiplier = BigDecimal.ONE.add(BigDecimal.valueOf(percent).movePointLeft(2));
        BigDecimal rounded = currentMoney.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
        if (rounded.compareTo(currentMoney) <= 0) {
            rounded = currentMoney.setScale(2, RoundingMode.FLOOR).add(new BigDecimal("0.01"));
        }
        double minimum = rounded.doubleValue();
        if (!Double.isFinite(minimum) || minimum <= current) {
            throw new InvalidAuctionOperationException(
                    "Percentage increment cannot produce a finite minimum greater than the current bid");
        }
        return minimum;
    }
}
