// @vitest-environment happy-dom
import { StrictMode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDriverRequests } from '../lld/uber/useDriverRequests';
import { getDriverRequests } from '../lld/uber/api';

vi.mock('../lld/uber/api', () => ({ getDriverRequests: vi.fn() }));

class Stream extends EventTarget {
  static instances = [];
  constructor(url) {
    super();
    this.url = url;
    this.close = vi.fn();
    Stream.instances.push(this);
  }
  addEventListener(type, handler, options) {
    super.addEventListener(type, handler, options);
    if (type === 'requests-changed') this.marker = handler;
  }
  open() { this.onopen?.(); }
  fail() { this.onerror?.(); }
  changed(data = 'refresh') { this.dispatchEvent(new MessageEvent('requests-changed', { data })); }
}
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
const flush = () => act(async () => {});
const latest = () => Stream.instances.at(-1);
const visible = (hidden) => {
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
  document.dispatchEvent(new Event('visibilitychange'));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  Stream.instances = [];
  vi.stubGlobal('EventSource', Stream);
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  getDriverRequests.mockResolvedValue([]);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete document.hidden;
});

describe('driver requests SSE invalidation', () => {
  it.each(['', undefined])('does nothing without a driver (%s), immediately reads on selection and encodes the stream URL', async (id) => {
    const { result, rerender } = renderHook(({ id }) => useDriverRequests(id), { initialProps: { id } });
    expect(getDriverRequests).not.toHaveBeenCalled();
    expect(Stream.instances).toHaveLength(0);
    expect(result.current.connection).toBe('idle');
    act(() => { result.current.refresh(); result.current.retry(); });
    rerender({ id: 'driver /1' });
    expect(getDriverRequests.mock.calls[0][0]).toBe('driver /1');
    expect(getDriverRequests.mock.calls[0][1].signal.aborted).toBe(false);
    expect(latest().url).toBe('/api/uber/drivers/driver%20%2F1/events');
    await flush();
    expect(result.current.hasLoaded).toBe(true);
  });

  it('refreshes on every open/re-open and named marker, ignoring business-looking event payloads', async () => {
    getDriverRequests.mockResolvedValue([{ id: 'REST' }]);
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    act(() => latest().open()); await flush();
    act(() => latest().changed('[{"id":"not-authoritative"}]')); await flush();
    act(() => latest().fail());
    expect(result.current.connection).toBe('disconnected');
    act(() => latest().open()); await flush();
    expect(result.current.connection).toBe('connected');
    expect(getDriverRequests).toHaveBeenCalledTimes(4);
    expect(result.current.requests).toEqual([{ id: 'REST' }]);
    expect(Stream.instances).toHaveLength(1);
  });


  it('reconciles authoritative lists across repeated 30-second stream lifetimes using native re-opens', async () => {
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    const stream = latest();
    act(() => stream.open()); await flush();
    for (let lifetime = 1; lifetime <= 3; lifetime += 1) {
      const before = getDriverRequests.mock.calls.length;
      await act(async () => vi.advanceTimersByTimeAsync(30000));
      expect(getDriverRequests).toHaveBeenCalledTimes(before);
      act(() => stream.fail());
      expect(result.current.connection).toBe('disconnected');
      getDriverRequests.mockResolvedValueOnce([{ id: 'reconciled-' + lifetime }]);
      act(() => stream.open()); await flush();
      expect(result.current.connection).toBe('connected');
      expect(result.current.requests).toEqual([{ id: 'reconciled-' + lifetime }]);
      expect(getDriverRequests).toHaveBeenCalledTimes(before + 1);
    }
    act(() => stream.changed('refresh')); await flush();
    expect(Stream.instances).toHaveLength(1);
    expect(stream.close).not.toHaveBeenCalled();
  });

  it('coalesces open, retry and many events during a read into one follow-up, never overlapping reads', async () => {
    const first = deferred(), second = deferred();
    getDriverRequests.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { result } = renderHook(() => useDriverRequests('A'));
    act(() => {
      latest().open();
      latest().changed();
      latest().changed();
      result.current.refresh();
      result.current.retry();
      latest().open();
    });
    expect(getDriverRequests).toHaveBeenCalledTimes(1);
    await act(async () => first.resolve([{ id: 'older' }]));
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    expect(result.current.loading).toBe(true);
    await act(async () => second.resolve([{ id: 'newer' }]));
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    expect(result.current.requests).toEqual([{ id: 'newer' }]);
    expect(result.current.loading).toBe(false);
  });

  it('processes a queued marker even when the preceding read fails', async () => {
    const pending = deferred();
    getDriverRequests.mockReturnValueOnce(pending.promise).mockResolvedValueOnce([{ id: 'recovered' }]);
    const { result } = renderHook(() => useDriverRequests('A'));
    act(() => latest().changed());
    await act(async () => pending.reject(new Error('offline')));
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBe('');
    expect(result.current.requests).toEqual([{ id: 'recovered' }]);
  });

  it('retains the same-driver confirmed list on REST failure and manual Retry recovers a closed connection', async () => {
    getDriverRequests.mockResolvedValueOnce([{ id: 'keep' }]);
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    getDriverRequests.mockRejectedValueOnce(new Error('temporary outage'));
    const old = latest(), staleMarker = latest().marker, staleOpen = latest().onopen, staleError = latest().onerror;
    act(() => { old.fail(); old.changed(); }); await flush();
    expect(result.current.requests).toEqual([{ id: 'keep' }]);
    expect(result.current.error).toBe('temporary outage');
    getDriverRequests.mockResolvedValueOnce([{ id: 'fresh' }]);
    act(() => result.current.retry()); await flush();
    expect(old.close).toHaveBeenCalledTimes(1);
    expect(Stream.instances).toHaveLength(2);
    expect(result.current.requests).toEqual([{ id: 'fresh' }]);
    expect(result.current.error).toBe('');
    const count = getDriverRequests.mock.calls.length;
    act(() => { old.open(); old.changed(); old.fail(); staleMarker(); staleOpen(); staleError(); });
    expect(getDriverRequests).toHaveBeenCalledTimes(count);
  });

  it.each(['success', 'failure'])('aborts an old driver and ignores late %s plus stale refresh callbacks', async (outcome) => {
    const pending = deferred();
    getDriverRequests.mockReturnValueOnce(pending.promise).mockResolvedValueOnce([{ id: 'B-list' }]);
    const { result, rerender } = renderHook(({ id }) => useDriverRequests(id), { initialProps: { id: 'A' } });
    const signal = getDriverRequests.mock.calls[0][1].signal;
    const old = latest(), staleMarker = latest().marker, staleOpen = latest().onopen, staleError = latest().onerror;
    const staleRefresh = result.current.refresh, staleRetry = result.current.retry;
    act(() => old.changed());
    rerender({ id: 'B' });
    expect(result.current.requests).toEqual([]);
    expect(result.current.hasLoaded).toBe(false);
    expect(signal.aborted).toBe(true);
    expect(old.close).toHaveBeenCalledTimes(1);
    await flush();
    await act(async () => outcome === 'success' ? pending.resolve([{ id: 'A-list' }]) : pending.reject(new Error('A failed')));
    act(() => { old.changed(); staleMarker(); staleOpen(); staleError(); staleRefresh(); staleRetry(); });
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    expect(result.current.requests).toEqual([{ id: 'B-list' }]);
    expect(result.current.error).toBe('');
  });

  it('clears a loaded driver list immediately when switching, including switching back with a new failed read', async () => {
    getDriverRequests.mockResolvedValueOnce([{ id: 'A-list' }]).mockResolvedValueOnce([{ id: 'B-list' }]);
    const { result, rerender } = renderHook(({ id }) => useDriverRequests(id), { initialProps: { id: 'A' } });
    await flush();
    rerender({ id: 'B' });
    expect(result.current.requests).toEqual([]);
    await flush();
    getDriverRequests.mockRejectedValueOnce(new Error('new A read failed'));
    rerender({ id: 'A' }); await flush();
    expect(result.current.requests).toEqual([]);
    expect(result.current.hasLoaded).toBe(false);
    rerender({ id: '' });
    expect(result.current.requests).toEqual([]);
    expect(result.current.connection).toBe('idle');
  });

  it('polls every 10 seconds only while disconnected and visible, and refreshes on returning to the tab', async () => {
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    act(() => latest().open()); await flush();
    const connectedCalls = getDriverRequests.mock.calls.length;
    await act(async () => vi.advanceTimersByTimeAsync(30000));
    expect(getDriverRequests).toHaveBeenCalledTimes(connectedCalls);
    act(() => latest().fail());
    await act(async () => vi.advanceTimersByTimeAsync(10000));
    expect(getDriverRequests).toHaveBeenCalledTimes(connectedCalls + 1);
    act(() => visible(true));
    await act(async () => vi.advanceTimersByTimeAsync(30000));
    expect(getDriverRequests).toHaveBeenCalledTimes(connectedCalls + 1);
    act(() => visible(false)); await flush();
    expect(getDriverRequests).toHaveBeenCalledTimes(connectedCalls + 2);
    expect(result.current.connection).toBe('disconnected');
  });

  it('falls back without EventSource and retries REST without losing confirmed data', async () => {
    vi.stubGlobal('EventSource', undefined);
    getDriverRequests.mockResolvedValue([{ id: 'fallback' }]);
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    expect(result.current.connection).toBe('unsupported');
    await act(async () => vi.advanceTimersByTimeAsync(10000));
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    act(() => result.current.retry()); await flush();
    expect(getDriverRequests).toHaveBeenCalledTimes(3);
    expect(result.current.requests).toEqual([{ id: 'fallback' }]);
  });

  it('survives EventSource construction failure and can reconnect manually', async () => {
    vi.stubGlobal('EventSource', class { constructor() { throw new Error('not permitted'); } });
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    expect(result.current.connection).toBe('disconnected');
    vi.stubGlobal('EventSource', Stream);
    act(() => result.current.retry()); await flush();
    act(() => latest().open()); await flush();
    expect(result.current.connection).toBe('connected');
  });

  it('closes streams, aborts reads and removes timers/listeners on StrictMode replay and unmount', async () => {
    const pending = deferred();
    getDriverRequests.mockReturnValue(pending.promise);
    const { unmount } = renderHook(() => useDriverRequests('A'), { wrapper: StrictMode });
    expect(Stream.instances).toHaveLength(2);
    expect(Stream.instances[0].close).toHaveBeenCalledTimes(1);
    expect(getDriverRequests.mock.calls[0][1].signal.aborted).toBe(true);
    const streams = [...Stream.instances], signals = getDriverRequests.mock.calls.map(([, options]) => options.signal);
    act(() => latest().changed());
    unmount();
    expect(streams.every(stream => stream.close.mock.calls.length === 1)).toBe(true);
    expect(signals.every(signal => signal.aborted)).toBe(true);
    await act(async () => {
      pending.resolve([{ id: 'late' }]);
      streams.forEach(stream => { stream.open(); stream.changed(); stream.fail(); });
      visible(true); visible(false);
      await vi.advanceTimersByTimeAsync(30000);
    });
    expect(getDriverRequests).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('treats malformed REST data as a visible read failure without replacing the confirmed list', async () => {
    getDriverRequests.mockResolvedValueOnce([{ id: 'confirmed' }]).mockResolvedValueOnce({ requests: [] });
    const { result } = renderHook(() => useDriverRequests('A'));
    await flush();
    act(() => latest().changed()); await flush();
    expect(result.current.requests).toEqual([{ id: 'confirmed' }]);
    expect(result.current.error).toBe('Invalid driver request response');
  });
});
