// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { useState } from 'react';
import ThreadPoolPage from '../lld/thread-pool/ThreadPoolPage';
import * as api from '../lld/thread-pool/api';

vi.mock('../components/LldPage', () => ({ default: function MockLldPage({ children }) {
  const [tab, setTab] = useState('app');
  return <><button onClick={() => setTab('app')}>App tab</button><button onClick={() => setTab('simulation')}>Simulation tab</button><button onClick={() => setTab('design')}>Design tab</button>{children(tab)}</>;
} }));
vi.mock('../lld/thread-pool/api', () => ({ listPools: vi.fn(), submitTask: vi.fn(), resizePool: vi.fn(), shutdownPool: vi.fn(), simReset: vi.fn(), simSubmit: vi.fn(), simRelease: vi.fn(), simShutdown: vi.fn(), simGetSnapshot: vi.fn() }));
const pool = { poolId: 'demo', rejectionPolicy: 'ABORT', currentWorkerCount: 0, corePoolSize: 0, maxPoolSize: 2, queueSize: 0, queueCapacity: 1, submittedCount: 0, completedCount: 0, rejectedCount: 0, callerRunCount: 0, shuttingDown: false, terminated: false };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const card = () => screen.getByRole('region', { name: 'demo' });
const input = (name, value) => fireEvent.change(within(card()).getByLabelText(name), { target: { value } });
const click = name => fireEvent.click(screen.getByRole('button', { name, exact: true }));
beforeEach(() => {
  vi.resetAllMocks();
  api.listPools.mockResolvedValue([pool]);
  api.submitTask.mockResolvedValue({ taskName: 'task', outcome: 'ACCEPTED' });
  api.resizePool.mockResolvedValue(pool); api.shutdownPool.mockResolvedValue({ ...pool, shuttingDown: true });
  api.simReset.mockResolvedValue({ stats: pool, events: [] });
  api.simGetSnapshot.mockResolvedValue({ stats: pool, events: [] });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

it('keeps one write in flight, forwards editable values and retains drafts across built-in tabs', async () => {
  const pending = deferred(); api.submitTask.mockReturnValue(pending.promise);
  render(<ThreadPoolPage />); await screen.findByText('demo');
  input('Task name', 'owned'); input('Duration (milliseconds)', '42');
  const form = screen.getByRole('form', { name: 'Submit to demo' });
  fireEvent.submit(form); fireEvent.submit(form);
  expect(api.submitTask).toHaveBeenCalledTimes(1);
  expect(api.submitTask.mock.calls[0].slice(0, 3)).toEqual(['demo', 'owned', 42]);
  expect(api.submitTask.mock.calls[0][3].signal.aborted).toBe(false);
  expect(within(card()).getByLabelText('Task name').closest('fieldset').disabled).toBe(true);
  await act(async () => pending.resolve({ taskName: 'owned', outcome: 'ACCEPTED' }));
  click('Design tab'); click('App tab'); await screen.findByText('demo');
  expect(within(card()).getByLabelText('Task name').value).toBe('owned');
});
it('rejects invalid drafts locally and preserves rejected server drafts without replaying writes', async () => {
  render(<ThreadPoolPage />); await screen.findByText('demo');
  input('Duration (milliseconds)', '-1'); click('Submit Task');
  expect(await screen.findByRole('alert')).toBeDefined(); expect(api.submitTask).not.toHaveBeenCalled();
  input('Duration (milliseconds)', '123'); input('Task name', 'rejected');
  api.submitTask.mockRejectedValue(Object.assign(new Error('Capacity full'), { status: 429 }));
  click('Submit Task'); await screen.findByText('Capacity full');
  expect(within(card()).getByLabelText('Task name').value).toBe('rejected');
  expect(screen.queryByText(/Writes are paused/)).toBeNull();
  input('Core workers', '3'); input('Maximum workers', '2'); click('Resize pool');
  expect(api.resizePool).not.toHaveBeenCalled();
  input('Core workers', '0'); click('Resize pool');
  await waitFor(() => expect(api.resizePool).toHaveBeenCalledTimes(1));
  expect(api.resizePool.mock.calls[0].slice(0, 3)).toEqual(['demo', 0, 2]);
});
it('retains a good snapshot on read failure, exposes retry and never retries an ambiguous mutation', async () => {
  render(<ThreadPoolPage />); await screen.findByText('demo');
  api.listPools.mockRejectedValueOnce(new Error('Directory unavailable'));
  click('Refresh pools'); await screen.findByText('Directory unavailable');
  expect(screen.getByText('demo')).toBeDefined();
  click('Retry refresh'); await waitFor(() => expect(screen.queryByText('Directory unavailable')).toBeNull());
  api.submitTask.mockRejectedValue(new Error('Connection lost'));
  click('Submit Task'); await screen.findByText(/Submit outcome is unknown/);
  expect(within(card()).getByRole('button', { name: 'Submit Task' }).disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Allow another action' }).disabled).toBe(true);
  click('Inspect current pools');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Allow another action' }).disabled).toBe(false));
  expect(api.submitTask).toHaveBeenCalledTimes(1);
  click('Allow another action'); expect(within(card()).getByRole('button', { name: 'Submit Task' }).disabled).toBe(false);
});
it('aborts pending reads and mutations on tab departure and ignores obsolete responses', async () => {
  const pending = deferred(); api.submitTask.mockReturnValue(pending.promise);
  render(<ThreadPoolPage />); await screen.findByText('demo'); click('Submit Task');
  const signal = api.submitTask.mock.calls[0][3].signal;
  click('Design tab'); expect(signal.aborted).toBe(true);
  await act(async () => pending.resolve({ taskName: 'old', outcome: 'ACCEPTED' }));
  click('App tab'); await screen.findByText('demo');
  await screen.findByText(/response was interrupted/);
  expect(screen.queryByText(/old →/)).toBeNull();
  cleanup();
  const read = deferred(); api.listPools.mockReturnValue(read.promise);
  const view = render(<ThreadPoolPage />);
  const readSignal = api.listPools.mock.calls.at(-1)[0].signal;
  view.unmount(); expect(readSignal.aborted).toBe(true);
  await act(async () => read.resolve([pool]));
});
it('confirms shutdown with safe cancel focus, Escape, and one request for repeated confirm clicks', async () => {
  render(<ThreadPoolPage />); await screen.findByText('demo');
  const opener = screen.getByRole('button', { name: 'Shutdown', exact: true }); opener.focus(); click('Shutdown');
  expect(api.shutdownPool).not.toHaveBeenCalled();
  const dialog = screen.getByRole('dialog');
  expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Cancel' }));
  fireEvent(dialog, new Event('cancel', { bubbles: false, cancelable: true }));
  expect(screen.queryByRole('dialog')).toBeNull(); expect(document.activeElement).toBe(opener);
  const pending = deferred(); api.shutdownPool.mockReturnValue(pending.promise);
  click('Shutdown'); click('Confirm'); click('Confirm'); expect(api.shutdownPool).toHaveBeenCalledTimes(1);
  await act(async () => pending.resolve({ ...pool, shuttingDown: true }));
  expect(await screen.findByText('Shutdown acknowledged for demo.')).toBeDefined();
});
it('shows initial failure and empty data explicitly', async () => {
  api.listPools.mockRejectedValueOnce(new Error('Not ready'));
  render(<ThreadPoolPage />); await screen.findByText('Not ready');
  api.listPools.mockResolvedValue([]); click('Retry refresh');
  await screen.findByText(/No pools are registered/);
});
it('bounds sandbox logs, uses honest total-worker semantics and preserves errors until explicit reset', async () => {
  const events = Array.from({ length: 65 }, (_, i) => ({ id: String(i), eventType: 'NOTE', title: `Event ${i}`, description: 'Java event', status: 'INFO' }));
  api.simReset.mockResolvedValue({ stats: pool, events });
  api.simSubmit.mockRejectedValue(new Error('Sandbox disconnected'));
  render(<ThreadPoolPage />); click('Simulation tab'); click('Start simulation'); click('Confirm');
  await screen.findByText('Showing latest 50 of 65 events. Display limit does not trim the server log.');
  expect(screen.getAllByRole('listitem')).toHaveLength(50);
  expect(screen.queryByText(/Event 14 —/)).toBeNull();
  click('Next step'); await screen.findByText('Sandbox disconnected');
  expect(api.simSubmit).toHaveBeenCalledTimes(1);
  click('Reset sandbox'); expect(api.simReset).toHaveBeenCalledTimes(1); click('Cancel');
  expect(api.simReset).toHaveBeenCalledTimes(1);
  click('Reset sandbox'); click('Confirm'); await waitFor(() => expect(api.simReset).toHaveBeenCalledTimes(2));
});
it('aborts sandbox work and clears scheduled playback when leaving its tab', async () => {
  const pending = deferred(); api.simReset.mockReturnValue(pending.promise);
  render(<ThreadPoolPage />); click('Simulation tab'); click('Start simulation'); click('Confirm');
  const signal = api.simReset.mock.calls[0][0].signal;
  click('Design tab'); expect(signal.aborted).toBe(true);
  await act(async () => pending.resolve({ stats: pool, events: [] }));
  expect(api.simSubmit).not.toHaveBeenCalled();
});
it('cancels the next playback timer on tab departure without starting another server action', async () => {
  render(<ThreadPoolPage />); click('Simulation tab'); click('Start simulation'); click('Confirm');
  await waitFor(() => expect(screen.getByRole('progressbar').getAttribute('value')).toBe('1'));
  vi.useFakeTimers(); click('Play'); click('Design tab');
  await act(async () => vi.advanceTimersByTimeAsync(10000));
  expect(api.simSubmit).not.toHaveBeenCalled();
});
it('closes failed shutdown confirmation so recovery controls stay reachable', async () => {
  api.shutdownPool.mockRejectedValue(Object.assign(new Error('Shutdown response unavailable'), { status: 503 }));
  render(<ThreadPoolPage />); await screen.findByText('demo'); click('Shutdown'); click('Confirm');
  await screen.findByText('Shutdown response unavailable');
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Live pools' })));
  expect(screen.getByRole('button', { name: 'Inspect current pools' })).toBeDefined();
});
