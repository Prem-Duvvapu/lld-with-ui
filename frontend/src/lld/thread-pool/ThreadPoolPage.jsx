import { useEffect, useRef, useState } from 'react';
import LldPage from '../../components/LldPage';
import SimulationControls from '../../components/SimulationControls';
import { useSimulationPlayback } from '../../hooks/useSimulationPlayback';
import { usePolling } from '../../hooks/usePolling';
import { useThreadPoolWorkspace } from './useThreadPoolWorkspace';
import { simReset, simSubmit, simRelease, simShutdown, simGetSnapshot } from './api';
import './ThreadPool.css';

function Confirmation({ title, children, onCancel, onConfirm, busy }) {
  const dialog = useRef(null);
  const cancel = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const element = dialog.current;
    const fallback = element.closest('.tp-container')?.querySelector('h2');
    element.showModal(); cancel.current.focus();
    return () => { element.close(); if (opener?.isConnected && opener.matches('button, a[href], input, select, textarea, [tabindex]') && !opener.matches(':disabled')) opener.focus(); else if (fallback?.isConnected) fallback.focus(); };
  }, []);
  return <dialog ref={dialog} className="tp-confirm" aria-labelledby="tp-confirm-title" onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
    <h3 id="tp-confirm-title">{title}</h3><p>{children}</p>
    <div className="tp-actions"><button ref={cancel} type="button" disabled={busy} onClick={onCancel}>Cancel</button><button type="button" className="tp-danger" disabled={busy} onClick={onConfirm}>Confirm</button></div>
  </dialog>;
}

function AppTab({ model }) {
  const { activate, refresh } = model;
  useEffect(() => activate(), [activate]);
  usePolling(refresh, 2000, [refresh]);
  const blocked = Boolean(model.pending || model.uncertain);
  return <section className="tp-container" aria-label="Live thread pools">
    <h2 tabIndex={-1}>Live pools</h2>
    <p>Submit timed work, adjust worker limits, or gracefully shut down a live pool. Shutdown cannot be undone here; restarting the backend recreates its seeded pools.</p>
    <p>Workers includes idle threads, not a busy count. Finished attempts include executions that ended with an exception. This is not a success count.</p>
    <div className="tp-actions"><button type="button" disabled={model.loading} onClick={() => { void refresh().catch(() => {}); }}>{model.loading ? 'Refreshing…' : 'Refresh pools'}</button></div>
    {model.pools === null && model.loading && <p role="status">Loading pools…</p>}
    {model.readError && <div role="alert" className="tp-feedback tp-error"><p>{model.readError}</p><p>{model.pools ? 'Last confirmed snapshot retained; counters may be stale.' : 'Pool data is unavailable.'}</p><button type="button" disabled={model.loading} onClick={() => { void refresh().catch(() => {}); }}>Retry refresh</button></div>}
    {model.feedback && <p role={model.feedback.error ? 'alert' : 'status'} className={`tp-feedback ${model.feedback.error ? 'tp-error' : 'tp-success'}`}>{model.feedback.text}</p>}
    {model.pending && <p role="status">{model.pending.kind} request for {model.pending.poolId} in progress…</p>}
    {model.uncertain && <div role="alert" className="tp-feedback tp-error"><p>{model.uncertain.text} Writes are paused. Refresh pools, then explicitly decide whether to send another action.</p><p>A read shows current counters only. It cannot identify an earlier task or prove that an earlier request will not finish later. Leaving this tab stops browser waiting, not server work.</p><button type="button" disabled={model.loading} onClick={() => { void refresh().catch(() => {}); }}>Inspect current pools</button><button type="button" disabled={!model.uncertain.inspected || Boolean(model.pending)} onClick={model.allowWrites}>Allow another action</button></div>}
    {model.pools?.length === 0 && <p role="status">No pools are registered. The backend owns the pool directory.</p>}
    <div className="tp-pools">{model.pools?.map(pool => {
      const draft = { name: 'task', duration: '1500', core: String(pool.corePoolSize), max: String(pool.maxPoolSize), ...model.drafts[pool.poolId] };
      const field = (key, label, type = 'text') => <label>{label}<input type={type} value={draft[key]} inputMode={type === 'text' ? undefined : 'numeric'} onChange={event => model.update(pool.poolId, key, event.target.value)} /></label>;
      return <section key={pool.poolId} className="tp-card" aria-label={pool.poolId}>
        <h3>{pool.poolId}</h3><span className="tp-policy">{pool.rejectionPolicy.replaceAll('_', ' ')}</span>
        <dl>
          <div><dt>Workers</dt><dd>{pool.currentWorkerCount} (core {pool.corePoolSize} / max {pool.maxPoolSize})</dd></div>
          <div><dt>Queue</dt><dd>{pool.queueSize} / {pool.queueCapacity}</dd></div>
          <div><dt>Submitted / Finished attempts</dt><dd>{pool.submittedCount} / {pool.completedCount}</dd></div>
          <div><dt>Rejected / Caller-Run</dt><dd>{pool.rejectedCount} / {pool.callerRunCount}</dd></div>
          <div><dt>Status</dt><dd>{pool.terminated ? 'Terminated' : pool.shuttingDown ? 'Shutting Down' : 'Running'}</dd></div>
        </dl>
        {pool.shuttingDown && !pool.terminated && <p>Waiting for existing workers and queued work. Failed workers are not replaced automatically. There is no force-stop control here.</p>}
        <form noValidate aria-label={`Submit to ${pool.poolId}`} onSubmit={event => { event.preventDefault(); void model.submit(pool, draft); }}>
          <fieldset disabled={blocked || pool.shuttingDown}><legend>Timed task</legend>{field('name', 'Task name')}{field('duration', 'Duration (milliseconds)', 'number')}<button type="submit" disabled={blocked || pool.shuttingDown}>Submit Task</button></fieldset>
        </form>
        <form noValidate aria-label={`Resize ${pool.poolId}`} onSubmit={event => { event.preventDefault(); void model.resize(pool, draft); }}>
          <fieldset disabled={blocked || pool.shuttingDown}><legend>Worker limits</legend>{field('core', 'Core workers', 'number')}{field('max', 'Maximum workers', 'number')}<button type="submit" disabled={blocked || pool.shuttingDown}>Resize pool</button></fieldset>
        </form>
        <p>Resize changes limits for later submissions. Existing workers are not immediately removed or reclassified. Queue capacity and policy stay fixed.</p>
        <button type="button" className="tp-danger" disabled={blocked || pool.shuttingDown} onClick={() => model.setConfirmation(pool)}>Shutdown</button>
      </section>;
    })}</div>
    {model.confirmation && <Confirmation title={`Shutdown ${model.confirmation.poolId}?`} busy={Boolean(model.pending)} onCancel={() => model.setConfirmation(null)} onConfirm={() => { void model.shutdown(model.confirmation); }}>Stop accepting new tasks permanently for this pool. Existing work drains without interruption; a failed last worker can leave queued work pending. An already-running caller task is outside worker termination tracking.</Confirmation>}
  </section>;
}

const STEPS = [
  { title: 'Reset', detail: 'Stop and discard the previous sandbox, then create core=2, max=3, queue=1 with AbortPolicy.' },
  { title: 'Submit T1', detail: 'The first submission gets a dedicated core worker.' },
  { title: 'Submit T2', detail: 'The second submission gets the other core worker.' },
  { title: 'Submit T3', detail: 'Core workers exist and the queue has room. T3 queues behind the gated tasks.' },
  { title: 'Submit T4', detail: 'The queue is full and worker count is below max. A non-core worker starts.' },
  { title: 'Submit T5', detail: 'All capacity is occupied. AbortPolicy rejects T5; this is an expected outcome.' },
  { title: 'Release oldest submitted task', detail: 'Release T1 so its worker can take queued T3.' },
  { title: 'Shutdown', detail: 'Stop accepting work. Other gated tasks remain held until released or reset.' },
  { title: 'Summary', detail: 'Read the final snapshot. Graceful shutdown may still be waiting on the remaining gates.' },
];

function SimulationTab() {
  const lifecycle = useRef(null);
  const [confirm, setConfirm] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [inspectError, setInspectError] = useState('');
  const [observed, setObserved] = useState(null);
  const inspectLock = useRef(false);
  useEffect(() => {
    const controller = new AbortController(); lifecycle.current = controller;
    return () => controller.abort();
  }, []);
  const playback = useSimulationPlayback(STEPS.length, async index => {
    const options = { signal: lifecycle.current.signal };
    setObserved(null); setInspectError('');
    if (index === 0) return simReset(options);
    if (index <= 5) return simSubmit(index + 1, options);
    if (index === 6) return simRelease(index + 1, options);
    if (index === 7) return simShutdown(index + 1, options);
    return simGetSnapshot(options);
  });
  const inspect = async () => {
    if (inspectLock.current || playback.busy) return;
    inspectLock.current = true; setInspecting(true); setInspectError('');
    const signal = lifecycle.current.signal;
    try { const value = await simGetSnapshot({ signal }); if (!signal.aborted) setObserved(value); }
    catch (error) { if (!signal.aborted) setInspectError(error.message || 'Could not inspect sandbox.'); }
    finally { inspectLock.current = false; if (!signal.aborted) setInspecting(false); }
  };
  const snapshot = observed ?? playback.result;
  const stats = snapshot?.stats;
  const events = snapshot?.events ?? [];
  return <section className="tp-container" aria-label="Thread pool sandbox">
    <h2 tabIndex={-1}>Gated task simulation</h2>
    <p>Fixed core=2, max=3, queue=1 scenario. Configure live worker limits in App. These are real sandbox workers held on Java latches; playback speed does not change their execution time.</p>
    <p>Leaving the tab aborts browser requests and discards playback progress. It does not stop server workers. Reset stops the previous sandbox; App pools are separate.</p>
    <SimulationControls steps={STEPS} playback={{ ...playback, busy: playback.busy || inspecting,
      next: () => playback.completed === 0 ? setConfirm('start') : playback.next(),
      play: () => playback.completed === 0 ? setConfirm('play') : playback.play(),
      reset: () => { if (!inspectLock.current) { playback.pause(); setConfirm('reset'); } },
    }} validationMessage={inspecting || confirm ? 'Finish the current inspection or confirmation first.' : ''} />
    <button type="button" disabled={playback.busy || inspecting || playback.playing || confirm} onClick={() => { void inspect(); }}>{inspecting ? 'Inspecting…' : 'Inspect current sandbox'}</button>
    {inspectError && <p role="alert" className="tp-feedback tp-error">{inspectError} Last confirmed snapshot retained. Retry inspection.</p>}
    <p>Snapshots can change after capture. Workers includes idle threads, not a busy count. Finished attempts count normal and exceptional endings. Pool termination does not track a task already running on a submitting caller.</p>
    {stats ? <div className="tp-stage" aria-label="Last confirmed sandbox snapshot">
      <dl><div><dt>Workers</dt><dd>{stats.currentWorkerCount} / {stats.maxPoolSize}</dd></div><div><dt>Queue</dt><dd>{stats.queueSize} / {stats.queueCapacity}</dd></div><div><dt>Finished attempts</dt><dd>{stats.completedCount}</dd></div><div><dt>Rejected</dt><dd>{stats.rejectedCount}</dd></div><div><dt>Status</dt><dd>{stats.terminated ? 'Terminated' : stats.shuttingDown ? 'Shutting Down' : 'Running'}</dd></div></dl>
      <div className="tp-workers" aria-hidden="true">{Array.from({ length: stats.currentWorkerCount }, (_, i) => <span className="tp-worker" key={i}>⚙</span>)}</div>
      <p>Worker symbols show total registered workers. They do not identify individual threads, core ownership, or task activity.</p>
    </div> : <p>No snapshot yet. Start the guided flow or inspect the existing sandbox.</p>}
    {playback.done && <p role="status">Guided flow finished. Release remaining gates to let graceful shutdown complete, or reset to discard pending sandbox work.</p>}
    <button type="button" disabled={!playback.done || playback.busy || inspecting || confirm || Boolean(playback.error)} onClick={() => { setObserved(null); void playback.runAction(() => simRelease(10, { signal: lifecycle.current.signal })); }}>Release next sandbox gate</button>
    <h3>Sandbox event log</h3><p>Showing latest {Math.min(events.length, 50)} of {events.length} events. Display limit does not trim the server log.</p>
    <ol className="tp-log" aria-label="Latest sandbox events">{events.slice(-50).reverse().map(event => <li key={event.id} className={`tp-event tp-${event.status.toLowerCase()}`}>[{event.eventType}] {event.title} — {event.description}</li>)}</ol>
    {confirm && <Confirmation title="Reset sandbox?" busy={playback.busy} onCancel={() => setConfirm(false)} onConfirm={() => { const mode = confirm; setConfirm(false); setObserved(null); void playback.reset().then(() => { if (mode === 'play') playback.play(); }); }}>Interrupt and stop the previous sandbox workers and discard queued work and its event log. Live App pools are unaffected.</Confirmation>}
  </section>;
}

export default function ThreadPoolPage() {
  const model = useThreadPoolWorkspace();
  return <div className="tp-page"><LldPage module="thread-pool" title="Thread Pool" icon="🧵" tabs={['app', 'simulation', 'diagram', 'sequence', 'design']}>
    {activeTab => <>{activeTab === 'app' && <AppTab model={model} />}{activeTab === 'simulation' && <SimulationTab />}</>}
  </LldPage></div>;
}
