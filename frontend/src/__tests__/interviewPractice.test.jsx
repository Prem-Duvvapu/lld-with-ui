// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InterviewPractice from '../learning/InterviewPractice';
import model from '../learning/interview-practice/data';

const KEY = 'lld-interview-practice-v1';
const notes = () => screen.getByRole('textbox', { name: 'Your mock reasoning' });
const button = name => screen.getByRole('button', { name });
const choose = id => fireEvent.change(screen.getByRole('combobox', { name: 'Practice prompt' }), { target: { value: id } });
const write = value => fireEvent.change(notes(), { target: { value } });
const open = text => fireEvent.click(screen.getByText(text, { selector: 'summary' }));
const review = step => screen.getByRole('combobox', { name: step.title + ' self-assessment' });
const boot = () => render(<InterviewPractice model={model} />);
const enableTimer = (minutes = '1') => {
  fireEvent.click(screen.getByRole('checkbox', { name: 'Use optional timer' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Timebox in minutes' }), { target: { value: minutes } });
};
const timer = () => screen.getByRole('timer', { name: 'Time remaining' });
const savedDraft = () => ({
  version: 1, selected: model.cases[0].id,
  cases: Object.fromEntries(model.cases.map(entry => [entry.id, { notes: '', review: {} }])),
});

beforeEach(() => { sessionStorage.clear(); localStorage.clear(); });
afterEach(() => {
  cleanup();
  // Reset cached Storage proxy wrappers before Vitest 4 restores descriptors.
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Interview mock reasoning and manual reflection', () => {
  it('renders distinct real guided and independent prompts with case-specific notes and rubrics', () => {
    boot();
    expect(screen.getByRole('heading', { name: model.title })).toBeVisible();
    expect(screen.getByText(model.cases[0].prompt)).toBeVisible();
    open('Open the partial guide');
    for (const point of model.cases[0].guide) expect(screen.getByText(point)).toBeVisible();
    open('Acceptance checks for this mock');
    for (const point of model.cases[0].acceptance) expect(screen.getByText(point)).toBeVisible();
    write('Choose a quota; trace wrong-member rejection.');
    open('Weak and strong answers: manual self-assessment');
    for (const step of model.steps) {
      expect(screen.getByText(step.weak)).toBeVisible();
      expect(screen.getByText(step.strong)).toBeVisible();
      expect(review(step)).toHaveValue('unreviewed');
    }
    fireEvent.change(review(model.steps[0]), { target: { value: 'needs-work' } });
    choose(model.cases[1].id);
    expect(screen.getByText(model.cases[1].prompt)).toBeVisible();
    expect(screen.queryByText('Open the partial guide')).not.toBeInTheDocument();
    expect(notes()).toHaveValue('');
    expect(review(model.steps[0])).toHaveValue('unreviewed');
    write('Assigned reviewer wins the first final decision; no reimbursement.');
    fireEvent.change(review(model.steps[0]), { target: { value: 'evidence-ready' } });
    choose(model.cases[0].id);
    expect(notes()).toHaveValue('Choose a quota; trace wrong-member rejection.');
    expect(review(model.steps[0])).toHaveValue('needs-work');
    choose(model.cases[1].id);
    expect(notes()).toHaveValue('Assigned reviewer wins the first final decision; no reimbursement.');
    expect(review(model.steps[0])).toHaveValue('evidence-ready');
    expect(screen.getByText(/reflection, not a score or mastery/)).toBeVisible();
  });

  it('exports both prompts, exact whitespace and manual descriptions through explicit selectable text', () => {
    boot();
    write('  loan policy\nline two  ');
    open('Weak and strong answers: manual self-assessment');
    fireEvent.change(review(model.steps[1]), { target: { value: 'needs-work' } });
    choose(model.cases[1].id);
    write('Expense evidence');
    expect(screen.getByText('Export practice notes', { selector: 'summary' }).closest('details').open).toBe(false);
    open('Export practice notes');
    const exported = screen.getByRole('textbox', { name: 'Selectable practice export' });
    expect(exported).toHaveAttribute('readonly');
    expect(exported.value).toContain('  loan policy\nline two  ');
    expect(exported.value).toContain('Expense evidence');
    for (const entry of model.cases) expect(exported.value).toContain(entry.title);
    expect(exported.value).toContain(model.steps[1].title + ': Needs another attempt');
    expect(exported.value).toContain('Not reviewed');
    act(() => exported.focus());
    expect(exported).toHaveFocus();
    expect(exported.selectionStart).toBe(0);
    expect(exported.selectionEnd).toBe(exported.value.length);
  });
});

describe('Bounded tab-session storage and recovery', () => {
  it('round-trips its own maximum escaped notes and every review after remount without hydration writes', () => {
    const view = boot();
    const escaped = '\u0001'.repeat(6000);
    for (const entry of model.cases) {
      choose(entry.id);
      write(escaped);
      const disclosure = screen.getByText('Weak and strong answers: manual self-assessment', { selector: 'summary' }).closest('details');
      if (!disclosure.open) open('Weak and strong answers: manual self-assessment');
      for (const step of model.steps) fireEvent.change(review(step), { target: { value: 'evidence-ready' } });
      expect(screen.getByText(/6000 \/ 6000 characters/)).toBeVisible();
    }
    const serialized = sessionStorage.getItem(KEY);
    expect(serialized.length).toBeGreaterThan(72000);
    view.unmount();
    const set = vi.spyOn(sessionStorage, 'setItem');
    boot();
    expect(set).not.toHaveBeenCalled();
    expect(notes()).toHaveValue(escaped);
    expect(screen.getByRole('combobox', { name: 'Practice prompt' })).toHaveValue(model.cases[1].id);
    open('Weak and strong answers: manual self-assessment');
    for (const step of model.steps) expect(review(step)).toHaveValue('evidence-ready');
    choose(model.cases[0].id);
    expect(notes()).toHaveValue(escaped);
    for (const step of model.steps) expect(review(step)).toHaveValue('evidence-ready');
    expect(set).toHaveBeenCalledTimes(1);
    expect(JSON.parse(sessionStorage.getItem(KEY)).cases[model.cases[1].id].notes).toBe(escaped);
  });

  it.each(['{broken JSON', JSON.stringify({ version: 44 }), 'x'.repeat(100000)])(
    'leaves an unreadable or oversized existing save intact until an explicit edit (%#)', raw => {
      sessionStorage.setItem(KEY, raw);
      const set = vi.spyOn(sessionStorage, 'setItem');
      boot();
      expect(notes()).toHaveValue('');
      expect(screen.getByRole('status')).toHaveTextContent('Saved practice could not be restored');
      expect(set).not.toHaveBeenCalled();
      expect(sessionStorage.getItem(KEY)).toBe(raw);
      write('Recoverable new notes');
      expect(set).toHaveBeenCalledTimes(1);
      expect(JSON.parse(sessionStorage.getItem(KEY)).cases[model.cases[0].id].notes).toBe('Recoverable new notes');
    },
  );

  it('ignores unknown IDs and invalid reviews, bounds restored notes, and preserves foreign storage', () => {
    const saved = savedDraft();
    saved.selected = 'unknown-case';
    saved.cases['unknown-case'] = { notes: 'foreign case', review: {} };
    saved.cases[model.cases[0].id] = { notes: 'a'.repeat(6001), review: {
      [model.steps[0].id]: 'needs-work', [model.steps[1].id]: 'mastered', 'unknown-step': 'evidence-ready',
    } };
    const raw = JSON.stringify(saved);
    sessionStorage.setItem(KEY, raw);
    sessionStorage.setItem('unrelated-tab-key', 'keep');
    localStorage.setItem('lld-lessons-v1', 'lesson sentinel');
    localStorage.setItem('lld-progress', 'module sentinel');
    const set = vi.spyOn(sessionStorage, 'setItem');
    boot();
    expect(set).not.toHaveBeenCalled();
    expect(notes().value).toHaveLength(6000);
    expect(screen.getByRole('combobox', { name: 'Practice prompt' })).toHaveValue(model.cases[0].id);
    open('Weak and strong answers: manual self-assessment');
    expect(review(model.steps[0])).toHaveValue('needs-work');
    expect(review(model.steps[1])).toHaveValue('unreviewed');
    expect(sessionStorage.getItem(KEY)).toBe(raw);
    write('b'.repeat(6001));
    expect(notes().value).toHaveLength(6000);
    expect(JSON.parse(sessionStorage.getItem(KEY)).cases[model.cases[0].id].notes).toHaveLength(6000);
    expect(sessionStorage.getItem('unrelated-tab-key')).toBe('keep');
    expect(localStorage.getItem('lld-lessons-v1')).toBe('lesson sentinel');
    expect(localStorage.getItem('lld-progress')).toBe('module sentinel');
    expect(set.mock.calls.every(([key]) => key === KEY)).toBe(true);
  });

  it('retains unsaved notes and export after write failure, and resumes saving on a later edit', () => {
    boot();
    const original = sessionStorage.setItem.bind(sessionStorage);
    const set = vi.spyOn(sessionStorage, 'setItem').mockImplementation(() => { throw new DOMException('Quota full', 'QuotaExceededError'); });
    write('Keep this unsaved explanation');
    expect(notes()).toHaveValue('Keep this unsaved explanation');
    expect(screen.getByRole('status')).toHaveTextContent('They remain on this page; export before leaving');
    choose(model.cases[1].id);
    write('Independent unsaved evidence');
    choose(model.cases[0].id);
    expect(notes()).toHaveValue('Keep this unsaved explanation');
    open('Export practice notes');
    const exported = screen.getByRole('textbox', { name: 'Selectable practice export' });
    expect(exported.value).toContain('Keep this unsaved explanation');
    expect(exported.value).toContain('Independent unsaved evidence');
    set.mockImplementation(original);
    write('Recovered storage');
    expect(screen.queryByText(/Notes could not be saved/)).not.toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem(KEY)).cases[model.cases[1].id].notes).toBe('Independent unsaved evidence');
  });

  it('keeps practice usable when reading and writing session storage are blocked', () => {
    vi.spyOn(sessionStorage, 'getItem').mockImplementation(() => { throw new DOMException('Denied', 'SecurityError'); });
    const set = vi.spyOn(sessionStorage, 'setItem').mockImplementation(() => { throw new DOMException('Denied', 'SecurityError'); });
    boot();
    expect(set).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('could not be restored');
    write('Still usable');
    open('Export practice notes');
    expect(screen.getByRole('textbox', { name: 'Selectable practice export' }).value).toContain('Still usable');
    expect(screen.getByText(/closing the tab usually loses them/)).toBeVisible();
  });
});

describe('Optional session timer', () => {
  let monotonic;
  beforeEach(() => {
    monotonic = 1000;
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    vi.spyOn(performance, 'now').mockImplementation(() => monotonic);
  });
  const tick = (elapsed, callbackDelay = 250) => {
    monotonic += elapsed;
    act(() => vi.advanceTimersByTime(callbackDelay));
  };

  it.each(['', '0', '-1', '1.5', '181', '1e2'])('rejects invalid whole-minute input %j and focuses its described error', value => {
    boot();
    enableTimer(value);
    fireEvent.click(button('Start timer'));
    const input = screen.getByRole('spinbutton', { name: 'Timebox in minutes' });
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', screen.getByRole('alert').id);
    expect(screen.getByRole('alert')).toHaveTextContent('whole number of minutes from 1 to 180');
    expect(timer()).toHaveTextContent('Not started');
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['1', '180'])('starts an explicitly requested %s-minute timebox and resets with predictable focus', value => {
    boot();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    enableTimer(value);
    expect(timer()).toHaveTextContent('Not started');
    expect(button('Pause timer')).toBeDisabled();
    expect(button('Resume timer')).toBeDisabled();
    fireEvent.click(button('Start timer'));
    expect(timer()).toHaveTextContent((value === '1' ? '01' : '180') + ':00');
    expect(timer()).toHaveAttribute('aria-live', 'off');
    expect(button('Start timer')).toBeDisabled();
    expect(screen.getByRole('spinbutton')).toBeDisabled();
    expect(button('Pause timer')).toHaveFocus();
    tick(3210);
    fireEvent.click(button('Reset timer'));
    expect(timer()).toHaveTextContent('Not started');
    expect(screen.getByRole('spinbutton')).toBeEnabled();
    expect(screen.getByRole('spinbutton')).toHaveFocus();
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.getByRole('spinbutton')).toHaveValue(Number(value));
  });

  it('uses true monotonic elapsed time after delayed ticks and calendar jumps; pause excludes time', () => {
    boot();
    enableTimer();
    fireEvent.click(button('Start timer'));
    act(() => vi.setSystemTime(new Date('2099-01-01')));
    tick(12345); // One delayed callback observes twelve seconds, not 250 ms.
    expect(timer()).toHaveTextContent('00:48');
    act(() => vi.setSystemTime(new Date('1970-01-01')));
    tick(7655);
    expect(timer()).toHaveTextContent('00:40');
    monotonic += 1500; // Pause samples elapsed between callbacks too.
    fireEvent.click(button('Pause timer'));
    expect(timer()).toHaveTextContent('00:39');
    expect(button('Resume timer')).toHaveFocus();
    expect(vi.getTimerCount()).toBe(0);
    tick(900000, 5000);
    expect(timer()).toHaveTextContent('00:39');
    fireEvent.click(button('Resume timer'));
    expect(button('Pause timer')).toHaveFocus();
    tick(10000);
    expect(timer()).toHaveTextContent('00:29');
  });

  it('keeps one global timer across prompts and expiry never edits, grades or submits notes', () => {
    const set = vi.spyOn(sessionStorage, 'setItem');
    boot();
    write('Keep rental answer');
    enableTimer();
    fireEvent.click(button('Start timer'));
    tick(20000);
    choose(model.cases[1].id);
    write('Keep expense answer');
    open('Weak and strong answers: manual self-assessment');
    fireEvent.change(review(model.steps[0]), { target: { value: 'needs-work' } });
    const beforeExpiry = sessionStorage.getItem(KEY);
    const writes = set.mock.calls.length;
    notes().focus();
    tick(90000);
    expect(notes()).toHaveFocus();
    expect(timer()).toHaveTextContent('00:00');
    expect(screen.getByText(/Timebox ended.*not been submitted/)).toBeVisible();
    expect(button('Start timer')).toBeDisabled();
    expect(button('Resume timer')).toBeDisabled();
    expect(button('Pause timer')).toBeDisabled();
    expect(button('Reset timer')).toBeEnabled();
    expect(vi.getTimerCount()).toBe(0);
    expect(notes()).toHaveValue('Keep expense answer');
    expect(review(model.steps[0])).toHaveValue('needs-work');
    expect(sessionStorage.getItem(KEY)).toBe(beforeExpiry);
    expect(set).toHaveBeenCalledTimes(writes);
    choose(model.cases[0].id);
    expect(notes()).toHaveValue('Keep rental answer');
    expect(timer()).toHaveTextContent('00:00');
    expect(screen.getByText(/including prompt changes/)).toBeVisible();
  });

  it('cleans up on disable and unmount; remount restores reasoning but never starts a timer', () => {
    const view = render(<StrictMode><InterviewPractice model={model} /></StrictMode>);
    write('Restore this reasoning');
    enableTimer();
    fireEvent.click(button('Start timer'));
    expect(vi.getTimerCount()).toBe(1);
    tick(10000);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Use optional timer' }));
    expect(vi.getTimerCount()).toBe(0);
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    enableTimer();
    expect(timer()).toHaveTextContent('Not started');
    fireEvent.click(button('Start timer'));
    expect(vi.getTimerCount()).toBe(1);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
    const samples = performance.now.mock.calls.length;
    tick(99999);
    expect(performance.now).toHaveBeenCalledTimes(samples);
    boot();
    expect(notes()).toHaveValue('Restore this reasoning');
    expect(screen.getByRole('checkbox', { name: 'Use optional timer' })).not.toBeChecked();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('moves focus from an expiring timer control to Reset without stealing it from reasoning', () => {
    boot();
    enableTimer();
    fireEvent.click(button('Start timer'));
    expect(button('Pause timer')).toHaveFocus();
    tick(60000);
    expect(timer()).toHaveTextContent('00:00');
    expect(button('Reset timer')).toHaveFocus();
  });

  it('finishes rather than resumes when Pause samples an already elapsed timebox', () => {
    boot();
    enableTimer();
    fireEvent.click(button('Start timer'));
    monotonic += 60000;
    fireEvent.click(button('Pause timer'));
    expect(timer()).toHaveTextContent('00:00');
    expect(button('Resume timer')).toBeDisabled();
    expect(button('Reset timer')).toHaveFocus();
    expect(vi.getTimerCount()).toBe(0);
  });
});
