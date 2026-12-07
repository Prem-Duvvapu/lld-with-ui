import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Fixtures come from actual Java module services through MockMvc, without a server.
export function recordedConcurrencyUxCases({ Page, fixture, slug, label, field }) {
  describe(`${slug} module UX with real Java recording`, () => {
    let fetchRun;
    const reply = (value = fixture, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
    const mount = () => render(createElement(MemoryRouter, null, createElement(Page)));
    const submit = () => fireEvent.submit(screen.getByRole('button', { name: 'Run backend experiment' }).closest('form'));
    const load = async () => {
      submit();
      await waitFor(() => expect(screen.getByRole('status').textContent).toContain(`Paused · 0/${fixture.events.length}`));
    };
    const seek = value => fireEvent.change(screen.getByLabelText(/^Applied events:/), { target: { value: String(value) } });
    beforeEach(() => {
      localStorage.clear(); sessionStorage.clear();
      fetchRun = vi.fn().mockImplementation(() => Promise.resolve(reply()));
      vi.stubGlobal('fetch', fetchRun);
    });
    afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

    it('uses stable persisted workspace IDs and never collects automatically', () => {
      mount();
      expect(sessionStorage.getItem(`lld-tab-${slug}`)).toBe('app');
      fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' }));
      expect(sessionStorage.getItem(`lld-tab-${slug}`)).toBe('simulation');
      expect(screen.getByText(/No recording yet/)).toBeTruthy();
      expect(screen.queryByRole('list')).toBeNull();
      expect(screen.getByRole('button', { name: 'Play', exact: true }).disabled).toBe(true);
      expect(fetchRun).not.toHaveBeenCalled();
    });

    it('guards synchronous duplicate collection and preserves rejected drafts and previous facts', async () => {
      let finish;
      fetchRun.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      mount();
      const input = screen.getByLabelText(label), draft = input.value;
      act(() => { submit(); submit(); });
      expect(fetchRun).toHaveBeenCalledTimes(1);
      expect(input.disabled).toBe(true);
      expect(screen.getByRole('button', { name: 'Rewind recording' }).disabled).toBe(true);
      await act(async () => finish(reply()));
      expect(screen.getByRole('status').textContent).toContain('Paused · 0/');
      expect(input.value).toBe(draft);
      expect(screen.getByText(new RegExp(`actual ${label.toLowerCase()}: 13`))).toBeTruthy();
      seek(fixture.events.length);
      fireEvent.change(input, { target: { value: '7' } });
      fetchRun.mockResolvedValueOnce(reply({ error: 'Experiment rejected by Java', code: 'REJECTED', status: 400 }, 400));
      submit();
      await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Experiment rejected by Java'));
      expect(input.value).toBe('7');
      expect(input.disabled).toBe(false);
      expect(screen.getByRole('progressbar').value).toBe(fixture.events.length);
      expect(screen.getByText(/previous recording is still available/)).toBeTruthy();
      expect(fetchRun).toHaveBeenCalledTimes(2);
      await load();
      expect(JSON.parse(fetchRun.mock.calls[2][1].body)).toEqual({ [field]: 7 });
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('plays, pauses, changes speed, steps and rewinds without rerunning Java; owns replay timers', async () => {
      vi.useFakeTimers(); mount();
      await act(async () => submit());
      const progress = () => screen.getByRole('progressbar').value;
      fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
      await act(async () => vi.advanceTimersByTimeAsync(700));
      expect(progress()).toBe(1);
      fireEvent.click(screen.getByRole('button', { name: 'Pause', exact: true }));
      await act(async () => vi.advanceTimersByTimeAsync(5000));
      expect(progress()).toBe(1);
      fireEvent.change(screen.getByLabelText('Playback speed'), { target: { value: '2' } });
      fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
      await act(async () => vi.advanceTimersByTimeAsync(350));
      expect(progress()).toBe(2);
      fireEvent.click(screen.getByRole('button', { name: 'Previous event' }));
      expect(progress()).toBe(1);
      fireEvent.click(screen.getByRole('button', { name: 'Show final state' }));
      expect(progress()).toBe(fixture.events.length);
      fireEvent.click(screen.getByRole('button', { name: 'Rewind recording' }));
      expect(progress()).toBe(0);
      fireEvent.click(screen.getByRole('button', { name: 'Play', exact: true }));
      cleanup();
      expect(vi.getTimerCount()).toBe(0);
      expect(fetchRun).toHaveBeenCalledTimes(1);
    });

    it('stops waiting, ignores the late response and permits an explicit new experiment', async () => {
      let finish;
      fetchRun.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      mount(); submit();
      const signal = fetchRun.mock.calls[0][1].signal;
      fireEvent.click(screen.getByRole('button', { name: 'Stop waiting' }));
      expect(signal.aborted).toBe(true);
      expect(screen.getByRole('alert').textContent).toContain('backend may still finish');
      await load();
      await act(async () => finish(reply({ ...fixture, runId: 'obsolete-response' })));
      expect(screen.queryByText(/obsolete-response/)).toBeNull();
      expect(screen.getByText(new RegExp(fixture.runId))).toBeTruthy();
      expect(fetchRun).toHaveBeenCalledTimes(2);
    });

    it('aborts collection on workspace change and route departure', async () => {
      const finishes = [];
      fetchRun.mockImplementation(() => new Promise(resolve => finishes.push(resolve)));
      const view = mount(); submit();
      const first = fetchRun.mock.calls[0][1].signal;
      fireEvent.click(screen.getByRole('tab', { name: 'Recorded replay' }));
      expect(first.aborted).toBe(true);
      expect(screen.getByText(/No recording yet/)).toBeTruthy();
      submit();
      const second = fetchRun.mock.calls[1][1].signal;
      view.unmount();
      expect(second.aborted).toBe(true);
      await act(async () => { for (const finish of finishes) finish(reply()); });
      expect(fetchRun).toHaveBeenCalledTimes(2);
    });

    it('shows exact recorded output, bounds lists and retains complete Java results', async () => {
      mount(); await load();
      const isH2o = slug === 'h2o';
      const output = () => screen.queryByRole('list', { name: isH2o ? 'Recorded molecule cards' : 'Recorded output tokens' });
      expect(output()).toBeNull();
      if (isH2o) {
        const firstBond = fixture.events.findIndex(event => event.type === 'MOLECULE_BONDED');
        seek(firstBond + 1);
        const acquired = new Map();
        for (const event of fixture.events.slice(0, firstBond + 1)) {
          if (event.type.endsWith('_ACQUIRED')) acquired.set(event.threadName, event);
          if (event.type.endsWith('_DEPARTED')) acquired.delete(event.threadName);
        }
        const atoms = screen.getByRole('list', { name: 'Atoms acquired without a recorded departure' });
        expect(within(atoms).getAllByRole('listitem')).toHaveLength(acquired.size);
        for (const name of acquired.keys()) expect(within(atoms).getByText(name)).toBeTruthy();
        expect(within(output()).getByText(fixture.events[firstBond].item)).toBeTruthy();
      }
      seek(fixture.events.length);
      const printed = fixture.events.filter(event => isH2o ? event.type === 'MOLECULE_BONDED' : event.type.endsWith('_PRINTED'));
      const expectedTail = printed.slice(Math.floor((printed.length - 1) / 24) * 24);
      expect(within(output()).getAllByRole('listitem')).toHaveLength(expectedTail.length);
      for (const event of expectedTail) expect(within(output()).getAllByText(event.item).length).toBeGreaterThan(0);
      if (!isH2o) {
        fireEvent.click(screen.getByRole('button', { name: 'Previous output page' }));
        expect(within(output()).getAllByRole('listitem')).toHaveLength(24);
      } else expect(screen.queryByRole('list', { name: 'Atoms acquired without a recorded departure' })).toBeNull();
      const workers = screen.getByRole('region', { name: 'Recorded worker activity' });
      expect(workers.querySelectorAll('.simulation-panel-grid > div').length).toBeLessThanOrEqual(12);
      fireEvent.click(screen.getByText('Backend run summary and complete result'));
      expect(screen.getByText(`Backend result: ${fixture.result}`)).toBeTruthy();
      fireEvent.click(screen.getByText(`Full backend recording · ${fixture.events.length} events`));
      await waitFor(() => expect(document.querySelectorAll('.recorded-trace-log li').length).toBe(25));
      expect(fetchRun).toHaveBeenCalledTimes(1);
    });

    it('visits every teaching tab and preserves keyboard tab focus without collecting', async () => {
      localStorage.setItem('lld-revealed-v1', JSON.stringify([slug]));
      mount();
      const first = screen.getByRole('tab', { name: 'Backend experiment' });
      first.focus(); fireEvent.keyDown(first, { key: 'ArrowRight' });
      expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Recorded replay' }));
      for (const name of ['Class Diagram', 'Sequence Diagram', 'Design Details']) {
        fireEvent.click(screen.getByRole('tab', { name }));
        await waitFor(() => expect(screen.getByRole('tabpanel').textContent.length).toBeGreaterThan(250));
      }
      expect(fetchRun).not.toHaveBeenCalled();
    });
  });
}
