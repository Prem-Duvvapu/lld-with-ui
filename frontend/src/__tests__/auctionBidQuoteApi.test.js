import { beforeEach, expect, it, vi } from 'vitest';
import * as api from '../lld/auction/api';
import { apiFetch } from '../utils/api';
vi.mock('../utils/api', () => ({ apiFetch: vi.fn() }));
beforeEach(() => vi.resetAllMocks());
it('gets the server bid quote for the exact auction and forwards cancellation', async () => {
  const quote = { auctionId: 51, currentBid: 130, minimumAmount: 197.13, unavailableReason: null };
  apiFetch.mockResolvedValue(quote);
  const controller = new AbortController();
  expect(await api.getBidQuote(51, controller.signal)).toBe(quote);
  expect(apiFetch).toHaveBeenCalledWith('/auction/auctions/51/bid-quote', { signal: controller.signal });
});
