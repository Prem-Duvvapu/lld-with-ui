import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useTransientMessage } from '../../hooks/useTransientMessage';
import {
  getFlights,
  searchFlights,
  getFlightSeats,
  holdSeats,
  bookFlight,
  cancelBooking,
  getUserBookings,
  simReset,
  simHold,
  simBook,
  simCancel,
  simExpire,
  simGetSnapshots,
  simGetEvents,
} from './api';
import LldPage from '../../components/LldPage';
import './AirlinePage.css';
import CabinSeatMap from './CabinSeatMap';

const TABS = [
  { id: 'flights', label: '🛫 Flight Search & Seat Map' },
  { id: 'bookings', label: '🎫 My Bookings & Refunds' },
  { id: 'simulation', label: '🕹️ Concurrency Simulation' },
  { id: 'diagram', label: '📐 Class Diagram' },
  { id: 'sequence', label: '🔀 Sequence Diagram' },
  { id: 'details', label: '📋 Design Details' },
];

// LldPage suppresses workspace children for its design tabs. This scope also cancels
// requests when those tabs, another workspace or another route replaces the active view.
function WorkspaceScope({ onEnter, onLeave, tab }) {
  const onEnterRef = useRef(onEnter);
  const onLeaveRef = useRef(onLeave);
  useEffect(() => {
    const leave = onLeaveRef.current;
    onEnterRef.current(tab);
    return () => leave();
  }, [tab]);
  return null;
}

const SIM_STEPS = [
  { label: 'Reset sandbox', hint: 'Seed flight AI202 (DEL→BOM) with only 12A, 12B, 12C free in Economy.' },
  { label: 'View seeded cabin', hint: 'Confirm the starting state before racing anyone for a seat.' },
  { label: 'Alice holds 12A', hint: 'A 60-second hold under a per-seat ReentrantLock — HOLD_SUCCESS.' },
  { label: 'Bob races Alice for 12A', hint: 'Sequential attempt on the same held seat — SeatLockManager rejects the loser with HOLD_COLLISION.' },
  { label: 'Alice confirms a FLEXIBLE booking', hint: 'confirmSeats re-validates the hold, then BOOKING_CONFIRMED under the tiered-refund fare.' },
  { label: 'Charlie books a BASIC (saver) seat', hint: 'Holds 12B then confirms under the non-refundable fare — a different RefundPolicy entirely.' },
  { label: 'Cancel both bookings 30h out', hint: "Same notice window, different refund: Alice's FLEXIBLE fare gets 100% back, Charlie's BASIC fare gets 0%." },
  { label: 'Expire a stale hold', hint: 'Sweep any lingering HELD seat back to AVAILABLE and review the full event log.' },
];

const EMPTY_STATUS = { text: '', type: 'info' };

export default function AirlinePage() {
  // Real App State
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [heldSeats, setHeldSeats] = useState([]);
  const [holdTimer, setHoldTimer] = useState(0);

  const [currentUserId, setCurrentUserId] = useState('user-alice');
  const previousUserId = useRef(currentUserId);
  const [userBookings, setUserBookings] = useState([]);
  const [passengers, setPassengers] = useState([]);

  // Search State
  const [searchSource, setSearchSource] = useState('');
  const [searchDestination, setSearchDestination] = useState('');

  // Simulation State
  const [simSnapshots, setSimSnapshots] = useState(null);
  const [simEvents, setSimEvents] = useState([]);
  const [simSelectedSeats, setSimSelectedSeats] = useState(['12A']);
  const [simUserId, setSimUserId] = useState('Sim-Alice');
  const [simPassengerName] = useState('Alice Vance');
  const [simFareType, setSimFareType] = useState('FLEXIBLE');
  const [simCancelHours, setSimCancelHours] = useState(25);
  const [simLoading, setSimLoading] = useState(false);

  // Guided 8-step walkthrough state
  const [simStep, setSimStep] = useState(0);
  const [simGuidedBusy, setSimGuidedBusy] = useState(false);
  const [simAliceBookingId, setSimAliceBookingId] = useState(null);
  const [simCharlieBookingId, setSimCharlieBookingId] = useState(null);

  // Status Banner
  const [statusMsg, setStatusMsg] = useTransientMessage(EMPTY_STATUS);

  const [pending, setPending] = useState(false);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [readError, setReadError] = useState('');
  const [readPhase, setReadPhase] = useState({ flights: 'loading', seats: 'idle', bookings: 'loading' });
  const busy = useRef(false);
  const recoveryContext = useRef(null);
  const requests = useRef(new Map());
  const activeWorkspace = useRef('inactive');
  const latest = useRef({});
  const request = async (channel, action) => {
    requests.current.get(channel)?.abort();
    const controller = new AbortController();
    requests.current.set(channel, controller);
    const tracksRead = ['flights', 'seats', 'bookings'].includes(channel);
    if (tracksRead) setReadPhase(previous => ({ ...previous, [channel]: 'loading' }));
    try {
      const result = await action({ signal: controller.signal });
      if (controller.signal.aborted) throw new DOMException('Request cancelled', 'AbortError');
      if (tracksRead && requests.current.get(channel) === controller)
        setReadPhase(previous => ({ ...previous, [channel]: 'ready' }));
      return result;
    } catch (error) {
      const failure = controller.signal.aborted ? new DOMException('Request cancelled', 'AbortError') : error;
      if (tracksRead && requests.current.get(channel) === controller)
        setReadPhase(previous => ({ ...previous, [channel]: failure.name === 'AbortError' ? 'idle' : 'error' }));
      throw failure;
    } finally {
      if (requests.current.get(channel) === controller) requests.current.delete(channel);
    }
  };
  const clearCheckout = () => {
    requests.current.get('seats')?.abort();
    setSelectedSeats([]); setHeldSeats([]); setPassengers([]); setHoldTimer(0);
  };
  const leaveWorkspace = () => {
    activeWorkspace.current = 'inactive';
    for (const controller of requests.current.values()) controller.abort();
    requests.current.clear();
    setReadPhase({ flights: 'idle', seats: 'idle', bookings: 'idle' });
    if (busy.current?.kind === 'mutation') {
      recoveryContext.current = busy.current.context;
      setNeedsRefresh(true);
    }
    busy.current = false; setPending(false); setSimLoading(false); setSimGuidedBusy(false);
  };
  const enterWorkspace = (tab) => {
    activeWorkspace.current = tab;
    setReadError('');
    if (tab === 'simulation') refreshSimulation().catch(readFailure);
    else if (tab === 'flights') {
      if (!latest.current.flightId) loadInitialData();
      else loadFlightSeats(latest.current.flightId);
    } else if (tab === 'bookings') loadUserBookings(latest.current.userId);
  };
  const readFailure = (err) => { if (err.name !== 'AbortError') setReadError(err.message); };
  useEffect(() => {
    if (selectedFlight && activeWorkspace.current === 'flights') latest.current.loadFlightSeats(selectedFlight.flightId);
  }, [selectedFlight]);
  useEffect(() => {
    const changed = previousUserId.current !== currentUserId;
    previousUserId.current = currentUserId;
    if (changed && activeWorkspace.current === 'bookings') latest.current.loadUserBookings(currentUserId);
  }, [currentUserId]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeWorkspace.current === 'flights' && latest.current.flightId && !busy.current && !requests.current.has('seats'))
        latest.current.loadFlightSeats(latest.current.flightId);
    }, 4000);
    return () => clearInterval(timer);
  }, []);
  const beginMutation = (flightId = selectedFlight?.flightId) => {
    if (busy.current || recoveryContext.current || requests.current.has('flights')) return false;
    requests.current.get('seats')?.abort();
    const token = { kind: 'mutation', context: {
      scope: activeWorkspace.current === 'simulation' ? 'simulation' : 'live',
      userId: currentUserId, flightId,
    } };
    busy.current = token; setPending(true); return token;
  };
  const finishMutation = (token) => { if (busy.current === token) { busy.current = false; setPending(false); } };
  const mutationError = (err, token) => {
    if (err.name === 'AbortError' || busy.current !== token) return;
    recoveryContext.current = token.context;
    setNeedsRefresh(true);
    showBanner(err.message + ' Refresh current state before another mutation. Cancellation does not undo server work.', 'error');
  };
  const refreshCurrentState = async () => {
    if (busy.current || requests.current.has('flights')) return;
    const token = { kind: 'refresh' };
    busy.current = token; setPending(true);
    requests.current.get('seats')?.abort();
    const recovery = recoveryContext.current;
    const visible = {
      scope: activeWorkspace.current === 'simulation' ? 'simulation' : 'live',
      userId: currentUserId, flightId: selectedFlight?.flightId,
    };
    const readContext = async (context) => {
      if (context.scope === 'simulation') {
        await refreshSimulation();
      } else {
        const bookings = await request('bookings', options => getUserBookings(context.userId, options));
        // A recovered command belongs to its original passenger, even after a switch.
        if (latest.current.userId === context.userId) setUserBookings(bookings || []);
        if (context.flightId) {
          const cabin = await request('seats', options => getFlightSeats(context.flightId, options));
          if (latest.current.flightId === context.flightId) setSeats(cabin || []);
        }
      }
    };
    setReadError('');
    try {
      if (recovery) await readContext(recovery);
      const sameContext = recovery?.scope === visible.scope && (visible.scope === 'simulation'
        || (recovery.userId === visible.userId && recovery.flightId === visible.flightId));
      if (!sameContext) await readContext(visible);
      if (visible.scope === 'live' && !visible.flightId) {
        const confirmed = await request('flights', options => getFlights(options));
        setFlights(confirmed || []); setSelectedFlight(confirmed?.[0] || null); setSeats([]);
      }
      if (busy.current !== token) return;
      if (recovery) { setHeldSeats([]); setSelectedSeats([]); setHoldTimer(0); }
      recoveryContext.current = null;
      setNeedsRefresh(false);
      showBanner(recovery?.scope === 'live' && recovery.userId !== currentUserId
        ? `State refreshed for ${recovery.userId}. Switch to that passenger's bookings to review the outcome.`
        : 'Current state refreshed. Review the latest bookings and availability before continuing.', 'info');
    } catch (err) { readFailure(err); }
    finally { finishMutation(token); }
  };
  // Hold Countdown Timer
  useEffect(() => {
    if (holdTimer <= 0) return;
    const interval = setInterval(() => {
      setHoldTimer(prev => {
        if (prev <= 1) {
          setStatusMsg({ text: 'Seat hold TTL expired. Please reselect your seats.', type: 'error' });
          if (selectedFlight) latest.current.loadFlightSeats(selectedFlight.flightId);
          setHeldSeats([]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [holdTimer, selectedFlight, setStatusMsg]);

  const showBanner = (text, type = 'info') => {
    setStatusMsg({ text, type });
  };

  const loadInitialData = async () => {
    try {
      const flightList = await request('flights', options => getFlights(options));
      const confirmedFlights = Array.isArray(flightList) ? flightList : [];
      setFlights(confirmedFlights);
      setSelectedFlight(confirmedFlights[0] || null);
      if (!confirmedFlights.length) setSeats([]);
    } catch (err) {
      readFailure(err);

    }
  };

  const loadFlightSeats = async (flightId) => {
    try {
      const seatList = await request('seats', options => getFlightSeats(flightId, options));
      setSeats(seatList || []);
    } catch (err) {
      readFailure(err);
    }
  };

  const loadUserBookings = async (userId) => {
    try {
      const bList = await request('bookings', options => getUserBookings(userId, options));
      setUserBookings(bList || []);
    } catch (err) {
      readFailure(err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (busy.current || needsRefresh || requests.current.has('flights')) return;
    clearCheckout();
    setReadError('');
    try {
      const res = await request('flights', options => searchFlights(searchSource, searchDestination, null, options));
      setFlights(res || []);
      setSelectedFlight(res?.[0] || null);
      setSeats([]);
    } catch (err) {
      readFailure(err);
    }
  };

  const handleSeatClick = (seat) => {
    if (busy.current || heldSeats.length || needsRefresh || requests.current.has('flights')) return;
    if (seat.status === 'BOOKED' || (seat.status === 'HELD' && !heldSeats.includes(seat.seatNumber))) {
      return; // Unavailable
    }

    if (selectedSeats.includes(seat.seatNumber)) {
      const filtered = selectedSeats.filter(s => s !== seat.seatNumber);
      setSelectedSeats(filtered);
      setPassengers(prev => prev.filter((_, index) => selectedSeats[index] !== seat.seatNumber));
    } else {
      const updated = [...selectedSeats, seat.seatNumber];
      setSelectedSeats(updated);
      setPassengers(prev => [
        ...prev.slice(0, selectedSeats.length),
        prev[selectedSeats.length] || { passengerId: `P-${updated.length}`, name: `Passenger ${updated.length}`, email: `${currentUserId}@travel.com`, passportOrId: `A${Math.floor(100000 + Math.random() * 900000)}` }
      ]);
    }
  };

  const handleHoldSeats = async () => {
    if (selectedSeats.length === 0 || !selectedFlight) return;
    const mutation = beginMutation(); if (!mutation) return;
    try {
      await request('mutation', options => holdSeats(selectedFlight.flightId, selectedSeats, currentUserId, options));
      setHeldSeats([...selectedSeats]);
      setHoldTimer(300); // 5-minute TTL
      showBanner(`Successfully held seats ${selectedSeats.join(', ')} for 5 minutes!`, 'success');
      loadFlightSeats(selectedFlight.flightId);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const handleBookFlight = async (e) => {
    e.preventDefault();
    if (heldSeats.length === 0 || !selectedFlight) {
      showBanner('Please hold your seats before confirming payment.', 'error');
      return;
    }

    const mutation = beginMutation(); if (!mutation) return;
    try {
      const booking = await request('mutation', options => bookFlight({
        flightId: selectedFlight.flightId,
        seatNumbers: heldSeats,
        passengers,
        userId: currentUserId,
        paymentMethod: 'CARD',
        idempotencyKey: `IDEMP-${Date.now()}`,
      }, options));

      showBanner(`Booking Confirmed! Reference ID: ${booking.bookingId}`, 'success');
      setHeldSeats([]);
      setSelectedSeats([]);
      setHoldTimer(0);
      loadFlightSeats(selectedFlight.flightId);
      loadUserBookings(currentUserId);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const handleCancelBooking = async (booking) => {
    if (requests.current.has('bookings')) return;
    const mutation = beginMutation(booking.flightId); if (!mutation) return;
    try {
      const cancelled = await request('mutation', options => cancelBooking(booking.bookingId, options));
      showBanner(`Booking cancelled. Refund Amount: ₹${cancelled.refundAmount.toFixed(2)}`, 'info');
      loadUserBookings(currentUserId);
      if (selectedFlight) loadFlightSeats(selectedFlight.flightId);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const refreshSimulation = async () => {
    setSimSnapshots(await request('simulation', options => simGetSnapshots(options)));
    setSimEvents(await request('events', options => simGetEvents(options)) || []);
  };
  // Simulation Handlers
  const handleSimReset = async () => {
    const mutation = beginMutation(); if (!mutation) return;
    setSimLoading(true);
    try {
      const snap = await request('simulation', options => simReset(options));
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
      setSimStep(0);
      setSimAliceBookingId(null);
      setSimCharlieBookingId(null);
      showBanner('Simulation sandbox reset to default flight state.', 'info');
    } catch (err) {
      mutationError(err, mutation);
    } finally {
      setSimLoading(false); finishMutation(mutation);
    }
  };

  // Guided 8-step walkthrough — each step drives the isolated /sim/* endpoints directly so the
  // narrative always reflects real backend state, never a client-side fake.
  const runGuidedStep = async () => {
    if (simStep >= SIM_STEPS.length) return;
    const mutation = beginMutation(); if (!mutation) return;
    setSimGuidedBusy(true);
    try {
      let snap = simSnapshots;
      switch (simStep) {
        case 0:
          snap = await request('simulation', options => simReset(options));
          setSimAliceBookingId(null);
          setSimCharlieBookingId(null);
          break;
        case 1:
          snap = await request('simulation', options => simGetSnapshots(options));
          break;
        case 2:
          snap = await request('simulation', options => simHold('SIM-AI-202', ['12A'], 'Sim-Alice', options));
          break;
        case 3:
          snap = await request('simulation', options => simHold('SIM-AI-202', ['12A'], 'Sim-Bob', options));
          break;
        case 4: {
          snap = await request('simulation', options => simBook('SIM-AI-202', ['12A'], 'Alice Vance', 'Sim-Alice', 'FLEXIBLE', options));
          const aliceBooking = (snap.bookings || []).find(b => b.userId === 'Sim-Alice' && b.status === 'CONFIRMED');
          if (aliceBooking) setSimAliceBookingId(aliceBooking.bookingId);
          break;
        }
        case 5: {
          await request('simulation', options => simHold('SIM-AI-202', ['12B'], 'Sim-Charlie', options));
          snap = await request('simulation', options => simBook('SIM-AI-202', ['12B'], 'Charlie Kim', 'Sim-Charlie', 'BASIC', options));
          const charlieBooking = (snap.bookings || []).find(b => b.userId === 'Sim-Charlie' && b.status === 'CONFIRMED');
          if (charlieBooking) setSimCharlieBookingId(charlieBooking.bookingId);
          break;
        }
        case 6: {
          if (simAliceBookingId) snap = await request('simulation', options => simCancel(simAliceBookingId, 30, options));
          if (simCharlieBookingId) snap = await request('simulation', options => simCancel(simCharlieBookingId, 30, options));
          break;
        }
        case 7:
          snap = await request('simulation', options => simExpire('SIM-AI-202', options));
          break;
        default:
          break;
      }
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
      setSimStep(s => Math.min(s + 1, SIM_STEPS.length));
    } catch (err) {
      mutationError(err, mutation);

    } finally {
      setSimGuidedBusy(false); finishMutation(mutation);
    }
  };

  const handleSimHold = async () => {
    const mutation = beginMutation(); if (!mutation) return;
    try {
      const snap = await request('simulation', options => simHold('SIM-AI-202', simSelectedSeats, simUserId, options));
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const handleSimBook = async () => {
    const mutation = beginMutation(); if (!mutation) return;
    try {
      const snap = await request('simulation', options => simBook('SIM-AI-202', simSelectedSeats, simPassengerName, simUserId, simFareType, options));
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const handleSimCancel = async (bookingId) => {
    const mutation = beginMutation(); if (!mutation) return;
    try {
      const snap = await request('simulation', options => simCancel(bookingId, simCancelHours, options));
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  const handleSimExpire = async () => {
    const mutation = beginMutation(); if (!mutation) return;
    try {
      const snap = await request('simulation', options => simExpire('SIM-AI-202', options));
      setSimSnapshots(snap);
      const events = await request('events', options => simGetEvents(options));
      setSimEvents(events || []);
    } catch (err) {
      mutationError(err, mutation);
    } finally { finishMutation(mutation); }
  };

  useLayoutEffect(() => {
    latest.current = { flightId: selectedFlight?.flightId, userId: currentUserId, loadFlightSeats, loadUserBookings };
  });

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <LldPage module="airline" title="Airline Reservation System" icon="✈️" tabs={TABS}>
      {(activeTab) => (
        <div className="airline-workspace">
          <WorkspaceScope tab={activeTab} onEnter={enterWorkspace} onLeave={leaveWorkspace} />
          {(readError || needsRefresh) && <div role="alert"><p>{readError || 'Refresh current state before continuing. Server work may have completed.'}</p></div>}
          <button type="button" disabled={pending || readPhase.flights === 'loading'} onClick={refreshCurrentState}>Refresh current state</button>
          {pending && <p role="status">Request pending…</p>}
          {/* Passenger switcher — drives the Flights and Bookings tabs, so it is shown on those */}
          {activeTab !== 'simulation' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>Multi-Seat Locks, Hold TTL & Strategy Refunds</p>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, maxWidth: '100%', background: 'var(--bg-primary)', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-primary)' }}>
                <label htmlFor="airline-passenger" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Passenger User:</label>
                <select disabled={pending}
                  id="airline-passenger"
                  value={currentUserId}
                  onChange={(e) => {
                    requests.current.get('bookings')?.abort();
                    clearCheckout(); setReadError(''); setUserBookings([]);
                    setReadPhase(previous => ({ ...previous, bookings: 'loading' }));
                    setCurrentUserId(e.target.value);
                  }}
                  style={{ minWidth: 0, maxWidth: '100%', background: 'transparent', color: 'var(--text-primary)', border: 'none', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                >
                  <option value="user-alice" style={{ background: 'var(--bg-secondary)' }}>Alice Vance (user-alice)</option>
                  <option value="user-bob" style={{ background: 'var(--bg-secondary)' }}>Bob Smith (user-bob)</option>
                  <option value="user-charlie" style={{ background: 'var(--bg-secondary)' }}>Charlie Kim (user-charlie)</option>
                </select>
              </div>
            </div>
          )}

          {/* Status Banner */}
          {statusMsg.text && (
            <div role={statusMsg.type === 'error' ? 'alert' : 'status'} style={{ padding: '10px 24px', marginBottom: 16, background: statusMsg.type === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)', color: 'var(--text-primary)', borderBottom: `3px solid ${statusMsg.type === 'error' ? 'var(--danger)' : 'var(--success)'}`, fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
              {statusMsg.text}
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 1: FLIGHT SEARCH & SEAT MAP */}
          {/* =================================================================== */}
          {activeTab === 'flights' && (
            <div>
              {/* Search Bar */}
              <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 24, background: 'var(--bg-secondary)', padding: 16, borderRadius: 12, border: '1px solid var(--border-primary)', flexWrap: 'wrap' }}>
                <input disabled={pending}
                  type="text"
                  aria-label="Departure airport" placeholder="From (e.g. DEL)"
                  value={searchSource}
                  onChange={e => setSearchSource(e.target.value)}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: 8, background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 13 }}
                />
                <input disabled={pending}
                  type="text"
                  aria-label="Arrival airport" placeholder="To (e.g. BOM)"
                  value={searchDestination}
                  onChange={e => setSearchDestination(e.target.value)}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: 8, background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 13 }}
                />
                <button type="submit" disabled={pending || needsRefresh || readPhase.flights === 'loading'} style={{ padding: '10px 20px', background: 'var(--accent-solid)', color: 'var(--on-status-solid)', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  Search Flights
                </button>
              </form>

              <div className="responsive-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
                {/* Flight List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Available Flights</div>
                  {readPhase.flights === 'loading' && <p role="status">{flights.length ? 'Updating flights…' : 'Loading flights…'}</p>}
                  {readPhase.flights === 'ready' && flights.length === 0 && <p>No flights found. Try different airports.</p>}
                  {flights.map(f => {
                    const isSelected = selectedFlight?.flightId === f.flightId;
                    return (
                      <button
                        type="button" disabled={pending || readPhase.flights === 'loading'}
                        aria-pressed={isSelected}
                        key={f.flightId}
                        onClick={() => { clearCheckout(); setReadError(''); setSeats([]); setSelectedFlight(f); }}
                        style={{
                          background: isSelected ? 'rgba(2,132,199,0.15)' : 'var(--bg-secondary)',
                          border: `1px solid ${isSelected ? 'var(--accent-solid)' : 'var(--border-primary)'}`,
                          borderRadius: 12,
                          padding: 16,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent)' }}>{f.flightNumber}</span>
                          <span style={{ fontSize: 11, background: 'var(--bg-primary)', padding: '2px 8px', borderRadius: 6, color: 'var(--text-secondary)' }}>
                            {f.aircraft?.model}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 700 }}>
                          <span>{f.source} ➔ {f.destination}</span>
                          <span style={{ color: 'var(--success)', fontSize: 12 }}>{f.availableSeatsCount} Seats Left</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                          Departure: {new Date(f.departureTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Aircraft Cabin Seat Map */}
                <div className="airline-cabin-panel" aria-busy={readPhase.flights === 'loading' || readPhase.seats === 'loading'} style={{ background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-primary)', padding: 24 }}>
                  <div className="airline-sim-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                        {selectedFlight ? `Aircraft Seat Map (${selectedFlight.flightNumber})` : 'Aircraft Seat Map'}
                      </h3>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Select seats for multi-passenger checkout</div>
                    </div>

                    {/* Hold Timer Badge */}
                    {holdTimer > 0 && (
                      <div style={{ background: 'rgba(234,179,8,0.15)', border: '1px solid #eab308', padding: '6px 14px', borderRadius: 8, color: 'var(--warning)', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                        ⏱ Estimated Hold Time Remaining: {formatTime(holdTimer)}
                      </div>
                    )}
                  </div>

                  {/* Seat Legend */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 20, fontSize: 11, color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: 'var(--success-solid)', color: 'var(--on-status-solid)', borderRadius: 3 }}></span> Available</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: 'var(--accent-solid)', borderRadius: 3 }}></span> Selected</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: 'var(--warning-solid)', color: 'var(--on-status-solid)', borderRadius: 3 }}></span> Held</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, background: 'var(--danger-solid)', color: 'var(--on-status-solid)', borderRadius: 3 }}></span> Booked</span>
                  </div>

                  {!selectedFlight ? <p>Choose a flight to view its cabin.</p>
                    : readPhase.seats === 'loading' && seats.length === 0 ? <p role="status">Loading seats…</p>
                    : seats.length === 0 ? <p>{readPhase.seats === 'error'
                      ? 'Seats are unavailable. Refresh current state to retry.'
                      : 'No seats were returned for this flight.'}</p>
                    : <>
                      {readPhase.seats === 'error' && <p>Showing the last confirmed cabin. Refresh to check current availability.</p>}
                      <CabinSeatMap seats={seats} label="Flight cabin seats" selectedSeats={selectedSeats}
                        onSelect={handleSeatClick}
                        disabled={pending || needsRefresh || heldSeats.length > 0 || readPhase.flights === 'loading'} />
                    </>}

                  {/* Booking Action Panel */}
                  <div style={{ marginTop: 20, borderTop: '1px solid var(--border-primary)', paddingTop: 16 }}>
                    {heldSeats.length === 0 ? (
                      <button
                        onClick={handleHoldSeats}
                        disabled={pending || needsRefresh || selectedSeats.length === 0 || readPhase.flights === 'loading'}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: 8,
                          background: selectedSeats.length > 0 ? 'var(--accent-solid)' : 'var(--border-primary)',
                          color: selectedSeats.length > 0 ? '#fff' : 'var(--text-muted)',
                          border: 'none',
                          fontWeight: 700,
                          fontSize: 14,
                          cursor: selectedSeats.length > 0 ? 'pointer' : 'not-allowed',
                        }}
                      >
                        {selectedSeats.length > 0 ? `Hold ${selectedSeats.length} Seat(s) (5-min TTL)` : 'Select Seats to Proceed'}
                      </button>
                    ) : (
                      <form onSubmit={handleBookFlight} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>
                          Passenger Information ({heldSeats.length} Passenger(s)):
                        </div>
                        {passengers.map((p, idx) => (
                          <div className="airline-passenger-row" key={idx} style={{ display: 'flex', gap: 8 }}>
                            <input disabled={pending}
                              type="text"
                              aria-label={"Passenger " + (idx + 1) + " full name"} placeholder="Full Name"
                              value={p.name}
                              onChange={e => {
                                const updated = [...passengers];
                                updated[idx].name = e.target.value;
                                setPassengers(updated);
                              }}
                              required
                              style={{ flex: 1, padding: '8px 12px', borderRadius: 6, background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 12 }}
                            />
                            <input disabled={pending}
                              type="text"
                              aria-label={"Passenger " + (idx + 1) + " passport or ID"} placeholder="Passport / ID"
                              value={p.passportOrId}
                              onChange={e => {
                                const updated = [...passengers];
                                updated[idx].passportOrId = e.target.value;
                                setPassengers(updated);
                              }}
                              required
                              style={{ width: 120, padding: '8px 12px', borderRadius: 6, background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 12 }}
                            />
                            <span style={{ alignSelf: 'center', fontWeight: 800, color: 'var(--accent)', fontSize: 12 }}>
                              {heldSeats[idx]}
                            </span>
                          </div>
                        ))}
                        <button
                          type="submit" disabled={pending || needsRefresh}
                          style={{ padding: '12px', borderRadius: 8, background: 'var(--success-solid)', color: 'var(--on-status-solid)', border: 'none', fontWeight: 800, fontSize: 14, cursor: 'pointer', marginTop: 6 }}
                        >
                          Confirm & Pay (Total: ₹{seats.filter(seat => heldSeats.includes(seat.seatNumber)).reduce((total, seat) => total + seat.basePrice, 0)})
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 2: MY BOOKINGS & REFUNDS */}
          {/* =================================================================== */}
          {activeTab === 'bookings' && (
            <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-primary)', padding: 24, maxWidth: 900, margin: '0 auto' }}>
              <h2 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 800 }}>
                🎫 My Flight Bookings ({userBookings.length})
              </h2>

              {readPhase.bookings === 'loading' && <p role="status">{userBookings.length ? 'Updating bookings…' : 'Loading bookings…'}</p>}
              {userBookings.length === 0 ? (
                readPhase.bookings === 'ready'
                  ? <p>No active or past flight bookings found for {currentUserId}.</p>
                  : readPhase.bookings === 'error' ? <p>Bookings are unavailable. Refresh current state to retry.</p> : null
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {userBookings.map(b => {
                    const isCancelled = b.status === 'CANCELLED' || b.status === 'REFUNDED';
                    return (
                      <div className="airline-booking-card" key={b.bookingId} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', borderRadius: 10, padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
                            <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--accent)' }}>{b.bookingId}</span>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: isCancelled ? 'var(--danger-solid)' : 'var(--success-solid)', color: 'var(--on-status-solid)', fontWeight: 700 }}>
                              {b.status}
                            </span>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 4 }}>
                            Flight: <strong>{b.flightId}</strong> · Seats: <strong>{b.seatNumbers?.join(', ')}</strong>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                            Passengers: {b.passengers?.map(p => p.name).join(', ')} · Total: ₹{b.totalAmount?.toFixed(2)}
                          </div>
                          {b.refundAmount > 0 && (
                            <div style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600, marginTop: 4 }}>
                              ✓ Refunded Amount: ₹{b.refundAmount?.toFixed(2)}
                            </div>
                          )}
                        </div>

                        {!isCancelled && (
                          <button
                            disabled={pending || needsRefresh || readPhase.bookings !== 'ready'} onClick={() => handleCancelBooking(b)}
                            style={{ padding: '8px 16px', borderRadius: 6, background: 'var(--danger-solid)', color: 'var(--on-status-solid)', border: 'none', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 3: CONCURRENCY SIMULATION */}
          {/* =================================================================== */}
          {activeTab === 'simulation' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-primary)', padding: 20 }}>
                <div className="airline-sim-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--accent)' }}>
                      🕹️ Concurrency & Seat Collision Simulation
                    </h2>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Testing per-seat ReentrantLocks, multi-seat atomic rollback, and tiered cancellation refund policies.
                    </div>
                  </div>
                  <button
                    onClick={handleSimReset}
                    disabled={pending || needsRefresh || simLoading}
                    style={{ padding: '8px 16px', borderRadius: 8, background: '#334155', color: 'var(--on-status-solid)', border: 'none', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}
                  >
                    🔄 Reset Simulation
                  </button>
                </div>

                {/* 8-Step Guided Walkthrough */}
                <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', borderRadius: 10, padding: 16, marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    {SIM_STEPS.map((s, i) => (
                      <div
                        key={s.label}
                        title={s.label}
                        style={{
                          width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10, fontWeight: 800,
                          background: i < simStep ? 'var(--success-solid)' : i === simStep ? 'var(--accent-solid)' : 'var(--bg-secondary)',
                          color: i <= simStep ? '#fff' : 'var(--text-muted)',
                          border: i === simStep ? '2px solid #38bdf8' : '1px solid var(--border-primary)',
                        }}
                      >
                        {i < simStep ? '✓' : i + 1}
                      </div>
                    ))}
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 4 }}>
                      Step {Math.min(simStep + 1, SIM_STEPS.length)} / {SIM_STEPS.length}
                    </span>
                  </div>
                  {simStep < SIM_STEPS.length ? (
                    <>
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>
                        {SIM_STEPS[simStep].label}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
                        {SIM_STEPS[simStep].hint}
                      </div>
                      <button
                        onClick={runGuidedStep}
                        disabled={pending || needsRefresh || simGuidedBusy}
                        style={{
                          padding: '10px 20px', borderRadius: 8, border: 'none', fontWeight: 800, fontSize: 13,
                          background: 'var(--accent-solid)',
                          color: 'var(--on-status-solid)', cursor: simGuidedBusy ? 'wait' : 'pointer', opacity: simGuidedBusy ? 0.6 : 1,
                        }}
                      >
                        {simGuidedBusy ? 'Running…' : simStep === 0 ? '▶ Start Walkthrough' : `▶ Run Step ${simStep + 1}`}
                      </button>
                    </>
                  ) : (
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>
                      ✓ Walkthrough complete — inspect the cabin, HUD and event log below, or Reset to run it again.
                    </div>
                  )}
                </div>

                {/* Live Telemetry HUD */}
                {simSnapshots?.flights?.[0] && (() => {
                  const cabinSeats = simSnapshots.flights[0].allSeats || [];
                  const available = cabinSeats.filter(s => s.status === 'AVAILABLE').length;
                  const held = cabinSeats.filter(s => s.status === 'HELD').length;
                  const booked = cabinSeats.filter(s => s.status === 'BOOKED').length;
                  const lastEvent = simEvents[simEvents.length - 1];
                  const collisions = simEvents.filter(e => e.type.includes('COLLISION')).length;
                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 20 }}>
                      {[
                        { label: 'Available', value: available, color: 'var(--success)' },
                        { label: 'Held', value: held, color: 'var(--warning)' },
                        { label: 'Booked', value: booked, color: 'var(--danger)' },
                        { label: 'Collisions Blocked', value: collisions, color: 'var(--danger)' },
                        { label: 'Total Events', value: simEvents.length, color: 'var(--accent)' },
                        { label: 'Last Event', value: lastEvent ? lastEvent.type.replaceAll('_', ' ') : '—', color: 'var(--accent)', small: true },
                      ].map(tile => (
                        <div key={tile.label} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-primary)', borderRadius: 10, padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ fontSize: tile.small ? 12 : 20, fontWeight: 800, color: tile.color }}>{tile.value}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 2 }}>{tile.label}</div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Manual Sandbox Controls (free-form experimentation beyond the guided script) */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                  Manual Sandbox Controls
                </div>
                {/* Simulation Controls Panel */}
                <div className="airline-sim-controls" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, background: 'var(--bg-primary)', padding: 16, borderRadius: 10, marginBottom: 20 }}>
                  {/* 1. Hold Seats Collision */}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--warning)', marginBottom: 8 }}>1. Trigger Seat Hold / Race Collision</div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                      <select disabled={pending}
                        aria-label="Sandbox passenger" value={simUserId}
                        onChange={e => setSimUserId(e.target.value)}
                        style={{ flex: 1, padding: 6, borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 11 }}
                      >
                        <option value="Sim-Alice">Alice (Thread A)</option>
                        <option value="Sim-Bob">Bob (Thread B)</option>
                        <option value="Sim-Charlie">Charlie (Thread C)</option>
                      </select>
                      <input disabled={pending}
                        type="text"
                        placeholder="Seats (e.g. 12A,12B)"
                        aria-label="Sandbox seats" value={simSelectedSeats.join(',')}
                        onChange={e => setSimSelectedSeats(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                        style={{ width: 110, padding: 6, borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 11 }}
                      />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <select disabled={pending}
                        aria-label="Sandbox fare type" value={simFareType}
                        onChange={e => setSimFareType(e.target.value)}
                        title="Which RefundPolicy governs a future cancellation of this booking"
                        style={{ width: '100%', padding: 6, borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 11 }}
                      >
                        <option value="FLEXIBLE">FLEXIBLE fare (tiered refund)</option>
                        <option value="BASIC">BASIC fare (non-refundable)</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        disabled={pending || needsRefresh} onClick={handleSimHold}
                        style={{ flex: 1, padding: '6px', borderRadius: 6, background: 'var(--accent-solid)', color: 'var(--on-status-solid)', border: 'none', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}
                      >
                        Hold Seats
                      </button>
                      <button
                        disabled={pending || needsRefresh} onClick={handleSimBook}
                        style={{ flex: 1, padding: '6px', borderRadius: 6, background: 'var(--success-solid)', color: 'var(--on-status-solid)', border: 'none', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}
                      >
                        Commit Booking
                      </button>
                    </div>
                  </div>

                  {/* 2. Hold TTL Expiration Test */}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)', marginBottom: 8 }}>2. Force Hold Expiry (TTL)</div>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '0 0 8px 0' }}>
                      Simulates background TTL cleanup reverting all uncommitted HELD seats back to AVAILABLE.
                    </p>
                    <button
                      disabled={pending || needsRefresh} onClick={handleSimExpire}
                      style={{ width: '100%', padding: '6px', borderRadius: 6, background: 'var(--danger-solid)', color: 'var(--on-status-solid)', border: 'none', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}
                    >
                      Trigger Stale Hold Expiration
                    </button>
                  </div>

                  {/* 3. Fare-Aware Cancellation Refund */}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>3. Test Fare-Aware Refund Policy</div>
                    <p style={{ fontSize: 10, color: 'var(--text-secondary)', margin: '0 0 8px 0' }}>
                      Same notice window, different result: FLEXIBLE follows the tiered schedule, BASIC always refunds ₹0.
                    </p>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                      <select disabled={pending}
                        aria-label="Cancellation notice" value={simCancelHours}
                        onChange={e => setSimCancelHours(parseInt(e.target.value))}
                        style={{ flex: 1, padding: 6, borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', color: 'var(--text-primary)', fontSize: 11 }}
                      >
                        <option value={30}>&gt;24h Out (FLEXIBLE: 100%)</option>
                        <option value={12}>12h Out (FLEXIBLE: 50%)</option>
                        <option value={1}>1h Out (FLEXIBLE: 0%)</option>
                      </select>
                    </div>
                    {simSnapshots?.bookings?.filter(b => b.status === 'CONFIRMED').map(b => (
                      <button
                        key={b.bookingId}
                        disabled={pending || needsRefresh} onClick={() => handleSimCancel(b.bookingId)}
                        style={{ width: '100%', padding: '4px 8px', borderRadius: 4, background: 'var(--accent-solid)', color: 'var(--on-status-solid)', border: 'none', fontSize: 10, cursor: 'pointer', fontWeight: 600, marginTop: 4 }}
                      >
                        Cancel {b.bookingId} ({b.fareType}) at T-{simCancelHours}h
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2D Aircraft Cabin Visualizer & Log */}
                <div className="responsive-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Aircraft Cabin */}
                  <div className="airline-cabin-panel" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, border: '1px solid var(--border-primary)' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
                      ✈️ Boeing 737 Simulation Cabin (AI202)
                    </div>

                    {simSnapshots?.flights?.[0] && <CabinSeatMap
                      seats={simSnapshots.flights[0].allSeats || []} label="Simulation cabin seats" />}
                    {!simSnapshots && !readError && <p role="status">Loading sandbox state…</p>}
                  </div>

                  {/* Simulation Event Stream */}
                  <div className="airline-cabin-scroll" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, border: '1px solid var(--border-primary)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
                      Simulation Event Stream (latest {Math.min(50, simEvents.length)} of {simEvents.length})
                    </div>
                    <div style={{ flex: 1, maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {simEvents.slice(-50).reverse().map(ev => (
                        <div key={ev.id} style={{
                          background: 'var(--bg-secondary)',
                          padding: '8px 10px',
                          borderRadius: 6,
                          borderLeft: `3px solid ${ev.type.includes('COLLISION') || ev.type.includes('FAILED') ? 'var(--danger-solid)' : 'var(--success-solid)'}`,
                          fontSize: 11
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: 10 }}>
                            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{ev.type}</span>
                            <span>{ev.timestamp}</span>
                          </div>
                          <div style={{ marginTop: 2, color: 'var(--text-secondary)' }}>{ev.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </LldPage>
  );
}
