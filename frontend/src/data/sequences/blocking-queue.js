// Sequence diagram content for blocking-queue.
// Grounded directly in BlockingQueue primitive (ReentrantLock + notFull/notEmpty Conditions),
// and BlockingQueueService trace recording.
export default {
  title: 'Blocking Queue — Producer/Consumer Synchronization & Condition Variables',
  description:
    'An illustrative full-buffer schedule grounded in BoundedBlockingQueue Java, not the recording of your latest run. Condition waits release the lock; signalled threads must reacquire it and recheck the predicate.',
  flows: [
    {
      id: 'blocking-queue-sync',
      label: 'Producer enqueues to full queue → Blocks until Consumer dequeues',
      description:
        'Queue capacity is 2 (currently holding [item1, item2]). Producer thread P1 calls put(item3) and awaits on notFull Condition. Consumer thread C1 calls take(), removes item1, and signals notFull. This illustrated schedule lets P1 reacquire the lock and observe space; other contenders or spurious wakeups can make a waiter repeat its while loop.',
      participants: [
        { id: 'producer', name: 'Producer Thread\n(Thread-P1)', kind: 'actor' },
        { id: 'consumer', name: 'Consumer Thread\n(Thread-C1)', kind: 'actor' },
        { id: 'queue', name: 'BlockingQueue\n(Capacity: 2)', kind: 'component', stereotype: 'primitive' },
        { id: 'lock', name: 'queueLock\n(ReentrantLock)', kind: 'lock', stereotype: 'ReentrantLock' },
        { id: 'notFull', name: 'notFull\n(Condition)', kind: 'component' },
        { id: 'notEmpty', name: 'notEmpty\n(Condition)', kind: 'component' },
      ],
      steps: [
        { from: 'producer', to: 'queue', text: 'put("item3")' },
        { from: 'queue', to: 'lock', text: 'lock.lock() — ACQUIRED', activate: 'lock' },
        { from: 'queue', to: 'queue', text: 'count == 2 (capacity=2) → QUEUE FULL' },
        { from: 'queue', to: 'notFull', text: 'notFull.await() — P1 releases lock and suspends', deactivate: 'lock' },
        { type: 'note', over: ['producer', 'notFull'], blocked: true, text: 'Thread-P1 is blocked waiting for queue space.' },
        { from: 'consumer', to: 'queue', text: 'take()' },
        { from: 'queue', to: 'lock', text: 'lock.lock() — ACQUIRED by C1', activate: 'lock' },
        { from: 'queue', to: 'queue', text: 'dequeue item1 → count becomes 1' },
        { from: 'queue', to: 'notFull', text: 'notFull.signal() — makes one waiter eligible to reacquire; C1 still holds lock' },
        { from: 'queue', to: 'lock', text: 'lock.unlock()', deactivate: 'lock' },
        { from: 'queue', to: 'consumer', text: 'return "item1"', type: 'return' },
        { from: 'producer', to: 'lock', text: 'P1 re-acquires lock upon wake-up', activate: 'lock' },
        { from: 'queue', to: 'queue', text: 'while (count == capacity) rechecked → false in this schedule' },
        { from: 'queue', to: 'queue', text: 'enqueue item3 → count becomes 2' },
        { from: 'queue', to: 'notEmpty', text: 'notEmpty.signal() — notifies any waiting consumers' },
        { from: 'queue', to: 'lock', text: 'lock.unlock()', deactivate: 'lock' },
        { from: 'queue', to: 'producer', text: 'put("item3") completed ✓', type: 'return' },
      ],
    },
  ],
};
