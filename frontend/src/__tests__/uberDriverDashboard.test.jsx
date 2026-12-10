// @vitest-environment happy-dom
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import UberPage from '../lld/uber/UberPage';
import { acceptRide, declineRide, getAllRides, getDriverRequests, getDrivers } from '../lld/uber/api';

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock('../components/ui/ToastContext', () => ({ useToast: () => toast }));
vi.mock('../components/LldPage', () => ({ default: ({ children }) => children('drivers') }));
vi.mock('../lld/uber/UberSimulation', () => ({ default: () => null }));
vi.mock('../lld/uber/api', async (original) => ({
  ...await original(),
  getDrivers: vi.fn(), getAllRides: vi.fn(), getDriverRequests: vi.fn(),
  acceptRide: vi.fn(), declineRide: vi.fn(),
}));

class Stream extends EventTarget {
  static instances = [];
  constructor(url) { super(); this.url = url; this.close = vi.fn(); Stream.instances.push(this); }
  open() { this.onopen?.(); }
  fail() { this.onerror?.(); }
  changed() { this.dispatchEvent(new MessageEvent('requests-changed', { data: 'refresh' })); }
}
const list = (id) => [{ id, vehicleType: 'UBER_GO', pickup: { label: 'Pickup' }, dropoff: { label: 'Dropoff' }, distanceKm: 2, fare: 49 }];
const latest = () => Stream.instances.at(-1);
const flush = () => act(async () => {});
const choose = (id) => fireEvent.change(screen.getByRole('combobox', { name: 'Select Active Driver:' }), { target: { value: id } });
const mount = async () => { const view = render(<StrictMode><UberPage /></StrictMode>); await flush(); return view; };
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

beforeEach(() => {
  vi.useFakeTimers(); vi.clearAllMocks();
  Stream.instances = [];
  vi.stubGlobal('EventSource', Stream);
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  getDrivers.mockResolvedValue([
    { id: 'D1', name: 'Alice', status: 'AVAILABLE', vehicleType: 'UBER_GO' },
    { id: 'D2', name: 'Bob', status: 'AVAILABLE', vehicleType: 'UBER_GO' },
  ]);
  getAllRides.mockResolvedValue([]);
  getDriverRequests.mockImplementation(id => Promise.resolve(list(id + '-ride')));
  acceptRide.mockResolvedValue({ id: 'D1-ride', driverName: 'Alice' });
  declineRide.mockResolvedValue({});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); delete document.hidden; });

describe('Uber driver dashboard SSE wiring', () => {
  it('associates the driver label, shows connection/list status, refreshes markers and keeps overview polling', async () => {
    await mount();
    expect(screen.getByLabelText('Select Active Driver:').value).toBe('D1');
    expect(screen.getByRole('heading', { name: /Available Ride Requests Nearby for Alice \(1\)/ })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Connecting live updates');
    act(() => latest().open()); await flush();
    expect(screen.getByRole('status').textContent).toContain('Live request updates connected');
    getDriverRequests.mockResolvedValueOnce(list('authoritative-new'));
    act(() => latest().changed()); await flush();
    expect(screen.getByText('Ride Request #authoritative-new')).toBeTruthy();
    const requestCalls = getDriverRequests.mock.calls.length, overviewCalls = getAllRides.mock.calls.length;
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(getAllRides.mock.calls.length).toBeGreaterThan(overviewCalls);
    expect(getDriverRequests).toHaveBeenCalledTimes(requestCalls);
    expect(screen.getByLabelText('Select Active Driver:').value).toBe('D1');
  });

  it('clears old-driver action cards immediately and ignores a late old-driver response', async () => {
    await mount();
    const oldAccept = screen.getByRole('button', { name: /Accept Ride Request/ });
    const oldDecline = screen.getByRole('button', { name: /Decline Request/ });
    const old = latest(), pending = deferred();
    getDriverRequests.mockReturnValueOnce(pending.promise);
    act(() => old.changed());
    const oldSignal = getDriverRequests.mock.calls.at(-1)[1].signal;
    const next = deferred();
    getDriverRequests.mockReturnValueOnce(next.promise);
    choose('D2');
    fireEvent.click(oldAccept);
    fireEvent.click(oldDecline);
    expect(acceptRide).not.toHaveBeenCalled();
    expect(declineRide).not.toHaveBeenCalled();
    expect(old.close).toHaveBeenCalledTimes(1);
    expect(oldSignal.aborted).toBe(true);
    expect(screen.queryByRole('button', { name: /Accept Ride Request/ })).toBeNull();
    expect(screen.queryByText('Ride Request #D1-ride')).toBeNull();
    expect(screen.getByText('Waiting for an authoritative request list.')).toBeTruthy();
    await act(async () => pending.resolve(list('obsolete-A')));
    expect(screen.queryByText('Ride Request #obsolete-A')).toBeNull();
    await act(async () => next.resolve(list('D2-ride')));
    fireEvent.click(screen.getByRole('button', { name: /Accept Ride Request/ }));
    expect(acceptRide).toHaveBeenCalledWith('D2-ride', 'D2');
    await flush();
  });

  it.each([['accept', /Accept Ride Request/, acceptRide], ['decline', /Decline Request/, declineRide]])('preserves %s REST then refreshes the authoritative list', async (_name, button, mutate) => {
    await mount();
    getDriverRequests.mockResolvedValueOnce([]);
    fireEvent.click(screen.getByRole('button', { name: button }));
    expect(mutate).toHaveBeenCalledWith('D1-ride', 'D1');
    await flush();
    expect(screen.queryByText('Ride Request #D1-ride')).toBeNull();
    expect(screen.getByText(/No pending ride requests nearby for Alice/)).toBeTruthy();
  });

  it.each(['success', 'failure'])('ignores late accept %s feedback after switching away and back', async (outcome) => {
    await mount();
    const pending = deferred();
    acceptRide.mockReturnValueOnce(pending.promise);
    fireEvent.click(screen.getByRole('button', { name: /Accept Ride Request/ }));
    choose('D2'); await flush();
    choose('D1'); await flush();
    const calls = getDriverRequests.mock.calls.length;
    await act(async () => outcome === 'success'
      ? pending.resolve({ id: 'old-ride', driverName: 'Alice' })
      : pending.reject(new Error('obsolete rejection')));
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(getDriverRequests).toHaveBeenCalledTimes(calls);
    expect(screen.getByText('Ride Request #D1-ride')).toBeTruthy();
  });

  it('retains confirmed same-driver cards on failure and exposes manual recovery with disconnected status', async () => {
    await mount();
    getDriverRequests.mockRejectedValueOnce(new Error('Temporary request failure'));
    act(() => { latest().fail(); latest().changed(); }); await flush();
    expect(screen.getByRole('alert').textContent).toContain('Showing the last confirmed list for this driver');
    expect(screen.getByRole('status').textContent).toContain('Live updates disconnected');
    expect(screen.getByText('Ride Request #D1-ride')).toBeTruthy();
    getDriverRequests.mockResolvedValueOnce([]);
    const old = latest();
    fireEvent.click(screen.getByRole('button', { name: 'Retry requests' })); await flush();
    expect(old.close).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('Ride Request #D1-ride')).toBeNull();
  });

  it('explains unsupported streaming and uses fallback REST reads', async () => {
    vi.stubGlobal('EventSource', undefined);
    await mount();
    expect(screen.getByRole('status').textContent).toContain('Live updates unavailable in this browser');
    const count = getDriverRequests.mock.calls.length;
    await act(async () => vi.advanceTimersByTimeAsync(10000));
    expect(getDriverRequests).toHaveBeenCalledTimes(count + 1);
  });

  it('closes the selected-driver subscription and aborts its pending read when leaving the dashboard', async () => {
    const { unmount } = await mount();
    const pending = deferred();
    getDriverRequests.mockReturnValueOnce(pending.promise);
    act(() => latest().changed());
    const signal = getDriverRequests.mock.calls.at(-1)[1].signal;
    const stream = latest();
    unmount();
    expect(signal.aborted).toBe(true);
    expect(stream.close).toHaveBeenCalledTimes(1);
    const count = getDriverRequests.mock.calls.length;
    await act(async () => {
      pending.resolve(list('late'));
      stream.open(); stream.changed();
      await vi.advanceTimersByTimeAsync(20000);
    });
    expect(getDriverRequests).toHaveBeenCalledTimes(count);
  });
});
