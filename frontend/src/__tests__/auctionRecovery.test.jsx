// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { render, screen, fireEvent, waitFor, cleanup, act, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import AuctionPage from '../lld/auction/AuctionPage';
import * as api from '../lld/auction/api';
vi.mock('../lld/auction/api');
vi.mock('../components/LldPage', () => ({ default: function Shell({ children }) {
  const [tab, setTab] = useState('app');
  return <><nav>{['app', 'simulation', 'design'].map(id => <button key={id} onClick={() => setTab(id)}>{id}</button>)}</nav>
    {tab !== 'design' && (Array.isArray(children) ? children : [children]).map((child, i) => typeof child === 'function' ? <div key={i}>{child(tab)}</div> : child)}</>;
} }));
const auction = { id: 1, itemName: 'Guitar', description: 'Vintage', status: 'ACTIVE', startingBid: 100, currentBid: 100, incrementPolicy: 'FIXED', incrementValue: 10 };
const second = { ...auction, id: 2, itemName: 'Lamp' };
const bidders = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }, { id: 3, name: 'Charlie' }];
const snap = { auctions: [{ ...auction, itemName: 'Vintage Guitar' }, { ...second, itemName: 'Antique Pocket Watch', incrementPolicy: 'PERCENTAGE', incrementValue: 5 }, { ...auction, id: 3, itemName: 'Rare Stamp Collection', status: 'PENDING' }, { ...auction, id: 4, itemName: 'Antique Clock', status: 'CLOSED' }], bidders, notifications: [], events: [] };
const refusal = (code = 'BidTooLowException', status = 400) => Object.assign(new Error('Domain refused'), { status, body: { code } });
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
function mount() { return render(<MemoryRouter initialEntries={['/auction']}><Link to='/away'>Leave Auction</Link><Link to='/auction'>Return Auction</Link><Routes><Route path='/auction' element={<AuctionPage />} /><Route path='/away' element={<p>Other module</p>} /></Routes></MemoryRouter>); }
const tab = name => fireEvent.click(screen.getByRole('button', { name, exact: true }));
const change = (label, value) => fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
const submit = name => fireEvent.submit(screen.getByRole('button', { name, exact: true }).closest('form'));
async function select(name = 'Guitar') { fireEvent.click(await screen.findByRole('button', { name: new RegExp(name) })); await screen.findByLabelText('Amount (₹)'); }
async function command(kind) {
  if (kind === 'create') { change('Item Name', 'Desk'); change('Description', 'Oak'); change('Starting Bid (₹)', '100'); submit('Create Auction'); }
  if (kind === 'register') { change('Name', 'Dana'); change('Email', 'dana@example.com'); submit('Register Bidder'); }
  if (kind === 'bid') { await select(); change('Bidder', '1'); change('Amount (₹)', '110'); submit('Place Bid'); }
  if (kind === 'close') { await select(); fireEvent.click(screen.getByRole('button', { name: 'Close Auction' })); const dialog = await screen.findByRole('dialog'); fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm close' })); }
}
const functions = { create: 'createAuction', register: 'registerBidder', bid: 'placeBid', close: 'closeAuction' };
beforeEach(() => {
  sessionStorage.clear(); vi.resetAllMocks();
  api.getAllAuctions.mockResolvedValue([auction, second]); api.getAllBidders.mockResolvedValue(bidders);
  api.getAuction.mockImplementation(id => Promise.resolve(id === 2 ? second : auction));
  api.getBidsForAuction.mockResolvedValue([]); api.getNotifications.mockResolvedValue([]);
  api.simReset.mockResolvedValue(snap); api.simSnapshot.mockResolvedValue(snap);
  api.simPlaceBid.mockImplementation((id, bidder, amount, step) => step === 4 ? Promise.reject(refusal()) : step === 5 ? Promise.reject(refusal(id === 3 ? 'InvalidAuctionWindowException' : 'AuctionClosedException', id === 3 ? 400 : 409)) : Promise.resolve(snap));
  api.simRace.mockResolvedValue({ ...snap, race: { askAmount: 130, succeeded: 1, rejected: 7 } });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('Auction write recovery and workspace ownership', () => {
  it.each(Object.keys(functions))('keeps unknown %s blocked after explicit inspection', async kind => {
    api[functions[kind]].mockRejectedValueOnce(new Error('Response lost')); mount(); await command(kind);
    await screen.findByText(/Outcome unknown/); expect(screen.getByText(/still finish/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' })); await screen.findByText(/Inspection completed/);
    expect(api[functions[kind]]).toHaveBeenCalledTimes(1);
    if (kind === 'create') { submit('Create Auction'); expect(api.createAuction).toHaveBeenCalledTimes(1); }
    if (kind === 'register') { submit('Register Bidder'); expect(api.registerBidder).toHaveBeenCalledTimes(1); }
    if (kind === 'bid') { submit('Place Bid'); expect(api.placeBid).toHaveBeenCalledTimes(1); expect(screen.getByLabelText('Amount (₹)')).toHaveValue(110); }
  });
  it.each(Object.keys(functions))('retains captured %s on actual route departure and ignores a late old acknowledgement', async kind => {
    const job = deferred(); api[functions[kind]].mockReturnValue(job.promise); mount(); await command(kind);
    const signal = api[functions[kind]].mock.calls[0].at(-1);
    fireEvent.click(screen.getByText('Leave Auction')); expect(signal.aborted).toBe(true);
    fireEvent.click(screen.getByText('Return Auction')); await screen.findByText(/Outcome unknown/);
    const captured = screen.getByLabelText('Captured command').textContent;
    await act(async () => job.resolve(kind === 'bid' ? { amount: 110 } : { ...auction, name: 'Dana' }));
    expect(screen.getByLabelText('Captured command').textContent).toBe(captured);
    expect(screen.getByText(/Outcome unknown/)).toBeInTheDocument(); expect(api[functions[kind]]).toHaveBeenCalledTimes(1);
  });
  it('keeps auction-specific drafts through detail, simulation and design navigation without updating the wrong detail', async () => {
    const job = deferred(); api.placeBid.mockReturnValue(job.promise); mount(); await command('bid');
    fireEvent.click(screen.getByRole('button', { name: /Lamp/ })); await screen.findByLabelText('Amount (₹)');
    tab('simulation'); tab('design'); tab('app'); await screen.findByLabelText('Amount (₹)');
    await act(async () => job.resolve({ amount: 110 }));
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(null);
    fireEvent.click(screen.getByRole('button', { name: /Guitar/ })); await screen.findByLabelText('Amount (₹)');
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(null); expect(api.placeBid).toHaveBeenCalledTimes(1);
  });
  it('preserves editable typed refusal drafts', async () => {
    api.placeBid.mockRejectedValue(refusal()); mount(); await command('bid'); await screen.findByText('Domain refused');
    expect(screen.queryByText(/Outcome unknown/)).toBeNull(); expect(screen.getByRole('button', { name: 'Place Bid' })).toBeEnabled();
    tab('design'); tab('app'); await screen.findByLabelText('Amount (₹)'); expect(screen.getByLabelText('Amount (₹)')).toHaveValue(110);
  });
  it('requires explicit duplicate-risk permission after inspection without automatic replay', async () => {
    api.createAuction.mockRejectedValueOnce(new Error('Response lost')).mockResolvedValueOnce({ ...auction, itemName: 'Desk' });
    mount(); await command('create'); await screen.findByText(/Outcome unknown/);
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' })); await screen.findByText(/Inspection completed/);
    fireEvent.click(screen.getByLabelText(/I reviewed.*duplicate/i)); fireEvent.click(screen.getByRole('button', { name: 'Allow another attempt' }));
    expect(api.createAuction).toHaveBeenCalledTimes(1); submit('Create Auction'); await screen.findByText(/Desk.*created/); expect(api.createAuction).toHaveBeenCalledTimes(2);
  });
  it('confirms Close, cancels and escapes without writes, restores focus and guards duplicate confirmation', async () => {
    const job = deferred(); api.closeAuction.mockReturnValue(job.promise); mount(); await select();
    const trigger = screen.getByRole('button', { name: 'Close Auction' }); trigger.focus(); fireEvent.click(trigger);
    let dialog = await screen.findByRole('dialog'); fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(api.closeAuction).not.toHaveBeenCalled(); expect(trigger).toHaveFocus();
    fireEvent.click(trigger); dialog = await screen.findByRole('dialog'); fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(api.closeAuction).not.toHaveBeenCalled(); expect(trigger).toHaveFocus();
    fireEvent.click(trigger); dialog = await screen.findByRole('dialog'); const confirm = within(dialog).getByRole('button', { name: 'Confirm close' }); fireEvent.click(confirm); fireEvent.click(confirm);
    expect(api.closeAuction).toHaveBeenCalledTimes(1); await act(async () => job.reject(new Error('Lost close'))); await screen.findByText(/Outcome unknown/);
    expect(screen.queryByRole('dialog')).toBeNull(); expect(screen.getByRole('heading', { name: 'Auction recovery' })).toHaveFocus();
  });
});
async function finishRun() {
  tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ })); await screen.findByText(/Step 1 of/);
  for (let i = 1; i < 8; i++) { fireEvent.click(screen.getByRole('button', { name: /Next:/ })); await screen.findByText(new RegExp('Step ' + (i + 1) + ' of')); }
}
describe('acknowledged Auction simulation replacement', () => {
  it('retains acknowledged ladder, race and step on cancel, pending and unknown reset and route return', async () => {
    mount(); await finishRun(); const run = screen.getByRole('button', { name: /Run Again/ }); run.focus(); fireEvent.click(run);
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' })); expect(api.simReset).toHaveBeenCalledTimes(1); expect(run).toHaveFocus();
    const job = deferred(); api.simReset.mockReturnValue(job.promise); fireEvent.click(run);
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Replace simulation' }));
    expect(screen.getByText(/Step 8 of/)).toBeInTheDocument(); expect(screen.getByText('Race Succeeded')).toBeInTheDocument();
    await act(async () => job.reject(new Error('Reset response lost'))); await screen.findByText(/Outcome unknown/);
    expect(screen.getByText(/Step 8 of/)).toBeInTheDocument(); expect(screen.getByText('Race Succeeded')).toBeInTheDocument();
    tab('design'); tab('simulation'); expect(screen.getByText(/Step 8 of/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Leave Auction')); fireEvent.click(screen.getByText('Return Auction')); tab('simulation');
    expect(screen.getByText(/Step 8 of/)).toBeInTheDocument(); expect(screen.getByText(/Outcome unknown/)).toBeInTheDocument();
  });
  it('replaces presentation only on an acknowledged confirmed reset', async () => {
    mount(); await finishRun(); fireEvent.click(screen.getByRole('button', { name: /Run Again/ }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Replace simulation' }));
    await screen.findByText(/Step 1 of/); expect(screen.queryByText('Race Succeeded')).toBeNull(); expect(screen.getByText(/No bids placed yet/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: /Next:/ })).toHaveFocus());
  });
});

const storageKey = 'lld-auction-workspace-v1';
describe('bounded Auction session restoration', () => {
  it.each([
    ['invalid JSON', '{oops'],
    ['unsupported version', JSON.stringify({ version: 9, fields: {}, operations: { live: null, sim: null } })],
    ['invalid field shape', JSON.stringify({ version: 1, fields: { 'setup:itemName': { invalid: 'object' } }, operations: { live: null, sim: null } })],
    ['invalid operation shape', JSON.stringify({ version: 1, fields: {}, operations: { live: false, sim: null } })],
    ['over budget', 'x'.repeat(1_500_001)],
  ])('leaves %s untouched and blocks writes until explicit review', async (_label, saved) => {
    sessionStorage.setItem(storageKey, saved); sessionStorage.setItem('lld-lessons-v1', 'foreign lesson'); sessionStorage.setItem('lld-progress', 'foreign module');
    mount(); await screen.findByRole('region', { name: 'Auction storage recovery' });
    expect(sessionStorage.getItem(storageKey)).toBe(saved); expect(screen.getByRole('button', { name: 'Create Auction' })).toBeDisabled();
    fireEvent.click(screen.getByText('Leave Auction')); expect(sessionStorage.getItem(storageKey)).toBe(saved);
    fireEvent.click(screen.getByText('Return Auction')); expect(screen.getByRole('button', { name: 'Start fresh after review' })).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/I reviewed the server and accept losing/)); fireEvent.click(screen.getByRole('button', { name: 'Start fresh after review' }));
    expect(screen.getByRole('button', { name: 'Create Auction' })).toBeEnabled();
    expect(sessionStorage.getItem('lld-lessons-v1')).toBe('foreign lesson'); expect(sessionStorage.getItem('lld-progress')).toBe('foreign module');
    expect(api.createAuction).not.toHaveBeenCalled();
  });
  it('does not write on untouched hydration and restores real maximum escaped drafts, acknowledged run and an unknown command', async () => {
    const maxControl = String.fromCharCode(1).repeat(2000), maxSurrogate = String.fromCharCode(0xd800).repeat(2000);
    const heavy = { ...snap, bidders: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: i === 0 ? 'Alice' : maxControl })),
      notifications: Array.from({ length: 60 }, (_, i) => ({ id: i, message: maxSurrogate })),
      events: Array.from({ length: 20 }, (_, i) => ({ id: i, description: maxControl })) };
    api.simReset.mockResolvedValue(heavy); api.createAuction.mockRejectedValue(new Error('Lost create acknowledgement'));
    mount(); await screen.findByRole('button', { name: /Guitar/ });
    change('Item Name', maxControl); change('Description', maxSurrogate); change('Name', maxControl); change('Email', 'dana@example.com');
    tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ })); await screen.findByText(/Step 1 of/);
    tab('app'); change('Starting Bid (₹)', '100'); submit('Create Auction'); await screen.findByText(/Outcome unknown/);
    const saved = sessionStorage.getItem(storageKey); expect(saved.length).toBeGreaterThan(30_000); expect(saved.length).toBeLessThanOrEqual(1_500_000);
    const parsed = JSON.parse(saved); expect(parsed.operations.live.command.itemName).toBe(maxControl); expect(parsed.operations.live.command.description).toBe(maxSurrogate);
    fireEvent.click(screen.getByText('Leave Auction'));
    const writer = vi.spyOn(sessionStorage, 'setItem'); writer.mockClear(); fireEvent.click(screen.getByText('Return Auction'));
    await screen.findByText(/Outcome unknown/); expect(writer).not.toHaveBeenCalled(); expect(screen.getByLabelText('Item Name')).toHaveValue(maxControl); expect(screen.getByLabelText('Description')).toHaveValue(maxSurrogate);
    expect(screen.getByLabelText('Captured command').textContent).toContain('Create auction');
    tab('simulation'); expect(screen.getByText(/Step 1 of/)).toBeInTheDocument(); expect(screen.getAllByText(maxSurrogate)).toHaveLength(60);
    expect(api.createAuction).toHaveBeenCalledTimes(1);
  });
  it('retains a quota-failed unknown command in tab memory and leaves the previous saved copy unchanged', async () => {
    mount(); change('Item Name', 'Desk'); const old = sessionStorage.getItem(storageKey);
    const writer = vi.spyOn(sessionStorage, 'setItem').mockImplementation(() => { throw new DOMException('Quota', 'QuotaExceededError'); });
    api.createAuction.mockRejectedValue(new Error('Response lost')); change('Description', 'Oak'); change('Starting Bid (₹)', '100'); submit('Create Auction');
    await screen.findByText(/Outcome unknown/); expect(screen.getByText(/storage could not be saved/i)).toBeInTheDocument(); expect(sessionStorage.getItem(storageKey)).toBe(old);
    fireEvent.click(screen.getByText('Leave Auction')); fireEvent.click(screen.getByText('Return Auction'));
    await screen.findByText(/Outcome unknown/); expect(screen.getByLabelText('Captured command')).toHaveTextContent('Desk'); expect(screen.getByLabelText('Description')).toHaveValue('Oak');
    expect(sessionStorage.getItem(storageKey)).toBe(old); writer.mockRestore();
  });
  it('does not overwrite unreadable storage and retains route-departed command in this tab memory', async () => {
    mount(); change('Item Name', 'Desk'); const old = sessionStorage.getItem(storageKey);
    fireEvent.click(screen.getByText('Leave Auction'));
    const reader = vi.spyOn(sessionStorage, 'getItem').mockImplementation(() => { throw new DOMException('Denied', 'SecurityError'); });
    const writer = vi.spyOn(sessionStorage, 'setItem'); writer.mockClear();
    fireEvent.click(screen.getByText('Return Auction')); await screen.findByText(/storage cannot be read/i);
    api.createAuction.mockRejectedValue(new Error('Response lost')); change('Description', 'Oak'); change('Starting Bid (₹)', '100'); submit('Create Auction'); await screen.findByText(/Outcome unknown/);
    expect(writer).not.toHaveBeenCalled(); fireEvent.click(screen.getByText('Leave Auction')); fireEvent.click(screen.getByText('Return Auction'));
    await screen.findByText(/Outcome unknown/); expect(screen.getByLabelText('Captured command')).toHaveTextContent('Desk'); expect(writer).not.toHaveBeenCalled();
    reader.mockRestore(); expect(sessionStorage.getItem(storageKey)).toBe(old);
  });
  it('explicitly warns when a bounded server preview still exceeds the serialized budget without dropping an unknown write', async () => {
    mount(); change('Item Name', 'Desk');
    const text = String.fromCharCode(1).repeat(2000);
    api.simReset.mockResolvedValue({ ...snap, events: Array.from({ length: 60 }, (_, id) => ({ id, title: text, description: text, details: { note: text } })) });
    tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ })); await screen.findByText(/Step 1 of/);
    expect(screen.getByText(/storage could not be saved/i)).toBeInTheDocument();
    const old = sessionStorage.getItem(storageKey);
    expect(JSON.parse(old).operations.sim.status).toBe('pending');
    api.createAuction.mockRejectedValue(new Error('Response lost')); tab('app'); change('Description', 'Oak'); change('Starting Bid (₹)', '100'); submit('Create Auction'); await screen.findByText(/Outcome unknown/);
    fireEvent.click(screen.getByText('Leave Auction')); fireEvent.click(screen.getByText('Return Auction')); await screen.findByText(/Outcome unknown/);
    expect(screen.getByLabelText('Captured command')).toHaveTextContent('Desk'); expect(sessionStorage.getItem(storageKey)).toBe(old);
  });
});
describe('observations never settle an unknown Auction write', () => {
  it.each(Object.keys(functions))('keeps %s unknown after read-before-delayed-commit and after later observable commit', async kind => {
    let committed = false;
    api[functions[kind]].mockRejectedValue(new Error('Acknowledgement lost while server continues'));
    api.getAllAuctions.mockImplementation(() => Promise.resolve(committed ? [auction, second, { ...auction, id: 3, itemName: 'Desk' }] : [auction, second]));
    api.getAllBidders.mockImplementation(() => Promise.resolve(committed ? [...bidders, { id: 4, name: 'Dana' }] : bidders));
    api.getAuction.mockImplementation(() => Promise.resolve(committed ? { ...auction, status: kind === 'close' ? 'CLOSED' : 'ACTIVE', currentBid: 110 } : auction));
    api.getBidsForAuction.mockImplementation(() => Promise.resolve(committed ? [{ id: 1, auctionId: 1, bidderId: 1, amount: 110 }] : []));
    mount(); await command(kind); await screen.findByText(/Outcome unknown/);
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' })); await screen.findByText(/Inspection completed/);
    committed = true; fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' }));
    await waitFor(() => expect(screen.getByText(/Outcome unknown/)).toBeInTheDocument());
    expect(api[functions[kind]]).toHaveBeenCalledTimes(1); expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
  });
  it.each([[503, 'BidTooLowException'], [400, 'UnknownFailure']])('keeps status %s with code %s unknown', async (status, code) => {
    api.createAuction.mockRejectedValue(Object.assign(new Error('Internal failure'), { status, body: { code } }));
    mount(); await command('create'); await screen.findByText(/Outcome unknown/);
    expect(screen.getByRole('button', { name: 'Create Auction' })).toBeDisabled();
  });
  it('keeps snapshot read failure retryable without creating an unknown write', async () => {
    mount(); tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ })); await screen.findByText(/Step 1 of/);
    api.simSnapshot.mockRejectedValueOnce(new Error('Read offline')); fireEvent.click(screen.getByRole('button', { name: /Next:/ }));
    await screen.findByText(/Snapshot read failed: Read offline/); expect(screen.queryByText(/Outcome unknown/)).toBeNull(); expect(screen.getByRole('button', { name: /Next:/ })).toBeEnabled();
  });
});

describe('takeover recovery boundary review', () => {
  it('persists route-departed context before abort listeners run', async () => {
    const job = deferred(); api.placeBid.mockReturnValue(job.promise);
    mount(); await command('bid');
    const signal = api.placeBid.mock.calls[0].at(-1);
    let atAbort;
    signal.addEventListener('abort', () => { atAbort = JSON.parse(sessionStorage.getItem(storageKey)); });
    fireEvent.click(screen.getByText('Leave Auction'));
    expect(atAbort.operations.live.status).toBe('unknown');
    expect(atAbort.operations.live.command).toEqual({ label: 'Place bid', auctionId: 1, bidderId: '1', amount: '110' });
    fireEvent.click(screen.getByText('Return Auction')); await screen.findByText(/Outcome unknown/);
    await act(async () => job.reject(new Error('Late response loss')));
    expect(screen.getByLabelText('Captured command')).toHaveTextContent('110');
    expect(api.placeBid).toHaveBeenCalledTimes(1);
  });
  it.each(['acknowledged', 'refused'])('moves focus to the stable detail heading after a %s close', async outcome => {
    const job = deferred(); api.closeAuction.mockReturnValue(job.promise);
    mount(); await select();
    const trigger = screen.getByRole('button', { name: 'Close Auction' }); trigger.focus(); fireEvent.click(trigger);
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirm close' }));
    if (outcome === 'acknowledged') {
      api.getAuction.mockResolvedValue({ ...auction, status: 'CLOSED' });
      await act(async () => job.resolve({ ...auction, status: 'CLOSED' }));
      await screen.findByText('Auction closed!');
    } else {
      await act(async () => job.reject(refusal('InvalidAuctionOperationException')));
      await screen.findByText('Domain refused');
    }
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Guitar' })).toHaveFocus();
    expect(screen.queryByText(/Outcome unknown/)).toBeNull();
    expect(api.closeAuction).toHaveBeenCalledTimes(1);
  });

  it('restores a persisted pending command as unknown without replay or hydration writes', async () => {
    const saved = JSON.stringify({ version: 1, fields: { 'setup:itemName': 'Desk' }, operations: {
      live: { status: 'pending', label: 'Create auction', command: { label: 'Create auction', itemName: 'Desk' }, inspected: true }, sim: null,
    } });
    sessionStorage.setItem(storageKey, saved);
    const writer = vi.spyOn(sessionStorage, 'setItem');
    mount(); await screen.findByText(/Outcome unknown/);
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
    expect(api.createAuction).not.toHaveBeenCalled(); expect(writer).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(storageKey)).toBe(saved);
  });
  it('blocks permission during a newer inspection and requires reviewing its observation', async () => {
    api.createAuction.mockRejectedValue(new Error('Response lost')); mount(); await command('create');
    await screen.findByText(/Outcome unknown/);
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' }));
    await screen.findByText(/Inspection completed/);
    fireEvent.click(screen.getByLabelText(/I reviewed.*duplicate/i));
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeEnabled();
    const read = deferred(); api.getAllAuctions.mockReturnValue(read.promise);
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' }));
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Inspect current state' })).toBeDisabled();
    await act(async () => read.resolve([auction]));
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/I reviewed.*duplicate/i));
    fireEvent.click(screen.getByRole('button', { name: 'Allow another attempt' }));
    expect(screen.queryByText(/Outcome unknown/)).toBeNull();
    expect(api.createAuction).toHaveBeenCalledTimes(1);
  });
  it('retains incomplete-race 409 as inspection-needed partial outcome', async () => {
    api.simRace.mockRejectedValue(Object.assign(new Error('Some bids may have committed; racers stopped'), {
      status: 409, body: { code: 'AuctionRaceIncompleteException' },
    }));
    mount(); tab('simulation');
    fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ })); await screen.findByText(/Step 1 of/);
    for (let i = 1; i < 7; i++) {
      fireEvent.click(screen.getByRole('button', { name: /Next:/ })); await screen.findByText(new RegExp('Step ' + (i + 1) + ' of'));
    }
    fireEvent.click(screen.getByRole('button', { name: /Next:/ }));
    await screen.findByText(/Outcome unknown/);
    expect(screen.getByLabelText('Captured command')).toHaveTextContent('Simulation step 8');
    expect(screen.getByText(/Step 7 of/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next:/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Inspect current state' })); await screen.findByText(/Inspection completed/);
    expect(api.simRace).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Allow another attempt' })).toBeDisabled();
    fireEvent.click(screen.getByText('Leave Auction')); fireEvent.click(screen.getByText('Return Auction'));
    await screen.findByText(/Outcome unknown/); expect(api.simRace).toHaveBeenCalledTimes(1);
  });
  it('keeps a departed simulation reset unknown when its late acknowledgement arrives', async () => {
    const reset = deferred(); api.simReset.mockReturnValue(reset.promise);
    mount(); tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ }));
    const signal = api.simReset.mock.calls[0][0];
    fireEvent.click(screen.getByText('Leave Auction')); expect(signal.aborted).toBe(true);
    fireEvent.click(screen.getByText('Return Auction')); await screen.findByText(/Outcome unknown/);
    await act(async () => reset.resolve(snap)); tab('simulation');
    expect(screen.getByText(/Ready when you are/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Simulation/ })).toBeDisabled();
    expect(screen.getByText(/Outcome unknown/)).toBeInTheDocument();
    expect(api.simReset).toHaveBeenCalledTimes(1);
  });
});
