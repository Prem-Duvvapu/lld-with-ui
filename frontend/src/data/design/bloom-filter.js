// designDetails — bloom-filter
// Single source of truth for this module. One file per module: duplicate keys in a
// shared object literal previously let JavaScript silently discard the richer entry.

export default {
  title: 'Concurrent Bloom Filter — Design Details',
  tldr: [
    'A Bloom filter built from BitSet and two distinct deterministic functions, String.hashCode() and FNV-1a over UTF-8, combined as floorMod(h1 + i*h2, bitSize). This implementation does not establish statistical independence or a false-positive-rate theorem.',
    'A single ReentrantLock guards the shared BitSet, since BitSet is not thread-safe and multiple adder threads set bits concurrently — every attempt, per-bit check and completion is recorded from inside the critical section so reported bit counts are never racy',
    'A run service spins up real adder Thread objects that add a fixed deterministic word batch, then deterministically hunts down a genuine false positive by scanning probe-0..probe-999 against the real, populated filter and stopping at the first hit',
    'After a successful completed insertion, the same filter with no deletion or reset has no false negatives for that item. A never-added item can still be a false positive when its positions are already set.',
    'The frontend replays the exact recorded trace it gets back from POST /run and renders the discovered false positive with real visual weight, since watching a Bloom filter "lie" about presence is the whole point of the demo'
  ],
  requirements: [
    'add(item) must insert an item into the filter by setting k deterministically-derived bit positions',
    'After a completed successful insertion, mightContain(item) must return true on that same filter with no deletion or reset. A false query result means definitely absent; true means possibly present, including false positives.',
    'mightContain(item) may return true for an item never added, if all of its k positions happen to already be set by other items (a false positive) — this must be observable, not hidden',
    'Both hash computations must be deterministic and independent of JVM identity hashing. Distinct algorithms do not by themselves prove statistical independence.',
    'Multiple threads must be able to add() concurrently without corrupting the shared bit array',
    'Every meaningful state transition (attempt, per-bit set/collision, completion, query hit/miss/result) must be observable with a timestamp and thread identity for diagnostics/visualization',
    'Input ceilings bound work and response size. Normal success joins the workers; nominal join deadlines and interrupt requests do not guarantee a hard wall-clock limit or joined worker exit after failure.',
    'The false-positive search itself must be a genuine, traced query against the real filter — not a canned or precomputed answer'
  ],
  entities: [
    {
      name: 'BloomFilter',
      description: 'A fixed-size BitSet guarded by one ReentrantLock, with two distinct deterministic hash computations combined to derive k positions.',
      fields: [
        { name: 'bitSize (m)', type: 'int', description: 'Total number of bits in the underlying array' },
        { name: 'hashCount (k)', type: 'int', description: 'Number of bit positions derived and set/checked per item' },
        { name: 'bits', type: 'BitSet', description: 'The shared bit array; not thread-safe on its own, hence the lock' },
        { name: 'lock', type: 'ReentrantLock', description: 'Guards every read and write of bits — the only thing making concurrent add() safe' },
        { name: 'recorder', type: 'TraceRecorder', description: 'Reports every attempt/bit-event/result from inside the critical section' }
      ],
      methods: [
        { name: 'add(item)', returns: 'void', description: 'Computes k positions via double hashing, sets each unset one, records BIT_ALREADY_SET/BIT_NEWLY_SET per position' },
        { name: 'mightContain(item)', returns: 'boolean', description: 'Checks each of the k positions in order; short-circuits to false on the first unset bit; true only if every position is set' },
        { name: 'cardinalityEstimate()', returns: 'int', description: 'BitSet.cardinality() under the lock — how many bits are currently set, a fill-factor signal' }
      ]
    },
    {
      name: 'Double Hashing (Kirsch–Mitzenmacher)',
      description: 'Derives position i as floorMod(h1 + i*h2, bitSize) using exactly two deterministic hash computations. Repeated positions and parameter-dependent collisions are possible; this demo proves recorded examples, not a statistical rate bound.',
      fields: [
        { name: 'h1(item)', type: 'int', description: 'Java\'s specified String.hashCode() polynomial — deterministic per the JDK spec, not JVM identity hashing' },
        { name: 'h2(item)', type: 'int', description: 'Hand-written 32-bit FNV-1a over UTF-8 bytes (offset basis 0x811c9dc5, prime 0x01000193); deterministic and distinct from the String.hashCode polynomial.' }
      ],
      methods: []
    },
    {
      name: 'TraceRecorder',
      description: 'Functional callback the filter invokes, still holding its lock, for every attempt/bit-event/result. Keeps the primitive itself free of any HTTP/JSON/orchestration knowledge.',
      fields: [],
      methods: [
        { name: 'record(type, item, bitIndex, bitsSetSoFar)', returns: 'void', description: 'Appends one fact to the run\'s trace; bitIndex is -1 for whole-operation events not about a specific bit' }
      ]
    },
    {
      name: 'TraceEvent',
      description: 'One immutable, ordered, timestamped fact in the trace — the unit the frontend replays.',
      fields: [
        { name: 'sequence', type: 'long', description: 'Assigned from a single shared AtomicLong so cross-thread ordering is unambiguous even on timestamp ties' },
        { name: 'timestamp / elapsedNanos', type: 'Instant / long', description: 'Wall-clock and run-relative timing' },
        { name: 'threadName', type: 'String', description: 'The real Java thread that produced this event, e.g. adder-2' },
        { name: 'type', type: 'EventType', description: 'ADD_ATTEMPT / BIT_ALREADY_SET / BIT_NEWLY_SET / ADD_COMPLETE / QUERY_ATTEMPT / QUERY_BIT_HIT / QUERY_BIT_MISS / QUERY_RESULT_POSITIVE / QUERY_RESULT_NEGATIVE' },
        { name: 'item / bitIndex / bitsSetSoFar', type: 'String / int / int', description: 'What was involved, which bit (or -1), and the total bit count at that instant' }
      ],
      methods: []
    },
    {
      name: 'QueryOutcome',
      description: 'The result of one mightContain() call made after the concurrent add phase joins, paired with whether the item was genuinely part of the add batch. falsePositive is derived: true only when wasAdded is false but mightContain is true.',
      fields: [
        { name: 'item', type: 'String', description: 'The word queried' },
        { name: 'wasAdded', type: 'boolean', description: 'Whether this item was genuinely part of the fixed add batch' },
        { name: 'mightContain', type: 'boolean', description: 'What the filter genuinely reported' },
        { name: 'falsePositive', type: 'boolean', description: '!wasAdded && mightContain — the central story of the demo' }
      ],
      methods: []
    },
    {
      name: 'BloomFilterService',
      description: 'Orchestrates one run: builds a fresh BloomFilter, starts real adder Threads against it round-robin over a fixed deterministic word batch, joins them, then deterministically searches for a false positive and assembles every QueryOutcome.',
      fields: [
        { name: 'ITEM_BATCH', type: 'List<String>', description: 'Fixed 10-word batch every run adds, e.g. apple/banana/cherry/... — deterministic so results reproduce' },
        { name: 'TRUE_NEGATIVE_CANDIDATES', type: 'List<String>', description: 'Words not in the added batch; any can still report possibly present and must then be labelled a false positive.' },
        { name: 'MAX_BIT_SIZE / MAX_HASH_COUNT / MAX_ADD_THREADS', type: 'int', description: 'Input ceilings bound bit array, hash count and adder thread count; the 20-second join deadline is nominal, not a hard completion guarantee.' }
      ],
      methods: [
        { name: 'run(RunRequest)', returns: 'RunResult', description: 'Validates parameters, starts adders and joins on normal success, then probes at most 1000 candidates and records sample outcomes. Failure requests interruption without joining worker exit; lock() and adder loops do not generally stop on interruption.' }
      ]
    },
    {
      name: 'BloomFilterController',
      description: 'REST facade: POST /api/concurrency/bloom-filter/run synchronously returns trace, query outcomes and falsePositiveDemonstrated on normal completion.',
      fields: [],
      methods: [
        { name: 'run(RunRequest)', returns: 'ResponseEntity<RunResult>', description: 'Delegates to BloomFilterService.run and returns 200 with the full trace' }
      ]
    }
  ],
  designPatterns: [
    {
      name: 'Monitor Object (Lock-guarded shared state)',
      used: true,
      explanation: 'BloomFilter is a textbook monitor: one ReentrantLock guards the entire BitSet, so concurrent add() calls from multiple threads can never interleave a read-then-write on the same bit into a lost update.'
    },
    {
      name: 'Observer (via TraceRecorder callback)',
      used: true,
      explanation: 'The filter never knows who is listening — it just calls TraceRecorder.record() on every event. The service supplies a concrete recorder that appends to a trace list; a test could supply one that trips a CountDownLatch instead.'
    },
    {
      name: 'Facade',
      used: true,
      explanation: 'BloomFilterService hides thread creation, round-robin item assignment, the deterministic false-positive search, and trace assembly behind one run(RunRequest) call; the controller and callers never touch Thread or BitSet directly.'
    },
    {
      name: 'Double hashing (algorithm, not a Strategy implementation)',
      used: true,
      explanation: 'The two hash functions and position formula are private hardcoded methods. hashCount changes a loop bound; there is no interchangeable policy abstraction, so no Strategy implementation is claimed.'
    }
  ],
  principles: [
    {
      name: 'Single Responsibility (SRP)',
      description: 'BloomFilter only implements the hashing/bit-setting contract. BloomFilterService only orchestrates threads, the false-positive search, and result assembly. TraceRecorder only records. Nobody mixes concurrency primitives with HTTP concerns.'
    },
    {
      name: 'Open/Closed (OCP)',
      description: 'New instrumentation (e.g. a recorder that also emits metrics) plugs in via the TraceRecorder functional interface without touching BloomFilter\'s locking or hashing logic at all.'
    },
    {
      name: 'Dependency Inversion (DIP)',
      description: 'BloomFilter depends on the TraceRecorder abstraction, not on how or whether events are stored — tests inject a NOOP recorder without changing the filter.'
    },
    {
      name: 'Fail Fast',
      description: 'BloomFilterService validates bitSize/hashCount/addThreads up front and throws a typed InvalidBloomFilterParametersException before a single thread is ever started.'
    },
    {
      name: 'Honesty over a clean demo',
      description: 'If a true-negative candidate happens to collide onto already-set bits, the service reports it as a false positive rather than hiding or excluding it — the whole point of this module is to show the real probabilistic behavior, not a scripted one.'
    }
  ],
  oopConcepts: [
    {
      name: 'Encapsulation — lock-guarded bit array',
      description: 'The BitSet is private; every read and write happens under the same ReentrantLock, so no caller can observe or corrupt a torn state during a concurrent add().',
      alternative: 'Could expose the BitSet directly for callers to manipulate, but that would defeat the whole purpose of the lock and let races reappear outside the class.'
    },
    {
      name: 'Composition — Service composes the primitive',
      description: 'BloomFilterService has-a BloomFilter per run; it never subclasses or extends the filter, keeping the primitive reusable outside any orchestration concern.',
      alternative: 'Could bake thread orchestration and the false-positive search into the filter itself, but that would defeat the point of demonstrating the primitive in isolation.'
    },
    {
      name: 'Immutable scalar outcomes and mutable result collections',
      description: 'TraceEvent and QueryOutcome have immutable scalar components. RunResult has final record references but its queries and trace lists are mutable; itemsAdded is an immutable fixed list. Serialized browser responses are separate values, not live Java aliases.',
      alternative: 'A deeply immutable result would need defensive immutable collection copies. Record syntax alone does not provide that guarantee.'
    }
  ],
  extensibility: [
    {
      area: 'Deletable / counting Bloom filter',
      description: 'Swap BitSet for an int[] of small counters instead of single bits; add() increments, a new remove() decrements, and mightContain() checks counter > 0 — supports deletion at the cost of more memory per slot.',
      difficulty: 'Medium'
    },
    {
      area: 'Optimal k/m calculator',
      description: 'Given an expected item count n and a target false-positive rate p, expose a helper computing the theoretically optimal bitSize and hashCount (m = -n·ln(p)/ln(2)^2, k = (m/n)·ln(2)) instead of requiring the caller to guess.',
      difficulty: 'Easy'
    },
    {
      area: 'Scalable Bloom filter',
      description: 'Chain multiple BloomFilter instances of geometrically increasing size, querying all and adding to the newest, so the false-positive rate stays bounded as the item count grows past the original sizing.',
      difficulty: 'Hard'
    },
    {
      area: 'Streaming trace instead of batch',
      description: 'Replace the synchronous "wait for the whole run, return the trace" contract with Server-Sent Events so a much larger bitSize/item batch could be watched live instead of replayed after the fact.',
      difficulty: 'Hard'
    }
  ],
  tradeoffs: [
    'Built the primitive from scratch on BitSet + two hand-rolled hash functions instead of a probabilistic-structures library, because the whole point of this module is to demonstrate the double-hashing technique itself, not to re-export someone else\'s implementation.',
    'Double hashing derives k positions from two fixed deterministic computations. It can repeat positions; these examples do not establish independence or statistically equivalent rates for this finite implementation.',
    'The item batch, true-negative candidates, and false-positive search are all fixed/deterministic rather than client-supplied, trading flexibility for reproducibility — the demonstrated false positive must be the same every time for a given bitSize/hashCount, not a coin flip.',
    'Queries execute on the calling thread after adders join normally. This keeps recorded sample interpretation straightforward; it is not a measured claim that parallel querying can never help.',
    'A smaller bitSize relative to the item count is what makes the false-positive demo reliable (more collisions) — this is presented honestly as the accuracy/space trade-off, not smoothed over: shrink bitSize or grow hashCount and the story changes.'
  ],
  solid: [
    { principle: 'Single Responsibility', details: 'BloomFilter = hashing + bit-guarding primitive; BloomFilterService = thread orchestration + false-positive search; BloomFilterController = HTTP boundary.' },
    { principle: 'Open/Closed', details: 'New event consumers (metrics, logging, a different frontend) plug in via TraceRecorder without modifying the filter; new k values plug into double hashing without new hash functions.' }
  ]
};
