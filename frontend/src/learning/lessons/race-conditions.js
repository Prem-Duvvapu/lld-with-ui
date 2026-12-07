import classModel from '../class-models/race-conditions';
import source0 from '../examples/raceconditions/CriticalCounter.java?raw';
import source1 from '../examples/raceconditions/OwnedThreads.java?raw';
import source2 from '../examples/raceconditions/RaceConditionsDemo.java?raw';
import source3 from '../examples/raceconditions/RaceExperiment.java?raw';
import source4 from '../examples/raceconditions/RaceResult.java?raw';
import source5 from '../examples/raceconditions/SplitCounter.java?raw';
import output from '../examples/raceconditions-output.txt?raw';
import snapshots from '../examples/raceconditions-snapshots.json';

export default {
  "id": "race-conditions",
  "summary": "Reproduce a lost update with two real workers, then protect the full read-check-update invariant rather than relying on volatile or a lucky schedule.",
  "prerequisites": "Thread Lifecycle and States: start, bounded coordination, interruption and join; the example introduces monitor-based critical sections.",
  "objectives": [
    "Separate visibility, atomic reads/writes and compound-operation atomicity.",
    "Explain a controlled lost update and a check-then-act capacity race with actual joined workers.",
    "Choose one shared critical section and state its ownership, overflow and happens-before boundaries."
  ],
  "problem": "A counter works when one caller increments twice. Two callers both read zero and then both write one, losing an update. A capacity check can likewise allow two callers to claim the last slot. Which complete operation needs exclusion, and what evidence distinguishes correctness from a test that merely got lucky?",
  "explanation": [
    {
      "title": "Execute the simplest baseline",
      "text": "RaceExperiment first executes two split read/write increments on one thread, producing two. Single-thread confinement needs no lock. SplitCounter intentionally exposes read and write separately, making stale decisions possible as soon as callers share it. Its volatile field makes individual reads and writes visible with volatile ordering, but a read followed by addition and write is several actions, not an atomic increment."
    },
    {
      "title": "Make a broken interleaving explicit",
      "text": "Each real worker reads zero, counts down bothRead, then waits for writeAllowed. Only after both reads does the coordinator release writes of one. The result is deterministically one. This is a deliberate controlled interleaving, not a claim that natural scheduling always loses an update. Coordination establishes visibility and orders the reads before the writes; the failure remains a higher-level lost-update race even without claiming an unordered plain-field JMM data race. Volatile cannot turn those separate operations into a transaction."
    },
    {
      "title": "Choose the complete critical section",
      "text": "CriticalCounter synchronizes every read and update on the same instance monitor. increment performs checked addition and assignment under one acquisition. tryIncrement includes reading the current count, comparing with the limit and incrementing in the same critical section. Two attempts on limit one have one winner and final count one. The test asserts the invariant and success count, never a particular worker name or acquisition order. Synchronizing on a different monitor for each caller would not exclude them."
    },
    {
      "title": "Separate ordering from exclusion",
      "text": "An unlock on a monitor happens-before a subsequent lock of the same monitor; this provides visibility as well as exclusion. Thread.start publishes prior setup, latch coordination orders the staged experiment, and join makes worker completion visible to the caller. A volatile read/write pair has visibility ordering but not the compound atomicity required by check-then-act. ConcurrentHashMap similarly protects its own map operations; it does not automatically protect a mutable object’s multi-step business invariant."
    },
    {
      "title": "Do not coordinate peers inside their needed monitor",
      "text": "The shared start gate sits before either complete operation. No barrier is placed inside synchronized while another participant needs that same monitor to reach the barrier. Workers finish or the owned harness interrupts and joins them within bounded deadlines. Worker failures propagate rather than silently disappearing. This owns experiment lifecycle without measuring CPU speed or proving physical parallelism."
    },
    {
      "title": "Preserve state on rejected operations",
      "text": "CriticalCounter rejects a negative initial value or negative limit. Math.incrementExact is evaluated before assignment, so overflow at Integer.MAX_VALUE throws without changing the count. A false tryIncrement result is a normal capacity rejection with unchanged state; invalid input and overflow are exceptions. Mutable counters are instance-owned: two different CriticalCounter instances do not share counts or monitors. Snapshots are scalar reads, not a guarantee that a later operation sees the same value."
    },
    {
      "title": "Name the remaining limits",
      "text": "The monitor makes these operations atomic only for callers using this counter’s synchronized API. It does not make a multi-counter transfer atomic, coordinate unrelated objects or undo external effects. There is no fairness guarantee; an eligible contender can be delayed or starved by scheduling. The illustration replays recorded Java observations in the browser, not a scheduler simulation or browser cancellation mechanism."
    }
  ],
  "quiz": {
    "prompt": "Both workers have already read zero from a volatile counter before either is allowed to write observed + 1. After both finish, what is recorded?",
    "options": [
      {
        "id": "one",
        "text": "One, because both writes store the same computed value",
        "correct": true,
        "feedback": "Correct. Volatile does not merge the two stale calculations; each worker writes one in this deliberately staged execution."
      },
      {
        "id": "two",
        "text": "Two, because volatile makes read-plus-write one atomic operation",
        "feedback": "Volatile provides visibility for individual accesses. The separate read, add and write remain a compound operation."
      },
      {
        "id": "unknown",
        "text": "The recorded result is unknowable even with both reads coordinated",
        "feedback": "Natural schedules vary, but this experiment explicitly completes both zero reads before permitting writes, so both writes store one."
      },
      {
        "id": "parallel",
        "text": "One proves simultaneous execution on multiple CPU cores",
        "feedback": "The outcome demonstrates an allowed interleaving, not CPU parallelism or core placement."
      }
    ]
  },
  "exercise": "Implement an AdmissionCounter for a workshop limit of three. First stage four real callers so each checks the same initial count before any commits, demonstrating over-admission. Then expose one synchronized tryAdmit operation and a synchronized snapshot so exactly three of four attempts succeed, count never exceeds three and rejection preserves it. Use different data from the two-increment example and justify whether a multi-room transfer would require a larger invariant.",
  "rubric": [
    "Execute a plain one-thread baseline and a deliberately controlled stale-check failure; state which interleaving is staged and which worker order remains unspecified.",
    "Keep limit check and count update under one shared monitor. Assert three successes and one rejection from four actual callers, not the name of a winner.",
    "Check zero/negative limits and checked overflow without state mutation. Explain visibility separately from compound atomicity.",
    "Coordinate before the critical section, propagate worker exceptions and release/interrupt/join in finally with bounded termination checks.",
    "Describe the instance boundary and the extra design needed for a transfer involving two rooms. Do not infer scheduler fairness or global atomicity."
  ],
  "pitfalls": [
    "A test with many iterations but no controlled schedule may miss a race; a passing run is not a proof of race absence.",
    "A lock around assignment alone cannot repair a stale decision made before acquisition.",
    "Volatile visibility and thread-safe containers do not automatically protect a complete domain invariant.",
    "Browser playback records Java observations and cannot interrupt or roll back JVM work."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Inspect last-spot allocation",
    "text": "E13’s ParkingLotRepository.occupySpot holds spotLock across getAvailableSpots, strategy selection and setting occupied. This closes the competing last-spot search-and-claim window among callers using that operation. ParkingLotConcurrencyTest separately contests last-spot and ticket-exit operations. The dedicated lesson test exercises a fresh isolated repository’s last spot; no live server is used. This does not assert that every repository read is a locked snapshot, that exposed mutable models cannot be misused, or that completeExit plus releaseSpot is one transaction.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/test/java/com/lld/parkinglot/ParkingLotConcurrencyTest.java",
      "backend/src/test/java/com/lld/learning/RaceConditionsLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "A race concerns a broken operation-level invariant; controlled coordination can expose it without a lucky schedule.",
    "Visibility does not imply atomicity of a read-check-update sequence.",
    "Protect the whole invariant using one shared mechanism and own every worker’s failure and cleanup."
  ],
  "references": [
    {
      "title": "Java Language Specification 17: Happens-before and data races",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    },
    {
      "title": "Oracle Java 17: CountDownLatch memory effects",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CountDownLatch.html"
    },
    {
      "title": "Java Language Specification 17: synchronized statement",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-14.html#jls-14.19"
    }
  ],
  classModel,
  visual: { title: "A controlled lost update and complete operations", summary: "Recorded Java results; the browser does not execute Java or schedule threads.", snapshots },
  code: [{ filename: 'raceconditions/CriticalCounter.java', source: source0 }, { filename: 'raceconditions/OwnedThreads.java', source: source1 }, { filename: 'raceconditions/RaceConditionsDemo.java', source: source2 }, { filename: 'raceconditions/RaceExperiment.java', source: source3 }, { filename: 'raceconditions/RaceResult.java', source: source4 }, { filename: 'raceconditions/SplitCounter.java', source: source5 }],
  output,
  run: "javac --release 17 -d out raceconditions/CriticalCounter.java raceconditions/OwnedThreads.java raceconditions/RaceConditionsDemo.java raceconditions/RaceExperiment.java raceconditions/RaceResult.java raceconditions/SplitCounter.java\njava -cp out com.lld.learning.examples.raceconditions.RaceConditionsDemo"
};
