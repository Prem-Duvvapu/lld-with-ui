// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AirlinePage from '../lld/airline/AirlinePage';
import * as api from '../lld/airline/api';

const shell = vi.hoisted(() => ({ initialTab: 'flights' }));
vi.mock('../lld/airline/api');
vi.mock('../components/LldPage', async () => {
  const { useState } = await import('react');
  return { default: function TestShell({ children }) {
    const [tab, setTab] = useState(shell.initialTab);
    return <><button onClick={() => setTab('flights')}>Flights tab</button>
      <button onClick={() => setTab('bookings')}>Bookings tab</button>
      <button onClick={() => setTab('simulation')}>Simulation tab</button>
      <button onClick={() => setTab('details')}>Details tab</button>
      {tab === 'details' ? <h2>Design content</h2> : children(tab)}</>;
  } };
});
const flight = { flightId: 'F1', flightNumber: 'F1', source: 'DEL', destination: 'BOM',
  departureTime: '2026-12-25T10:00:00', aircraft: { model: 'Test aircraft' } };
const seats = Object.freeze([
  ['10F', 'AVAILABLE', 12500], ['2A', 'HELD', 4500], ['1F', 'AVAILABLE', 12000],
  ['1A', 'AVAILABLE', 12000], ['10A', 'BOOKED', 4500], ['1D', 'AVAILABLE', 12000],
  ['2B', 'AVAILABLE', 4500], ['1C', 'BOOKED', 12000], ['2C', 'AVAILABLE', 4500],
  ['2D', 'AVAILABLE', 4500], ['2E', 'AVAILABLE', 4500], ['2F', 'AVAILABLE', 4500],
].map(([seatNumber, status, basePrice]) => Object.freeze({ seatNumber, status, basePrice })));
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
beforeEach(() => {
  vi.resetAllMocks();
  shell.initialTab = 'flights';
  api.getFlights.mockResolvedValue([flight]);
  api.getFlightSeats.mockResolvedValue(seats);
  api.getUserBookings.mockResolvedValue([]);
  api.holdSeats.mockResolvedValue({});
  api.simGetSnapshots.mockResolvedValue({ flights: [], bookings: [] });
  api.simGetEvents.mockResolvedValue([]);
});
afterEach(cleanup);
async function start() {
  render(<AirlinePage />);
  await screen.findByRole('button', { name: /Seat 1A,/ });
}

it('orders the real cabin by numeric row and seat letter without mutating API data', async () => {
  await start();
  const table = screen.getByRole('table', { name: 'Flight cabin seats' });
  expect(within(table).getAllByRole('rowheader').map(e => e.textContent)).toEqual(['1', '2', '10']);
  const row = within(table).getByRole('rowheader', { name: '1', exact: true }).closest('tr');
  expect(within(row).getAllByRole('button').map(e => e.textContent.split('₹')[0].trim()))
    .toEqual(['1A', '1CBooked', '1D', '1F']);
  expect(within(row).getByLabelText('No seat 1B')).toBeInTheDocument();
  expect(within(row).getByLabelText('No seat 1E')).toBeInTheDocument();
  expect(seats.map(s => s.seatNumber)).toEqual(['10F','2A','1F','1A','10A','1D','2B','1C','2C','2D','2E','2F']);
});

it('keeps server IDs and prices attached to the selected seat after ordering', async () => {
  await start();
  const seat = screen.getByRole('button', { name: /Seat 10F,.*12,500/ });
  fireEvent.click(seat);
  expect(seat).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: /Hold 1 Seat/ }));
  await screen.findByRole('button', { name: /Confirm & Pay/ });
  expect(api.holdSeats.mock.calls[0].slice(0, 3)).toEqual(['F1', ['10F'], 'user-alice']);
  expect(screen.getByRole('button', { name: /Confirm & Pay/ })).toHaveTextContent('12500');
});

it('provides a focusable scroll region and readable unavailable-seat labels', async () => {
  await start();
  const region = screen.getByRole('region', { name: 'Flight cabin seats' });
  region.focus();
  expect(region).toHaveFocus();
  expect(region).toHaveAccessibleDescription(/Scroll.*row and letter/);
  expect(screen.getByRole('button', { name: /Seat 1C, Booked/ })).toBeDisabled();
  expect(screen.getByRole('button', { name: /Seat 2A, Held/ })).toBeDisabled();
  expect(within(region).getAllByText('Booked', { exact: true })).toHaveLength(2);
});

it('shows loading and a genuine empty result instead of an empty aircraft diagram', async () => {
  const pending = deferred();
  api.getFlights.mockReturnValueOnce(pending.promise);
  render(<AirlinePage />);
  expect(await screen.findByText('Loading flights…')).toBeVisible();
  expect(screen.queryByRole('table', { name: 'Flight cabin seats' })).not.toBeInTheDocument();
  await act(async () => pending.resolve([]));
  expect(await screen.findByText('No flights found. Try different airports.')).toBeVisible();
  expect(screen.getByText('Choose a flight to view its cabin.')).toBeVisible();
  expect(screen.queryByText('Loading flights…')).not.toBeInTheDocument();
});

it('distinguishes a failed directory read from a confirmed empty result', async () => {
  api.getFlights.mockRejectedValueOnce(new Error('Directory unavailable'));
  render(<AirlinePage />);
  await screen.findByText('Directory unavailable');
  expect(screen.queryByText('No flights found. Try different airports.')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Refresh current state' })).toBeEnabled();
});

it('announces the first seat read and leaves the cabin empty until it is confirmed', async () => {
  const pending = deferred();
  api.getFlightSeats.mockReturnValueOnce(pending.promise);
  render(<AirlinePage />);
  expect(await screen.findByText('Loading seats…')).toBeVisible();
  expect(screen.queryByRole('table', { name: 'Flight cabin seats' })).not.toBeInTheDocument();
  await act(async () => pending.resolve(seats));
  expect(await screen.findByRole('table', { name: 'Flight cabin seats' })).toBeVisible();
  expect(screen.queryByText('Loading seats…')).not.toBeInTheDocument();
});

it('ignores a rejected old seat read after an empty search cancels its ownership', async () => {
  const old = deferred();
  api.getFlightSeats.mockReturnValueOnce(old.promise);
  render(<AirlinePage />);
  await screen.findByRole('button', { name: /F1/ });
  await waitFor(() => expect(api.getFlightSeats).toHaveBeenCalled());
  api.searchFlights.mockResolvedValueOnce([]);
  fireEvent.click(screen.getByRole('button', { name: 'Search Flights' }));
  await waitFor(() => expect(api.searchFlights).toHaveBeenCalled());
  await act(async () => old.reject(new Error('Obsolete cabin failure')));
  expect(screen.queryByText('Obsolete cabin failure')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Seat 1A,/ })).not.toBeInTheDocument();
});

it('prevents a hold while a search can still replace the flight context', async () => {
  await start();
  fireEvent.click(screen.getByRole('button', { name: /Seat 1A,/ }));
  const hold = screen.getByRole('button', { name: /Hold 1 Seat/ });
  const search = deferred();
  api.searchFlights.mockReturnValueOnce(search.promise);
  act(() => {
    fireEvent.click(screen.getByRole('button', { name: 'Search Flights' }));
    fireEvent.click(hold);
  });
  expect(api.holdSeats).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Seat 1F,/ })).toBeDisabled();
  await act(async () => search.resolve([]));
  expect(screen.queryByRole('button', { name: /Confirm & Pay/ })).not.toBeInTheDocument();
});

it('keeps nonstandard labels visible and selectable rather than dropping server seats', async () => {
  api.getFlightSeats.mockResolvedValueOnce([...seats, { seatNumber: 'VIP', status: 'AVAILABLE', basePrice: 5000 }]);
  await start();
  expect(screen.getByText('Other seat labels')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /Seat VIP,/ }));
  fireEvent.click(screen.getByRole('button', { name: /Hold 1 Seat/ }));
  await screen.findByRole('button', { name: /Confirm & Pay/ });
  expect(api.holdSeats.mock.calls[0][1]).toEqual(['VIP']);
});

it('orders the sandbox read-only map from the actual allSeats array', async () => {
  api.simGetSnapshots.mockResolvedValueOnce({ flights: [{ allSeats: seats, seats: {} }], bookings: [] });
  await start();
  fireEvent.click(screen.getByText('Simulation tab'));
  const table = await screen.findByRole('table', { name: 'Simulation cabin seats' });
  expect(within(table).getAllByRole('rowheader').map(e => e.textContent)).toEqual(['1', '2', '10']);
  expect(within(table).queryByRole('button')).not.toBeInTheDocument();
  expect(within(table).getByRole('img', { name: /Seat 10A, Booked/ })).toBeVisible();
});

it('does not present an empty booking list while its first read is pending', async () => {
  await start();
  const pending = deferred();
  api.getUserBookings.mockReturnValueOnce(pending.promise);
  fireEvent.click(screen.getByText('Bookings tab'));
  expect(await screen.findByText('Loading bookings…')).toBeVisible();
  expect(screen.queryByText(/No active or past flight bookings found/)).not.toBeInTheDocument();
  await act(async () => pending.resolve([]));
  expect(await screen.findByText(/No active or past flight bookings found/)).toBeVisible();
});

it('keeps stale cancellation controls blocked until the updated booking list is read', async () => {
  const booking = { bookingId: 'B1', status: 'CONFIRMED', flightId: 'F1',
    seatNumbers: ['1A'], passengers: [{ name: 'Alice' }], totalAmount: 12000 };
  api.getUserBookings.mockResolvedValue([booking]);
  api.cancelBooking.mockResolvedValue({ ...booking, status: 'CANCELLED', refundAmount: 0 });
  await start();
  fireEvent.click(screen.getByText('Bookings tab'));
  const cancel = await screen.findByRole('button', { name: 'Cancel Booking', exact: true });
  await waitFor(() => expect(cancel).toBeEnabled());
  const refresh = deferred();
  api.getUserBookings.mockReturnValueOnce(refresh.promise);
  fireEvent.click(cancel);
  await screen.findByText('Updating bookings…');
  expect(cancel).toBeDisabled();
  fireEvent.click(cancel);
  expect(api.cancelBooking).toHaveBeenCalledTimes(1);
  await act(async () => refresh.resolve([{ ...booking, status: 'CANCELLED', refundAmount: 0 }]));
  expect(screen.queryByRole('button', { name: 'Cancel Booking', exact: true })).not.toBeInTheDocument();
});

it('does not load workspace data behind a direct design view and loads each view on entry', async () => {
  shell.initialTab = 'details';
  render(<AirlinePage />);
  await act(async () => {});
  expect(screen.getByRole('heading', { name: 'Design content' })).toBeVisible();
  expect(api.getFlights).not.toHaveBeenCalled();
  expect(api.getFlightSeats).not.toHaveBeenCalled();
  expect(api.getUserBookings).not.toHaveBeenCalled();
  expect(api.simGetSnapshots).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Flights tab'));
  await screen.findByRole('button', { name: /Seat 1A,/ });
  expect(api.getFlights).toHaveBeenCalledTimes(1);
  expect(api.getUserBookings).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Bookings tab'));
  await screen.findByText(/No active or past flight bookings found/);
  expect(api.getUserBookings).toHaveBeenCalledTimes(1);
});
