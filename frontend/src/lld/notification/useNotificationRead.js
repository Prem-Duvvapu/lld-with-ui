import { useCallback, useEffect, useRef, useState } from 'react';

// One read at a time; each activation owns its controller and ignores late responses.
export function useNotificationRead(read, interval = 0) {
  const lifecycle = useRef(null);
  const [state, setState] = useState({ read, data: null, loading: true, error: '' });
  const refresh = useCallback(async () => {
    const owner = lifecycle.current;
    if (!owner || owner.controller.signal.aborted || owner.busy) return;
    owner.busy = true;
    setState(previous => ({ ...previous, loading: true }));
    try {
      const data = await read({ signal: owner.controller.signal });
      if (!owner.controller.signal.aborted) { setState({ read, data, loading: false, error: '' }); return true; }
    } catch (error) {
      if (!owner.controller.signal.aborted) setState(previous => ({ ...previous, loading: false, error: error.message || 'Read failed.' }));
    } finally { owner.busy = false; }
  }, [read]);
  useEffect(() => {
    const owner = { controller: new AbortController(), busy: false };
    lifecycle.current = owner;
    setState({ read, data: null, loading: true, error: '' });
    void refresh();
    const timer = interval ? setInterval(() => { void refresh(); }, interval) : null;
    return () => { owner.controller.abort(); if (timer) clearInterval(timer); };
  }, [refresh, read, interval]);
  // A changed reader belongs to a different selection even before its effect runs.
  const visible = state.read === read ? state : { data: null, loading: true, error: '' };
  return { ...visible, refresh };
}
