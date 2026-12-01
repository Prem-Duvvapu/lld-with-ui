// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import ThreadPoolPage from '../lld/thread-pool/ThreadPoolPage';
import { listPools } from '../lld/thread-pool/api';

vi.mock('../components/LldPage', () => ({ default: ({ children }) => children('app') }));
vi.mock('../lld/thread-pool/api', () => ({
  listPools: vi.fn(), submitTask: vi.fn(), shutdownPool: vi.fn(),
  simReset: vi.fn(), simSubmit: vi.fn(), simRelease: vi.fn(),
  simShutdown: vi.fn(), simGetSnapshot: vi.fn(),
}));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('thread pool execution and termination reporting', () => {
  it('distinguishes an ended pool from shutdown waiting on queued work', async () => {
    listPools.mockResolvedValue([
      { poolId: 'ended', rejectionPolicy: 'ABORT', currentWorkerCount: 0, corePoolSize: 1,
        maxPoolSize: 1, queueSize: 0, queueCapacity: 1, submittedCount: 1,
        completedCount: 1, rejectedCount: 0, callerRunCount: 0, shuttingDown: true, terminated: true },
      { poolId: 'pending', rejectionPolicy: 'ABORT', currentWorkerCount: 0, corePoolSize: 1,
        maxPoolSize: 1, queueSize: 1, queueCapacity: 1, submittedCount: 2,
        completedCount: 1, rejectedCount: 0, callerRunCount: 0, shuttingDown: true, terminated: false },
      { poolId: 'open', rejectionPolicy: 'ABORT', currentWorkerCount: 1, corePoolSize: 1,
        maxPoolSize: 1, queueSize: 0, queueCapacity: 1, submittedCount: 0,
        completedCount: 0, rejectedCount: 0, callerRunCount: 0, shuttingDown: false, terminated: false },
    ]);
    render(<ThreadPoolPage />);
    const ended = (await screen.findByRole('heading', { name: 'ended' })).parentElement;
    const pending = screen.getByRole('heading', { name: 'pending' }).parentElement;
    const open = screen.getByRole('heading', { name: 'open' }).parentElement;
    expect(within(ended).getByText('Terminated')).toBeDefined();
    expect(within(pending).getByText('Shutting Down')).toBeDefined();
    expect(within(open).getByText('Running')).toBeDefined();
    expect(within(ended).getByRole('button', { name: 'Submit Task' }).disabled).toBe(true);
    expect(within(pending).getByRole('button', { name: 'Submit Task' }).disabled).toBe(true);
    expect(within(open).getByRole('button', { name: 'Submit Task' }).disabled).toBe(false);
    expect(within(ended).getByText('Submitted / Finished attempts')).toBeDefined();
    expect(screen.getByText(/Finished attempts include executions that ended with an exception/)).toBeDefined();
    expect(screen.queryByText('Submitted / Completed')).toBeNull();
  });
});
