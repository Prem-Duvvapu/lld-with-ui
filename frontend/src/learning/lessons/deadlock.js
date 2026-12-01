import classModel from '../class-models/deadlock';
import source0 from '../examples/deadlock/DeadlockDemo.java?raw';
import source1 from '../examples/deadlock/DeadlockExperiment.java?raw';
import source2 from '../examples/deadlock/DeadlockResult.java?raw';
import source3 from '../examples/deadlock/OrderedPair.java?raw';
import source4 from '../examples/deadlock/RunSupport.java?raw';
import output from '../examples/deadlock-output.txt?raw';
import snapshots from '../examples/deadlock-snapshots.json';

export default {
  "summary": "Build a controlled circular wait with real interruptible locks, recover without leaking threads, and prevent the cycle with one global acquisition order.",
  "prerequisites": "Mutex and Coarse-grained vs Fine-grained Locking: shared invariants, exclusive ownership and the cost of holding more than one lock.",
  "objectives": [
    "Draw the actual wait-for cycle and distinguish deadlock from slow work or ordinary contention.",
    "Separate detection and cooperative recovery from prevention by ordered acquisition.",
    "Explain memory visibility, cancellation, callback limits and why termination is not a fairness guarantee."
  ],
  "problem": "Two bookings each need resources 0 and 1. Serial requests complete, even when callers list the resources in opposite orders. If each concurrent caller takes its requested first lock before waiting for the other, neither can finish. Making the locks fair does not remove that cycle. How can we demonstrate the failure safely and make the acquisition rule prevent it?",
  "explanation": [
    {
      "title": "Execute the smallest baseline",
      "text": "DeadlockExperiment first executes two ordinary OrderedPair calls serially. Both complete. The controlled failure then deliberately uses a different, opposing acquisition rule: left owns A and requests B; right owns B and requests A. A latch ensures both first locks are held before either second acquisition. This constructs a possible bad interleaving; it does not claim natural schedules always deadlock."
    },
    {
      "title": "Read the wait-for cycle",
      "text": "With mutually exclusive resources, both callers hold one resource while waiting for another; neither acquisition forcibly removes the other owner. The cycle is left → B → right → A → left. hasQueuedThread observes both known workers queued for the peer-owned lock under a bounded nanoTime deadline. Each first lock stays held until acquisition or interruption, so this closed cycle is stable. This is a narrow experiment observation, not a general JVM deadlock detector. The short park only paces diagnostic polling; the queue predicates establish the observation."
    },
    {
      "title": "Recover through an interruptible boundary",
      "text": "Only after observing the cycle does the coordinator interrupt left. lockInterruptibly throws; left records cancellation, restores its interrupt flag and releases A in finally. Right can then acquire A, finish and release both locks. The result is one cancellation and one completion, not two successful bookings or an automatic rollback. Intrinsic monitor entry is not made interruptible by Thread.interrupt; permanently deadlocked monitors are deliberately absent."
    },
    {
      "title": "Prevent the cycle before waiting",
      "text": "OrderedPair validates two distinct IDs from 0 and 1, then always acquires the smaller ID before the larger. Opposite requested orders therefore become the same acquisition order, eliminating this two-lock circular wait. All participants sharing these resources must follow that order; callbacks must not introduce another inconsistent lock order, unbounded blocking or self-dependency. A single coarse lock is a simpler alternative when independent-resource concurrency is unnecessary."
    },
    {
      "title": "Preserve ownership and visibility",
      "text": "Only successfully acquired locks are released, in reverse order in nested finally blocks. A throwing callback propagates after both releases; the method does not undo callback side effects. Unlock followed by successful acquisition of the same lock provides memory synchronization. Thread start publishes setup; latch coordination and completed joins make experiment observations readable. A volatile flag alone would neither release a lock nor atomically protect a multi-field invariant."
    },
    {
      "title": "Bound cancellation and progress claims",
      "text": "Each run owns four non-daemon workers, bounded coordination/observation/join deadlines and a finally cleanup that interrupts and joins any survivors, including on coordinator interruption. Eight seconds is a harness safety deadline, not a real-time scheduling guarantee. Avoid waiting for a worker while holding a resource it needs. Ordered acquisition prevents this lock cycle, but a callback can still stall, and nonfair locks can starve callers. Fair locks do not provide scheduler fairness or a deadline for business work."
    }
  ],
  "quiz": {
    "prompt": "After the closed cycle is observed, the coordinator interrupts only left. With no other failures, what does the experiment record?",
    "options": [
      {
        "id": "recover",
        "text": "One cancelled caller and one completed caller",
        "feedback": "Correct. Left releases its first lock in finally after interruptible acquisition throws, allowing right to finish.",
        "correct": true
      },
      {
        "id": "both",
        "text": "Two completions because interruption counts as successful acquisition",
        "feedback": "Interrupted acquisition throws; the interrupted caller never enters its protected completion step."
      },
      {
        "id": "none",
        "text": "Two permanently blocked threads because all lock acquisition ignores interruption",
        "feedback": "The example uses lockInterruptibly, which gives the designated recovery path; intrinsic monitor entry has different behavior."
      },
      {
        "id": "fair",
        "text": "A fair lock would instead guarantee both finish without recovery",
        "feedback": "Fairness chooses among eligible waiters; it cannot remove a circular resource dependency."
      }
    ]
  },
  "exercise": "Implement a two-document editor transaction using three stable document IDs. A request may list the same pair in either order. First derive an opposing-order cycle on paper; implement only the corrected ascending-order acquisition in executable Java. Race edits on overlapping pairs, reject unknown or duplicate IDs before running callbacks, and interrupt a waiter while another owner is deliberately gated. Make a callback throw, then prove another thread can edit the pair. Keep document changes and rollback policy explicit; do not leave an intentionally deadlocked monitor in the program.",
  "rubric": [
    "Prove strict increasing ID acquisition cannot form a decreasing edge in a resource cycle; include all code paths that acquire multiple document locks.",
    "Use a start latch and bounded joins for overlapping requests; assert exact edit counts, preserved state on rejected input and no live owned worker on exit.",
    "Gate an owner until interrupted acquisition has returned; assert the cancelled waiter performed no edit, while a later independent thread succeeds.",
    "Throw from the callback and test subsequent acquisition from another thread; explain which edits would require explicit compensation.",
    "Contrast a coarse lock, ordered fine locks and timeout/retry. Discuss starvation and global-order maintenance without claiming scheduler fairness."
  ],
  "pitfalls": [
    "Fair locks and volatile fields do not eliminate a circular wait.",
    "Interrupt is a cooperative signal, not forced lock release or transactional rollback.",
    "Seeing WAITING alone does not identify a deadlock; derive ownership and wait dependencies.",
    "A finally release must correspond to successful acquisition; interruption before acquisition must not call unlock."
  ],
  "module": {
    "path": "/movie-ticket",
    "title": "Inspect ordered multi-seat locking",
    "text": "E20 maps the real Movie Ticket SeatLockManager: it distincts and sorts seat IDs before taking per-show seat locks and releases them in reverse order. This is prevention evidence for shared participants using that order, not evidence of an intentionally hanging production demo, interruptible production acquisition or a JVM-wide detector. Its production lock() calls differ from this lesson’s recovery-oriented lockInterruptibly calls. Audit callbacks and any additional locks before extending the claim.",
    "sources": [
      "backend/src/main/java/com/lld/movieticket/service/SeatLockManager.java",
      "backend/src/main/java/com/lld/movieticket/service/MovieTicketService.java",
      "backend/src/test/java/com/lld/movieticket/MovieTicketConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "A deadlock requires a closed wait dependency, not merely slow execution.",
    "Recover cooperatively only where operations support interruption and release their acquired resources.",
    "Consistent global ordering prevents this circular wait; callback termination, starvation and transaction semantics remain separate contracts."
  ],
  "references": [
    {
      "title": "Java 17 ReentrantLock: interruption, fairness and timed acquisition",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Java 17 Lock: memory synchronization and ownership",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Lock.html"
    },
    {
      "title": "Java Language Specification 17: happens-before and volatile",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    }
  ],
  "id": "deadlock",
  classModel,
  visual: { title: "Recorded deadlock observations", summary: 'Recorded Java results; the browser does not execute Java or schedule workers.', snapshots },
  code: [{ filename: "deadlock/DeadlockDemo.java", source: source0 }, { filename: "deadlock/DeadlockExperiment.java", source: source1 }, { filename: "deadlock/DeadlockResult.java", source: source2 }, { filename: "deadlock/OrderedPair.java", source: source3 }, { filename: "deadlock/RunSupport.java", source: source4 }],
  output,
  run: "javac --release 17 -d out deadlock/DeadlockDemo.java deadlock/DeadlockExperiment.java deadlock/DeadlockResult.java deadlock/OrderedPair.java deadlock/RunSupport.java\njava -cp out com.lld.learning.examples.deadlock.DeadlockDemo"
};
