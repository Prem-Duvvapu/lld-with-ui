import { beforeEach, expect, it, vi } from 'vitest';
import { apiFetch } from '../utils/api';
import * as api from '../lld/notification/api';
vi.mock('../utils/api', () => ({ apiFetch: vi.fn() }));
beforeEach(() => vi.clearAllMocks());
it('forwards typed sends and caller abort signals', () => {
  const signal = new AbortController().signal;
  api.send(1, 'OTP', 'EMAIL', { message: ' x ' }, 'same', 'HIGH', { signal });
  expect(apiFetch).toHaveBeenCalledWith('/notification/notifications', { signal, method: 'POST', body: JSON.stringify({ recipientId: 1, type: 'OTP', channel: 'EMAIL', templateData: { message: ' x ' }, idempotencyKey: 'same', priority: 'HIGH' }) });
});
it('keeps a preference boolean and encodes directory lookups', () => {
  api.setPreference(1, 'PROMOTIONAL', 'SMS', false);
  expect(apiFetch).toHaveBeenLastCalledWith('/notification/preferences/1', { method: 'PUT', body: JSON.stringify({ type: 'PROMOTIONAL', channel: 'SMS', optedIn: false }) });
  api.getOne('id /1'); expect(apiFetch).toHaveBeenLastCalledWith('/notification/notifications/id%20%2F1', {});
  api.getAll(0); expect(apiFetch).toHaveBeenLastCalledWith('/notification/notifications?recipientId=0', {});
});
it('forwards sandbox action and snapshot cancellation separately', () => {
  const signal = new AbortController().signal;
  api.simRetryOutcome(4, { signal }); expect(apiFetch).toHaveBeenLastCalledWith('/notification/sim/retry-outcome?step=4', { signal, method: 'POST' });
  api.simGetSnapshot({ signal }); expect(apiFetch).toHaveBeenLastCalledWith('/notification/sim/snapshot', { signal });
});
