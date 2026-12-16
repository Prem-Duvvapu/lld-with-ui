// designDetails — concurrent-hashmap
// Single source of truth for this module. One file per module: duplicate keys in a
// shared object literal previously let JavaScript silently discard the richer entry.

export default {
  title: 'Concurrent HashMap (Striped Lock) — Design Details',
  tldr: [
    'A genuine striped-lock concurrent map built from scratch — an array of N independent segments, each guarded by its own java.util.concurrent.locks.ReentrantLock and holding a plain java.util.HashMap<K,V> — not a wrapper around java.util.concurrent.ConcurrentHashMap',
    'Design choice explained: wrapping the JDK class would be one line of code but would teach nothing — it would hide the exact mechanism (segment/bucket locking) this module exists to demonstrate. Building it from scratch mirrors ConcurrentHashMap\'s historical (pre-Java-8) segment-locking design, and gives the frontend a real "N locks, N buckets" visualization to drive instead of an opaque black box',
    'Different stripes need not wait on each other’s stripe locks; different keys can still collide in one stripe. The shared recorder uses an AtomicLong and synchronized list, so this does not prove CPU parallelism or zero contention.',
    'merge(key, value, remappingFunction) proves "no lost updates": the entire read-modify-write cycle happens under one lock acquisition, so concurrent increments on the same key are impossible to interleave badly — the sum of final counters always equals the total increments attempted',
    'The fresh CONFIG map uses a successful nonnull computeIfAbsent callback: exactly one racer installs the value and the others observe it. This is a bounded run property, not a lifetime once-per-key guarantee.',
    'A run service spins up real Thread objects — incrementer threads hammering merge() and, after a CountDownLatch releases them together, racer threads hammering computeIfAbsent() — and lock acquisition, release and map operations are recorded with a real timestamp, thread name, map scope, stripe index and observed counts. The frontend replays that exact recorded trace, not a scripted animation'
  ],
  requirements: [
    'Partition keys across fixed lock stripes; keys sharing a stripe serialize even when the keys differ.',
    'put/get/remove must be safe under arbitrary concurrent access from multiple threads',
    'merge(key, value, fn) must be a single atomic read-modify-write — no lost updates under concurrent calls on the same key',
    'For the fresh CONFIG key and successful nonnull callback, the racing calls must install exactly one computed value.',
    'Ordinary nonrecursive operations acquire one stripe internally. Callbacks run while that lock is held and must not call back into the map; no general callback deadlock-freedom guarantee is made.',
    'size() sums separately locked stripe observations; concurrent writes can make this differ from one atomic whole-map snapshot',
    'Every meaningful event (lock acquired/released, put/get/remove/merge/compute outcome) must be observable with a timestamp, thread identity and segment index for diagnostics/visualization',
    'Input ceilings bound work and response size. Normal success joins the workers; nominal join deadlines and interrupt requests do not guarantee a hard wall-clock limit or joined worker exit after failure.'
  ],
  entities: [
    {
      name: 'StripedHashMap<K,V>',
      description: 'The primitive itself. segmentCount independent segments, each a plain HashMap<K,V> guarded by its own ReentrantLock. segmentFor(key) routes every operation to exactly one segment via (key.hashCode() & 0x7fffffff) % segmentCount.',
      fields: [
        { name: 'segmentCount', type: 'int', description: 'Number of independent lock stripes' },
        { name: 'locks', type: 'ReentrantLock[]', description: 'One lock per segment for ordinary nonrecursive operations; callbacks execute under the selected lock.' },
        { name: 'segments', type: 'Map<K,V>[]', description: 'One HashMap per stripe; data operations use its owning lock. Trace-only aggregate size reads other stripes without their locks.' },
        { name: 'recorder', type: 'TraceRecorder', description: 'Callback invoked, still holding the segment lock, for every event worth recording' }
      ],
      methods: [
        { name: 'put(key, value)', returns: 'void', description: 'Locks the key\'s segment, stores the value, records PUT_SUCCESS' },
        { name: 'get(key)', returns: 'V', description: 'Locks the key\'s segment, records GET_HIT or GET_MISS, returns the value or null' },
        { name: 'remove(key)', returns: 'V', description: 'Locks the key\'s segment, records REMOVE_SUCCESS or REMOVE_MISS' },
        { name: 'merge(key, value, remappingFunction)', returns: 'V', description: 'Atomic read-modify-write under the segment lock: stores value if absent, else remappingFunction.apply(existing, value) (or removes on a null result) — the no-lost-updates proof' },
        { name: 'computeIfAbsent(key, mappingFunction)', returns: 'V', description: 'Checks containsKey under the stripe lock. This custom map stores even a null callback result and skips later computation for that present-null entry; removal or callback failure can permit later computation. The demo uses a fresh key and successful nonnull callback.' },
        { name: 'size()', returns: 'int', description: 'Sums sequentially locked stripe sizes. Concurrent mutations can make this total differ from every single instant; it is not an atomic whole-map snapshot.' }
      ]
    },
    {
      name: 'TraceRecorder',
      description: 'Functional callback the map invokes, still holding the relevant segment\'s lock, for every event. Keeps the primitive itself free of any HTTP/JSON/orchestration knowledge.',
      fields: [],
      methods: [
        { name: 'record(type, key, valueAfter, segmentIndex, segmentSize, mapSize)', returns: 'void', description: 'Appends one fact to the run\'s trace; the map calls this from inside the critical section so the reported segment size is never racy' }
      ]
    },
    {
      name: 'TraceEvent',
      description: 'One immutable, ordered, timestamped fact in the trace — the unit the frontend replays.',
      fields: [
        { name: 'sequence', type: 'long', description: 'Assigned from a single shared AtomicLong so cross-thread ordering is unambiguous even on timestamp ties' },
        { name: 'timestamp / elapsedNanos', type: 'Instant / long', description: 'Wall-clock and run-relative timing, both captured via Instant.now()/System.nanoTime()' },
        { name: 'threadName', type: 'String', description: 'The real Java thread that produced this event, e.g. incrementer-2 or racer-5' },
        { name: 'type', type: 'EventType', description: 'SEGMENT_LOCK_ACQUIRED / SEGMENT_LOCK_RELEASED / PUT_SUCCESS / GET_HIT / GET_MISS / REMOVE_SUCCESS / REMOVE_MISS / MERGE_SUCCESS / COMPUTE_IF_ABSENT_ATTEMPT / COMPUTE_IF_ABSENT_COMPUTED / COMPUTE_IF_ABSENT_SKIPPED' },
        { name: 'key / valueAfter', type: 'String / String', description: 'The key involved and its value after the operation, if any' },
        { name: 'segmentIndex / segmentSize / mapSize', type: 'int / int / int', description: 'Backend-selected stripe index, guarded stripe occupancy and best-effort mapSize telemetry; the aggregate is not an atomic cross-stripe snapshot.' },
        { name: 'mapScope', type: 'MapScope', description: 'Explicit COUNTERS or CONFIG identity. The two map instances and their same-index locks are independent; scope is never inferred from thread names.' }
      ],
      methods: []
    },
    {
      name: 'ConcurrentHashMapService',
      description: 'Orchestrates one run in two phases: Phase A starts real "incrementer-N" threads merge-incrementing a small set of shared counter keys; Phase B releases real "racer-N" threads together via a CountDownLatch to race computeIfAbsent() on one shared key. Assembles the ordered RunResult with both correctness proofs.',
      fields: [
        { name: 'MAX_SEGMENTS / MAX_THREADS / MAX_INCREMENTS_PER_THREAD / MAX_DISTINCT_KEYS / MAX_COMPUTE_RACERS', type: 'int', description: 'Input ceilings bound threads, operations and trace size; they do not promise a fixed completion time.' },
        { name: 'RUN_TIMEOUT_SECONDS', type: 'long', description: 'Nominal 20-second wall-clock join deadline for each phase. Failure requests worker interruption without joining worker exit; lock() acquisition and worker loops are not generally interruptible.' }
      ],
      methods: [
        { name: 'run(RunRequest)', returns: 'RunResult', description: 'Validates parameters, runs Phase A (merge contention) then Phase B (computeIfAbsent race), returns the full ordered trace plus sumOfFinalCounters and computeExecutions' }
      ]
    },
    {
      name: 'ConcurrentHashMapController',
      description: 'REST facade: POST /api/concurrency/concurrent-hashmap/run synchronously returns trace and completed-run metrics after both phases succeed.',
      fields: [],
      methods: [
        { name: 'run(RunRequest)', returns: 'ResponseEntity<RunResult>', description: 'Delegates to ConcurrentHashMapService.run and returns 200 with the full trace' }
      ]
    }
  ],
  designPatterns: [
    {
      name: 'Lock Striping',
      used: true,
      explanation: 'Fixed stripes separate ordinary operations on different stripe locks; colliding keys serialize. Shared recording still contends, and a run demonstrates conservation and one successful CONFIG installation rather than CPU speedup.'
    },
    {
      name: 'Monitor Object (per segment)',
      used: true,
      explanation: 'Each stripe has its own ReentrantLock and HashMap. The service owns two separate maps, COUNTERS and CONFIG. The shared trace collector is another synchronization boundary.'
    },
    {
      name: 'Observer (via TraceRecorder callback)',
      used: true,
      explanation: 'StripedHashMap never knows who is listening — it just calls TraceRecorder.record() on every event. The service supplies a concrete recorder that appends to a trace list; a test can supply a recorder that trips a CountDownLatch or increments a counter instead.'
    },
    {
      name: 'Facade',
      used: true,
      explanation: 'ConcurrentHashMapService hides thread creation, latch-gated release, timeout handling and trace assembly behind one run(RunRequest) call; the controller and callers never touch Thread, ReentrantLock or CountDownLatch directly.'
    }
  ],
  principles: [
    {
      name: 'Single Responsibility (SRP)',
      description: 'StripedHashMap only implements the locking/storage contract. ConcurrentHashMapService only orchestrates threads and assembles results. TraceRecorder only records. Nobody mixes the concurrency primitive with HTTP concerns.'
    },
    {
      name: 'Open/Closed (OCP)',
      description: 'New instrumentation (e.g. a recorder that also emits metrics, or a latch-tripping test recorder) plugs in via the TraceRecorder functional interface without touching StripedHashMap\'s locking logic at all.'
    },
    {
      name: 'Dependency Inversion (DIP)',
      description: 'StripedHashMap depends on the TraceRecorder abstraction, not on how or whether events are stored — tests inject a NOOP or a counting recorder without changing the map.'
    },
    {
      name: 'Fail Fast',
      description: 'ConcurrentHashMapService validates stripe, thread, increment, key and racer limits up front and throws a typed InvalidMapParametersException before a single thread is ever started.'
    }
  ],
  oopConcepts: [
    {
      name: 'Encapsulation — segment-guarded state',
      description: 'Data operations guard the selected HashMap and expose no internal map or lock. Trace-only mapSize reads other stripes without locking them, so aggregate telemetry is only best effort. User callbacks must be nonrecursive.',
      alternative: 'A whole-map atomic snapshot would require a different synchronization protocol; sequential size() and trace mapSize do not provide one.'
    },
    {
      name: 'Composition — Service composes the primitive',
      description: 'ConcurrentHashMapService has-a StripedHashMap (in fact two, one per phase) per run; it never subclasses or extends the map, keeping the primitive reusable outside any orchestration concern.',
      alternative: 'Could bake thread orchestration into the map itself, but that would defeat the point of demonstrating the primitive in isolation.'
    },
    {
      name: 'Record components and mutable result collections',
      description: 'TraceEvent has immutable scalar components. RunResult is a record with final references, but its result lists remain mutable Java collections. Serialized browser responses are separate values; records alone do not make collections deeply immutable.',
      alternative: 'Final record references do not prevent clearing or editing a referenced list. Browser replay uses the serialized value, not an alias to a server collection.'
    }
  ],
  extensibility: [
    {
      area: 'Resizing (rehashing)',
      description: 'A production striped map would need to grow segmentCount under load and rehash keys across a larger array — this module keeps segmentCount fixed for a run to keep the locking story simple to visualize.',
      difficulty: 'Hard'
    },
    {
      area: 'Fairness policy',
      description: 'A future fair-lock option could favor longer-waiting lock acquisitions; it would not guarantee thread scheduling, CPU parallelism, an authored winner or a fixed wakeup order.',
      difficulty: 'Easy'
    },
    {
      area: 'Per-key fine-grained locking',
      description: 'Instead of striping by segment, a hash-of-key-to-lock-object scheme (like the real ConcurrentHashMap\'s later bin-level synchronization) would shrink contention further at the cost of many more lock objects.',
      difficulty: 'Medium'
    },
    {
      area: 'Streaming trace instead of batch',
      description: 'Replace the synchronous "wait for the whole run, return the trace" contract with Server-Sent Events so a much longer or slower run could be watched live instead of replayed after the fact.',
      difficulty: 'Hard'
    }
  ],
  tradeoffs: [
    'Built the primitive from scratch on an array of ReentrantLock + plain HashMap instead of wrapping java.util.concurrent.ConcurrentHashMap, because the whole point of this module is to demonstrate the segment-locking mechanism itself, not to re-export a JDK class — a one-line wrapper would visualize nothing.',
    'Chose lock striping (coarse, per-segment) over per-bucket or per-node locking: simpler to reason about and visualize as "N locks, N buckets" at the cost of more contention than the real modern ConcurrentHashMap achieves with its finer-grained bin-level synchronization.',
    'size() acquires and releases each stripe sequentially for ordinary nonrecursive calls. It avoids an internal all-stripe acquisition protocol but does not provide an atomic aggregate or general callback deadlock freedom.',
    'Input caps bound work in the synchronous API. Each phase uses a nominal 20-second join deadline; failure interrupts workers without joining their exits. No hard wall-clock or server-cancellation guarantee is claimed.',
    'segmentSize is observed under its stripe lock; mapSize reads other HashMap size fields without owning their locks and is best-effort trace telemetry only. RELEASED is announced before unlock; nested finally still unlocks if that callback throws, without rolling back committed state.'
  ],
  solid: [
    { principle: 'Single Responsibility', details: 'StripedHashMap = locking/storage primitive; ConcurrentHashMapService = thread orchestration across two phases; ConcurrentHashMapController = HTTP boundary.' },
    { principle: 'Open/Closed', details: 'New event consumers (metrics, logging, a different frontend) plug in via TraceRecorder without modifying the map.' }
  ]
};
