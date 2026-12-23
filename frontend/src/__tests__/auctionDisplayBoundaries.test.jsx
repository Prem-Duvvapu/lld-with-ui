// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { render, screen, fireEvent, cleanup, waitFor, within, act } from '@testing-library/react';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import AuctionPage from '../lld/auction/AuctionPage';
import * as api from '../lld/auction/api';

vi.mock('../lld/auction/api', () => Object.fromEntries([
  'createAuction', 'getAllAuctions', 'getAllBidders', 'getAuction', 'getBidsForAuction',
  'getBidQuote', 'getNotifications', 'placeBid', 'closeAuction', 'registerBidder',
  'simReset', 'simSnapshot', 'simPlaceBid', 'simRace',
].map(name => [name, vi.fn()])));
vi.mock('../components/LldPage', () => ({ default: function Shell({ children }) {
  const [tab, setTab] = useState('app');
  return <><nav>{['app', 'simulation', 'design'].map(id => <button key={id} onClick={() => setTab(id)}>{id}</button>)}</nav>
    {tab !== 'design' && children(tab)}</>;
} }));
const base = { id: 1, itemName: 'Guitar', description: 'Vintage', status: 'ACTIVE', startingBid: 100, currentBid: 130, highestBidderId: 1, incrementPolicy: 'FIXED', incrementValue: 10 };
const bidders = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }, { id: 3, name: 'Charlie' }];
const quote = { auctionId: 1, currentBid: 130, minimumAmount: 197.13, unavailableReason: null };
const refusal = (code, status = 400) => Object.assign(new Error(code), { status, body: { code } });
const change = (label, value) => fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
const submit = label => fireEvent.submit(screen.getByRole('button', { name: label, exact: true }).closest('form'));
const tab = label => fireEvent.click(screen.getByRole('button', { name: label, exact: true }));
const next = () => fireEvent.click(screen.getByRole('button', { name: /Next:/ }));
const auctionRows = () => document.querySelectorAll('.auction-card');
const bidRows = () => document.querySelectorAll('.detail-panel .ladder-row');
async function select(name = 'Guitar') {
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));
  await screen.findByLabelText('Amount (₹)');
}
function setupForm() {
  change('Item Name', 'Desk'); change('Description', 'Oak'); change('Starting Bid (₹)', '100');
}
function seed() {
  return { auctions: [
    { ...base, itemName: 'Vintage Guitar', currentBid: 100, highestBidderId: null },
    { ...base, id: 2, itemName: 'Antique Pocket Watch', incrementPolicy: 'PERCENTAGE', incrementValue: 5 },
    { ...base, id: 3, itemName: 'Rare Stamp Collection', status: 'PENDING' },
    { ...base, id: 4, itemName: 'Antique Clock', status: 'CLOSED' },
  ], bidders, notifications: [], events: [], bidQuotes: [
    { ...quote, currentBid: 100 }, { ...quote, auctionId: 2, minimumAmount: 731.19 },
    { ...quote, auctionId: 3, minimumAmount: null, unavailableReason: 'Auction has not started' },
    { ...quote, auctionId: 4, minimumAmount: null, unavailableReason: 'Auction is closed' },
  ] };
}
let snap;
beforeEach(() => {
  sessionStorage.clear(); vi.resetAllMocks(); snap = seed();
  api.getAllAuctions.mockResolvedValue([base]); api.getAllBidders.mockResolvedValue(bidders);
  api.getAuction.mockResolvedValue(base); api.getBidsForAuction.mockResolvedValue([]);
  api.getNotifications.mockResolvedValue([]); api.getBidQuote.mockResolvedValue(quote);
  api.createAuction.mockResolvedValue({ ...base, itemName: 'Desk' });
  api.simReset.mockImplementation(() => Promise.resolve(snap));
  api.simSnapshot.mockImplementation(() => Promise.resolve(snap));
  api.simPlaceBid.mockImplementation((id, bidderId, amount, step) => {
    if (step === 4) return Promise.reject(refusal('BidTooLowException'));
    if (step === 5) return Promise.reject(refusal(id === 3 ? 'InvalidAuctionWindowException' : 'AuctionClosedException', id === 3 ? 400 : 409));
    snap = { ...snap, auctions: snap.auctions.map(a => a.id === id ? { ...a, currentBid: amount, highestBidderId: bidderId } : a),
      bidQuotes: snap.bidQuotes.map(q => q.auctionId === id ? { ...q, currentBid: amount, minimumAmount: 257.37 } : q) };
    return Promise.resolve(snap);
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
async function start() {
  render(<AuctionPage />); tab('simulation'); fireEvent.click(screen.getByRole('button', { name: /Start Simulation/ }));
  await screen.findByText(/Step 1 of/); next(); await screen.findByText(/Step 2 of/);
}
async function through(step) {
  for (let n = 2; n <= step; n++) { next(); await screen.findByText(new RegExp('Step ' + (n + 1) + ' of')); }
}
describe('Auction display boundaries and server quotes', () => {
  it('marks only Alice130 as leading in Alice110 Bob120 Alice130 history', async () => {
    api.getBidsForAuction.mockResolvedValue([{ id: 1, bidderId: 1, amount: 110 }, { id: 2, bidderId: 2, amount: 120 }, { id: 3, bidderId: 1, amount: 130 }]);
    render(<AuctionPage />); await select();
    const winning = [...bidRows()].filter(row => row.classList.contains('winning'));
    expect(winning).toHaveLength(1); expect(winning[0]).toHaveTextContent('₹130.00');
  });
  it('shows the deliberately nonnominal server quote without reserving or enforcing it locally', async () => {
    api.placeBid.mockResolvedValue({ amount: 151 });
    render(<AuctionPage />); await select();
    expect(await screen.findByText('₹197.13')).toBeInTheDocument();
    expect(screen.getByText(/observation, not a reservation/i)).toBeInTheDocument();
    expect(api.getBidQuote).toHaveBeenCalledWith(1, expect.any(AbortSignal));
    change('Bidder', '1'); change('Amount (₹)', '151'); submit('Place Bid');
    await waitFor(() => expect(api.placeBid).toHaveBeenCalledWith(1, 1, 151, expect.any(AbortSignal)));
  });
  it('shows unavailable quote reason without inventing a minimum', async () => {
    api.getBidQuote.mockResolvedValue({ ...quote, minimumAmount: null, unavailableReason: 'No representable higher offer' });
    render(<AuctionPage />); await select();
    expect(await screen.findByText(/No representable higher offer/)).toBeInTheDocument();
    expect(screen.queryByText('₹140.00')).toBeNull();
  });
  it('keeps details readable when quote retrieval fails and supports retry and cancellation', async () => {
    api.getBidQuote.mockRejectedValueOnce(new Error('Quote offline'));
    render(<AuctionPage />); await select(); await screen.findByText(/Quote offline/);
    fireEvent.click(screen.getByRole('button', { name: /Retry.*quote/i }));
    await screen.findByText('₹197.13');
    const signal = api.getBidQuote.mock.calls.at(-1)[1];
    cleanup(); expect(signal.aborted).toBe(true);
  });
  it('pages 31 auctions, retains selected detail and draft off-page, and clamps after refresh', async () => {
    const auctions = Array.from({ length: 31 }, (_, i) => ({ ...base, id: i + 1, itemName: 'Lot ' + (i + 1) }));
    api.getAllAuctions.mockResolvedValue(auctions); api.getAuction.mockResolvedValue({ ...base, itemName: 'Lot 1' });
    render(<AuctionPage />); await screen.findByRole('heading', { name: 'Auctions (31)' });
    expect(auctionRows()).toHaveLength(10);
    await select('Lot 1 '); change('Bidder', '1'); change('Amount (₹)', '222');
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Next auctions page' }));
    expect(auctionRows()).toHaveLength(1);
    expect(screen.getByText('Auctions: 31–31 of 31')).toBeInTheDocument();
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(222);
    api.getAllAuctions.mockResolvedValue([auctions[0]]);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    await screen.findByRole('heading', { name: 'Auctions (1)' });
    expect(screen.getByText('Auctions: 1–1 of 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next auctions page' })).toBeDisabled();
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(222);
  });
  it('pages all 31 history rows with totals while preserving entered bid', async () => {
    api.getBidsForAuction.mockResolvedValue(Array.from({ length: 31 }, (_, i) => ({ id: i + 1, bidderId: 1, amount: 100 + i })));
    render(<AuctionPage />); await select(); change('Amount (₹)', '444');
    expect(bidRows()).toHaveLength(10);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Next bid history page' }));
    expect(bidRows()).toHaveLength(1); expect(screen.getByText('Bid history: 31–31 of 31')).toBeInTheDocument();
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(444);
  });
  it('bounds bidder options, searches all bidders and keeps the chosen bidder outside the filter', async () => {
    api.getAllBidders.mockResolvedValue(Array.from({ length: 55 }, (_, i) => ({ id: i + 1, name: 'Person ' + (i + 1) })));
    render(<AuctionPage />); await select();
    const picker = screen.getByLabelText('Bidder');
    expect(within(picker).getAllByRole('option').length).toBeLessThanOrEqual(22);
    change('Find bidder', 'Person 55'); change('Bidder', '55'); change('Amount (₹)', '456');
    change('Find bidder', 'Person 1');
    expect(picker).toHaveValue('55'); expect(within(picker).getByRole('option', { name: 'Person 55' })).toBeInTheDocument();
    expect(screen.getByLabelText('Amount (₹)')).toHaveValue(456);
    expect(screen.getByText(/55 registered bidders/)).toBeInTheDocument();
  });
  it('reports all retained matching notices before displaying latest ten', async () => {
    api.getNotifications.mockResolvedValue(Array.from({ length: 100 }, (_, i) => ({ auctionId: i < 15 ? 1 : 2, message: 'Notice ' + i })));
    render(<AuctionPage />); await select();
    expect(screen.getByText(/Showing latest 10 of 15 retained matches/)).toBeInTheDocument();
    expect(screen.getByText(/latest 100 notifications globally/)).toBeInTheDocument();
    expect(document.querySelectorAll('.detail-panel .notif-item')).toHaveLength(10);
    expect(screen.queryByText('Notice 0')).toBeNull(); expect(screen.getByText('Notice 14')).toBeInTheDocument();
  });
  it('converts entire exponent-form duration and delay and explicitly omits optional default increment', async () => {
    render(<AuctionPage />); setupForm();
    change('Duration (minutes)', '1e3'); change('Starts in (minutes, 0 = now)', '1e2');
    change('Increment (₹ flat amount)', '');
    expect(screen.getByText(/Blank uses the server default/)).toBeInTheDocument();
    submit('Create Auction');
    await waitFor(() => expect(api.createAuction).toHaveBeenCalledWith('Desk', 'Oak', 100, 1000, { startDelayMinutes: 100, incrementPolicy: 'FIXED' }, expect.any(AbortSignal)));
  });
  it.each([['1.5', '0'], ['9007199254740992', '0'], ['1', '-1'], ['1', '1.2'], ['', '0']])('refuses invalid integer duration %s delay %s before capturing a write', async (duration, delay) => {
    render(<AuctionPage />); setupForm(); change('Duration (minutes)', duration); change('Starts in (minutes, 0 = now)', delay);
    submit('Create Auction');
    expect(api.createAuction).not.toHaveBeenCalled(); expect(screen.getByRole('alert')).toHaveTextContent(/safe whole/);
    expect(screen.queryByText(/Outcome unknown/)).toBeNull(); expect(screen.getByLabelText('Item Name')).toHaveValue('Desk');
  });
  it('uses snapshot quotes for fixed and percentage scripted offers and labels observations honestly after race', async () => {
    api.simRace.mockImplementation(() => Promise.resolve({ ...snap,
      auctions: snap.auctions.map(a => a.id === 1 ? { ...a, currentBid: 409.93, highestBidderId: 88 } : a),
      bidders: [...bidders, { id: 88, name: 'Racer 8' }], race: { askAmount: 409.93, succeeded: 1, rejected: 7 } }));
    await start(); await through(7);
    expect(api.simPlaceBid.mock.calls.find(c => c[3] === 2)[2]).toBe(197.13);
    expect(api.simPlaceBid.mock.calls.find(c => c[3] === 3)[2]).toBe(257.37);
    expect(api.simPlaceBid.mock.calls.find(c => c[3] === 6)[2]).toBe(731.19);
    expect(screen.getByText(/Recorded guitar offers/)).toBeInTheDocument();
    expect(screen.getByText(/scripted steps only.*not.*full.*history/i)).toBeInTheDocument();
    expect(screen.getByText(/Current leader: Racer 8/)).toBeInTheDocument();
    expect(screen.queryByText('Current Ask')).toBeNull();
    expect(document.querySelectorAll('.auc-ladder .winning')).toHaveLength(0);
    const counter = screen.getByText('Recorded offers').parentElement;
    expect(counter).toHaveTextContent('2'); expect(screen.getByText('Race Succeeded').parentElement).toHaveTextContent('1');
  });
  it('makes no scripted offer when server minimum is unavailable and permits snapshot refresh', async () => {
    snap.bidQuotes[0] = { ...quote, minimumAmount: null, unavailableReason: 'No finite next bid' };
    await start(); next();
    await screen.findByText(/No finite next bid/); expect(api.simPlaceBid).not.toHaveBeenCalled();
    expect(screen.queryByText(/Outcome unknown/)).toBeNull(); expect(screen.getByText(/Step 2 of/)).toBeInTheDocument();
    snap.bidQuotes[0] = quote;
    fireEvent.click(screen.getByRole('button', { name: 'Refresh simulation snapshot' }));
    await waitFor(() => expect(api.simSnapshot).toHaveBeenCalledTimes(2));
    next(); await screen.findByText(/Step 3 of/); expect(api.simPlaceBid.mock.calls[0][2]).toBe(197.13);
  });
  it('records an accepted formerly pending bid without narrating a lifecycle rejection', async () => {
    const original = api.simPlaceBid.getMockImplementation();
    api.simPlaceBid.mockImplementation((id, bidder, amount, step) => step === 5 && id === 3
      ? Promise.resolve({ ...snap, auctions: snap.auctions.map(a => a.id === 3 ? { ...a, status: 'ACTIVE', currentBid: amount } : a) })
      : original(id, bidder, amount, step));
    await start(); await through(5);
    const log = screen.getByRole('status');
    expect(log).toHaveTextContent(/accepted.*may have opened/i);
    expect(log).toHaveTextContent(/AuctionClosedException/);
    expect(log).not.toHaveTextContent('Lifecycle guards enforced');
    expect(screen.getByRole('button', { name: /Reseed simulation/ })).toBeInTheDocument();
  });
});
