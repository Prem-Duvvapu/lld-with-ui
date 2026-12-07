import classModel from '../class-models/locking-granularity';
import source0 from '../examples/lockinggranularity/KeyLedger.java?raw';
import source1 from '../examples/lockinggranularity/GranularityExperiment.java?raw';
import source2 from '../examples/lockinggranularity/LockingGranularityDemo.java?raw';
import output from '../examples/locking-granularity-output.txt?raw';
import snapshots from '../examples/locking-granularity-snapshots.json';

export default {
  "summary": "Choose lock scope from invariants, observe disjoint-key admission, and preserve a two-key invariant through ordered acquisition.",
  "prerequisites": "Mutex: mutual exclusion and atomic critical sections. The example explains fixed key order before acquiring more than one lock.",
  "objectives": [
    "Distinguish operations that share an invariant from independent operations.",
    "Compare coarse and disjoint-key locks without fabricating speed or CPU-parallelism results.",
    "Account for multi-key lock order, consistent reads and failure-before-mutation."
  ],
  "problem": "Two account keys can be read separately, but moving units between them must preserve their combined total. One global lock is easy to reason about and serializes unrelated work. Per-key locks can admit disjoint work but complicate transfers and snapshots. Which invariant determines the right scope, and what evidence could justify adding complexity?",
  "explanation": [
    {
      "title": "Start with the sequential invariant",
      "text": "The executed plain baseline moves three units from balances 10/10 to 7/13 and preserves total20. In single-threaded local code no lock is needed. With shared mutation, debit and credit are one invariant-preserving operation. A coarse lock can guard the whole pair, every transfer and every snapshot. That design is often the right initial choice: fewer locks, a smaller proof and no cross-key acquisition order to maintain."
    },
    {
      "title": "Observe a held scope rather than benchmark speed",
      "text": "GranularityExperiment directly constructs the two lock scopes. The controller holds key A while another owned thread makes an immediate tryLock attempt for key B. When B aliases A’s coarse lock the attempt returns false; when B is distinct it returns true and the worker completes while A remains held. Each worker is joined while the controller still holds A. These are controlled acquisition outcomes, not elapsed-time measurements, natural overlap observations or evidence of CPU parallelism. The example deliberately does not claim the application runs faster."
    },
    {
      "title": "Keep the right invariants under fine locks",
      "text": "KeyLedger uses two fixed account locks for per-key balance reads. A transfer needs both keys; it acquires min(from,to) then max(from,to), regardless of direction. A same-key transfer is a validated no-op with one acquisition. total takes key0 then key1 for a consistent aggregate. Reading each balance in separate method calls can observe different moments, so that pair is not an atomic snapshot even though each individual read is safe."
    },
    {
      "title": "Validate and calculate before publishing",
      "text": "The constructor rejects negative balances and an overflowing combined total. Keys must be zero or one; amounts cannot be negative. A transfer verifies sufficient balance, computes debit and credit with checked arithmetic, then assigns both while holding both locks. Validation or calculation failure leaves both values unchanged and finally releases acquired locks. With conserved nonnegative total bounded by Long.MAX_VALUE, later valid transfers cannot overflow the receiving balance; checked arithmetic documents and defends that boundary."
    },
    {
      "title": "Order is a protocol, not an optional detail",
      "text": "Every operation acquiring multiple account locks must follow the same key order, including future batch reads, transfers and maintenance. Opposite-direction transfers still acquire zero then one, so they do not wait in a circular pair. Fixed locks live for the ledger lifetime; there is no dynamic lock-map replacement/eviction to split ownership. Generalizing to unbounded keys needs stable lock identity, a total order, lifecycle handling and a policy for callbacks or reentrant operations. This example holds no foreign callback under its ledger locks."
    },
    {
      "title": "Visibility and cost remain part of correctness",
      "text": "Unlock and later successful acquisition of the same lock publish writes protected by that lock. Distinct locks protect disjoint balances; they do not automatically publish unrelated state or make global iteration consistent. More locks cost memory and acquisitions, and increase protocol complexity. A hot key, striped-key collision or global invariant can erase the hoped-for independence. Measure representative workload throughput, latency and contention separately before changing a correct coarse design; no fabricated benchmark appears here."
    },
    {
      "title": "Progress is conditional",
      "text": "Neither default nonfair ReentrantLock nor this fixed order promises scheduler fairness, starvation freedom or bounded acquisition duration. Lock ordering prevents this particular lock-order cycle, not deadlock involving arbitrary external locks. The experiment uses immediate attempts so its helper never blocks on the controller-held lock; cleanup unlocks the controller, interrupts and joins owned threads. KeyLedger is a small in-memory teaching object with ordinary non-interruptible lock calls, not a cancellation-aware financial transaction service."
    }
  ],
  "quiz": {
    "prompt": "Two concurrent transfers move units in opposite directions between keys0 and1. Which acquisition policy preserves the lesson’s no-cycle argument?",
    "options": [
      {
        "id": "order",
        "text": "Both acquire key0 before key1, regardless of transfer direction",
        "correct": true,
        "feedback": "Correct. A common total order prevents this two-lock circular wait and lets the transfer hold both invariants together."
      },
      {
        "id": "source",
        "text": "Each acquires its source key first",
        "feedback": "Opposite directions can then hold opposite first locks and wait for each other."
      },
      {
        "id": "fine",
        "text": "Use a different lock for every method call, even on the same key",
        "feedback": "Different locks for shared state do not exclude each other. Lock identity must be stable for each protected invariant."
      },
      {
        "id": "read",
        "text": "Read each balance separately and treat the pair as one consistent snapshot",
        "feedback": "Independent reads may span a transfer. total must hold both locks for one aggregate observation."
      }
    ]
  },
  "exercise": "Model a three-bin offline stock ledger with nonnegative quantities, single-bin reads, an atomic split shipment from one source into two distinct destination bins and a consistent three-bin snapshot. Compare a single global lock with a fixed per-bin alternative. Reject duplicate bins and insufficient stock before any debit or credit. Use controlled held-bin acquisition observations, then run differently directed splits under one ascending bin order. Do not report timings as performance results.",
  "rubric": [
  "State why one-bin reads need one lock while a split shipment and global snapshot need all three. A shared best-bin search-and-claim policy may require a wider scope than a single-bin write.",
  "Give both designs equivalent success/rejection behavior; reject unknown or repeated bins, negative quantities, overflowing sums and insufficient source stock before mutation.",
  "Use one stable total acquisition order for split shipments and snapshots with reverse-order finally release. Assert conserved total and no partial debit after rejection.",
  "Coordinate real owned threads with latches or immediate lock attempts. Verify disjoint admission and contention outcomes, then join every worker without arbitrary sleeps.",
  "Document lock memory/complexity costs, hot-bin contention and absent fairness/cancellation guarantees. Propose separate realistic measurements before claiming faster performance."
],
  "pitfalls": [
    "Finer granularity cannot safely split an invariant that spans selection, claim or multiple records.",
    "A collection of individually safe reads is not necessarily a consistent aggregate.",
    "No CPU parallelism, throughput advantage or scheduler fairness follows from a successful disjoint tryLock.",
    "Recorded Java fields are authored playback data, not a browser lock implementation."
  ],
  "module": {
    "path": "/concurrent-hashmap",
    "title": "Compare segments with whole-lot selection",
    "text": "E14 StripedHashMap has one exclusive ReentrantLock and HashMap per segment. get, put and remove lock their selected segment; distinct keys may collide in the same segment. Readers and writers share that exclusive lock, so this is not a reader-writer design or the current JDK ConcurrentHashMap implementation. size visits segments one at a time and is not one atomic global snapshot; trace-only totalSizeUnderNoLock reads other segment sizes without their locks and must not be used as a consistency guarantee. E13 ParkingLotRepository.occupySpot instead holds one spotLock across whole-lot candidate search and claim because assignment strategies examine the lot. Per-spot write locks alone would not preserve that selection invariant. Neither module establishes that finer always runs faster.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/concurrenthashmap/model/StripedHashMap.java",
      "backend/src/test/java/com/lld/concurrency/concurrenthashmap/StripedHashMapConcurrencyTest.java",
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/test/java/com/lld/parkinglot/ParkingLotConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "Choose scope from the complete invariant before optimizing contention.",
    "Disjoint locks permit independent admission; multi-key operations need stable identity and common ordering.",
    "Treat aggregate consistency, fairness, cancellation and measured performance as separate requirements."
  ],
  "references": [
    {
      "title": "Java 17 ReentrantLock: ownership and fairness limits",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Java 17 Lock: memory synchronization and acquisition forms",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Lock.html"
    },
    {
      "title": "Java Language Specification 17: happens-before order",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    }
  ],
  "id": "locking-granularity",
  classModel,
  visual: { title: "Controlled observations recorded from Java", summary: "Recorded Java results · the browser does not execute Java or control its scheduler", snapshots },
  code: [{ filename: "lockinggranularity/KeyLedger.java", source: source0 }, { filename: "lockinggranularity/GranularityExperiment.java", source: source1 }, { filename: "lockinggranularity/LockingGranularityDemo.java", source: source2 }],
  output,
  run: "javac --release 17 -d out lockinggranularity/KeyLedger.java lockinggranularity/GranularityExperiment.java lockinggranularity/LockingGranularityDemo.java\njava -cp out com.lld.learning.examples.lockinggranularity.LockingGranularityDemo"
};
