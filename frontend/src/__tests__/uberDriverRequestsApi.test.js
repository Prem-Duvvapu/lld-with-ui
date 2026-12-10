import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../utils/api';
import { acceptRide, declineRide, getDriverRequests } from '../lld/uber/api';

vi.mock('../utils/api', () => ({ apiFetch: vi.fn() }));
beforeEach(() => vi.clearAllMocks());

describe('Uber driver request API', () => {
  it('forwards caller cancellation and returns the authoritative REST result', async () => {
    const controller = new AbortController(), list = [{ id: 'ride' }];
    apiFetch.mockResolvedValueOnce(list);
    expect(await getDriverRequests('driver /1', { signal: controller.signal })).toBe(list);
    expect(apiFetch).toHaveBeenCalledWith('/uber/drivers/driver%20%2F1/requests', { signal: controller.signal });
  });
  it('keeps the no-options call compatible', () => {
    getDriverRequests('D1');
    expect(apiFetch).toHaveBeenCalledWith('/uber/drivers/D1/requests', { signal: undefined });
  });
  it.each([['accept', acceptRide], ['decline', declineRide]])('preserves the %s REST mutation contract', (operation, mutate) => {
    mutate('R1', 'D2');
    expect(apiFetch).toHaveBeenCalledWith('/uber/rides/R1/' + operation, {
      method: 'PUT', body: JSON.stringify({ driverId: 'D2' }),
    });
  });
});
