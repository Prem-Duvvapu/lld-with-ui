// @vitest-environment happy-dom
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import FizzBuzzPage from '../lld/fizz-buzz/FizzBuzzPage';
import fixture from '../lld/fizz-buzz/__fixtures__/recording.json';

let fetchRun;
const response = (body = fixture, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json' },
});
const mount = () => render(<StrictMode><MemoryRouter><FizzBuzzPage /></MemoryRouter></StrictMode>);
const submit = () => fireEvent.submit(screen.getByRole('button', { name: 'Run backend experiment' }).closest('form'));
const seek = position => fireEvent.change(screen.getByLabelText(/^Applied events:/), { target: { value: String(position) } });
const output = () => screen.queryByRole('list', { name: 'Recorded output tokens' });
const progress = () => screen.getByRole('progressbar').value;
async function load() {
  submit();
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Paused · 0/' + fixture.events.length));
}
beforeEach(() => {
  localStorage.clear(); sessionStorage.clear();
  fetchRun = vi.fn().mockImplementation(() => Promise.resolve(response()));
  vi.stubGlobal('fetch', fetchRun);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it('uses stable tab IDs and explicit recording labels without collecting on navigation', () => {
  mount();
  expect(sessionStorage.getItem('lld-tab-fizz-buzz')).toBe('app');
  expect(screen.getByRole('tab', { name: 'Backend experiment' }).getAttribute('aria-selected')).toBe('true');
  fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' }));
  expect(sessionStorage.getItem('lld-tab-fizz-buzz')).toBe('simulation');
  expect(screen.getByText(/No recording yet/)).toBeTruthy();
  expect(output()).toBeNull();
  expect(screen.getByRole('button', { name: 'Play', exact: true }).disabled).toBe(true);
  expect(fetchRun).not.toHaveBeenCalled();
});

it('validates integer settings and separates returned settings from the request draft', async () => {
  mount();
  const input = screen.getByLabelText('Upper bound');
  for (const value of ['', '0', '-1', '3001', '1.5']) {
    fireEvent.change(input, { target: { value } }); submit();
  }
  expect(fetchRun).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: '3000' } }); await load();
  expect(JSON.parse(fetchRun.mock.calls[0][1].body)).toEqual({ n: 3000 });
  expect(fetchRun.mock.calls[0][0]).toBe('/api/concurrency/fizz-buzz/run');
  expect(input.value).toBe('3000');
  expect(screen.getByText(/actual upper bound: 30 · 4 backend threads/)).toBeTruthy();
  expect(output()).toBeNull();
});

it('guards synchronous duplicate requests, freezes pending controls and ignores stopped late outcomes', async () => {
  let finish;
  fetchRun.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  mount(); act(() => { submit(); submit(); });
  expect(fetchRun).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText('Upper bound').disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Next event' }).disabled).toBe(true);
  const signal = fetchRun.mock.calls[0][1].signal;
  fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }));
  expect(signal.aborted).toBe(true);
  expect(screen.getByRole('alert').textContent).toContain('backend may still finish');
  await load();
  await act(async () => finish(response({ ...fixture, runId: 'obsolete-fizz-buzz-run' })));
  expect(screen.queryByText(/obsolete-fizz-buzz-run/)).toBeNull();
  expect(screen.getByText(new RegExp(fixture.runId))).toBeTruthy();
  expect(fetchRun).toHaveBeenCalledTimes(2);
});

it('retains drafts and previous facts through 400, 503 and network failures without automatic retry', async () => {
  mount(); await load(); seek(fixture.events.length);
  const input = screen.getByLabelText('Upper bound');
  for (const [failure, text] of [
    [() => Promise.resolve(response({ error: 'n must be <= 3000', code: 'InvalidFizzBuzzParametersException', status: 400 }, 400)), 'n must be <= 3000'],
    [() => Promise.resolve(response({ error: 'Recording unavailable', code: 'UNAVAILABLE', status: 503 }, 503)), 'Recording unavailable'],
    [() => Promise.reject(new TypeError('network')), 'Could not reach the server'],
  ]) {
    fireEvent.change(input, { target: { value: '7' } });
    fetchRun.mockImplementationOnce(failure);
    const calls = fetchRun.mock.calls.length; submit();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(text));
    expect(fetchRun).toHaveBeenCalledTimes(calls + 1);
    expect(input.value).toBe('7'); expect(input.disabled).toBe(false);
    expect(progress()).toBe(fixture.events.length); expect(output()).toBeTruthy();
    expect(screen.getByText(/previous recording is still available/)).toBeTruthy();
  }
  await load();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(JSON.parse(fetchRun.mock.calls.at(-1)[1].body)).toEqual({ n: 7 });
});

it('replays exact Java print prefixes and bounds output/log pages without inventing tokens from attempts', async () => {
  mount(); await load();
  const firstPrint = fixture.events.findIndex(event => event.type.endsWith('_PRINTED'));
  seek(firstPrint); expect(output()).toBeNull();
  seek(firstPrint + 1);
  expect(within(output()).getByText(fixture.events[firstPrint].token, { selector: 'strong' })).toBeTruthy();
  seek(firstPrint); expect(output()).toBeNull();
  seek(fixture.events.length);
  const printed = fixture.events.filter(event => event.type.endsWith('_PRINTED'));
  const tokens = () => [...document.querySelectorAll('.ordering-recording-token strong')].map(el => el.textContent);
  expect(tokens()).toEqual(printed.slice(24).map(event => event.token));
  fireEvent.click(screen.getByRole('button', { name: 'Previous output page' }));
  expect(tokens()).toEqual(printed.slice(0, 24).map(event => event.token));
  fireEvent.click(screen.getByLabelText('Follow latest output'));
  expect(screen.getByText('Output page 2 of 2')).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Recorded worker activity' }).querySelectorAll('h4')).toHaveLength(4);
  fireEvent.click(screen.getByText('Backend run summary and complete result'));
  expect(screen.getByText('Backend result: ' + fixture.result)).toBeTruthy();
  fireEvent.click(screen.getByText('Full backend recording · ' + fixture.events.length + ' events'));
  await waitFor(() => expect(document.querySelectorAll('.recorded-trace-log li')).toHaveLength(25));
  fireEvent.click(screen.getByRole('button', { name: 'Next log page' }));
  expect(screen.getByText(/Page 2 of/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Current event page' }));
  expect(document.querySelector('.recorded-trace-log [aria-current=step]').textContent).toContain('#' + fixture.events.length);
  expect(fetchRun).toHaveBeenCalledTimes(1);
});

it('owns playback timers through play/pause/speed/step/rewind and StrictMode unmount', async () => {
  vi.useFakeTimers(); const view = mount(); await act(async () => submit());
  fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
  await act(async () => vi.advanceTimersByTimeAsync(700)); expect(progress()).toBe(1);
  fireEvent.click(screen.getByRole('button', { name: 'Pause', exact: true }));
  await act(async () => vi.advanceTimersByTimeAsync(5000)); expect(progress()).toBe(1);
  fireEvent.change(screen.getByLabelText('Playback speed'), { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
  await act(async () => vi.advanceTimersByTimeAsync(350)); expect(progress()).toBe(2);
  fireEvent.click(screen.getByRole('button', { name: 'Previous event' })); expect(progress()).toBe(1);
  fireEvent.click(screen.getByRole('button', { name: 'Show final state' })); expect(progress()).toBe(fixture.events.length);
  fireEvent.click(screen.getByRole('button', { name: 'Rewind recording' })); expect(progress()).toBe(0);
  fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
  view.unmount(); expect(vi.getTimerCount()).toBe(0); expect(fetchRun).toHaveBeenCalledTimes(1);
});

it('aborts collection on both workspace and route departure and discards late responses', async () => {
  const finishes = [];
  fetchRun.mockImplementation(() => new Promise(resolve => finishes.push(resolve)));
  const view = mount(); submit();
  const first = fetchRun.mock.calls[0][1].signal;
  fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' })); expect(first.aborted).toBe(true);
  submit(); const second = fetchRun.mock.calls[1][1].signal;
  view.unmount(); expect(second.aborted).toBe(true);
  await act(async () => { for (const finish of finishes) finish(response()); });
  expect(fetchRun).toHaveBeenCalledTimes(2);
});

it('keeps keyboard tab navigation and actual teaching views without collecting', async () => {
  mount();
  const first = screen.getByRole('tab', { name: 'Backend experiment' });
  first.focus(); fireEvent.keyDown(first, { key: 'ArrowRight' });
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Recorded replay' }));
  for (const name of ['Class Diagram', 'Sequence Diagram', 'Design Details']) {
    fireEvent.click(screen.getByRole('tab', { name }));
    const reveal = screen.queryByRole('button', { name: 'Reveal Solution' });
    if (reveal) fireEvent.click(reveal);
    await waitFor(() => expect(screen.getByRole('tabpanel').textContent.length).toBeGreaterThan(300));
  }
  expect(fetchRun).not.toHaveBeenCalled();
});
