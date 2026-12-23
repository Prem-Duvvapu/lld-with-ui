package com.lld.auction.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** The owned race ended without a complete set of accepted/rejected outcomes.
 * All its workers have stopped before this is thrown; already committed bids are not rolled back. */
@ResponseStatus(HttpStatus.CONFLICT)
public class AuctionRaceIncompleteException extends AuctionException {
    public AuctionRaceIncompleteException(String reason, Throwable cause) {
        super("Auction race incomplete: " + reason
                + ". Workers have stopped; already committed bids remain. Inspect the sandbox before retrying.");
        if (cause != null) initCause(cause);
    }
}
