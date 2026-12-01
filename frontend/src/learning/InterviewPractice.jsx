import { useEffect, useRef, useState } from 'react';
import './interview-practice/InterviewPractice.css';

const STORAGE_KEY = 'lld-interview-practice-v1';
const NOTE_LIMIT = 6000;
const REVIEW_VALUES = ['unreviewed', 'needs-work', 'evidence-ready'];
const REVIEW_LABELS = { unreviewed: 'Not reviewed', 'needs-work': 'Needs another attempt', 'evidence-ready': 'Explained with evidence' };

function emptyDraft(model) {
  return { version: 1, selected: model.cases[0].id,
    cases: Object.fromEntries(model.cases.map(entry => [entry.id, { notes: '', review: {} }])) };
}
function readDraft(model) {
  const fallback = emptyDraft(model);
  try {
    const text = sessionStorage.getItem(STORAGE_KEY);
    if (!text || text.length > 30000) return fallback;
    const saved = JSON.parse(text);
    if (saved?.version !== 1) return fallback;
    if (model.cases.some(entry => entry.id === saved.selected)) fallback.selected = saved.selected;
    for (const entry of model.cases) {
      const value = saved.cases?.[entry.id];
      if (typeof value?.notes === 'string') fallback.cases[entry.id].notes = value.notes.slice(0, NOTE_LIMIT);
      for (const step of model.steps)
        if (REVIEW_VALUES.includes(value?.review?.[step.id])) fallback.cases[entry.id].review[step.id] = value.review[step.id];
    }
  } catch { /* An unavailable or damaged save must not prevent practice. */ }
  return fallback;
}
function timeText(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}
function sample(clock) {
  return Math.min(clock.limit, clock.accumulated + (clock.started === null ? 0 : Math.max(0, performance.now() - clock.started)));
}

export default function InterviewPractice({ model }) {
  const [draft, setDraft] = useState(() => readDraft(model));
  const draftRef = useRef(draft);
  const [saveNotice, setSaveNotice] = useState('');
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [minutes, setMinutes] = useState('40');
  const [timerError, setTimerError] = useState('');
  const durationInput = useRef(null);
  const [phase, setPhase] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [limit, setLimit] = useState(40 * 60000);
  const clock = useRef({ started: null, accumulated: 0, limit: 40 * 60000 });
  const selected = model.cases.find(entry => entry.id === draft.selected) || model.cases[0];
  const current = draft.cases[selected.id];

  function save(next) {
    draftRef.current = next;
    setDraft(next);
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setSaveNotice(''); }
    catch { setSaveNotice('Notes could not be saved in this tab. They remain on this page; export before leaving.'); }
  }
  function editCase(patch) {
    const previous = draftRef.current;
    save({ ...previous, cases: { ...previous.cases, [selected.id]: { ...previous.cases[selected.id], ...patch } } });
  }
  function resetTimer() {
    clock.current = { started: null, accumulated: 0, limit: 40 * 60000 };
    setPhase('idle'); setElapsed(0); setTimerError('');
  }
  function start() {
    const duration = Number(minutes);
    if (!/^\d+$/.test(minutes) || !Number.isSafeInteger(duration) || duration < 1 || duration > 180) {
      setTimerError('Choose a whole number of minutes from 1 to 180.');
      durationInput.current?.focus();
      return;
    }
    clock.current = { started: performance.now(), accumulated: 0, limit: duration * 60000 };
    setLimit(duration * 60000); setElapsed(0); setTimerError(''); setPhase('running');
  }
  function pause() {
    const value = sample(clock.current);
    clock.current = { ...clock.current, started: null, accumulated: value };
    setElapsed(value); setPhase(value >= clock.current.limit ? 'finished' : 'paused');
  }
  function resume() {
    clock.current.started = performance.now();
    setPhase('running');
  }
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const interval = window.setInterval(() => {
      if (clock.current.started === null) return;
      const value = sample(clock.current);
      setElapsed(value);
      if (value >= clock.current.limit) {
        clock.current = { ...clock.current, started: null, accumulated: value };
        setPhase('finished');
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [phase]);

  const exportText = model.cases.map(entry => {
    const value = draft.cases[entry.id];
    return [entry.title, 'Notes:', value.notes || '(no notes)', 'Manual self-assessment:',
      ...model.steps.map(step => `${step.title}: ${REVIEW_LABELS[value.review[step.id] || 'unreviewed']}`)].join('\n');
  }).join('\n\n');

  return (
    <section className="interview-practice" aria-labelledby="interview-practice-title">
      <h2 id="interview-practice-title">{model.title}</h2>
      <p>Choose a prompt, explain your decisions, then compare your evidence with the examples. Nothing is graded or submitted.</p>
      <label>Practice prompt
        <select value={selected.id} onChange={event => save({ ...draftRef.current, selected: event.target.value })}>
          {model.cases.map(entry => <option key={entry.id} value={entry.id}>{entry.title}</option>)}
        </select>
      </label>
      <h3>{selected.title}</h3>
      <p>{selected.prompt}</p>
      {selected.guide.length > 0 && <details><summary>Open the partial guide</summary>
        <ul>{selected.guide.map(point => <li key={point}>{point}</li>)}</ul>
      </details>}
      <details><summary>Acceptance checks for this mock</summary>
        <ul>{selected.acceptance.map(point => <li key={point}>{point}</li>)}</ul>
      </details>
      <div className="interview-timer">
        <label><input type="checkbox" checked={timerEnabled} onChange={event => { resetTimer(); setTimerEnabled(event.target.checked); }} /> Use optional timer</label>
        {timerEnabled && <>
          <p>The timer covers this practice session, including prompt changes. Reset it before choosing a new duration. Background updates may be delayed; check the display when you return.</p>
          <label>Timebox in minutes
            <input ref={durationInput} type="number" min="1" max="180" step="1" value={minutes}
              disabled={phase !== 'idle'} aria-invalid={Boolean(timerError)} aria-describedby={timerError ? 'interview-timer-error' : undefined}
              onChange={event => setMinutes(event.target.value)} />
          </label>
          {timerError && <p id="interview-timer-error" role="alert">{timerError}</p>}
          <p>Time remaining: <span role="timer" aria-label="Time remaining" aria-live="off">
            {phase === 'idle' ? 'Not started' : timeText(limit - elapsed)}
          </span></p>
          <div className="interview-controls">
            <button type="button" disabled={phase !== 'idle'} onClick={start}>Start timer</button>
            <button type="button" disabled={phase !== 'running'} onClick={pause}>Pause timer</button>
            <button type="button" disabled={phase !== 'paused'} onClick={resume}>Resume timer</button>
            <button type="button" onClick={resetTimer}>Reset timer</button>
          </div>
          <p role="status">{phase === 'finished' ? 'Timebox ended. Continue at your own pace or reset; your answer has not been submitted.' : phase === 'running' ? 'Timer running.' : phase === 'paused' ? 'Timer paused.' : 'Timer ready.'}</p>
        </>}
      </div>
      <label>Your mock reasoning
        <textarea rows={8} maxLength={NOTE_LIMIT} value={current.notes}
          onChange={event => editCase({ notes: event.target.value.slice(0, NOTE_LIMIT) })} />
      </label>
      <p>{current.notes.length} / {NOTE_LIMIT} characters. These notes are separate from lesson review notes.</p>
      <p>Notes stay in this tab through reload when saving is available. The timer resets when you leave or reload. Browsers may restore tab notes; export to keep a copy.</p>
      {saveNotice && <p role="status">{saveNotice}</p>}
      <details><summary>Weak and strong answers: manual self-assessment</summary>
        <p>Choose a description for each step after checking your own explanation. These choices record reflection, not a score or mastery.</p>
        <ol>{model.steps.map(step => <li key={step.id}>
          <h4>{step.title}</h4><p>{step.prompt}</p>
          <p><strong>Weak answer:</strong> {step.weak}</p>
          <p><strong>Stronger answer:</strong> {step.strong}</p>
          <label>{step.title} self-assessment
            <select value={current.review[step.id] || 'unreviewed'} onChange={event => editCase({
              review: { ...draftRef.current.cases[selected.id].review, [step.id]: event.target.value },
            })}>
              {REVIEW_VALUES.map(value => <option key={value} value={value}>{REVIEW_LABELS[value]}</option>)}
            </select>
          </label>
        </li>)}</ol>
      </details>
      <details><summary>Export practice notes</summary>
        <p>Select and copy your notes and manual reflections to keep a separate copy.</p>
        <label>Selectable practice export<textarea readOnly rows={10} value={exportText} onFocus={event => event.target.select()} /></label>
      </details>
    </section>
  );
}
