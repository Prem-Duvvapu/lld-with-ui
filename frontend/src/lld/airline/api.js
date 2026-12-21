import { apiFetch } from '../../utils/api';

const BASE_URL = '/api/airline';

// Flights & Seats
export function getFlights(options = {}) {
  return apiFetch(`${BASE_URL}/flights`, options);
}

export function searchFlights(source, destination, date, options = {}) {
  const params = new URLSearchParams();
  if (source) params.append('source', source);
  if (destination) params.append('destination', destination);
  if (date) params.append('date', date);
  return apiFetch(`${BASE_URL}/flights/search?${params.toString()}`, options);
}

export function getFlight(flightId, options = {}) {
  return apiFetch(`${BASE_URL}/flights/${encodeURIComponent(flightId)}`, options);
}

export function getFlightSeats(flightId, options = {}) {
  return apiFetch(`${BASE_URL}/flights/${encodeURIComponent(flightId)}/seats`, options);
}

// Hold & Booking
export function holdSeats(flightId, seatNumbers, userId, options = {}) {
  return apiFetch(`${BASE_URL}/flights/${encodeURIComponent(flightId)}/hold`, {
    ...options,
    method: 'POST',
    body: JSON.stringify({ seatNumbers, userId }),
  });
}

// bookingData may include an optional `fareType` ('FLEXIBLE' | 'BASIC'); defaults server-side to FLEXIBLE.
export function bookFlight(bookingData, options = {}) {
  return apiFetch(`${BASE_URL}/bookings`, {
    ...options,
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
}

export function cancelBooking(bookingId, options = {}) {
  return apiFetch(`${BASE_URL}/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    ...options,
    method: 'POST',
  });
}

export function getUserBookings(userId, options = {}) {
  return apiFetch(`${BASE_URL}/users/${encodeURIComponent(userId)}/bookings`, options);
}

// Simulation Endpoints
export function simReset(options = {}) {
  return apiFetch(`${BASE_URL}/sim/reset`, { ...options, method: 'POST' });
}

export function simHold(flightId, seatNumbers, userId, options = {}) {
  return apiFetch(`${BASE_URL}/sim/hold`, {
    ...options,
    method: 'POST',
    body: JSON.stringify({ flightId, seatNumbers, userId }),
  });
}

export function simBook(flightId, seatNumbers, passengerName, userId, fareType = 'FLEXIBLE', options = {}) {
  return apiFetch(`${BASE_URL}/sim/book`, {
    ...options,
    method: 'POST',
    body: JSON.stringify({ flightId, seatNumbers, passengerName, userId, fareType }),
  });
}

export function simCancel(bookingId, hoursBeforeDeparture, options = {}) {
  return apiFetch(`${BASE_URL}/sim/cancel`, {
    ...options,
    method: 'POST',
    body: JSON.stringify({ bookingId, hoursBeforeDeparture }),
  });
}

export function simExpire(flightId, options = {}) {
  return apiFetch(`${BASE_URL}/sim/expire`, {
    ...options,
    method: 'POST',
    body: JSON.stringify({ flightId }),
  });
}

export function simGetSnapshots(options = {}) {
  return apiFetch(`${BASE_URL}/sim/snapshots`, options);
}

export function simGetEvents(options = {}) {
  return apiFetch(`${BASE_URL}/sim/events`, options);
}
