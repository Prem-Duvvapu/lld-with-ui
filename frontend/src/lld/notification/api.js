import { apiFetch } from '../../utils/api';

const BASE = '/notification';
export const send = (recipientId, type, channel, templateData, idempotencyKey, priority, options = {}) =>
  apiFetch(`${BASE}/notifications`, { ...options, method: 'POST',
    body: JSON.stringify({ recipientId, type, channel, templateData, idempotencyKey, priority }) });
export const getAll = (recipientId, options = {}) =>
  apiFetch(`${BASE}/notifications${recipientId == null ? '' : `?recipientId=${encodeURIComponent(recipientId)}`}`, options);
export const getOne = (id, options = {}) => apiFetch(`${BASE}/notifications/${encodeURIComponent(id)}`, options);
export const setPreference = (userId, type, channel, optedIn, options = {}) =>
  apiFetch(`${BASE}/preferences/${encodeURIComponent(userId)}`, { ...options, method: 'PUT', body: JSON.stringify({ type, channel, optedIn }) });
export const getPreferences = (userId, options = {}) => apiFetch(`${BASE}/preferences/${encodeURIComponent(userId)}`, options);
export const getRecipients = (options = {}) => apiFetch(`${BASE}/recipients`, options);
export const simReset = (options = {}) => apiFetch(`${BASE}/sim/reset`, { ...options, method: 'POST' });
export const simSendOtp = (step, options = {}) => apiFetch(`${BASE}/sim/send-otp?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simSendPromoToOptedOutUser = (step, options = {}) =>
  apiFetch(`${BASE}/sim/send-promo-opted-out?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simSendWithForcedFailure = (step, options = {}) =>
  apiFetch(`${BASE}/sim/send-forced-failure?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simRetryOutcome = (step, options = {}) => apiFetch(`${BASE}/sim/retry-outcome?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simSendDuplicate = (step, options = {}) => apiFetch(`${BASE}/sim/send-duplicate?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simConcurrentDuplicateRace = (step, options = {}) =>
  apiFetch(`${BASE}/sim/concurrent-duplicate-race?step=${encodeURIComponent(step)}`, { ...options, method: 'POST' });
export const simGetEvents = (options = {}) => apiFetch(`${BASE}/sim/events`, options);
export const simGetSnapshot = (options = {}) => apiFetch(`${BASE}/sim/snapshot`, options);
