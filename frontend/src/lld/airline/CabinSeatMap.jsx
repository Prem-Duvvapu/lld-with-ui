import { Fragment, useId } from 'react';

const order = new Intl.Collator('en', { numeric: true });
const fullPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const shortPrice = new Intl.NumberFormat('en', {
  style: 'currency', currency: 'INR', currencyDisplay: 'narrowSymbol',
  notation: 'compact', maximumFractionDigits: 1,
});
const statusNames = { AVAILABLE: 'Available', HELD: 'Held', BOOKED: 'Booked' };

// This only arranges returned seat labels. Selection and booking still use server IDs.
function arrangeSeats(seats) {
  const rows = new Map(), columns = new Set(), other = [];
  for (const seat of seats) {
    const match = /^(\d+)([A-Z]+)$/.exec(seat.seatNumber);
    if (!match) { other.push(seat); continue; }
    const [, row, column] = match;
    if (!rows.has(row)) rows.set(row, new Map());
    rows.get(row).set(column, seat);
    columns.add(column);
  }
  return {
    rows: [...rows].sort(([a], [b]) => order.compare(a, b)),
    columns: [...columns].sort(order.compare),
    other: [...other].sort((a, b) => order.compare(a.seatNumber, b.seatNumber)),
  };
}

export default function CabinSeatMap({ seats = [], label, selectedSeats = [], onSelect, disabled = false }) {
  const hintId = useId();
  const layout = arrangeSeats(seats);
  // The supplied six-column demo uses C/D across the aisle. Other labels remain a row/letter view.
  const hasAisle = layout.columns.includes('C') && layout.columns.includes('D')
    && layout.columns.every(column => /^[A-F]$/.test(column));

  const renderSeat = (seat) => {
    const status = statusNames[seat.status] || String(seat.status || 'Unavailable');
    const selected = selectedSeats.includes(seat.seatNumber);
    const price = Number.isFinite(seat.basePrice) ? fullPrice.format(seat.basePrice) : null;
    const accessibleName = 'Seat ' + seat.seatNumber + ', ' + status + (price ? ', ' + price : '');
    const state = statusNames[seat.status] ? seat.status : 'UNKNOWN';
    const className = 'airline-seat airline-seat--' + state
      + (selected && seat.status === 'AVAILABLE' ? ' airline-seat--selected' : '');
    const content = <><span className="airline-seat-number">{seat.seatNumber}</span>
      <span className="airline-seat-detail">{seat.status === 'AVAILABLE' && price
        ? shortPrice.format(seat.basePrice) : status}</span></>;

    return onSelect ? <button type="button" className={className} title={accessibleName}
      aria-label={accessibleName} aria-pressed={selected}
      disabled={disabled || seat.status !== 'AVAILABLE'} onClick={() => onSelect(seat)}>
      {content}
    </button> : <span role="img" className={className} title={accessibleName} aria-label={accessibleName}>
      {content}
    </span>;
  };

  return <div className="airline-cabin-view">
    <p id={hintId} className="airline-cabin-hint">Scroll to explore the cabin. Seats are grouped by row and letter.</p>
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable regions need native keyboard access. */}
    <div className="airline-cabin-scroll airline-cabin-region" role="region" tabIndex={0}
      aria-label={label} aria-describedby={hintId}>
      {layout.rows.length > 0 && <table className="airline-seat-grid">
        <caption className="airline-visually-hidden">{label}</caption>
        <thead><tr><th scope="col">Row</th>{layout.columns.map(column => <Fragment key={column}>
          <th scope="col">{column}</th>
          {hasAisle && column === 'C' && <th scope="col" className="airline-aisle"><span className="airline-visually-hidden">Aisle</span></th>}
        </Fragment>)}</tr></thead>
        <tbody>{layout.rows.map(([row, rowSeats]) => <tr key={row}>
          <th scope="row">{row}</th>{layout.columns.map(column => <Fragment key={column}>
            {rowSeats.has(column) ? <td>{renderSeat(rowSeats.get(column))}</td>
              : <td className="airline-empty-seat" aria-label={'No seat ' + row + column}><span aria-hidden="true">—</span></td>}
            {hasAisle && column === 'C' && <td className="airline-aisle" aria-hidden="true" />}
          </Fragment>)}
        </tr>)}</tbody>
      </table>}
      {layout.other.length > 0 && <div className="airline-other-seats">
        <p>Other seat labels</p><div>{layout.other.map(seat => <Fragment key={seat.seatNumber}>{renderSeat(seat)}</Fragment>)}</div>
      </div>}
    </div>
  </div>;
}
