import { useCallback, useRef, useState } from 'react';
import { listPools, resizePool, shutdownPool, submitTask } from './api';

export function useThreadPoolWorkspace() {
  const [pools, setPools] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(false);
  const [readError, setReadError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(null);
  const [uncertain, setUncertain] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const scope = useRef(null);
  const reading = useRef(null);
  const writing = useRef(null);
  const unknown = useRef(null);
  const activate = useCallback(() => {
    const controller = new AbortController();
    scope.current = controller;
    setPending(null);
    setUncertain(unknown.current);
    return () => {
      controller.abort();
      if (writing.current?.signal === controller.signal && !writing.current.confirmed) {
        unknown.current = { text: `${writing.current.kind} response was interrupted. The server may still finish it.`, inspected: false };
      }
      setConfirmation(null);
    };
  }, []);
  const refresh = useCallback(() => {
    const signal = scope.current?.signal;
    if (!signal || signal.aborted) return Promise.resolve();
    if (reading.current?.signal === signal) return reading.current.promise;
    setLoading(true);
    const promise = listPools({ signal }).then(data => {
      if (signal.aborted) return;
      if (!Array.isArray(data)) throw new Error('Unexpected pool list. Retry refresh.');
      setPools(data); setReadError('');
      if (unknown.current) {
        unknown.current = { ...unknown.current, inspected: true };
        setUncertain(unknown.current);
      }
    }).catch(error => {
      if (!signal.aborted) setReadError(error.message || 'Could not refresh pools.');
      throw error;
    }).finally(() => {
      if (reading.current?.promise === promise) reading.current = null;
      if (!signal.aborted) setLoading(false);
    });
    reading.current = { signal, promise };
    return promise;
  }, []);
  const update = (poolId, field, value) => setDrafts(old => ({ ...old, [poolId]: { ...old[poolId], [field]: value } }));
  const run = async (pool, kind, operation) => {
    const signal = scope.current?.signal;
    if (!signal || signal.aborted || writing.current?.signal === signal || unknown.current) return;
    const request = { signal, kind };
    writing.current = request;
    setPending({ poolId: pool.poolId, kind }); setFeedback(null);
    try {
      const result = await operation({ signal });
      if (signal.aborted) return;
      request.confirmed = true;
      setConfirmation(null);
      setFeedback({ error: false, text: kind === 'Submit' ? `${pool.poolId}: ${result.taskName} → ${result.outcome.replaceAll('_', ' ')}${result.evictedTaskId ? `; evicted ${result.evictedTaskId}` : ''}. Acceptance is admission, not task success.` : `${kind} acknowledged for ${pool.poolId}.` });
      // Start a fresh read after the write; a pre-write poll may carry older counters.
      await reading.current?.promise.catch(() => {});
      if (!signal.aborted) await refresh().catch(() => {});
    } catch (error) {
      if (!signal.aborted) {
        setConfirmation(null);
        setFeedback({ error: true, text: error.message || `${kind} failed.` });
        if (!error.status || error.status >= 500) {
          unknown.current = { text: `${kind} outcome is unknown. The server may still finish it.`, inspected: false };
          setUncertain(unknown.current);
        }
      }
    } finally {
      if (writing.current === request) writing.current = null;
      if (!signal.aborted) setPending(null);
    }
  };
  const submit = (pool, draft) => {
    const duration = Number(draft.duration);
    if (!draft.name.trim() || !/^\d+$/.test(draft.duration) || !Number.isSafeInteger(duration)) {
      setFeedback({ error: true, text: 'Enter a task name and a nonnegative whole duration in milliseconds.' }); return;
    }
    return run(pool, 'Submit', options => submitTask(pool.poolId, draft.name, duration, options));
  };
  const resize = (pool, draft) => {
    const core = Number(draft.core), max = Number(draft.max);
    if (!/^\d+$/.test(draft.core) || !/^\d+$/.test(draft.max) || !Number.isSafeInteger(core) || !Number.isSafeInteger(max) || max < 1 || max < core || max > 2147483647) {
      setFeedback({ error: true, text: 'Use whole sizes with 0 ≤ core ≤ max and max between 1 and 2147483647.' }); return;
    }
    return run(pool, 'Resize', options => resizePool(pool.poolId, core, max, options));
  };
  return { pools, drafts, update, loading, readError, feedback, pending, uncertain, confirmation, setConfirmation,
    activate, refresh, submit, resize,
    shutdown: pool => run(pool, 'Shutdown', options => shutdownPool(pool.poolId, options)),
    allowWrites: () => { if (unknown.current?.inspected) { unknown.current = null; setUncertain(null); } },
  };
}
