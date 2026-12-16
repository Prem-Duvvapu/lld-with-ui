import { useCallback, useEffect, useRef, useState } from 'react';
import LldPage from '../../components/LldPage';
import * as api from './api';
import { useNotificationRead } from './useNotificationRead';
import './Notification.css';

const TYPES = ['OTP', 'TRANSACTIONAL', 'PROMOTIONAL', 'ALERT'];
const CHANNELS = ['EMAIL', 'SMS', 'PUSH', 'WHATSAPP'];
const INITIAL = { recipientId: '', type: 'TRANSACTIONAL', channel: 'EMAIL', message: '', key: '', priority: '' };
const uncertain = error => !error.status || error.status >= 500 || error.status === 408;

function useActionScope() {
  const scope = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    scope.current = controller;
    return () => controller.abort();
  }, []);
  return scope;
}

function Status({ value }) {
  const tone = ({ SENT: 'success', FAILED: 'danger', PENDING: 'warning', RETRYING: 'warning' })[value] || 'info';
  return <span className={`nt-status nt-${tone}`}>{value}</span>;
}

function History({ notifications, recipients }) {
  // Anchor a browsed page to its first ID so incoming rows do not shift it.
  const [anchor, setAnchor] = useState(null);
  const ordered = [...notifications].sort((a, b) => b.id - a.id);
  const pages = Math.max(1, Math.ceil(ordered.length / 25));
  const found = anchor === null ? 0 : ordered.findIndex(n => n.id === anchor);
  const start = Math.max(0, found);
  const current = Math.floor(start / 25) + 1;
  const move = offset => {
    const next = Math.max(0, start + offset);
    setAnchor(next === 0 ? null : ordered[next]?.id ?? null);
  };
  return <section aria-label="Notification history">
    <h3>Notification history</h3>
    <p>{ordered.length} notifications · newest ID first · 25 per page</p>
    {ordered.length === 0 ? <p>No notifications yet.</p> : <>
      <div className="nt-table-scroll" role="region" aria-label="Notification history table, scroll horizontally" tabIndex={0}>
        <table><caption>Recorded simulated delivery status</caption><thead><tr><th scope="col">Recipient</th><th scope="col">Type / priority</th><th scope="col">Channel</th><th scope="col">Status</th><th scope="col">Details</th></tr></thead>
          <tbody>{ordered.slice(start, start + 25).map(n => <tr key={n.id}>
            <td>{recipients[n.recipientId] || n.recipientId}</td><td>{n.type} / {n.priority}</td><td>{n.channel}</td>
            <td><Status value={n.status} /></td><td><details><summary>Notification #{n.id}</summary><dl>
              <dt>ID</dt><dd>{n.id}</dd><dt>Attempts</dt><dd>{n.attemptCount}</dd>
              <dt>Last error</dt><dd>{n.lastError ?? 'None'}</dd><dt>Idempotency key</dt><dd>{n.idempotencyKey ?? 'None'}</dd>
              <dt>Template data</dt><dd><pre>{JSON.stringify(n.templateData, null, 2)}</pre></dd>
              <dt>Created (server IST)</dt><dd>{n.createdAt ?? 'Not recorded'}</dd><dt>Last attempt (server IST)</dt><dd>{n.lastAttemptAt ?? 'None'}</dd>
            </dl></details></td>
          </tr>)}</tbody>
        </table>
      </div>
      <nav className="nt-actions" aria-label="History pages">
        <button type="button" disabled={start === 0} onClick={() => move(-25)}>Previous page</button>
        <span>Page {current} of {pages}</span>
        <button type="button" disabled={start + 25 >= ordered.length} onClick={() => move(25)}>Next page</button>
      </nav>
    </>}
  </section>;
}

function PreferencePair({ userId, type, channel, stored, refresh, onPending }) {
  const [optedIn, setOptedIn] = useState(stored?.optedIn ?? true);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const lock = useRef(false);
  const scope = useActionScope();
  const save = async event => {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true; setPending(true); onPending(true); setFeedback(null);
    const signal = scope.current.signal;
    try {
      await api.setPreference(userId, type, channel, optedIn, { signal });
      if (!signal.aborted) { setFeedback({ text: 'Preference saved.' }); void refresh(); }
    } catch (error) {
      if (!signal.aborted) setFeedback({ error: true, text: `${error.message || 'Save failed.'} Choice retained; retry saves this same preference value.` });
    } finally {
      lock.current = false;
      if (!signal.aborted) { setPending(false); onPending(false); }
    }
  };
  return <form aria-label="Save preference" onSubmit={save}>
    <fieldset disabled={pending}><legend>Delivery preference</legend>
      <label className="nt-check"><input type="checkbox" checked={optedIn} onChange={event => setOptedIn(event.target.checked)} />Opted in</label>
      <button type="submit">{pending ? 'Saving preference…' : feedback?.error ? 'Retry save preference' : 'Save preference'}</button>
    </fieldset>
    {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
  </form>;
}

function Preferences({ recipients }) {
  const [selection, setSelection] = useState({ userId: '', type: 'PROMOTIONAL', channel: 'SMS' });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const read = useCallback(options => selection.userId ? api.getPreferences(selection.userId, options) : Promise.resolve(null), [selection.userId]);
  const model = useNotificationRead(read);
  const change = (key, value) => { setEditing(false); setSelection(previous => ({ ...previous, [key]: value })); };
  const stored = model.data?.find(p => p.type === selection.type && p.channel === selection.channel);
  return <section aria-label="Recipient preferences"><h3>Recipient preferences</h3>
    <p>An unstored type/channel pair defaults to opted in. Changes apply to future sends.</p>
    <fieldset disabled={saving}><legend>Select preference pair</legend><div className="nt-fields">
      <label>Preference recipient<select value={selection.userId} onChange={event => change('userId', event.target.value)}><option value="">Choose recipient</option>{Object.entries(recipients).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>Preference type<select value={selection.type} onChange={event => change('type', event.target.value)}>{TYPES.map(type => <option key={type}>{type}</option>)}</select></label>
      <label>Preference channel<select value={selection.channel} onChange={event => change('channel', event.target.value)}>{CHANNELS.map(channel => <option key={channel}>{channel}</option>)}</select></label>
    </div></fieldset>
    {selection.userId && <div key={selection.userId}>
      {model.loading && <p role="status">Loading preferences…</p>}
      {model.error && <div role="alert"><p>{model.error} {model.data ? 'Last confirmed preferences retained.' : 'Preferences unavailable.'}</p><button type="button" disabled={model.loading} onClick={() => { void model.refresh(); }}>Retry preferences</button></div>}
      {model.data && !editing && <button type="button" disabled={model.loading} onClick={() => setEditing(true)}>Edit selected preference</button>}
      {model.data && editing && <PreferencePair key={`${selection.userId}-${selection.type}-${selection.channel}`} userId={selection.userId} type={selection.type} channel={selection.channel} stored={stored} refresh={model.refresh} onPending={setSaving} />}
    </div>}
  </section>;
}

const readLive = options => Promise.all([api.getAll(undefined, options), api.getRecipients(options)]);
function AppTab({ draft, setDraft, attempt, setAttempt }) {
  const model = useNotificationRead(readLive, 5000);
  const scope = useActionScope();
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [inspected, setInspected] = useState(false);
  const notifications = model.data?.[0] ?? [];
  const recipients = model.data?.[1] ?? {};
  const submit = async (event, retry = false) => {
    event?.preventDefault();
    if (lock.current || (attempt && !retry) || (retry && !inspected)) return;
    if (!retry && !event.currentTarget.checkValidity()) return;
    const payload = retry ? attempt.payload : {
      recipientId: Number(draft.recipientId), type: draft.type, channel: draft.channel,
      templateData: { message: draft.message }, idempotencyKey: draft.key.trim() ? draft.key : null, priority: draft.priority || null,
    };
    lock.current = true; setPending(true); setFeedback(null); setInspected(false);
    // Retain the exact payload across tab departure: cancellation does not undo a send.
    setAttempt({ payload });
    const signal = scope.current.signal;
    try {
      const result = await api.send(payload.recipientId, payload.type, payload.channel, payload.templateData, payload.idempotencyKey, payload.priority, { signal });
      if (!signal.aborted) {
        setAttempt(null);
        setFeedback({ text: `Notification #${result.id} recorded. Status: ${result.status}. Use a new key for a different payload.` });
        void model.refresh();
      }
    } catch (error) {
      if (!signal.aborted) {
        if (!uncertain(error)) setAttempt(null);
        setFeedback({ error: true, text: error.message || 'Send failed.' });
      }
    } finally {
      lock.current = false;
      if (!signal.aborted) setPending(false);
    }
  };
  const inspect = async () => { if (await model.refresh()) setInspected(true); };
  const update = (key, value) => setDraft(previous => ({ ...previous, [key]: value }));
  return <section className="nt-container" aria-label="Live notifications"><h2>Send and inspect notifications</h2>
    <p>Channels simulate delivery. SENT records a simulated channel result; no email, SMS, push or WhatsApp message is sent externally.</p>
    {model.data === null && model.loading && <p role="status">Loading recipients and history…</p>}
    {model.error && <div role="alert" className="nt-feedback nt-danger"><p>{model.error} {model.data ? 'Last confirmed recipients and history retained; they may be stale.' : 'Recipients and history unavailable.'}</p><button type="button" disabled={model.loading} onClick={() => { void model.refresh(); }}>Retry loading notifications</button></div>}
    <button type="button" disabled={model.loading} onClick={() => { void model.refresh(); }}>{model.loading ? 'Refreshing…' : 'Refresh history'}</button>
    {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`nt-feedback nt-${feedback.error ? 'danger' : 'success'}`}>{feedback.text}</p>}
    {pending && <p role="status">Sending request…</p>}
    {attempt && !pending && <div role="alert" className="nt-feedback nt-warning">
      <p>Send outcome is uncertain. The exact draft and key are retained. Browser cancellation does not cancel server work.</p>
      {attempt.payload.idempotencyKey ? <button type="button" disabled={!inspected || model.loading} onClick={event => { void submit(event, true); }}>Retry exact send with same key</button> : <p>No idempotency key was supplied. Another send could create a duplicate.</p>}
      <button type="button" disabled={model.loading} onClick={() => { void inspect(); }}>Sync history before deciding</button>
      <p>A read cannot prove that an earlier request will not finish later.</p>
      <button type="button" disabled={!inspected} onClick={() => { setAttempt(null); setInspected(false); }}>Allow a new request after inspection</button>
    </div>}
    <form aria-label="Send notification" onSubmit={event => { void submit(event); }}>
      <fieldset disabled={pending || Boolean(attempt) || !model.data}><legend>Notification request</legend>
        <div className="nt-fields">
          <label>Recipient<select required value={draft.recipientId} onChange={event => update('recipientId', event.target.value)}><option value="">Choose recipient</option>{Object.entries(recipients).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label>Notification type<select value={draft.type} onChange={event => update('type', event.target.value)}>{TYPES.map(type => <option key={type}>{type}</option>)}</select></label>
          <label>Channel<select value={draft.channel} onChange={event => update('channel', event.target.value)}>{CHANNELS.map(channel => <option key={channel}>{channel}</option>)}</select></label>
          <label>Priority override<select value={draft.priority} onChange={event => update('priority', event.target.value)}><option value="">Type default</option>{['HIGH', 'MEDIUM', 'LOW'].map(priority => <option key={priority}>{priority}</option>)}</select></label>
          <label>Idempotency key (optional)<input value={draft.key} onChange={event => update('key', event.target.value)} /></label>
          <label>Message<textarea value={draft.message} onChange={event => update('message', event.target.value)} /></label>
        </div>
        <p>Reuse an exact key only for the same payload. A key prevents duplicate dispatch for matching requests; it does not guarantee delivery.</p>
        <button type="submit">Send notification</button>
      </fieldset>
    </form>
    <Preferences recipients={recipients} />
    {model.data && <History notifications={notifications} recipients={recipients} />}
  </section>;
}

const STEPS = [
  ['Reset', 'Reset the isolated sandbox and its transcript.'],
  ['Send OTP', 'Request a HIGH-priority OTP over EMAIL.'],
  ['Promo to opted-out user', 'Send PROMOTIONAL/SMS to the opted-out pair.'],
  ['Forced failure', 'Attempt the sandbox PUSH channel, which always fails.'],
  ['Retry outcome', 'Ask the backend to run the remaining retries.'],
  ['Duplicate idempotency key', 'Send the same key and payload twice.'],
  ['Concurrent race', 'Race two backend callers using the same key.'],
  ['Final snapshot', 'Read the current snapshot without sending anything.'],
];
const ACTIONS = [api.simReset, api.simSendOtp, api.simSendPromoToOptedOutUser, api.simSendWithForcedFailure, api.simRetryOutcome, api.simSendDuplicate, api.simConcurrentDuplicateRace];

function SimulationTab() {
  const scope = useActionScope();
  const lock = useRef(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [recovery, setRecovery] = useState(null);
  const [synced, setSynced] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const run = async (mode = 'step') => {
    if (lock.current || (mode === 'step' && (done || recovery)) || (mode === 'retry' && (!recovery || !synced))) return;
    lock.current = true; setPending(true); setError('');
    const signal = scope.current.signal;
    const target = mode === 'reset' ? 0 : mode === 'retry' ? recovery.target : step;
    let actionConfirmed = mode === 'retry' && recovery.actionConfirmed;
    try {
      if (mode !== 'sync' && !actionConfirmed && target < ACTIONS.length) {
        const result = target === 0 ? await ACTIONS[0]({ signal }) : await ACTIONS[target](target, { signal });
        if (signal.aborted) return;
        actionConfirmed = true;
        setTranscript(previous => mode === 'reset' || target === 0 ? [{ title: STEPS[target][0], result }] : [...previous, { title: STEPS[target][0], result }]);
      }
      const value = await api.simGetSnapshot({ signal });
      if (signal.aborted) return;
      setSnapshot(value);
      if (mode === 'sync') { setSynced(true); }
      else {
        setRecovery(null); setSynced(false);
        setStep(Math.min(target + 1, STEPS.length - 1)); setDone(target === STEPS.length - 1);
      }
    } catch (failure) {
      if (!signal.aborted) {
        setError(failure.message || 'Simulation request failed.');
        if (mode !== 'sync') { setRecovery({ target, actionConfirmed, readOnly: target === 7 }); setSynced(false); }
      }
    } finally {
      lock.current = false;
      if (!signal.aborted) setPending(false);
    }
  };
  const events = snapshot?.events ?? [];
  return <section className="nt-container" aria-label="Notification sandbox"><h2>Notification sandbox</h2>
    <p>Channels simulate delivery. The isolated Java sandbox owns the outcomes; this screen records its responses.</p>
    <p>Leaving this tab aborts browser waiting and clears local playback. Server work can continue. Inspect the current sandbox or explicitly reset before a new run.</p>
    <p>Step {step + 1} of {STEPS.length}: <strong>{STEPS[step][0]}</strong> — {STEPS[step][1]}</p>
    {pending && <p role="status">Sandbox request in progress…</p>}
    {error && <p role="alert" className="nt-feedback nt-danger">{error} Last confirmed snapshot and transcript retained.</p>}
    <div className="nt-actions">
      <button type="button" disabled={pending || done || Boolean(recovery)} onClick={() => { void run(); }}>{step === 0 ? 'Start simulation (reset sandbox)' : step === 7 ? 'Read final snapshot' : 'Run next step'}</button>
      <button type="button" disabled={pending} onClick={() => { void run('sync'); }}>Sync current sandbox</button>
      <button type="button" disabled={pending} onClick={() => { void run('reset'); }}>Restart and reset sandbox</button>
    </div>
    {recovery && <div role="alert" className="nt-feedback nt-warning">
      <p>{recovery.readOnly ? 'Final snapshot read failed.' : recovery.actionConfirmed ? 'Action response received, but the snapshot read failed.' : 'Action outcome is uncertain.'} Sync before deciding; no action is automatically resubmitted.</p>
      <p>A read cannot prove that an earlier request will not finish later. A manual retry can repeat server work, especially reset or race telemetry. Reset explicitly to restart, or acknowledge the inspected state and skip this action.</p>
      <button type="button" disabled={pending || !synced} onClick={() => { void run('retry'); }}>{recovery.actionConfirmed || recovery.readOnly ? 'Retry snapshot read after sync' : 'Retry this action after sync'}</button>
      <button type="button" disabled={pending || !synced} onClick={() => { setStep(Math.min(recovery.target + 1, 7)); setDone(recovery.target === 7); setRecovery(null); setError(''); }}>Continue after inspection without resending</button>
    </div>}
    {done && <p role="status">Final snapshot read. Guided flow complete.</p>}
    {snapshot ? <section aria-label="Last confirmed sandbox snapshot"><h3>Last confirmed sandbox snapshot</h3>
      <p>Recipient: {snapshot.recipient?.name} (#{snapshot.recipient?.id})</p>
      <History notifications={snapshot.notifications ?? []} recipients={snapshot.recipient ? { [snapshot.recipient.id]: snapshot.recipient.name } : {}} />
    </section> : <p>No snapshot yet. Sync reads the existing sandbox without changing it.</p>}
    <h3>Action response transcript</h3>
    <ol className="nt-transcript">{transcript.map((entry, index) => <li key={index}><details><summary>{entry.title} response</summary><pre>{JSON.stringify(entry.result, null, 2)}</pre></details></li>)}</ol>
    <h3>Sandbox events</h3><p>Showing latest {Math.min(events.length, 50)} of {events.length} events. The display limit does not trim the server log.</p>
    <ol className="nt-events" aria-label="Latest sandbox events">{events.slice(-50).reverse().map(event => <li key={event.id}><strong>{event.eventType}: {event.title}</strong> — {event.description}<details><summary>Event {event.id} details</summary><pre>{JSON.stringify(event.details, null, 2)}</pre></details></li>)}</ol>
  </section>;
}

export default function NotificationPage() {
  const [draft, setDraft] = useState(INITIAL);
  const [attempt, setAttempt] = useState(null);
  return <div className="nt-page"><LldPage module="notification" title="Notification System" icon="🔔" tabs={['app', 'simulation', 'diagram', 'sequence', 'design']}>
    {activeTab => <>{activeTab === 'app' && <AppTab draft={draft} setDraft={setDraft} attempt={attempt} setAttempt={setAttempt} />}{activeTab === 'simulation' && <SimulationTab />}</>}
  </LldPage></div>;
}
