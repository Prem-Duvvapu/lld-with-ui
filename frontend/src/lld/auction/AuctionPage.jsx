import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react';
import LldPage from '../../components/LldPage';
import { usePolling } from '../../hooks/usePolling';
import * as api from './api';

function useRequestOwner() {
  const owner = useRef(null);
  useEffect(() => { owner.current = new AbortController(); return () => owner.current.abort(); }, []);
  return useCallback(() => owner.current.signal, []);
}

const POLICIES = ['FIXED', 'PERCENTAGE'];

const CSS = `
.auc-app .auc-app { max-width: 1100px; margin: 0 auto; padding: 20px; }
.auc-app .auc-header { text-align: center; margin-bottom: 20px; }
.auc-app .auc-header h1 { font-size: 28px; background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.auc-app .auc-header p { color: var(--text-muted); font-size: 14px; }

.auc-app .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
.auc-app .form-card { padding: 20px; background: var(--bg-card); border-radius: 10px; border: 1px solid var(--border-primary); }
.auc-app .form-card h2 { margin-bottom: 14px; font-size: 17px; color: var(--info); }
.auc-app .form-group { margin-bottom: 12px; }
.auc-app .form-group label { display: block; margin-bottom: 4px; font-weight: 600; font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
.auc-app .form-group input, .auc-app .form-group select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-primary); border-radius: 6px; font-size: 14px; background: var(--bg-input); color: var(--text-primary); box-sizing: border-box; transition: border-color 0.2s; }
.auc-app .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.auc-app .btn-primary { width: 100%; padding: 10px; background: var(--accent-solid-gradient); color: var(--on-accent-solid); border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s; }
.auc-app .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.auc-app .auctions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.auc-app .auction-card { background: var(--bg-card); border-radius: 10px; border: 1px solid var(--border-primary); padding: 16px; cursor: pointer; transition: all 0.2s; }
.auc-app .auction-card:hover { border-color: var(--accent); transform: translateY(-2px); }
.auc-app .auction-card .detail { display: flex; justify-content: space-between; font-size: 13px; margin-top: 6px; }
.auc-app .auction-card .label { color: var(--text-muted); }

.auc-app .badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
.auc-app .badge-pending { background: rgba(255,193,7,0.15); color: #ffc107; }
.auc-app .badge-active { background: rgba(40,167,69,0.15); color: #28a745; }
.auc-app .badge-closed { background: rgba(108,117,125,0.15); color: #6c757d; }

.auc-app .detail-panel { margin-top: 20px; padding: 20px; background: var(--bg-card); border-radius: 10px; border: 1px solid var(--border-primary); }
.auc-app .bid-form { display: flex; gap: 10px; align-items: end; flex-wrap: wrap; margin-bottom: 16px; }
.auc-app .bid-hint { font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }

.auc-app .notif-list { display: flex; flex-direction: column; gap: 6px; max-height: 200px; overflow-y: auto; }
.auc-app .notif-item { padding: 8px 12px; border-radius: 8px; font-size: 12px; border-left: 3px solid var(--warning); background: var(--bg-tertiary); }

/* ---- simulation tab ---- */
@keyframes aucFadeSlideIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes aucPulseGlow { 0% { box-shadow: 0 0 0 rgba(255,193,7,0); } 45% { box-shadow: 0 0 20px rgba(255,193,7,0.6); } 100% { box-shadow: 0 0 0 rgba(255,193,7,0); } }
@keyframes aucBump { 0% { transform: scale(1); } 40% { transform: scale(1.14); } 100% { transform: scale(1); } }
@keyframes aucShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes aucSpin { to { transform: rotate(360deg); } }
@keyframes aucShimmer { 0% { background-position: -200px 0; } 100% { background-position: 200px 0; } }

.auc-app .sim-shell { background: var(--bg-secondary); border: 1px solid var(--border-primary); border-radius: 14px; padding: 22px; }
.auc-app .sim-intro { text-align: center; color: var(--text-muted); font-size: 13px; margin-bottom: 18px; line-height: 1.5; max-width: 640px; margin-left: auto; margin-right: auto; }

.auc-app .stepper { display: flex; align-items: center; justify-content: center; gap: 2px; margin-bottom: 4px; flex-wrap: wrap; }
.auc-app .stepper-circle { width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; background: var(--bg-tertiary); border: 2px solid var(--border-primary); color: var(--text-muted); transition: all 0.35s ease; flex-shrink: 0; }
.auc-app .stepper-circle.active { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 0 0 5px rgba(88, 101, 242, 0.16); transform: scale(1.08); }
.auc-app .stepper-circle.done { background: var(--success-solid); border-color: var(--success); color: var(--on-status-solid); }
.auc-app .stepper-line { width: 18px; height: 2px; background: var(--border-primary); transition: background 0.35s ease; }
.auc-app .stepper-line.done { background: var(--success-solid); color: var(--on-status-solid); }
.auc-app .step-caption { text-align: center; margin: 10px 0 18px; min-height: 40px; }
.auc-app .step-caption .step-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
.auc-app .step-caption .step-sub { font-size: 12px; color: var(--text-muted); margin-top: 3px; max-width: 520px; margin-left: auto; margin-right: auto; }

.auc-app .sim-panel { display: grid; grid-template-columns: 1.15fr 1fr; gap: 18px; align-items: start; }
@media (max-width: 760px) { .sim-panel { grid-template-columns: 1fr; } .auc-app .form-grid { grid-template-columns: 1fr; } }

.auc-app .podium-box { background: linear-gradient(160deg, var(--bg-primary) 0%, var(--bg-tertiary) 100%); border: 2px solid var(--accent); border-radius: 14px; padding: 22px; text-align: center; margin-bottom: 16px; position: relative; overflow: hidden; }
.auc-app .podium-box .hammer { font-size: 26px; }
.auc-app .podium-box .item { font-size: 17px; font-weight: 800; color: var(--text-primary); margin-top: 4px; }
.auc-app .podium-box .amount { font-size: 32px; font-weight: 900; color: var(--success); margin: 6px 0; transition: transform 0.2s ease; }
.auc-app .podium-box .amount.bump { animation: aucBump 0.5s ease; }
.auc-app .podium-box .countdown { font-size: 12.5px; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.auc-app .podium-box .countdown.urgent { color: var(--danger); font-weight: 700; }
.auc-app .podium-box .strategy-tag { display: inline-block; margin-top: 8px; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; color: var(--text-muted); background: var(--bg-card); border: 1px solid var(--border-secondary); border-radius: 999px; padding: 3px 10px; }

.auc-app .avatar-row { display: flex; gap: 12px; justify-content: center; margin: 14px 0 2px; flex-wrap: wrap; }
.auc-app .avatar-chip { background: var(--bg-card); border: 2px solid var(--border-primary); border-radius: 12px; padding: 9px 14px; min-width: 78px; text-align: center; transition: all 0.35s ease; }
.auc-app .avatar-chip .av-emoji { font-size: 22px; display: block; }
.auc-app .avatar-chip .av-name { font-size: 11px; font-weight: 700; margin-top: 3px; color: var(--text-secondary); }
.auc-app .avatar-chip.leading { border-color: var(--success); box-shadow: 0 0 16px rgba(63, 185, 80, 0.4); transform: translateY(-4px) scale(1.06); }
.auc-app .avatar-chip.leading .av-name { color: var(--success); }
.auc-app .avatar-chip.justOutbid { animation: aucShake 0.5s ease; border-color: var(--danger); }

.auc-app .auc-hud { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; margin: 16px 0; }
.auc-app .auc-hud-tile { background: var(--bg-tertiary); border-radius: 10px; padding: 12px 10px; text-align: center; border: 1px solid var(--border-secondary); transition: box-shadow 0.3s ease, border-color 0.3s ease, transform 0.2s ease; }
.auc-app .auc-hud-tile .num { font-size: 22px; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; }
.auc-app .auc-hud-tile .lbl { font-size: 11px; color: var(--text-muted); margin-top: 2px; letter-spacing: 0.2px; }
.auc-app .auc-hud-tile.flash { border-color: var(--warning); animation: aucPulseGlow 1.4s ease; }
.auc-app .auc-hud-tile.bump .num { animation: aucBump 0.45s ease; }

.auc-app .sim-controls { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-bottom: 14px; }
.auc-app .sim-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 22px; border-radius: 9px; font-size: 13.5px; font-weight: 600; cursor: pointer; border: none; transition: all 0.2s ease; }
.auc-app .sim-btn.primary { background: var(--accent-solid-gradient); color: var(--on-accent-solid); box-shadow: 0 3px 10px rgba(88, 101, 242, 0.28); }
.auc-app .sim-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 14px rgba(88, 101, 242, 0.38); }
.auc-app .sim-btn.secondary { background: var(--bg-tertiary); color: var(--text-primary); border: 1px solid var(--border-primary); }
.auc-app .sim-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
.auc-app .spinner { width: 13px; height: 13px; border: 2px solid rgba(255, 255, 255, 0.35); border-top-color: #fff; border-radius: 50%; display: inline-block; animation: aucSpin 0.7s linear infinite; }
.auc-app .spinner.dark { border-color: rgba(255,255,255,0.15); border-top-color: var(--accent); }

.auc-app .auc-log { font-size: 12.5px; line-height: 1.6; color: var(--text-secondary); background: var(--bg-tertiary); border-radius: 10px; padding: 12px 16px; margin-top: 10px; white-space: pre-wrap; border-left: 4px solid var(--border-secondary); transition: border-color 0.3s ease, background 0.3s ease; }
.auc-app .auc-log.info { border-left-color: var(--info); }
.auc-app .auc-log.success { border-left-color: var(--success); }
.auc-app .auc-log.error { border-left-color: var(--danger); background: rgba(220, 53, 69, 0.08); }
.auc-app .auc-log.warning { border-left-color: var(--warning); background: rgba(255, 193, 7, 0.08); }

.auc-app .sim-panel h3.sim-heading { font-size: 13px; text-transform: uppercase; letter-spacing: 0.4px; color: var(--info); margin-bottom: 8px; font-weight: 700; }
.auc-app .auc-ladder { display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto; }
.auc-app .ladder-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-radius: 8px; background: var(--bg-tertiary); font-size: 12.5px; border: 1px solid transparent; animation: aucFadeSlideIn 0.35s ease; }
.auc-app .ladder-row.winning { background: rgba(40, 167, 69, 0.12); border-color: var(--success); }
.auc-app .ladder-row .amt { font-weight: 700; color: var(--success); font-variant-numeric: tabular-nums; }
.auc-app .empty-state { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 18px 10px; color: var(--text-muted); font-size: 12px; text-align: center; background: var(--bg-tertiary); border-radius: 8px; border: 1px dashed var(--border-secondary); }
.auc-app .empty-state .es-icon { font-size: 20px; opacity: 0.6; }

.auc-app fieldset { border: 0; padding: 0; min-width: 0; width: 100%; }
.auc-app .auctions-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
.auc-app { overflow-wrap: anywhere; }
.auc-app input, .auc-app select, .auc-app button { min-height: 44px; }
.auc-app .badge-pending { background: var(--warning-bg); color: var(--warning); }
.auc-app .badge-active { background: var(--success-bg); color: var(--success); }
.auc-app .badge-closed { background: var(--bg-tertiary); color: var(--text-secondary); }
.auc-app .stepper-circle.active { background: var(--accent-solid); color: var(--on-accent-solid); }

.auc-app .auc-recovery { padding: 16px; margin: 12px 0; border: 1px solid var(--warning); border-radius: 10px; background: var(--warning-bg); color: var(--text-primary); }
.auc-app .auc-recovery pre { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 240px; overflow: auto; }
.auc-app .auc-recovery button, .auc-confirm button { min-height: 44px; padding: 10px 16px; border: 1px solid var(--border-primary); border-radius: 6px; color: var(--text-primary); background: var(--bg-card); cursor: pointer; }
.auc-app .auc-recovery button:disabled { cursor: not-allowed; opacity: 0.6; }
.auc-recovery-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
.auc-review-choice { display: flex; align-items: center; min-height: 44px; gap: 10px; }
.auc-review-choice input { width: 20px; flex: 0 0 20px; }
.auc-workspace-note { color: var(--text-secondary); margin: 12px 0; font-size: 13px; }
.auc-confirm { max-width: min(480px, calc(100vw - 32px)); box-sizing: border-box; padding: 22px; color: var(--text-primary); background: var(--bg-card); border: 1px solid var(--border-primary); border-radius: 12px; overflow-wrap: anywhere; }
.auc-confirm::backdrop { background: rgb(0 0 0 / 60%); }
.auc-confirm p { margin-top: 12px; }
`;

const WORKSPACE_KEY = 'lld-auction-workspace-v1';
const WORKSPACE_LIMIT = 1_500_000;
const Workspace = createContext(null);
let memoryWorkspace = null;
let memoryOnly = false;
let memoryAnchor = null;
const emptyWorkspace = () => ({ version: 1, fields: {}, operations: { live: null, sim: null } });
const domainCodes = new Set(['AuctionClosedException', 'AuctionNotFoundException', 'BidTooLowException', 'BidderNotFoundException', 'InvalidAuctionOperationException', 'InvalidAuctionWindowException']);
function isRefusal(error) {
  // Incomplete races may have committed bids: inspection and deliberate retry remain required.
  if (error?.body?.code === 'AuctionRaceIncompleteException') return false;
  return error?.status >= 400 && error.status < 500 && domainCodes.has(error.body?.code);
}
// Bound stored display values; a saved snapshot is a past acknowledgement, never live server state.
function bounded(value, depth = 0) {
  if (depth > 8) return null;
  if (typeof value === 'string') return value.slice(0, 2000);
  if (value == null || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) return value.slice(-60).map(v => bounded(v, depth + 1));
  if (typeof value === 'object') return Object.fromEntries(Object.entries(value).slice(0, 64).map(([k, v]) => [k, bounded(v, depth + 1)]));
  return null;
}
function record(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function validSavedField(key, value) {
  if (/^setup:(itemName|description|startingBid|durationMinutes|startDelayMinutes|incrementPolicy|incrementValue|name|email)$/.test(key) || /^bid:[0-9]+:(amount|bidderId)$/.test(key)) return typeof value === 'string';
  if (key === 'selectedId') return value === null || (Number.isSafeInteger(value) && value > 0);
  if (key === 'sim:step') return Number.isInteger(value) && value >= -1 && value <= 7;
  if (key === 'sim:log') return typeof value === 'string';
  if (key === 'sim:logType') return ['info', 'success', 'error', 'warning'].includes(value);
  if (key === 'sim:ladder') return Array.isArray(value) && value.every(row => record(row) && typeof row.bidderName === 'string' && Number.isFinite(row.amount) && Number.isFinite(row.at));
  if (key === 'sim:raceResult') return value === null || (record(value) && ['askAmount', 'succeeded', 'rejected'].every(k => Number.isFinite(value[k])));
  if (key === 'sim:snapshot') return record(value) && ['auctions', 'bidders', 'notifications', 'events'].every(k => Array.isArray(value[k]))
    && value.auctions.every(a => record(a) && Number.isFinite(a.id) && typeof a.itemName === 'string' && ['ACTIVE', 'PENDING', 'CLOSED'].includes(a.status) && Number.isFinite(a.currentBid))
    && value.bidders.every(b => record(b) && Number.isFinite(b.id) && typeof b.name === 'string')
    && value.notifications.every(n => record(n) && typeof n.message === 'string');
  return false;
}
function restoreWorkspace() {
  let raw;
  try { raw = sessionStorage.getItem(WORKSPACE_KEY); }
  catch { return { data: memoryWorkspace || emptyWorkspace(), issue: 'Auction storage cannot be read or safely overwritten. Drafts and unresolved commands are retained in this tab memory only; closing or reloading may lose them.', blocked: false, readDenied: true }; }
  if (memoryOnly && raw === memoryAnchor && memoryWorkspace) return { data: memoryWorkspace, issue: 'Auction storage could not be saved. Restored from this tab memory only; closing or reloading may lose drafts and unresolved commands.', blocked: false };
  memoryAnchor = raw;
  if (raw == null) return { data: emptyWorkspace(), issue: '', blocked: false };
  try {
    if (raw.length > WORKSPACE_LIMIT) throw new Error();
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !record(data.fields) || !record(data.operations) || Object.keys(data.fields).length > 64
      || Object.keys(data).some(key => !['version', 'fields', 'operations'].includes(key))
      || Object.keys(data.operations).some(key => !['live', 'sim'].includes(key))
      || !['live', 'sim'].every(key => Object.hasOwn(data.operations, key))
      || !Object.entries(data.fields).every(([key, value]) => validSavedField(key, value))) throw new Error();
    // Reject oversized or malformed fields rather than silently truncating saved commands.
    if (JSON.stringify(bounded(data)) !== JSON.stringify(data)) throw new Error();
    for (const lane of ['live', 'sim']) {
      const op = data.operations[lane];
      if (op !== null && (!record(op) || !['pending', 'unknown'].includes(op.status) || typeof op.label !== 'string' || !record(op.command) || typeof op.command.label !== 'string' || !Object.values(op.command).every(value => value == null || ['string', 'number', 'boolean'].includes(typeof value)))) throw new Error();
      if (op) data.operations[lane] = { ...op, status: 'unknown', inspected: false };
    }
    return { data, issue: '', blocked: false };
  } catch {
    return { data: emptyWorkspace(), issue: 'Saved Auction workspace is unreadable, unsupported or over budget. It has been left unchanged. An earlier write may still finish; review the server before starting fresh.', blocked: true };
  }
}
function useWorkspaceOwner() {
  const [initial] = useState(restoreWorkspace);
  const state = useRef(initial.data);
  const [data, setData] = useState(initial.data);
  const [storageIssue, setStorageIssue] = useState(initial.issue);
  const blocked = useRef(initial.blocked);
  const readDenied = useRef(initial.readDenied);
  const [storageBlocked, setStorageBlocked] = useState(initial.blocked);
  const active = useRef(true);
  const controllers = useRef({});
  const persist = useCallback(next => {
    memoryWorkspace = next;
    if (blocked.current) return;
    if (readDenied.current) { memoryOnly = true; return; }
    try {
      const text = JSON.stringify(next);
      if (text.length > WORKSPACE_LIMIT) throw new Error();
      sessionStorage.setItem(WORKSPACE_KEY, text);
      memoryAnchor = text; memoryOnly = false;
    } catch {
      memoryOnly = true;
      if (active.current) setStorageIssue('Auction storage could not be saved. This workspace remains in tab memory; closing or reloading may lose drafts and unresolved commands. Previous saved data was left unchanged.');
    }
  }, []);
  const commit = useCallback(next => {
    state.current = next;
    if (active.current) setData(next);
    persist(next);
  }, [persist]);
  const setField = useCallback((key, value, fallback) => {
    if (!active.current) return;
    const fields = { ...state.current.fields };
    const next = typeof value === 'function' ? value(fields[key] ?? fallback) : value;
    // Setup text and ten most recently used auction drafts fit the fixed field budget.
    if (key === 'selectedId' && next != null) {
      const ids = [...new Set(Object.keys(fields).filter(k => k.startsWith('bid:')).map(k => k.split(':')[1]))];
      const protectedId = String(state.current.operations.live?.command.auctionId);
      if (!ids.includes(String(next)) && ids.length >= 10) {
        const drop = ids.find(id => id !== protectedId);
        if (drop) { delete fields['bid:' + drop + ':amount']; delete fields['bid:' + drop + ':bidderId']; }
      }
    }
    fields[key] = bounded(next);
    commit({ ...state.current, fields });
  }, [commit]);
  const setOperation = useCallback((lane, op) => commit({ ...state.current, operations: { ...state.current.operations, [lane]: op } }), [commit]);
  useEffect(() => {
    active.current = true;
    const ownedControllers = controllers.current;
    return () => {
      active.current = false;
      const operations = { ...state.current.operations };
      let changed = false;
      for (const lane of ['live', 'sim']) {
        if (operations[lane]?.status === 'pending') { operations[lane] = { ...operations[lane], status: 'unknown', inspected: false }; changed = true; }
      }
      // Save the captured command BEFORE aborting fetch; abort is not server rollback.
      state.current = { ...state.current, operations };
      memoryWorkspace = state.current;
      if (changed) persist(state.current);
      Object.values(ownedControllers).forEach(controller => controller.abort());
    };
  }, [persist]);
  const execute = async (lane, command, work) => {
    const old = state.current.operations[lane];
    if (blocked.current || old) return { ok: false, blocked: true };
    const controller = new AbortController();
    controllers.current[lane] = controller;
    let captured = bounded(command);
    const capture = next => {
      if (controller.signal.aborted || !active.current) return;
      captured = bounded(next);
      setOperation(lane, { label: captured.label, command: captured, status: 'pending', inspected: false });
    };
    capture(command);
    try {
      const result = await work(controller.signal, capture);
      if (controller.signal.aborted || !active.current) return { ok: false, departed: true };
      setOperation(lane, null);
      return { ok: true, result };
    } catch (error) {
      if (controller.signal.aborted || !active.current) return { ok: false, departed: true };
      if (isRefusal(error)) setOperation(lane, null);
      else setOperation(lane, { label: captured.label, command: captured, status: 'unknown', inspected: false, error: String(error.message || 'No acknowledgement').slice(0, 2000) });
      return { ok: false, error };
    } finally { if (controllers.current[lane] === controller) delete controllers.current[lane]; }
  };
  return {
    data, setField, execute, setOperation, storageIssue, storageBlocked,
    startFresh: () => { blocked.current = false; setStorageBlocked(false); setStorageIssue(''); commit(emptyWorkspace()); },
    isBlocked: lane => storageBlocked || !!data.operations[lane],
  };
}
function useWorkspaceField(key, fallback) {
  const owner = useContext(Workspace);
  return [owner.data.fields[key] ?? fallback, value => owner.setField(key, value, fallback)];
}
function ConfirmAction({ title, children, confirmLabel, onConfirm, onCancel }) {
  const dialog = useRef(null);
  const returnTo = useRef(null);
  useEffect(() => {
    returnTo.current = document.activeElement;
    const node = dialog.current;
    if (typeof node.showModal === 'function') node.showModal(); else node.setAttribute('open', '');
    node.querySelector('button')?.focus();
    return () => {
      if (node.open && typeof node.close === 'function') node.close();
      if (returnTo.current?.isConnected) returnTo.current.focus();
    };
  }, []);
  return <dialog ref={dialog} className="auc-confirm" aria-label={title} onCancel={event => { event.preventDefault(); onCancel(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onCancel(); } }}>
    <h2>{title}</h2><p>{children}</p><div className="auc-recovery-actions">
      <button type="button" onClick={onCancel}>Cancel</button><button type="button" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </dialog>;
}
function Recovery({ lane }) {
  const owner = useContext(Workspace);
  const operation = owner.data.operations[lane];
  return operation ? <RecoveryOperation key={lane + operation.label + operation.status} lane={lane} operation={operation} /> : null;
}
function RecoveryOperation({ lane, operation }) {
  const owner = useContext(Workspace);
  const heading = useRef(null);
  const [inspection, setInspection] = useState(null);
  const [inspectionError, setInspectionError] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const readController = useRef(null);
  useEffect(() => {
    if (operation?.status === 'unknown') heading.current?.focus();
    return () => readController.current?.abort();
  }, [operation?.status, operation?.label]);
  const inspect = async () => {
    if (readController.current) return;
    const controller = new AbortController(); readController.current = controller;
    setInspectionError(''); setInspecting(true); setReviewed(false);
    try {
      const command = operation.command;
      const result = lane === 'sim' ? await api.simSnapshot(controller.signal)
        : command.auctionId ? await Promise.all([api.getAuction(command.auctionId, controller.signal), api.getBidsForAuction(command.auctionId, controller.signal)])
          : await Promise.all([api.getAllAuctions(controller.signal), api.getAllBidders(controller.signal)]);
      if (controller.signal.aborted) return;
      setInspection(bounded(result));
      owner.setOperation(lane, { ...operation, inspected: true });
    } catch (error) { if (!controller.signal.aborted) setInspectionError(error.message || 'Inspection failed'); }
    finally { if (!controller.signal.aborted) setInspecting(false); readController.current = null; }
  };
  return <section className="auc-recovery" aria-label={lane === 'live' ? 'Live write recovery' : 'Simulation write recovery'}>
    <h2 ref={heading} tabIndex={-1}>Auction recovery</h2>
    <p role="status">{operation.status === 'pending' ? 'Awaiting acknowledgement' : 'Outcome unknown'}: {operation.label}</p>
    <pre aria-label="Captured command">{JSON.stringify(operation.command, null, 2)}</pre>
    {operation.status === 'unknown' && <>
      <p>The earlier write may still finish. Aborting a request does not roll it back. Inspection is an observation, not proof that the original write has finished.</p>
      <button type="button" disabled={inspecting} onClick={inspect}>Inspect current state</button>
      {inspectionError && <p role="alert">{inspectionError}</p>}
      {operation.inspected && <p>Inspection completed. Review the observed data before deciding; this does not settle the earlier request.</p>}
      {inspection && <details><summary>Observed server data (bounded preview)</summary><pre>{JSON.stringify(inspection, null, 2)}</pre></details>}
      <label className="auc-review-choice"><input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)} />
        I reviewed the server state and accept possible duplicate work from another attempt.</label>
      <div className="auc-recovery-actions">
        <button type="button" disabled={inspecting || !operation.inspected || !reviewed} onClick={() => { readController.current?.abort(); owner.setOperation(lane, null); }}>Allow another attempt</button>
      </div>
      <p>This permission sends nothing. Submit the form or confirm replacement deliberately. There is no exactly-once retry guarantee.</p>
    </>}
  </section>;
}
function StorageNotice() {
  const owner = useContext(Workspace);
  const [reviewed, setReviewed] = useState(false);
  return <>
    <p className="auc-workspace-note">Auction drafts, unresolved commands and the last acknowledged simulation are kept separately in this tab session. Up to ten auction bid drafts and 2,000 characters per field are retained; simulation display lists keep the latest 60 entries. Restored simulation data is a past observation; inspect the server before continuing.</p>
    {owner.storageIssue && <section className="auc-recovery" aria-label="Auction storage recovery"><p role="alert">{owner.storageIssue}</p>
      {owner.storageBlocked && <><label className="auc-review-choice"><input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)} />I reviewed the server and accept losing the unreadable workspace and any unresolved context.</label>
        <button disabled={!reviewed} onClick={owner.startFresh}>Start fresh after review</button></>}
    </section>}
  </>;
}

// ---------------------------------------------------------------- app tab

function SetupSection({ onCreated }) {
  const workspace = useContext(Workspace);
  const busy = workspace.isBlocked('live');
  const [itemName, setItemName] = useWorkspaceField('setup:itemName', '');
  const [description, setDescription] = useWorkspaceField('setup:description', '');
  const [startingBid, setStartingBid] = useWorkspaceField('setup:startingBid', '');
  const [durationMinutes, setDurationMinutes] = useWorkspaceField('setup:durationMinutes', '10');
  const [startDelayMinutes, setStartDelayMinutes] = useWorkspaceField('setup:startDelayMinutes', '0');
  const [incrementPolicy, setIncrementPolicy] = useWorkspaceField('setup:incrementPolicy', 'FIXED');
  const [incrementValue, setIncrementValue] = useWorkspaceField('setup:incrementValue', '10');
  const [name, setName] = useWorkspaceField('setup:name', '');
  const [email, setEmail] = useWorkspaceField('setup:email', '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCreateAuction = async (e) => {
    e.preventDefault();
    const result = await workspace.execute('live', { label: 'Create auction', itemName, description, startingBid, durationMinutes, startDelayMinutes, incrementPolicy, incrementValue }, async signal => {
      const data = await api.createAuction(itemName, description, parseFloat(startingBid), parseInt(durationMinutes, 10), {
        startDelayMinutes: parseInt(startDelayMinutes || '0', 10), incrementPolicy, incrementValue: parseFloat(incrementValue),
      }, signal);
      if (signal.aborted) return;
      setItemName(''); setDescription(''); setStartingBid('');
      setError(''); setSuccess(`Auction "${data.itemName}" created (${data.status})!`);
      onCreated?.();
    });
    if (result.error) setError(result.error.message || 'Failed to create auction');
  };

  const handleRegisterBidder = async (e) => {
    e.preventDefault();
    const result = await workspace.execute('live', { label: 'Register bidder', name, email }, async signal => {
      const data = await api.registerBidder(name, email, signal);
      if (signal.aborted) return;
      setName(''); setEmail(''); setError(''); setSuccess(`Bidder "${data.name}" registered!`); onCreated?.();
    });
    if (result.error) setError(result.error.message || 'Failed to register bidder');
  };

  return (
    <div className="form-grid">
      <div className="form-card">
        <h2>Create Auction</h2>
        <form onSubmit={handleCreateAuction}><fieldset disabled={busy}>
          <div className="form-group"><label htmlFor="auc-setup-1">Item Name</label>
            <input id="auc-setup-1" type="text" value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g. Vintage Guitar" required />
          </div>
          <div className="form-group"><label htmlFor="auc-setup-2">Description</label>
            <input id="auc-setup-2" type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description" required />
          </div>
          <div className="form-row-2">
            <div className="form-group"><label htmlFor="auc-setup-3">Starting Bid (₹)</label>
              <input id="auc-setup-3" type="number" step="0.01" min="0.01" value={startingBid} onChange={(e) => setStartingBid(e.target.value)} placeholder="e.g. 100" required />
            </div>
            <div className="form-group"><label htmlFor="auc-setup-4">Duration (minutes)</label>
              <input id="auc-setup-4" type="number" min="1" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} required />
            </div>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label htmlFor="auc-setup-5">Starts in (minutes, 0 = now)</label>
              <input id="auc-setup-5" type="number" min="0" value={startDelayMinutes} onChange={(e) => setStartDelayMinutes(e.target.value)} />
            </div>
            <div className="form-group"><label htmlFor="auc-setup-6">Increment Policy</label>
              <select id="auc-setup-6" value={incrementPolicy} onChange={(e) => setIncrementPolicy(e.target.value)}>
                {POLICIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="auc-setup-7">{incrementPolicy === 'PERCENTAGE' ? 'Increment (% of current bid)' : 'Increment (₹ flat amount)'}</label>
            <input id="auc-setup-7" type="number" step="0.01" min="0.01" value={incrementValue} onChange={(e) => setIncrementValue(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary">Create Auction</button>
        </fieldset></form>
      </div>
      <div className="form-card">
        <h2>Register Bidder</h2>
        <form onSubmit={handleRegisterBidder}><fieldset disabled={busy}>
          <div className="form-group"><label htmlFor="auc-setup-8">Name</label>
            <input id="auc-setup-8" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe" required />
          </div>
          <div className="form-group"><label htmlFor="auc-setup-9">Email</label>
            <input id="auc-setup-9" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. john@example.com" required />
          </div>
          <button type="submit" className="btn-primary">Register Bidder</button>
        </fieldset></form>
      </div>
      {error && <div role="alert" className="error" style={{ gridColumn: '1 / -1' }}>{error}</div>}
      {success && <div className="success" style={{ gridColumn: '1 / -1' }}>{success}</div>}
    </div>
  );
}

function minNextBidHint(auction) {
  if (!auction) return null;
  return auction.incrementPolicy === 'PERCENTAGE'
    ? Math.round(auction.currentBid * (1 + auction.incrementValue / 100) * 100) / 100
    : auction.currentBid + auction.incrementValue;
}

function AuctionDetail({ auctionId, bidders, onUpdate }) {
  const workspace = useContext(Workspace);
  const busy = workspace.isBlocked('live');
  const [confirmClose, setConfirmClose] = useState(false);
  const detailHeading = useRef(null);
  const [closeFocusVersion, setCloseFocusVersion] = useState(0);
  useEffect(() => { if (closeFocusVersion) detailHeading.current?.focus(); }, [closeFocusVersion]);
  const signalFor = useRequestOwner();
  const [readError, setReadError] = useState('');
  const readVersion = useRef(0);
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [bidderId, setBidderId] = useWorkspaceField(`bid:${auctionId}:bidderId`, '');
  const [amount, setAmount] = useWorkspaceField(`bid:${auctionId}:amount`, '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDetail = useCallback(async (signal = signalFor()) => {
    const version = ++readVersion.current;
    try {
      const [a, b, n] = await Promise.all([
        api.getAuction(auctionId, signal), api.getBidsForAuction(auctionId, signal), api.getNotifications(signal),
      ]);
      if (signal.aborted || version !== readVersion.current) return;
      setReadError(''); setAuction(a); setBids(b);
      setNotifications(n.filter(evt => evt.auctionId === auctionId).slice(-10).reverse());
    } catch (err) { if (!signal.aborted && version === readVersion.current) setReadError(err.message || 'Detail unavailable'); throw err; }
  }, [auctionId, signalFor]);

  usePolling(fetchDetail, 3000, [auctionId]);

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    const result = await workspace.execute('live', { label: 'Place bid', auctionId, bidderId, amount }, async signal => {
      const data = await api.placeBid(auctionId, parseInt(bidderId, 10), parseFloat(amount), signal);
      if (signal.aborted) return;
      setAmount(''); setError(''); setSuccess(`Bid of ₹${data.amount} placed!`);
      fetchDetail().catch(() => {}); onUpdate?.();
    });
    if (result.error) setError(result.error.message || 'Failed to place bid');
  };

  const handleClose = async () => {
    setConfirmClose(false);
    const result = await workspace.execute('live', { label: 'Close auction', auctionId }, async signal => {
      await api.closeAuction(auctionId, signal);
      if (signal.aborted) return;
      setError(''); setSuccess('Auction closed!'); fetchDetail().catch(() => {}); onUpdate?.();
    });
    if (result.error) setError(result.error.message || 'Failed to close auction');
    // The trigger is disabled during the write and may disappear once CLOSED.
    // Unknown outcomes focus the recovery heading; acknowledged/refused closes use this stable heading.
    if (result.ok || isRefusal(result.error)) setCloseFocusVersion(version => version + 1);
  };

  const retry = <div role="alert">{readError}<button onClick={() => fetchDetail().catch(() => {})}>Retry auction details</button></div>;
  if (!auction) return readError ? retry : <div className="alert">Loading...</div>;
  const hint = minNextBidHint(auction);

  return (
    <div className="detail-panel">
      {confirmClose && <ConfirmAction title="Close this auction?" confirmLabel="Confirm close" onCancel={() => setConfirmClose(false)} onConfirm={handleClose}>
        Closing ends bidding for this auction. Cancel leaves it unchanged.
      </ConfirmAction>}
      {readError && retry}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 ref={detailHeading} tabIndex={-1}>{auction.itemName}</h2>
        <span className={`badge badge-${auction.status.toLowerCase()}`}>{auction.status}</span>
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>{auction.description}</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div><span className="label" style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>Starting Bid</span><div style={{ fontWeight: 700, fontSize: 16 }}>₹{auction.startingBid?.toFixed(2)}</div></div>
        <div><span className="label" style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>Current Bid</span><div style={{ fontWeight: 700, fontSize: 16, color: 'var(--success)' }}>₹{auction.currentBid?.toFixed(2)}</div></div>
        <div><span className="label" style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>Increment</span><div style={{ fontWeight: 700, fontSize: 16 }}>{auction.incrementPolicy === 'PERCENTAGE' ? `${auction.incrementValue}%` : `₹${auction.incrementValue}`}</div></div>
      </div>

      {auction.status === 'ACTIVE' && (
        <>
          <div className="bid-hint">Next bid must be at least <strong>₹{hint?.toFixed(2)}</strong> ({auction.incrementPolicy} strategy).</div>
          <form className="bid-form" onSubmit={handlePlaceBid}><fieldset disabled={busy}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="auc-bid-1">Bidder</label>
              <select id="auc-bid-1" value={bidderId} onChange={(e) => setBidderId(e.target.value)} required>
                <option value="">Select...</option>
                {bidders.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="auc-bid-2">Amount (₹)</label>
              <input id="auc-bid-2" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '10px 20px' }}>Place Bid</button>
          </fieldset></form>
        </>
      )}
      {auction.status !== 'CLOSED' && (
        <button className="btn-primary" style={{ width: 'auto', padding: '8px 16px', background: 'var(--danger-solid)', color: 'var(--on-status-solid)', marginBottom: 16 }} disabled={busy} onClick={() => setConfirmClose(true)}>
          Close Auction
        </button>
      )}
      {error && <div role="alert" className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <h3 style={{ fontSize: 14, color: 'var(--info)', margin: '16px 0 8px' }}>Outbid Notifications ({notifications.length})</h3>
      <div className="notif-list">
        {notifications.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No one has been outbid yet.</span>}
        {notifications.map((n, i) => <div key={i} className="notif-item">{n.message}</div>)}
      </div>

      <h3 style={{ fontSize: 14, color: 'var(--info)', margin: '16px 0 8px' }}>Bid History ({bids.length})</h3>
      <div className="auc-ladder">
        {bids.map(b => {
          const bidder = bidders.find(x => x.id === b.bidderId);
          return (
            <div key={b.id} className={`ladder-row ${b.bidderId === auction.highestBidderId ? 'winning' : ''}`}>
              <span>{bidder ? bidder.name : `Bidder #${b.bidderId}`}</span>
              <span className="amt">₹{b.amount.toFixed(2)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AuctionsView() {
  const signalFor = useRequestOwner();
  const [readError, setReadError] = useState('');
  const readVersion = useRef(0);
  const [auctions, setAuctions] = useState([]);
  const [bidders, setBidders] = useState([]);
  const [selectedId, setSelectedId] = useWorkspaceField('selectedId', null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async (signal = signalFor()) => {
    const version = ++readVersion.current;
    try {
      const [a, b] = await Promise.all([api.getAllAuctions(signal), api.getAllBidders(signal)]);
      if (signal.aborted || version !== readVersion.current) return;
      setReadError(''); setAuctions(a); setBidders(b);
    } catch (err) { if (!signal.aborted && version === readVersion.current) setReadError(err.message || 'Auctions unavailable'); throw err; }
    finally { if (!signal.aborted) setLoading(false); }
  }, [signalFor]);

  usePolling(fetchAll, 5000, []);

  return (
    <div>
      <SetupSection onCreated={() => { fetchAll().catch(() => {}); }} />
      {readError && <div role="alert">{readError}<button onClick={() => fetchAll().catch(() => {})}>Retry auctions</button></div>}
      <h2 style={{ fontSize: 18, color: 'var(--info)', marginBottom: 12 }}>Auctions ({auctions.length})</h2>
      {loading ? <div className="alert">Loading...</div> : auctions.length === 0 && readError ? null : auctions.length === 0 ? <div className="alert">No auctions yet. Create one above.</div> : (
        <div className="auctions-grid">
          {auctions.map((a) => (
            <div
              key={a.id}
              className="auction-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedId(selectedId === a.id ? null : a.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(selectedId === a.id ? null : a.id); } }}
            >
              <h3>{a.itemName}</h3>
              <div className="desc" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.description}</div>
              <div className="detail"><span className="label">Status</span><span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span></div>
              <div className="detail"><span className="label">Current Bid</span><span className="value">₹{a.currentBid?.toFixed(2)}</span></div>
              <div className="detail"><span className="label">Policy</span><span className="value">{a.incrementPolicy}</span></div>
            </div>
          ))}
        </div>
      )}
      {selectedId && <AuctionDetail key={selectedId} auctionId={selectedId} bidders={bidders} onUpdate={() => { fetchAll().catch(() => {}); }} />}
    </div>
  );
}

// ----------------------------------------------------------- simulation tab

const SIM_STEPS = [
  'Reset the isolated sandbox',
  'View seeded auctions & bidders',
  'Place the opening bid',
  'Outbid — trigger a notification',
  'Bid that is too low',
  'Bid outside the active window',
  'Percentage auto-increment',
  'Race N bidders for the same ask',
];

const STEP_SUBTITLES = [
  'Wipes the sandbox and reseeds 3 bidders and 4 auctions spanning every lifecycle state — fully separate from the live Auctions tab.',
  'Confirms what got seeded: an ACTIVE fixed-increment item, an ACTIVE percentage-increment item, a PENDING item, and a CLOSED item.',
  'Alice bids the FixedIncrement minimum on "Vintage Guitar" — the opening bid becomes the new leading offer.',
  'Bob bids again, superseding Alice. Watch AuctionNotifier fan an OutbidEvent out to the in-app feed and the server log.',
  'A bid that only equals the current ask — not the required increment above it — is rejected by BidTooLowException.',
  'A bid before an auction\'s start time (PENDING) and a bid after one has closed both hit typed lifecycle guards, not a silent no-op.',
  'Charlie bids on the "Antique Pocket Watch" — its PercentageIncrement strategy computes the minimum as a percent of the current bid.',
  '8 bidders fire the identical winning amount at the same instant via a CountDownLatch. The per-auction lock — not luck — decides who wins.',
];

const AVATARS = { Alice: '👩', Bob: '🧔', Charlie: '👨' };
function avatarFor(name) {
  if (AVATARS[name]) return AVATARS[name];
  if (name && name.startsWith('Racer')) return '🏁';
  return '🙂';
}

function findAuction(auctions, name) {
  return (auctions || []).find(a => a.itemName === name);
}
function findBidder(bidders, name) {
  return (bidders || []).find(b => b.name === name);
}

function formatCountdown(ms) {
  if (ms == null) return '--:--';
  if (ms <= 0) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function SimulationTab() {
  const workspace = useContext(Workspace);
  const [confirmReset, setConfirmReset] = useState(false);
  const signalFor = useRequestOwner();
  const reading = useRef(false);
  const [readBusy, setReadBusy] = useState(false);
  const controls = useRef(null);
  const [step, setStep] = useWorkspaceField('sim:step', -1);
  const [snapshot, setSnapshot] = useWorkspaceField('sim:snapshot', { auctions: [], bidders: [], notifications: [], events: [] });
  const busy = workspace.isBlocked('sim') || readBusy;
  const [log, setLog] = useWorkspaceField('sim:log', 'Press "Start Simulation" to reset the isolated sim sandbox — it never touches your live auctions above.');
  const [logType, setLogType] = useWorkspaceField('sim:logType', 'info');
  const [ladder, setLadder] = useWorkspaceField('sim:ladder', []);
  const [raceResult, setRaceResult] = useWorkspaceField('sim:raceResult', null);
  const [flash, setFlash] = useState(false);
  const [bidBump, setBidBump] = useState(false);
  const [justOutbid, setJustOutbid] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const flashTimer = useRef(null);
  const bumpTimer = useRef(null);
  const outbidTimer = useRef(null);

  useEffect(() => {
    const i = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => () => {
    clearTimeout(flashTimer.current); clearTimeout(bumpTimer.current); clearTimeout(outbidTimer.current);
  }, []);
  useEffect(() => { if (step >= 0) controls.current?.querySelector('button')?.focus(); }, [step]);
  const say = (text, type = 'info') => { setLog(text); setLogType(type); };

  const triggerFlash = () => {
    setFlash(true);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(false), 1400);
  };
  const triggerBump = () => {
    setBidBump(true);
    if (bumpTimer.current) clearTimeout(bumpTimer.current);
    bumpTimer.current = setTimeout(() => setBidBump(false), 500);
  };
  const triggerOutbid = (name) => {
    setJustOutbid(name);
    if (outbidTimer.current) clearTimeout(outbidTimer.current);
    outbidTimer.current = setTimeout(() => setJustOutbid(null), 900);
  };

  const guitar = () => findAuction(snapshot.auctions, 'Vintage Guitar');
  const watch = () => findAuction(snapshot.auctions, 'Antique Pocket Watch');
  const pending = () => findAuction(snapshot.auctions, 'Rare Stamp Collection');
  const closedAuction = () => findAuction(snapshot.auctions, 'Antique Clock');

  const doReset = async () => {
    setConfirmReset(false);
    const result = await workspace.execute('sim', { label: 'Reset simulation' }, async signal => {
      const snap = await api.simReset(signal);
      if (signal.aborted) return;
      setSnapshot(snap); setRaceResult(null); setLadder([]); setJustOutbid(null); setStep(0);
      setLog(`Sandbox reset: ${snap.auctions.length} auctions and ${snap.bidders.length} bidders seeded. Tracking "Vintage Guitar" (fixed +₹10 per bid).`);
      setLogType('success');
    });
    if (result.error) say(`Reset failed: ${result.error.message}`, 'error');
  };

  const appendLadder = (bidderName, amount) => setLadder(prev => [...prev, { bidderName, amount, at: Date.now() }]);

  const doStep = async (n) => {
    if (reading.current || workspace.isBlocked('sim')) return;
    if (n === 1) {
      reading.current = true; setReadBusy(true);
      const signal = signalFor();
      try {
        const snap = await api.simSnapshot(signal);
        if (signal.aborted) return;
        setSnapshot(snap); setStep(1);
        say(`Viewing the sandbox: ${snap.auctions.length} auctions across PENDING / ACTIVE / CLOSED, ${snap.bidders.length} bidders — fully isolated from live data.`);
      } catch (error) { if (!signal.aborted) say(`Snapshot read failed: ${error.message}`, 'error'); }
      finally { reading.current = false; if (!signal.aborted) setReadBusy(false); }
      return;
    }
    const command = { label: 'Simulation step ' + (n + 1), step: n, auctionId: n === 6 ? watch()?.id : guitar()?.id };
    const result = await workspace.execute('sim', command, async (signal, capture) => {
      const refreshAfterRefusal = async () => {
        try {
          const refreshed = await api.simSnapshot(signal);
          if (!signal.aborted) setSnapshot(refreshed);
        } catch (error) { if (!signal.aborted) say(`Expected refusal acknowledged; snapshot refresh failed: ${error.message}`, 'warning'); }
      };
      if (n === 2) {
        const g = guitar();
        const alice = findBidder(snapshot.bidders, 'Alice');
        const amount = g.currentBid + g.incrementValue;
        capture({ label: 'Simulation step 3', step: 2, auctionId: g.id, bidderId: alice.id, amount });
        const snap = await api.simPlaceBid(g.id, alice.id, amount, 2, signal);
        if (signal.aborted) return;
      setSnapshot(snap);
        appendLadder('Alice', amount);
        triggerBump();
        say(`Alice opened bidding on "${g.itemName}" at ₹${amount.toFixed(2)} (FixedIncrement: ₹${g.currentBid} + ₹${g.incrementValue}).`, 'success');
      } else if (n === 3) {
        const g = guitar();
        const bob = findBidder(snapshot.bidders, 'Bob');
        const amount = g.currentBid + g.incrementValue;
        capture({ label: 'Simulation step 4', step: 3, auctionId: g.id, bidderId: bob.id, amount });
        const snap = await api.simPlaceBid(g.id, bob.id, amount, 3, signal);
        if (signal.aborted) return;
      setSnapshot(snap);
        appendLadder('Bob', amount);
        triggerFlash(); triggerBump(); triggerOutbid('Alice');
        say(`Bob bid ₹${amount.toFixed(2)}, superseding Alice — AuctionNotifier published an OutbidEvent to the in-app feed and the server log. Alice's notification now appears on the right.`, 'warning');
      } else if (n === 4) {
        const g = guitar();
        const alice = findBidder(snapshot.bidders, 'Alice');
        capture({ label: 'Simulation step 5', step: 4, auctionId: g.id, bidderId: alice.id, amount: g.currentBid });
        try {
          await api.simPlaceBid(g.id, alice.id, g.currentBid, 4, signal); // exactly the current bid — must be rejected
          say('Unexpected: a too-low bid was accepted (this should not happen).', 'error');
        } catch (err) {
          if (err.status !== 400 || err.body?.code !== 'BidTooLowException') throw err;
          say(`Rejected as expected: "${err.message}" — BidIncrementStrategy enforces the minimum, not just "any higher number".`, 'error');
        }
        await refreshAfterRefusal();
      } else if (n === 5) {
        const p = pending();
        const c = closedAuction();
        const alice = findBidder(snapshot.bidders, 'Alice');
        const outcomes = [];
        capture({ label: 'Simulation step 6', step: 5, auctionId: p.id, bidderId: alice.id, amount: p.currentBid + 100 });
        try { await api.simPlaceBid(p.id, alice.id, p.currentBid + 100, 5, signal); }
        catch (err) { if (!isRefusal(err) || err.body?.code !== 'InvalidAuctionWindowException') throw err; outcomes.push(`PENDING "${p.itemName}" → ${err.message}`); }
        if (signal.aborted) return;
        capture({ label: 'Simulation step 6', step: 5, auctionId: c.id, bidderId: alice.id, amount: c.currentBid + 100 });
        try { await api.simPlaceBid(c.id, alice.id, c.currentBid + 100, 5, signal); }
        catch (err) { if (!isRefusal(err) || err.body?.code !== 'AuctionClosedException') throw err; outcomes.push(`CLOSED "${c.itemName}" → ${err.message}`); }
        say(`Lifecycle guards enforced:\n${outcomes.join('\n')}`, 'error');
        await refreshAfterRefusal();
      } else if (n === 6) {
        const w = watch();
        const charlie = findBidder(snapshot.bidders, 'Charlie');
        const amount = Math.round(w.currentBid * (1 + w.incrementValue / 100) * 100) / 100;
        capture({ label: 'Simulation step 7', step: 6, auctionId: w.id, bidderId: charlie.id, amount });
        const snap = await api.simPlaceBid(w.id, charlie.id, amount, 6, signal);
        if (signal.aborted) return;
      setSnapshot(snap);
        say(`Charlie bid ₹${amount.toFixed(2)} on "${w.itemName}" via PercentageIncrement: ₹${w.currentBid} × (1 + ${w.incrementValue}%) = ₹${amount.toFixed(2)}.`, 'success');
      } else if (n === 7) {
        const g = guitar();
        const bidderCount = 8;
        capture({ label: 'Simulation step 8', step: 7, auctionId: g.id, bidderCount });
        const result = await api.simRace(g.id, bidderCount, 7, signal);
        if (signal.aborted) return;
        setSnapshot(result);
        setRaceResult(result.race);
        triggerBump();
        say(`${bidderCount} racer bidders all offered ₹${result.race.askAmount.toFixed(2)} on "${g.itemName}" at the same instant: ${result.race.succeeded} succeeded, ${result.race.rejected} rejected — the per-auction lock decided the outcome, not luck.`, 'success');
      }
      if (!signal.aborted) setStep(n);
    });
    if (result.error) say(`Step failed: ${result.error.message}`, 'error');
  };

  const g = guitar();
  const remaining = g ? g.endTime - nowTick : null;
  const notifCount = (snapshot.notifications || []).length;
  const namedBidders = ['Alice', 'Bob', 'Charlie']
    .map(name => findBidder(snapshot.bidders, name))
    .filter(Boolean);

  return (
    <div className="sim-shell">
      {confirmReset && <ConfirmAction title="Replace the existing simulation?" confirmLabel="Replace simulation" onCancel={() => setConfirmReset(false)} onConfirm={doReset}>
        This replaces the server sandbox. The acknowledged run remains visible until reset is acknowledged.
      </ConfirmAction>}
      <p className="sim-intro">
        An isolated <code>/api/auction/sim/*</code> sandbox — a second repository, notifier and observer set — so every
        step below is safe to replay without ever touching the auctions you created in the Auctions tab.
      </p>

      <div className="stepper">
        {SIM_STEPS.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
            <div className={`stepper-circle ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`} title={s}>
              {i < step ? '✓' : i + 1}
            </div>
            {i < SIM_STEPS.length - 1 && <div className={`stepper-line ${i < step ? 'done' : ''}`} />}
          </div>
        ))}
      </div>
      <div className="step-caption">
        <div className="step-title">{step >= 0 ? `Step ${step + 1} of 8 — ${SIM_STEPS[step]}` : 'Ready when you are'}</div>
        <div className="step-sub">{step >= 0 ? STEP_SUBTITLES[step] : 'Each step calls a real sim endpoint and shows exactly what the backend decided, and why.'}</div>
      </div>

      <div className="sim-panel">
        <div>
          {g ? (
            <div className="podium-box">
              <div className="hammer">🔨</div>
              <div className="item">{g.itemName}</div>
              <div className={`amount ${bidBump ? 'bump' : ''}`}>₹{g.currentBid?.toFixed(2)}</div>
              <div className={`countdown ${remaining != null && remaining < 60000 ? 'urgent' : ''}`}>
                {g.status === 'CLOSED' ? '🔒 Auction closed' : `⏱️ Time remaining ${formatCountdown(remaining)}`}
              </div>
              <div className="strategy-tag">{g.incrementPolicy} · +₹{g.incrementValue}</div>

              {namedBidders.length > 0 && (
                <div className="avatar-row">
                  {namedBidders.map(b => (
                    <div key={b.id} className={`avatar-chip ${g.highestBidderId === b.id ? 'leading' : ''} ${justOutbid === b.name ? 'justOutbid' : ''}`}>
                      <span className="av-emoji">{avatarFor(b.name)}</span>
                      <span className="av-name">{b.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state"><span className="es-icon">🏷️</span>Start the simulation to load a tracked auction.</div>
          )}

          <div className="auc-hud">
            <div className={`auc-hud-tile ${bidBump ? 'bump' : ''}`}><div className="num">{g ? `₹${g.currentBid?.toFixed(0)}` : '--'}</div><div className="lbl">Current Ask</div></div>
            <div className={`auc-hud-tile ${flash ? 'flash' : ''}`}><div className="num">{notifCount}</div><div className="lbl">Notifications</div></div>
            <div className="auc-hud-tile"><div className="num">{ladder.length}</div><div className="lbl">Bids Placed</div></div>
            {raceResult && <>
              <div className="auc-hud-tile"><div className="num" style={{ color: 'var(--success)' }}>{raceResult.succeeded}</div><div className="lbl">Race Succeeded</div></div>
              <div className="auc-hud-tile"><div className="num" style={{ color: 'var(--danger)' }}>{raceResult.rejected}</div><div className="lbl">Race Rejected</div></div>
            </>}
          </div>

          <div className="sim-controls" ref={controls}>
            {step === -1 && (
              <button className="sim-btn primary" disabled={busy} onClick={doReset}>
                {busy ? <span className="spinner" /> : '▶'} Start Simulation
              </button>
            )}
            {step >= 0 && step < SIM_STEPS.length - 1 && (
              <button className="sim-btn primary" disabled={busy} onClick={() => doStep(step + 1)}>
                {busy && <span className="spinner" />} Next: {SIM_STEPS[step + 1]}
              </button>
            )}
            {step === SIM_STEPS.length - 1 && (
              <button className="sim-btn secondary" disabled={busy} onClick={() => setConfirmReset(true)}>↺ Run Again</button>
            )}
          </div>

          <div role="status" aria-live="polite" className={`auc-log ${logType}`}>{log}</div>
        </div>

        <div>
          <h3 className="sim-heading">Live Bid Ladder — "Vintage Guitar"</h3>
          <div className="auc-ladder">
            {ladder.length === 0
              ? <div className="empty-state"><span className="es-icon">📭</span>No bids placed yet in this run.</div>
              : ladder.slice().reverse().map((b, i) => (
                <div key={`${b.at}-${i}`} className={`ladder-row ${i === 0 ? 'winning' : ''}`}>
                  <span>{avatarFor(b.bidderName)} {b.bidderName}</span>
                  <span className="amt">₹{b.amount.toFixed(2)}</span>
                </div>
              ))}
          </div>

          <h3 className="sim-heading" style={{ marginTop: 18 }}>Outbid Notifications ({notifCount})</h3>
          <div className="notif-list">
            {notifCount === 0
              ? <div className="empty-state"><span className="es-icon">🔔</span>No one has been outbid yet.</div>
              : (snapshot.notifications || []).slice().reverse().map((n, i) => <div key={i} className="notif-item">{n.message}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------- page

export default function AuctionPage() {
  const workspace = useWorkspaceOwner();
  return (
    <Workspace.Provider value={workspace}>
      <style>{CSS}</style>
      <div className="auc-app"><StorageNotice /><Recovery lane="live" /><Recovery lane="sim" /></div>
    <LldPage module="auction" title="Online Auction House" icon="🏷️" tabs={[
      { id: 'app', label: '🏷️ Auctions' },
      { id: 'simulation', label: '🕹️ Interactive Simulation' },
      { id: 'diagram', label: 'Class Diagram' },
      { id: 'sequence', label: 'Sequence Diagram' },
      { id: 'design', label: 'Design Details' },
    ]}>
      {(activeTab) => (
        <div className="auc-app">
          {activeTab === 'app' && <AuctionsView />}
          {activeTab === 'simulation' && <SimulationTab />}
        </div>
      )}
    </LldPage>
    </Workspace.Provider>
  );
}
