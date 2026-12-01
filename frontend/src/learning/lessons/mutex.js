import classModel from '../class-models/mutex';
import source0 from '../examples/mutex/LedgerSnapshot.java?raw';
import source1 from '../examples/mutex/MutexDemo.java?raw';
import source2 from '../examples/mutex/MutexExperiment.java?raw';
import source3 from '../examples/mutex/MutexResult.java?raw';
import source4 from '../examples/mutex/OwnedThreads.java?raw';
import source5 from '../examples/mutex/ReservationLedger.java?raw';
import output from '../examples/mutex-output.txt?raw';
import snapshots from '../examples/mutex-snapshots.json';

export default {
  "id": "mutex",
  "summary": "Use a mutex to protect a complete multi-field invariant, release it on failure, and cancel an interruptible waiter without transferring ownership.",
  "prerequisites": "Race Conditions and Critical Sections: stale decisions, compound atomicity and one shared critical section.",
  "objectives": [
    "Choose complete read-check-update scope and copy coherent snapshots under the same mutex.",
    "Explain ownership and release on normal, rejected, exceptional and interrupted acquisition paths.",
    "Distinguish mutual exclusion, happens-before, cooperative cancellation and fairness limits."
  ],
  "problem": "A reservation ledger locks each decrement, yet two callers both decide the last unit is available before taking the lock. The count becomes negative. A later exception can also leave ownership stuck if unlock is skipped. How can one mutex protect all ledger fields and release correctly on every exit path?",
  "explanation": [
    {
      "title": "Compare plain code and a too-narrow lock",
      "text": "MutexExperiment executes a one-thread baseline: two attempts consume a single available unit once. It then stages two workers that both read availability before updates are allowed. A ReentrantLock serializes the decrements but both stale decisions still commit, leaving minus one. The coordination gate is outside the mutex. This is a controlled stale-check interleaving, not an uncontrolled scheduler benchmark or a claim that locking individual writes is enough."
    },
    {
      "title": "Specify the ledger invariant",
      "text": "ReservationLedger’s capacity is fixed and nonnegative. Its available and reserved counts stay nonnegative and sum to capacity. reserve validates positive units, acquires one private mutex, checks available, then updates both fields. A false return leaves the counts unchanged. release checks the reserved balance before both inverse updates. All arithmetic stays within the int capacity bound, including Integer.MAX_VALUE, so valid operations do not overflow. No callback, external payment or resource acquisition is executed inside these ledger mutations."
    },
    {
      "title": "Protect readers as well as writers",
      "text": "snapshot uses the same private mutex to copy capacity, available and reserved into an immutable LedgerSnapshot. Otherwise a reader could combine one old field with another new field. A coherent snapshot is historical: it does not reserve future availability. The public record constructor also permits caller-authored tuples; consistent checks nonnegative counts and a widened sum, but does not certify that a tuple came from a ledger. Unlock happens-before a later successful lock on that same mutex; this supplies visibility in addition to mutual exclusion. A volatile available field would not make the two-field invariant atomic, and another ledger’s mutex would not coordinate this instance."
    },
    {
      "title": "Release only after acquisition",
      "text": "reserve and release use lockInterruptibly before entering try/finally. If acquisition throws InterruptedException, the caller owns no new lock hold and must not unlock it. Once acquired, finally unlocks on success, normal capacity rejection and exception. Releasing more than reserved throws before mutation; the experiment checks an unchanged snapshot and then lets a different owned worker release and reserve, demonstrating progress after failure. A mutex does not itself roll back writes, so checks must precede mutation or an explicit rollback policy is needed."
    },
    {
      "title": "Ownership belongs to the acquiring thread",
      "text": "A separate direct ReentrantLock experiment keeps ownership in the caller. Another thread’s unlock throws IllegalMonitorStateException and leaves that ownership intact. A queued lockInterruptibly waiter is interrupted while the owner still holds the lock. It records no acquisition, restores interruption at its task boundary, and terminates without unlocking. This direct lock demonstration establishes the acquisition contract used by the ledger without injecting test callbacks or exposing the private ledger mutex. snapshot intentionally uses lock, so it is a short noninterruptible acquisition rather than a cancellation API."
    },
    {
      "title": "Own the worker lifecycle",
      "text": "All workers are non-daemon and experiment-owned. Latches and hasQueuedThread establish preconditions, bounded deadlines detect failures, and finally releases gates and locks. AutoCloseable interrupts and joins remaining workers, checks their failures and asserts none remains alive. No arbitrary sleep proves progress and no barrier sits under a mutex needed by another participant. Interruption requests cooperative termination; it is not forced rollback, monitor cancellation or a browser AbortSignal."
    },
    {
      "title": "Discuss contention and fairness honestly",
      "text": "The default ReentrantLock is nonfair: no particular winner order or starvation bound is promised. A fair lock’s acquisition policy is still not CPU scheduler fairness, and untimed tryLock can barge. Holding one mutex across the full invariant may serialize unrelated work; splitting it requires a new correctness and ordering argument. This lesson proves neither deadlock freedom for multiple-lock workflows nor universal throughput improvement, wait-free/lock-free progress or cross-resource transactions. Reentrancy and timed acquisition have separate curriculum topics."
    }
  ],
  "quiz": {
    "prompt": "lockInterruptibly throws before acquisition while another thread owns the mutex. What release is owed by the interrupted contender?",
    "options": [
      {
        "id": "none",
        "text": "None; it acquired no hold and should propagate or handle interruption",
        "correct": true,
        "feedback": "Correct. Enter the try/finally only after successful acquisition; restoring interruption at a task boundary preserves cancellation information."
      },
      {
        "id": "unlock",
        "text": "Always unlock from a finally surrounding the acquisition call",
        "feedback": "That contender does not own the mutex. Unlocking an unacquired ReentrantLock throws IllegalMonitorStateException."
      },
      {
        "id": "transfer",
        "text": "Interrupt transfers the owner's hold to the contender",
        "feedback": "The existing owner retains ownership until its own unlock. Interruption requests cooperation; it transfers no hold."
      },
      {
        "id": "rollback",
        "text": "The mutex automatically rolls back every earlier field write",
        "feedback": "A mutex provides exclusion and visibility. It does not implement transaction rollback; this ledger validates before mutation."
      }
    ]
  },
  "exercise": "Implement a ToolDepot with total=4, available and checkedOut, plus interruptible checkout and returnTools. Use one private mutex for read-check-update and coherent snapshots. Stage competing requests for three tools so exactly one succeeds. Reject over-return without mutation, prove a different thread progresses afterward, and separately hold a direct mutex while cancelling an interruptible contender. Explain how two-depot transfers would require an additional lock-order/invariant design.",
  "rubric": [
    "Demonstrate stale-check failure with coordination outside the needed mutex, then assert total=available+checkedOut and nonnegative counts under actual competing requests.",
    "Accept positive quantities, reject invalid quantities, and preserve all fields on capacity refusal or over-return. Check capacity zero and Integer.MAX_VALUE without arithmetic overflow.",
    "Copy snapshots under the same mutex; prove they are immutable historical values rather than mutable views or future availability guarantees.",
    "After a rejected operation, run a different owned caller successfully. Verify a non-owner unlock is rejected and an interrupted unacquired waiter performs no unlock.",
    "Release gates/locks in finally, interrupt/join workers even on failed preconditions, and assert cleanup. Bound claims about fairness, cancellation, unrelated resources and multi-depot transfer."
  ],
  "pitfalls": [
    "Locking only the mutation can serialize stale decisions and still violate the invariant.",
    "A finally block releases a hold; it does not undo earlier writes or invent ownership after failed acquisition.",
    "A fair mutex is not a fair CPU scheduler and a timeout is not proof of a successful operation.",
    "Recorded browser steps do not run Java, cancel a JVM thread or roll back a server mutation."
  ],
  "module": {
    "path": "/blocking-queue",
    "title": "Inspect one lock around queue predicates",
    "text": "E15’s BoundedBlockingQueue protects count, indexes and buffer mutations with one ReentrantLock; size reads count under that same lock. put/take recheck full/empty predicates in while loops around Condition.await, which releases and reacquires the associated lock. The dedicated lesson test verifies isolated queue interruption leaves size unchanged and another caller can progress. Its initial acquisition uses lock(), not lockInterruptibly(), so it is not a positive mapping for interruptible acquisition; condition waiting is the interruptible point. E13’s spot lock is a separate complete-search comparison, not a claim of a global Parking transaction.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java",
      "backend/src/main/java/com/lld/concurrency/blockingqueue/model/TraceRecorder.java",
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/test/java/com/lld/learning/MutexLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "One shared mutex must cover every field and operation needed to maintain the invariant.",
    "Acquire before try/finally, validate before mutation, and copy readers’ snapshots under the same lock.",
    "Own cleanup and cancellation, and keep exclusion distinct from rollback, fairness and global progress guarantees."
  ],
  "references": [
    {
      "title": "Oracle Java 17: ReentrantLock ownership and fairness",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Oracle Java 17: Lock acquisition and memory semantics",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Lock.html"
    },
    {
      "title": "Oracle Java 17: Condition waiting and lock reacquisition",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Condition.html"
    }
  ],
  classModel,
  visual: { title: "Whole-invariant mutex scope and cancellation", summary: "Recorded Java results; the browser does not execute Java or schedule threads.", snapshots },
  code: [{ filename: 'mutex/LedgerSnapshot.java', source: source0 }, { filename: 'mutex/MutexDemo.java', source: source1 }, { filename: 'mutex/MutexExperiment.java', source: source2 }, { filename: 'mutex/MutexResult.java', source: source3 }, { filename: 'mutex/OwnedThreads.java', source: source4 }, { filename: 'mutex/ReservationLedger.java', source: source5 }],
  output,
  run: "javac --release 17 -d out mutex/LedgerSnapshot.java mutex/MutexDemo.java mutex/MutexExperiment.java mutex/MutexResult.java mutex/OwnedThreads.java mutex/ReservationLedger.java\njava -cp out com.lld.learning.examples.mutex.MutexDemo"
};
