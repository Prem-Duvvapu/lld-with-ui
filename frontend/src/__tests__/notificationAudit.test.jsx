// @vitest-environment happy-dom
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NotificationPage from '../lld/notification/NotificationPage';
import * as api from '../lld/notification/api';
vi.mock('../components/LldPage', () => ({ default: function MockLldPage({ children }) {
  const [tab, setTab] = useState('app');
  return <><button onClick={() => setTab('app')}>App tab</button><button onClick={() => setTab('simulation')}>Simulation tab</button>{children(tab)}</>;
} }));
vi.mock('../lld/notification/api');
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const note = (id = 1) => ({ id, recipientId: 1, type: 'TRANSACTIONAL', channel: 'EMAIL', priority: 'MEDIUM', status: 'SENT', attemptCount: 1, templateData: { message: 'recorded' }, idempotencyKey: 'k-' + id });
const snapshot = (events = [], notifications = []) => ({ recipient: { id: 1, name: 'Sandbox Alice' }, events, notifications, preferences: [] });
const flush = () => act(async () => {});
async function mount() { const view = render(<NotificationPage />); await waitFor(() => expect(screen.getByLabelText('Recipient').closest('fieldset').disabled).toBe(false)); return view; }
function fill() {
  fireEvent.change(screen.getByLabelText('Recipient'), { target: { value: '1' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: '  keep whitespace  ' } });
  fireEvent.change(screen.getByLabelText('Idempotency key (optional)'), { target: { value: 'same-key' } });
  fireEvent.change(screen.getByLabelText('Priority override'), { target: { value: 'HIGH' } });
}
beforeEach(() => {
  vi.resetAllMocks();
  for (const fn of Object.values(api)) if (vi.isMockFunction(fn)) fn.mockResolvedValue({});
  api.getAll.mockResolvedValue([]); api.getRecipients.mockResolvedValue({ 1: 'Alice', 2: 'Bob' }); api.getPreferences.mockResolvedValue([]);
  api.send.mockResolvedValue(note()); api.simReset.mockResolvedValue(snapshot()); api.simGetSnapshot.mockResolvedValue(snapshot());
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('Notification audit workflows', () => {
  it('loads the authored sequence flows through the real lazy registry and viewer', async () => {
    const { default: SequenceDiagram } = await import('../components/SequenceDiagram');
    render(<SequenceDiagram module="notification" />);
    await screen.findByRole('heading', { name: 'Notification System — Admission, Dispatch and Retry', exact: true });
    expect(screen.getByRole('button', { name: 'Concurrent duplicate admission' }).getAttribute('aria-pressed')).toBe('true');
    const retry = screen.getByRole('button', { name: 'Preference, priority and retry' });
    fireEvent.click(retry);
    expect(retry.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByText(/600 ms before attempt 2/).length).toBeGreaterThan(0);
  });

  it('loads labelled controls, default/override choices and the empty history', async () => {
    await mount();
    expect(screen.getByLabelText('Notification type').value).toBe('TRANSACTIONAL');
    expect(screen.getByLabelText('Channel').value).toBe('EMAIL');
    expect(screen.getByLabelText('Priority override').value).toBe('');
    expect(screen.getByText('No notifications yet.')).toBeTruthy();
    expect(screen.getByText(/Channels simulate delivery/)).toBeTruthy();
  });
  it('guards duplicate submits and freezes controls while preserving payload whitespace', async () => {
    await mount(); fill(); const pending = deferred(); api.send.mockReturnValueOnce(pending.promise);
    const form = screen.getByRole('form', { name: 'Send notification' });
    fireEvent.submit(form); fireEvent.submit(form);
    expect(api.send).toHaveBeenCalledTimes(1);
    expect(api.send.mock.calls[0].slice(0, 6)).toEqual([1, 'TRANSACTIONAL', 'EMAIL', { message: '  keep whitespace  ' }, 'same-key', 'HIGH']);
    expect(screen.getByLabelText('Message').closest('fieldset').disabled).toBe(true);
    await act(async () => pending.resolve(note()));
    await waitFor(() => expect(screen.getByLabelText('Message').closest('fieldset').disabled).toBe(false));
    expect(screen.getByLabelText('Message').value).toBe('  keep whitespace  ');
    expect(screen.getByText(/Notification #1 recorded/)).toBeTruthy();
  });
  it('retains rejected drafts and renders the server conflict without clearing it on read refresh', async () => {
    await mount(); fill(); api.send.mockRejectedValueOnce(Object.assign(new Error('Key belongs to a different request'), { status: 409 }));
    fireEvent.submit(screen.getByRole('form', { name: 'Send notification' }));
    await screen.findByText('Key belongs to a different request');
    expect(screen.getByLabelText('Message').value).toBe('  keep whitespace  ');
    expect(screen.getByLabelText('Idempotency key (optional)').value).toBe('same-key');
    fireEvent.click(screen.getByRole('button', { name: 'Refresh history' })); await flush();
    expect(screen.getByText('Key belongs to a different request')).toBeTruthy();
    expect(screen.getByLabelText('Message').closest('fieldset').disabled).toBe(false);
  });
  it('requires a read before retrying an uncertain send and reuses its exact key/payload', async () => {
    await mount(); fill(); api.send.mockRejectedValueOnce(Object.assign(new Error('Connection lost'), { status: 0 }));
    fireEvent.submit(screen.getByRole('form', { name: 'Send notification' }));
    const retry = await screen.findByRole('button', { name: 'Retry exact send with same key' });
    expect(retry.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Sync history before deciding' }));
    await waitFor(() => expect(retry.disabled).toBe(false));
    fireEvent.click(retry); await flush();
    expect(api.send).toHaveBeenCalledTimes(2);
    expect(api.send.mock.calls[1].slice(0, 6)).toEqual(api.send.mock.calls[0].slice(0, 6));
  });
  it('never offers a whitespace-only key as safe uncertain-send recovery', async () => {
    await mount(); fill();
    fireEvent.change(screen.getByLabelText('Idempotency key (optional)'), { target: { value: '   ' } });
    api.send.mockRejectedValueOnce(Object.assign(new Error('Connection lost'), { status: 0 }));
    fireEvent.submit(screen.getByRole('form', { name: 'Send notification' }));
    await screen.findByText(/Send outcome is uncertain/);
    expect(api.send.mock.calls[0][4]).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry exact send with same key' })).toBeNull();
    expect(screen.getByText(/No idempotency key was supplied/)).toBeTruthy();
  });
  it('retains the exact uncertain send across departure and aborts late action feedback', async () => {
    await mount(); fill(); const pending = deferred(); api.send.mockReturnValueOnce(pending.promise);
    fireEvent.submit(screen.getByRole('form', { name: 'Send notification' }));
    const signal = api.send.mock.calls[0][6].signal;
    fireEvent.click(screen.getByText('Simulation tab')); expect(signal.aborted).toBe(true);
    await act(async () => pending.resolve(note()));
    fireEvent.click(screen.getByText('App tab')); await flush();
    expect(screen.getByText(/Send outcome is uncertain/)).toBeTruthy();
    expect(screen.queryByText(/Notification #1 recorded/)).toBeNull();
  });
  it('retains history on read failure and supports explicit retry', async () => {
    api.getAll.mockResolvedValue([note()]); await mount();
    api.getAll.mockRejectedValueOnce(new Error('Read unavailable'));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh history' }));
    await screen.findByText(/Last confirmed recipients and history retained/);
    expect(screen.getByText('Notification #1')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry loading notifications' }));
    await waitFor(() => expect(screen.queryByText(/Read unavailable/)).toBeNull());
  });
  it('paginates stable history and shows diagnostic details', async () => {
    api.getAll.mockResolvedValue(Array.from({ length: 51 }, (_, i) => note(i + 1))); await mount();
    const table = screen.getByRole('table'); expect(within(table).getAllByRole('row')).toHaveLength(26);
    expect(screen.getByText('Notification #51')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('Notification #26')).toBeTruthy(); expect(screen.queryByText('Notification #51')).toBeNull();
    fireEvent.click(screen.getByText('Notification #26'));
    expect(screen.getByText('k-26')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(screen.getByText('Notification #51')).toBeTruthy();
  });
  it('edits a stored preference, guards duplicate saves and retains a rejected choice', async () => {
    api.getPreferences.mockResolvedValue([{ userId: 1, type: 'PROMOTIONAL', channel: 'SMS', optedIn: false }]); await mount();
    fireEvent.change(screen.getByLabelText('Preference recipient'), { target: { value: '1' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit selected preference' }));
    const checkbox = screen.getByLabelText('Opted in'); expect(checkbox.checked).toBe(false); fireEvent.click(checkbox);
    const pending = deferred(); api.setPreference.mockReturnValueOnce(pending.promise);
    const form = screen.getByRole('form', { name: 'Save preference' }); fireEvent.submit(form); fireEvent.submit(form);
    expect(api.setPreference).toHaveBeenCalledTimes(1);
    expect(api.setPreference.mock.calls[0].slice(0, 4)).toEqual(['1', 'PROMOTIONAL', 'SMS', true]);
    await act(async () => pending.reject(new Error('Save unavailable')));
    expect(screen.getByLabelText('Opted in').checked).toBe(true);
    expect(screen.getByRole('button', { name: 'Retry save preference' })).toBeTruthy();
  });
  it('does not display a previous recipient preference after switching', async () => {
    await mount(); const old = deferred(); api.getPreferences.mockReturnValueOnce(old.promise);
    fireEvent.change(screen.getByLabelText('Preference recipient'), { target: { value: '1' } });
    const signal = api.getPreferences.mock.calls.at(-1)[1].signal;
    fireEvent.change(screen.getByLabelText('Preference recipient'), { target: { value: '2' } }); await flush();
    expect(signal.aborted).toBe(true);
    await act(async () => old.resolve([{ type: 'PROMOTIONAL', channel: 'SMS', optedIn: false }]));
    fireEvent.click(screen.getByRole('button', { name: 'Edit selected preference' }));
    expect(screen.getByLabelText('Opted in').checked).toBe(true);
  });
  it('keeps the full sandbox snapshot after partial action responses and actually reads the final step', async () => {
    await mount(); fireEvent.click(screen.getByText('Simulation tab'));
    fireEvent.click(screen.getByRole('button', { name: 'Start simulation (reset sandbox)' }));
    await screen.findByText('Recipient: Sandbox Alice (#1)');
    api.simSendOtp.mockResolvedValue({ notification: note(), event: { id: 'E1' } });
    api.simGetSnapshot.mockResolvedValue(snapshot([{ id: 'E1', eventType: 'SEND_OTP', title: 'Sent', description: 'Recorded', details: {} }], [note()]));
    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Run next step' }));
      await waitFor(() => expect(screen.queryByText('Sandbox request in progress…')).toBeNull());
    }
    expect(api.simSendOtp).toHaveBeenCalledTimes(1); expect(api.simConcurrentDuplicateRace).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Notification #1')).toBeTruthy(); expect(screen.getByText('SEND_OTP: Sent')).toBeTruthy();
    const calls = api.simGetSnapshot.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'Read final snapshot' }));
    await screen.findByText('Final snapshot read. Guided flow complete.');
    expect(api.simGetSnapshot).toHaveBeenCalledTimes(calls + 1);
  });
  it('guards sandbox double clicks and avoids resending a confirmed action after a failed snapshot read', async () => {
    await mount(); fireEvent.click(screen.getByText('Simulation tab'));
    const pending = deferred(); api.simReset.mockReturnValueOnce(pending.promise);
    const start = screen.getByRole('button', { name: 'Start simulation (reset sandbox)' }); fireEvent.click(start); fireEvent.click(start);
    expect(api.simReset).toHaveBeenCalledTimes(1);
    api.simGetSnapshot.mockRejectedValueOnce(new Error('Snapshot unavailable'));
    await act(async () => pending.resolve(snapshot()));
    await screen.findByText(/Action response received, but the snapshot read failed/);
    fireEvent.click(screen.getByRole('button', { name: 'Sync current sandbox' })); await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Retry snapshot read after sync' })); await flush();
    expect(api.simReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Step 2 of 8:', { exact: false })).toBeTruthy();
  });
  it('bounds sandbox events and cleans up pending snapshot reads on departure', async () => {
    await mount(); fireEvent.click(screen.getByText('Simulation tab'));
    const events = Array.from({ length: 60 }, (_, i) => ({ id: 'E' + i, eventType: 'EVENT', title: String(i), details: {} }));
    api.simGetSnapshot.mockResolvedValueOnce(snapshot(events));
    fireEvent.click(screen.getByRole('button', { name: 'Sync current sandbox' })); await flush();
    expect(within(screen.getByRole('list', { name: 'Latest sandbox events' })).getAllByRole('listitem')).toHaveLength(50);
    const pending = deferred(); api.simGetSnapshot.mockReturnValueOnce(pending.promise);
    fireEvent.click(screen.getByRole('button', { name: 'Sync current sandbox' }));
    const signal = api.simGetSnapshot.mock.calls.at(-1)[0].signal;
    fireEvent.click(screen.getByText('App tab')); expect(signal.aborted).toBe(true);
    await act(async () => pending.resolve(snapshot()));
    expect(screen.queryByText('Last confirmed sandbox snapshot')).toBeNull();
  });
});
