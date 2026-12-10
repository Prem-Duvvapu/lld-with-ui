import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../utils/api';
import { acceptRide, declineRide, getDriverRequests, requestRide } from '../lld/uber/api';

vi.mock('../utils/api', () => ({ apiFetch: vi.fn() }));
beforeEach(() => vi.clearAllMocks());

describe('Uber driver request API', () => {
  it('forwards caller cancellation and returns the authoritative REST result', async () => {
    const controller = new AbortController(), list = [{ id: 'ride' }];
    apiFetch.mockResolvedValueOnce(list);
    expect(await getDriverRequests('driver /1', { signal: controller.signal })).toBe(list);
    expect(apiFetch).toHaveBeenCalledWith('/uber/drivers/driver%20%2F1/requests', { signal: controller.signal });
  });
  it('sends pickup and dropoff as nested location objects', () => {
    const pickup = { latitude: 12.9716, longitude: 77.5946, label: 'MG Road' };
    const dropoff = { latitude: 12.9352, longitude: 77.6245, label: 'Koramangala' };
    requestRide('RIDER-001', pickup, dropoff, 'UBER_GO', 85, 5);
    expect(apiFetch).toHaveBeenCalledWith('/uber/rides', {
      method: 'POST', body: JSON.stringify({ userId: 'RIDER-001', pickup, dropoff, vehicleType: 'UBER_GO', fare: 85, distanceKm: 5 }),
    });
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
