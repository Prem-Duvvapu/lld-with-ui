import { useCallback, useEffect, useRef, useState } from 'react';
import { getDriverRequests } from './api';

const empty = { requests: [], loading: false, hasLoaded: false, error: '', connection: 'idle' };

// SSE carries invalidation markers only. REST remains the sole request-list source.
export function useDriverRequests(driverId) {
  const [snapshot, setSnapshot] = useState({ ...empty, driverId });
  // Reset state during selection render, so a returning driver also starts fresh.
  if (snapshot.driverId !== driverId) setSnapshot({ ...empty, driverId });
  const scope = useRef(null);

  useEffect(() => {
    if (!driverId) return;
    let active = true;
    let fetching = false;
    let queued = false;
    let source = null;
    let onRequestsChanged = null;
    let connection = 'connecting';
    const controller = new AbortController();
    const update = (patch) => {
      if (active) setSnapshot((previous) => ({ ...previous, ...patch, driverId }));
    };

    const refresh = async () => {
      if (!active) return;
      if (fetching) {
        queued = true;
        return;
      }
      fetching = true;
      update({ loading: true });
      try {
        const requests = await getDriverRequests(driverId, { signal: controller.signal });
        if (!Array.isArray(requests)) throw new Error('Invalid driver request response');
        update({ requests, hasLoaded: true, error: '' });
      } catch (error) {
        if (active) update({ error: error.message || 'Could not refresh driver requests' });
      } finally {
        fetching = false;
        if (active && queued) {
          queued = false;
          void refresh();
        } else {
          update({ loading: false });
        }
      }
    };

    const setConnection = (next) => {
      connection = next;
      update({ connection });
    };
    const disconnect = () => {
      if (!source) return;
      source.onopen = null;
      source.onerror = null;
      source.removeEventListener('requests-changed', onRequestsChanged);
      source.close();
      source = null;
      onRequestsChanged = null;
    };
    const connect = () => {
      disconnect();
      if (typeof EventSource === 'undefined') {
        setConnection('unsupported');
        return;
      }
      setConnection('connecting');
      try {
        const stream = new EventSource(`/api/uber/drivers/${encodeURIComponent(driverId)}/events`);
        source = stream;
        stream.onopen = () => {
          if (!active || source !== stream) return;
          setConnection('connected');
          void refresh(); // Includes every automatic EventSource re-open.
        };
        stream.onerror = () => {
          if (active && source === stream) setConnection('disconnected');
        };
        onRequestsChanged = () => {
          if (active && source === stream) void refresh();
        };
        stream.addEventListener('requests-changed', onRequestsChanged);
      } catch {
        setConnection('disconnected');
      }
    };
    const current = { driverId, refresh, retry: () => { connect(); void refresh(); } };
    scope.current = current;
    connect();
    void refresh();

    // Recovery reads only while the stream is unavailable and this tab is visible.
    // Browser EventSource owns automatic reconnects; Retry also replaces a closed stream.
    const timer = setInterval(() => {
      if (!document.hidden && connection !== 'connected') void refresh();
    }, 10000);
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      controller.abort();
      disconnect();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      if (scope.current === current) scope.current = null;
    };
  }, [driverId]);

  const refresh = useCallback(() => {
    if (driverId && scope.current?.driverId === driverId) return scope.current.refresh();
  }, [driverId]);
  const retry = useCallback(() => {
    if (driverId && scope.current?.driverId === driverId) scope.current.retry();
  }, [driverId]);

  // Mask the previous driver synchronously, before the new effect runs.
  const visible = driverId && snapshot.driverId === driverId
    ? snapshot
    : { ...empty, loading: Boolean(driverId), connection: driverId ? 'connecting' : 'idle' };
  return { ...visible, refresh, retry };
}
