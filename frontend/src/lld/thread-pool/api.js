import { apiFetch } from '../../utils/api';

const BASE = '/api/threadpool';
const post = (path, body, options) => apiFetch(`${BASE}${path}`, {
  ...options, method: 'POST', ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
export const listPools = (options) => apiFetch(`${BASE}/pools`, options);
export const getStats = (poolId, options) => apiFetch(`${BASE}/${encodeURIComponent(poolId)}/stats`, options);
export const submitTask = (poolId, taskName, durationMillis, options) =>
  post(`/${encodeURIComponent(poolId)}/submit`, { taskName, durationMillis }, options);
export const resizePool = (poolId, corePoolSize, maxPoolSize, options) =>
  post(`/${encodeURIComponent(poolId)}/resize`, { corePoolSize, maxPoolSize }, options);
export const shutdownPool = (poolId, options) => post(`/${encodeURIComponent(poolId)}/shutdown`, undefined, options);
export const simReset = (options) => post('/sim/reset', undefined, options);
export const simSubmit = (step, options) => post('/sim/submit', { step }, options);
export const simRelease = (step, options) => post('/sim/release', { step }, options);
export const simShutdown = (step, options) => post('/sim/shutdown', { step }, options);
export const simGetEvents = (options) => apiFetch(`${BASE}/sim/events`, options);
export const simGetSnapshot = (options) => apiFetch(`${BASE}/sim/snapshot`, options);
