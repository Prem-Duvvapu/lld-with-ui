import { expect, it, vi } from 'vitest';
import { apiFetch } from '../utils/api';
import * as api from '../lld/thread-pool/api';
vi.mock('../utils/api', () => ({ apiFetch: vi.fn().mockResolvedValue({}) }));
it('forwards cancellation to every live/sandbox wrapper and safely encodes pool IDs', async () => {
  const options = { signal: new AbortController().signal };
  await api.listPools(options); await api.getStats('x/y', options);
  await api.submitTask('x/y', 'own', 42, options); await api.resizePool('x/y', 0, 2, options);
  await api.shutdownPool('x/y', options); await api.simReset(options); await api.simSubmit(2, options);
  await api.simRelease(7, options); await api.simShutdown(8, options); await api.simGetEvents(options); await api.simGetSnapshot(options);
  expect(apiFetch).toHaveBeenCalledTimes(11);
  for (const [, args] of apiFetch.mock.calls) expect(args.signal).toBe(options.signal);
  expect(apiFetch.mock.calls[1][0]).toBe('/api/threadpool/x%2Fy/stats');
  expect(JSON.parse(apiFetch.mock.calls[2][1].body)).toEqual({ taskName: 'own', durationMillis: 42 });
});
