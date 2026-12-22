// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AirlinePage from '../lld/airline/AirlinePage';
import * as api from '../lld/airline/api';

vi.mock('../lld/airline/api');
vi.mock('../components/LldPage', async () => {
  const { useState } = await import('react');
  return { default: function TestShell({ children }) {
    const [tab, setTab] = useState('flights');
    return <><button onClick={() => setTab('flights')}>Flights tab</button>
      <button onClick={() => setTab('bookings')}>Bookings tab</button>
      <button onClick={() => setTab('simulation')}>Simulation tab</button>
      {children(tab)}</>;
  } };
});
const flight = { flightId: 'F1', flightNumber: 'F1', source: 'DEL', destination: 'BOM',
  departureTime: '2026-12-25T10:00:00', aircraft: { model: 'Test aircraft' } };
const seats = [{ seatNumber: '1A', status: 'AVAILABLE', basePrice: 4500 }];
const snapshot = { flights: [], bookings: [] };
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
beforeEach(() => {
  vi.resetAllMocks();
  api.getFlights.mockResolvedValue([flight]);
  api.getFlightSeats.mockResolvedValue(seats);
  api.getUserBookings.mockResolvedValue([]);
  api.holdSeats.mockResolvedValue({});
  api.simGetSnapshots.mockResolvedValue(snapshot);
  api.simGetEvents.mockResolvedValue([]);
});
afterEach(cleanup);
const refresh = () => screen.getByRole('button', { name: 'Refresh current state', exact: true });
async function start() {
  render(<AirlinePage />);
  await screen.findByRole('button', { name: /Seat 1A,/ });
}
async function checkout() {
  fireEvent.click(screen.getByRole('button', { name: /Seat 1A,/ }));
  fireEvent.click(screen.getByRole('button', { name: /Hold 1 Seat/ }));
  return screen.findByRole('button', { name: /Confirm & Pay/ });
}
async function lostBooking() {
  const pay = await checkout();
  fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Saved draft' } });
  api.bookFlight.mockRejectedValueOnce(new Error('Booking response lost'));
  fireEvent.click(pay);
  await screen.findByText(/Booking response lost/);
}
async function simulation() {
  fireEvent.click(screen.getByText('Simulation tab'));
  await waitFor(() => expect(api.simGetEvents).toHaveBeenCalled());
}

it('replaces an obsolete mutation error only after successful read recovery', async () => {
  await start(); await lostBooking();
  fireEvent.click(refresh());
  await screen.findByRole('button', { name: 'Select Seats to Proceed' });
  await waitFor(() => expect(screen.queryByText(/Booking response lost/)).not.toBeInTheDocument());
  expect(api.bookFlight).toHaveBeenCalledTimes(1);
  expect(api.getUserBookings).toHaveBeenCalledWith('user-alice', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  fireEvent.click(screen.getByRole('button', { name: /Seat 1A,/ }));
  fireEvent.click(screen.getByRole('button', { name: /Hold 1 Seat/ }));
  expect(await screen.findByPlaceholderText('Full Name')).toHaveValue('Saved draft');
});

it('owns the refresh synchronously so an earlier read cannot race another payment', async () => {
  await start(); const pay = await checkout();
  const read = deferred(); api.getUserBookings.mockReturnValueOnce(read.promise);
  act(() => { fireEvent.click(refresh()); fireEvent.click(pay); fireEvent.click(refresh()); });
  expect(api.bookFlight).not.toHaveBeenCalled();
  expect(api.getUserBookings).toHaveBeenCalledTimes(1);
  expect(refresh()).toBeDisabled();
  expect(screen.getByLabelText('Passenger User:')).toBeDisabled();
  await act(async () => read.resolve([]));
  await waitFor(() => expect(refresh()).toBeEnabled());
  expect(pay).toBeEnabled();
});

it('does not label a cancelled read-only refresh as an uncertain mutation', async () => {
  await start();
  const read = deferred(); api.getUserBookings.mockReturnValueOnce(read.promise);
  fireEvent.click(refresh());
  const signal = api.getUserBookings.mock.calls.at(-1)[1].signal;
  fireEvent.click(screen.getByText('Simulation tab'));
  await waitFor(() => expect(api.simGetEvents).toHaveBeenCalled());
  expect(signal.aborted).toBe(true);
  await act(async () => read.resolve([]));
  expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeEnabled();
  expect(screen.queryByText(/Server work may have completed/)).not.toBeInTheDocument();
});

it('recovers the original live passenger and flight even from the sandbox after a user change', async () => {
  await start(); await lostBooking();
  fireEvent.change(screen.getByLabelText('Passenger User:'), { target: { value: 'user-bob' } });
  await simulation();
  api.getUserBookings.mockClear(); api.getFlightSeats.mockClear();
  fireEvent.click(refresh());
  await waitFor(() => expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeEnabled());
  expect(api.getUserBookings).toHaveBeenCalledWith('user-alice', expect.any(Object));
  expect(api.getFlightSeats).toHaveBeenCalledWith('F1', expect.any(Object));
  expect(api.bookFlight).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(/Booking response lost/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('Flights tab'));
  expect(await screen.findByRole('button', { name: 'Select Seats to Proceed' })).toBeInTheDocument();
});

it('keeps the mutation blocked when an unrelated sandbox read succeeds but the original booking read fails', async () => {
  await start(); await lostBooking(); await simulation();
  api.getUserBookings.mockRejectedValueOnce(new Error('Original booking read unavailable'));
  fireEvent.click(refresh());
  await screen.findByText('Original booking read unavailable');
  expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Commit Booking', exact: true })).toBeDisabled();
  expect(api.simHold).not.toHaveBeenCalled();
  fireEvent.click(refresh());
  await waitFor(() => expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeEnabled());
  expect(api.getUserBookings.mock.calls.map(c => c[0])).toEqual(['user-alice', 'user-alice']);
});

it('reads the uncertain sandbox outcome even when recovery is requested from Flights', async () => {
  await start(); await simulation();
  api.simHold.mockRejectedValueOnce(new Error('Sandbox response lost'));
  fireEvent.click(screen.getByRole('button', { name: 'Hold Seats', exact: true }));
  await screen.findByText(/Sandbox response lost/);
  fireEvent.click(screen.getByText('Flights tab'));
  await screen.findByRole('button', { name: /Seat 1A,/ });
  api.simGetSnapshots.mockClear(); api.simGetEvents.mockClear();
  fireEvent.click(refresh());
  await waitFor(() => expect(refresh()).toBeEnabled());
  expect(api.simGetSnapshots).toHaveBeenCalledTimes(1);
  expect(api.simGetEvents).toHaveBeenCalledTimes(1);
  expect(api.simHold).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(/Sandbox response lost/)).not.toBeInTheDocument();
});

it('retains the original command context when departure aborts its browser response', async () => {
  await start();
  const hold = deferred(); api.holdSeats.mockReturnValueOnce(hold.promise);
  fireEvent.click(screen.getByRole('button', { name: /Seat 1A,/ }));
  fireEvent.click(screen.getByRole('button', { name: /Hold 1 Seat/ }));
  const signal = api.holdSeats.mock.calls[0][3].signal;
  await simulation();
  expect(signal.aborted).toBe(true);
  await act(async () => hold.resolve({}));
  expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeDisabled();
  api.getUserBookings.mockClear();
  fireEvent.click(refresh());
  await waitFor(() => expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeEnabled());
  expect(api.getUserBookings).toHaveBeenCalledWith('user-alice', expect.any(Object));
  expect(api.bookFlight).not.toHaveBeenCalled();
});

it('does not let a late aborted recovery read clear the pending recovery gate', async () => {
  await start(); await lostBooking();
  const read = deferred(); api.getUserBookings.mockReturnValueOnce(read.promise);
  fireEvent.click(refresh());
  fireEvent.click(screen.getByText('Simulation tab'));
  await waitFor(() => expect(api.simGetEvents).toHaveBeenCalled());
  await act(async () => read.resolve([]));
  expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeDisabled();
  api.getUserBookings.mockClear();
  fireEvent.click(refresh());
  await waitFor(() => expect(screen.getByRole('button', { name: 'Hold Seats', exact: true })).toBeEnabled());
  expect(api.getUserBookings).toHaveBeenCalledWith('user-alice', expect.any(Object));
  expect(api.bookFlight).toHaveBeenCalledTimes(1);
});

it('does not show the original passenger bookings under another passenger after recovery', async () => {
  await start(); await lostBooking();
  fireEvent.change(screen.getByLabelText('Passenger User:'), { target: { value: 'user-bob' } });
  fireEvent.click(screen.getByText('Bookings tab'));
  await screen.findByText(/No active or past flight bookings found for user-bob/);
  const aliceBooking = { bookingId: 'ALICE-ONLY', flightId: 'F1', status: 'CONFIRMED',
    seatNumbers: ['1A'], passengers: [{ name: 'Alice recovered booking' }], totalAmount: 4500 };
  api.getUserBookings.mockImplementation(async user => user === 'user-alice' ? [aliceBooking] : []);
  fireEvent.click(refresh());
  await waitFor(() => expect(refresh()).toBeEnabled());
  expect(api.getUserBookings).toHaveBeenCalledWith('user-alice', expect.any(Object));
  expect(screen.queryByText('ALICE-ONLY')).not.toBeInTheDocument();
  expect(screen.getByText(/No active or past flight bookings found for user-bob/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Passenger User:'), { target: { value: 'user-alice' } });
  expect(await screen.findByText('ALICE-ONLY')).toBeInTheDocument();
});

it('recovers the cancelled booking flight rather than the cabin selected in another tab', async () => {
  await start();
  const booking = { bookingId: 'CANCEL-F2', flightId: 'F2', status: 'CONFIRMED',
    seatNumbers: ['2A'], passengers: [{ name: 'Alice F2' }], totalAmount: 4500 };
  api.getUserBookings.mockResolvedValue([booking]);
  fireEvent.click(screen.getByText('Bookings tab'));
  const cancel = await screen.findByRole('button', { name: 'Cancel Booking', exact: true });
  await waitFor(() => expect(cancel).toBeEnabled());
  api.cancelBooking.mockRejectedValueOnce(new Error('Cancellation response lost'));
  fireEvent.click(cancel);
  await screen.findByText(/Cancellation response lost/);
  api.getUserBookings.mockResolvedValue([{ ...booking, status: 'CANCELLED', refundAmount: 0 }]);
  api.getFlightSeats.mockClear();
  fireEvent.click(refresh());
  await waitFor(() => expect(refresh()).toBeEnabled());
  expect(api.getFlightSeats.mock.calls.map(call => call[0])).toEqual(['F2', 'F1']);
  expect(api.cancelBooking).toHaveBeenCalledTimes(1);
});
