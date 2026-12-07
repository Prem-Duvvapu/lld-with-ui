// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BlockingQueuePage from '../lld/blocking-queue/BlockingQueuePage';
import fixture from '../lld/blocking-queue/__fixtures__/recording.json';
import invalid from '../lld/blocking-queue/__fixtures__/invalid.json';

const reply = (body = fixture, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const mount = () => render(<MemoryRouter initialEntries={['/blocking-queue']}><Routes>
  <Route path="/blocking-queue" element={<BlockingQueuePage />} />
  <Route path="/" element={<><h1>Module library</h1><Link to="/blocking-queue">Return to queue</Link></>} />
</Routes></MemoryRouter>);
const submit = () => fireEvent.submit(screen.getByRole('button', { name: 'Run backend experiment' }).closest('form'));
const seek = value => fireEvent.change(screen.getByLabelText(/^Applied events:/), { target: { value: String(value) } });
const load = async () => { submit(); await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Paused · 0/' + fixture.trace.length)); };
let fetchRun;
beforeEach(() => {
  localStorage.clear(); sessionStorage.clear();
  fetchRun = vi.fn().mockImplementation(() => Promise.resolve(reply()));
  vi.stubGlobal('fetch', fetchRun);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('Blocking Queue actual-recording delivery and UX', () => {
  it('preserves workspace IDs with honest display labels and collects only on request', () => {
    mount();
    expect(sessionStorage.getItem('lld-tab-blocking-queue')).toBe('app');
    fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' }));
    expect(sessionStorage.getItem('lld-tab-blocking-queue')).toBe('simulation');
    expect(screen.getByText(/No recording yet/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play', exact: true }).disabled).toBe(true);
    expect(fetchRun).not.toHaveBeenCalled();
  });

  it('validates every integer setting before collection without allocating from drafts', () => {
    mount();
    for (const [label, maximum] of [['Capacity', 50], ['Producers', 12], ['Consumers', 12], ['Items per producer', 50]]) {
      const input = screen.getByLabelText(label), original = input.value;
      expect(input.max).toBe(String(maximum));
      for (const value of ['', '0', '-1', String(maximum + 1), '1.5']) {
        fireEvent.change(input, { target: { value } }); submit();
      }
      fireEvent.change(input, { target: { value: original } });
    }
    expect(fetchRun).not.toHaveBeenCalled();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('guards duplicates, forwards four parameters, freezes controls and preserves last good facts on rejection', async () => {
    let finish;
    fetchRun.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    mount(); act(() => { submit(); submit(); });
    expect(fetchRun).toHaveBeenCalledTimes(1);
    expect(fetchRun.mock.calls[0][0]).toBe('/api/concurrency/blocking-queue/run');
    expect(JSON.parse(fetchRun.mock.calls[0][1].body)).toEqual({ capacity: 5, producers: 2, consumers: 2, itemsPerProducer: 3 });
    for (const input of screen.getAllByRole('spinbutton')) expect(input.disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Next event' }).disabled).toBe(true);
    await act(async () => finish(reply()));
    expect(screen.getByText(/capacity 5 · producers: 3 · consumers: 2 · items per producer: 8/)).toBeTruthy();
    seek(fixture.trace.length);
    fireEvent.change(screen.getByLabelText('Capacity'), { target: { value: '7' } });
    fetchRun.mockResolvedValueOnce(reply(invalid, 400)); submit();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(invalid.error));
    expect(screen.getByLabelText('Capacity').value).toBe('7');
    expect(screen.getByRole('progressbar').value).toBe(fixture.trace.length);
    expect(screen.getByText(/previous recording is still available/)).toBeTruthy();
    await load();
    expect(JSON.parse(fetchRun.mock.calls[2][1].body).capacity).toBe(7);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('replays exact successful FIFO changes in both directions and distinguishes observations from ownership', async () => {
    mount(); await load();
    const slots = screen.getByRole('list', { name: 'Recorded queue slots' });
    expect(within(slots).getAllByRole('listitem')).toHaveLength(fixture.capacity);
    const checkpoints = [...fixture.trace.entries()].filter(([, event]) => event.type.endsWith('_SUCCESS')).slice(0, 8).map(([index]) => index + 1);
    for (const position of [...checkpoints, fixture.trace.length, ...checkpoints.reverse(), 0]) {
      seek(position);
      const fifo = [];
      for (const event of fixture.trace.slice(0, position)) {
        if (event.type === 'ENQUEUE_SUCCESS') fifo.push(event.item);
        if (event.type === 'DEQUEUE_SUCCESS') fifo.shift();
      }
      expect(screen.getByRole('heading', { name: 'FIFO buffer · ' + fifo.length + '/' + fixture.capacity + ' occupied' })).toBeTruthy();
      expect([...slots.querySelectorAll('strong')].map(e => e.textContent)).toEqual(Array.from({ length: fixture.capacity }, (_, index) => fifo[index] ?? 'Empty'));
    }
    expect(screen.getByText(/not physical circular-buffer indices/)).toBeTruthy();
    expect(screen.getByText(/do not claim current lock ownership or a live wait set/)).toBeTruthy();
    expect(fetchRun).toHaveBeenCalledTimes(1);
  });

  it('pages the full trace at 25 rows and reports complete backend totals separately', async () => {
    mount(); await load(); seek(fixture.trace.length);
    fireEvent.click(screen.getByText('Backend run summary', { exact: true }));
    expect(screen.getByText(String(fixture.totalItems), { selector: 'dd' })).toBeTruthy();
    fireEvent.click(screen.getByText('Full backend recording · ' + fixture.trace.length + ' events'));
    await waitFor(() => expect(document.querySelectorAll('.recorded-trace-log li')).toHaveLength(25));
    expect(document.querySelector('.recorded-trace-log li').textContent).toContain('#' + fixture.trace[0].sequence);
    fireEvent.click(screen.getByRole('button', { name: 'Next log page' }));
    expect(document.querySelector('.recorded-trace-log li').textContent).toContain('#' + fixture.trace[25].sequence);
    fireEvent.click(screen.getByRole('button', { name: 'Current event page' }));
    expect(document.querySelector('.recorded-trace-log [aria-current=step]').textContent).toContain('#' + fixture.trace.length);
    expect(document.querySelectorAll('.recorded-trace-log li').length).toBeLessThanOrEqual(25);
    expect(fetchRun).toHaveBeenCalledTimes(1);
  });

  it('plays, pauses, changes speed and cancels replay timers on route departure', async () => {
    vi.useFakeTimers(); mount(); await act(async () => submit());
    fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
    await act(async () => vi.advanceTimersByTimeAsync(700));
    expect(screen.getByRole('progressbar').value).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Pause', exact: true }));
    await act(async () => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole('progressbar').value).toBe(1);
    fireEvent.change(screen.getByLabelText('Playback speed'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
    await act(async () => vi.advanceTimersByTimeAsync(350));
    expect(screen.getByRole('progressbar').value).toBe(2);
    fireEvent.click(screen.getByRole('link', { name: /Module library/ }));
    expect(screen.getByRole('heading', { name: 'Module library' })).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
    expect(fetchRun).toHaveBeenCalledTimes(1);
  });

  it('stops waiting and discards a late response after a successful new run', async () => {
    let finish;
    fetchRun.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    mount(); submit();
    const signal = fetchRun.mock.calls[0][1].signal;
    fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }));
    expect(signal.aborted).toBe(true);
    expect(screen.getByRole('alert').textContent).toContain('backend may still finish');
    await load();
    await act(async () => finish(reply({ ...fixture, runId: 'obsolete-run' })));
    expect(screen.queryByText(/obsolete-run/)).toBeNull();
    expect(screen.getByText(new RegExp(fixture.runId))).toBeTruthy();
  });

  it('aborts on workspace and route departure, ignores late replies, and remounts cleanly', async () => {
    const finishes = [];
    fetchRun.mockImplementation(() => new Promise(resolve => finishes.push(resolve)));
    mount(); submit();
    const first = fetchRun.mock.calls[0][1].signal;
    fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' }));
    expect(first.aborted).toBe(true);
    submit();
    const second = fetchRun.mock.calls[1][1].signal;
    fireEvent.click(screen.getByRole('link', { name: /Module library/ }));
    expect(second.aborted).toBe(true);
    await act(async () => { for (const finish of finishes) finish(reply()); });
    fireEvent.click(screen.getByRole('link', { name: 'Return to queue' }));
    expect(screen.getByText(/No recording yet/)).toBeTruthy();
    expect(screen.getByLabelText('Capacity').value).toBe('5');
  });

  it.each(['503', 'network'])('preserves the draft on %s failure and supports an explicit retry', async failure => {
    fetchRun.mockImplementationOnce(() => failure === 'network' ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(reply({ error: 'Recording unavailable' }, 503)));
    mount();
    fireEvent.change(screen.getByLabelText('Items per producer'), { target: { value: '9' } }); submit();
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(screen.getByLabelText('Items per producer').value).toBe('9');
    expect(fetchRun).toHaveBeenCalledTimes(1);
    await load();
    expect(fetchRun).toHaveBeenCalledTimes(2);
  });

  it('visits lazy teaching tabs and shows honest collection/termination limits without collecting', async () => {
    localStorage.setItem('lld-revealed-v1', JSON.stringify(['blocking-queue']));
    mount();
    const first = screen.getByRole('tab', { name: 'Backend experiment' });
    first.focus(); fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Recorded replay' }));
    for (const name of ['Class Diagram', 'Sequence Diagram', 'Design Details']) {
      fireEvent.click(screen.getByRole('tab', { name }));
      await waitFor(() => expect(screen.getByRole('tabpanel').textContent.length).toBeGreaterThan(250));
    }
    expect(screen.getByText(/normally completed run/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /SOLID & OOP/ }));
    expect(screen.getByText(/Java List membership remains mutable/)).toBeTruthy();
    expect(fetchRun).not.toHaveBeenCalled();
  });
});
