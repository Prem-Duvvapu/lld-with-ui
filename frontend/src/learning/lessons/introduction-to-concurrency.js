import classModel from '../class-models/introduction-to-concurrency';
import source0 from '../examples/concurrencyintro/Capacity.java?raw';
import source1 from '../examples/concurrencyintro/IntroExperiment.java?raw';
import source2 from '../examples/concurrencyintro/IntroReport.java?raw';
import source3 from '../examples/concurrencyintro/OwnedThreads.java?raw';
import output from '../examples/introduction-to-concurrency-output.txt?raw';
import snapshots from '../examples/introduction-to-concurrency-snapshots.json';

export default {
  "id": "introduction-to-concurrency",
  "summary": "Start with one available place and two callers. Execute a sequential baseline, force a broken compound claim in real Java, then protect the complete invariant and own every worker through termination.",
  "prerequisites": "Classes and Objects. This lesson introduces threads, task lifetimes, a monitor, atomic operations, latches and interruption in the example; no concurrency lesson is assumed.",
  "objectives": [
    "Name a shared invariant and distinguish a task from the thread executing it.",
    "Trace one legal sequential claim and a controlled stale-read schedule that grants two claims.",
    "Explain why visibility, atomic operations, whole-operation exclusion and worker cleanup are separate responsibilities."
  ],
  "problem": "A workshop has one remaining place. Two independent requests may overlap. Each must report success only if it actually claims a place, so successful claims plus remaining places must equal the initial capacity. Calling the same method twice sequentially is easy; what changes when both requests read availability before either commits?",
  "explanation": [
    {
      "title": "Work can be in progress together",
      "text": "A task is a unit of work with a start and a completion. A thread executes instructions for tasks. Concurrency allows multiple task lifetimes to be in progress together, including waiting and interleaving on one processor. It does not require simultaneous CPU execution. A sequential caller finishes one claim before beginning the next; IntroExperiment executes that plain baseline first with a Capacity of one. Only one of its two calls succeeds."
    },
    {
      "title": "Write the invariant before choosing a primitive",
      "text": "For this bounded no-release example, accepted claims + remaining = initial capacity, with remaining nonnegative and each acceptance counted exactly once. A legal schedule is read one, claim and set zero, then reject the second caller. The controlled broken schedule is A reads one; B reads one; release both commits; each writes zero and reports success. Both writes store the same value, so inspecting only the final zero hides the violated invariant. The fixture records two wins against one place."
    },
    {
      "title": "Control a real interleaving without pretending it is natural",
      "text": "The broken counter uses AtomicInteger.get and set, individually atomic operations with their own visibility guarantees. Each worker retains its observed value locally, counts down reads, then waits at commit. The coordinator releases commit only after both reads. This is real Java deliberately arranged to expose a compound-operation bug, not a measured probability of failure under an uncontrolled scheduler. The failure does not require a Java data race: individually safe operations can still form a logically broken transaction."
    },
    {
      "title": "Keep check and mutation under one guard",
      "text": "Capacity.tryClaim synchronizes on that Capacity instance for the entire predicate and decrement. Both guarded workers call the same instance. Exactly one succeeds; the other sees zero. remaining() uses the same monitor. A lock around only the write, separate locks per caller, or replacing only the field with volatile would not cover the whole claim. This simple monitor is adequate here; it does not schedule fairly or protect unrelated counters or external transactions."
    },
    {
      "title": "Explain visibility and publication separately",
      "text": "Starting a thread publishes actions before start to that thread. A successful join makes its completed actions visible to the joining caller. Latch countdown/await and monitor unlock/subsequent lock also supply happens-before edges. Local observed values belong to their own invocations; the shared counter and coordination objects are heap objects reached by multiple workers. Visibility means an observation is ordered and available; atomicity means the required operation cannot be split. Neither word alone means an entire multi-object workflow is safe."
    },
    {
      "title": "Own failure, cancellation and cleanup",
      "text": "OwnedThreads is package-private lifecycle plumbing for these finite lesson jobs. Each await and the join phase has a five-second safety deadline, not a performance target. Worker failures are captured and checked after joins; try-with-resources interrupts and joins every started worker on all exits. Cleanup temporarily clears a caller interrupt to join, then restores it. cancelWaitingTask explicitly handles InterruptedException, restores the worker flag and returns. Interruption requests cooperation; it is not forced termination, rollback or browser cancellation. A noncooperating arbitrary job is outside this helper contract. No daemon-only workaround or sleep establishes correctness."
    },
    {
      "title": "Keep liveness claims bounded",
      "text": "The monitor establishes exclusion, not bounded scheduling latency or starvation freedom. A slow or starved machine may miss the experiment safety deadline and report failure rather than fabricate observations. A successful run proves the stated count and cleanup observations in that run; it is not a fairness test or a claim that all system invariants are protected."
    }
  ],
  "quiz": {
    "prompt": "Both controlled workers read one before either writes. Each then stores observed minus one. Which result exposes the bug?",
    "options": [
      {
        "id": "0",
        "text": "Two successes and zero remaining",
        "correct": true,
        "feedback": "Correct. Both callers accepted the same one place; a plausible final counter does not prove the whole invariant."
      },
      {
        "id": "1",
        "text": "One success because AtomicInteger makes the whole claim atomic",
        "correct": false,
        "feedback": "Only individual get and set operations are atomic. The conditional claim spans both calls and a retained local observation."
      },
      {
        "id": "2",
        "text": "Two successes and negative one remaining",
        "correct": false,
        "feedback": "Each writes its own observed one minus one, so both store zero. A lost update can hide over-allocation without a negative count."
      },
      {
        "id": "3",
        "text": "No conclusion unless the workers ran on two CPU cores",
        "correct": false,
        "feedback": "The arranged stale-read schedule can occur through interleaving on one core. Physical parallel execution is unnecessary for this invariant failure."
      }
    ]
  },
  "exercise": "Build a Java 17 two-request equipment checkout with initial stock two and three owned request threads. First execute three plain sequential calls. Then use coordination to make all three broken requests read stock before any commit and record the over-acceptance. Repair the complete check/decrement under one shared guard. Add a waiting audit task that handles interruption and exits; do not launch a server. Use a different domain and stock from the example.",
  "rubric": [
    "State accepted + remaining = two, remaining >= zero, and no duplicate acceptance. Write the legal sequential and deliberately broken schedules before implementing them.",
    "For the broken controlled run assert three accepted with one remaining; explain that this violates conservation even though remaining is positive. Do not rely on repeated random attempts or a sleep.",
    "For the guarded run assert exactly two accepted and zero remaining without asserting winner identity or completion order. Also exercise zero stock and rejected negative construction.",
    "Assert every owned thread is joined on success, worker failure and owner interruption. A waiting task must acknowledge cancellation; restore interruption when handling it. Bound all waits and release gates in finally.",
    "Explain get/set visibility versus compound atomicity, same-guard ownership and the absence of scheduler fairness or transaction rollback guarantees."
  ],
  "pitfalls": [
    "A thread-safe container or atomic field does not make a read/check/write sequence one atomic domain operation.",
    "A correct-looking remaining value can coexist with duplicate successes; record the invariant, not just one field.",
    "A recorded browser step replays checked Java observations. It cannot interrupt a JVM, choose a real winner or prove a natural schedule."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Inspect Parking claim and exit boundaries",
    "text": "E13 provides a bounded application comparison: ParkingLotRepository.occupySpot holds spotLock across strategy search and claim, while completeExit holds ticketLock across the open-ticket check and paid mutation. ParkingLotConcurrencyTest coordinates real contenders and asserts one winner. These are distinct guarded invariants; neither this Capacity monitor nor that evidence establishes a single transaction across every spot and ticket operation. The standalone example changes no live or sandbox state.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/test/java/com/lld/parkinglot/ParkingLotConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "Begin with task lifetimes, shared objects and an invariant.",
    "Use explicit coordination to expose a compound-operation failure, and cover the whole invariant with one guard.",
    "Specify visibility, cancellation, ownership and cleanup independently of fairness or speed."
  ],
  "references": [
    {
      "title": "Java Language Specification 17: shared variables and happens-before",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    },
    {
      "title": "Java 17 API: CountDownLatch coordination and memory consistency",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CountDownLatch.html"
    },
    {
      "title": "Java 17 API: Thread start, interruption and join",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html"
    }
  ],
  classModel,
  visual: { title: "Sequential, controlled broken and guarded claims, recorded from Java", summary: "Recorded Java results; the browser does not execute Java or control JVM scheduling.", snapshots },
  code: [{ filename: "concurrencyintro/Capacity.java", source: source0 }, { filename: "concurrencyintro/IntroExperiment.java", source: source1 }, { filename: "concurrencyintro/IntroReport.java", source: source2 }, { filename: "concurrencyintro/OwnedThreads.java", source: source3 }],
  output,
  run: "javac --release 17 -d out concurrencyintro/Capacity.java concurrencyintro/IntroExperiment.java concurrencyintro/IntroReport.java concurrencyintro/OwnedThreads.java\njava -cp out com.lld.learning.examples.concurrencyintro.IntroExperiment"
};
