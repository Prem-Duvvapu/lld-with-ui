import { apiFetch } from '../../utils/api';

// ------------------------------------------------------------------- live

export function createAuction(itemName, description, startingBid, durationMinutes, options = {}, signal) {
  const { startDelayMinutes, incrementPolicy, incrementValue } = options;
  return apiFetch('/auction/auctions', {
    signal, method: 'POST',
    body: JSON.stringify({
      itemName, description, startingBid, durationMinutes,
      ...(startDelayMinutes != null ? { startDelayMinutes } : {}),
      ...(incrementPolicy ? { incrementPolicy } : {}),
      ...(incrementValue != null ? { incrementValue } : {}),
    }),
  });
}

export function getAllAuctions(signal) {
  return apiFetch('/auction/auctions', { signal });
}

export function getAuction(id, signal) {
  return apiFetch(`/auction/auctions/${id}`, { signal });
}

export function registerBidder(name, email, signal) {
  return apiFetch('/auction/bidders', {
    signal, method: 'POST',
    body: JSON.stringify({ name, email }),
  });
}

export function getAllBidders(signal) {
  return apiFetch('/auction/bidders', { signal });
}

export function placeBid(auctionId, bidderId, amount, signal) {
  return apiFetch('/auction/bids', {
    signal, method: 'POST',
    body: JSON.stringify({ auctionId, bidderId, amount }),
  });
}

export function getBidsForAuction(auctionId, signal) {
  return apiFetch(`/auction/auctions/${auctionId}/bids`, { signal });
}

export function closeAuction(auctionId, signal) {
  return apiFetch(`/auction/auctions/${auctionId}/close`, { signal, method: 'POST' });
}

export function getNotifications(signal) {
  return apiFetch('/auction/notifications', { signal });
}

// -------------------------------------------------------------------- sim

export function simReset(signal) {
  return apiFetch('/auction/sim/reset', { signal, method: 'POST' });
}

export function simSnapshot(signal) {
  return apiFetch('/auction/sim/snapshot', { signal });
}

export function simPlaceBid(auctionId, bidderId, amount, step, signal) {
  return apiFetch('/auction/sim/bid', {
    signal, method: 'POST',
    body: JSON.stringify({ auctionId, bidderId, amount, step }),
  });
}

export function simClose(auctionId, step, signal) {
  return apiFetch('/auction/sim/close', {
    signal, method: 'POST',
    body: JSON.stringify({ auctionId, step }),
  });
}

export function simRace(auctionId, bidderCount, step, signal) {
  return apiFetch('/auction/sim/race', {
    signal, method: 'POST',
    body: JSON.stringify({ auctionId, bidderCount, step }),
  });
}

export function simGetEvents(signal) {
  return apiFetch('/auction/sim/events', { signal });
}
