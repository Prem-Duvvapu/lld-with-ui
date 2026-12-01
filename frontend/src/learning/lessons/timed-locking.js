import classModel from '../class-models/timed-locking';
import source0 from '../examples/timedlocking/BudgetLock.java?raw';
import source1 from '../examples/timedlocking/RunSupport.java?raw';
import source2 from '../examples/timedlocking/TimedLockDemo.java?raw';
import source3 from '../examples/timedlocking/TimedLockExperiment.java?raw';
import source4 from '../examples/timedlocking/TimedLockResult.java?raw';
import output from '../examples/timed-locking-output.txt?raw';
import snapshots from '../examples/timed-locking-snapshots.json';

export default {
  "summary": "Compare immediate failure, bounded acquisition waiting, cooperative interruption and success after release using a real owner that stays gated until attempts finish.",
  "prerequisites": "Reentrant Locks and Deadlock: lock ownership, nesting, finally release and circular-wait prevention.",
  "objectives": [
    "Distinguish tryLock() from tryLock(timeout, unit) and from a domain TTL.",
    "Specify failure, interruption, ownership and side effects for a bounded acquisition API.",
    "Use monotonic elapsed-time budgeting without claiming an end-to-end work deadline or scheduler fairness."
  ],
  "problem": "A background job should skip a busy resource immediately; an interactive operation can wait a little but must report failure if acquisition does not happen. Plain lock() cannot express both policies. A callback might also take arbitrarily long after acquisition, so an acquisition timeout cannot honestly promise a deadline for the entire operation.",
  "explanation": [
    {
      "title": "Start with a plain ownership operation",
      "text": "BudgetLock.tryRun wraps the basic immediate acquisition idiom: validate the callback, try once, return false if another thread owns the lock, otherwise execute and release in finally. The experiment first starts an owner through this ordinary method and waits for its entered latch. Its callback stays gated until all contended attempts return. No sleep is used to guess when the resource is busy."
    },
    {
      "title": "Distinguish immediate and timed attempts",
      "text": "tryRun uses untimed tryLock(), which returns immediately and may barge even on this fair ReentrantLock. runWithin uses tryLock(remaining, NANOSECONDS), which may wait and honors the fair lock’s acquisition policy. Both return false without running the callback on acquisition failure. Duration.ZERO still uses the interruptible timed API; it is not identical to the immediate method. Constructor fairness does not guarantee scheduler fairness."
    },
    {
      "title": "Use a monotonic acquisition budget",
      "text": "The public example accepts budgets from zero through one second and rejects negative or larger durations before acquisition. It computes remaining time by subtracting elapsed System.nanoTime from the budget, clamps to zero and passes that remaining amount to the lock. Duration validation precedes conversion, avoiding overflow. nanoTime differences measure elapsed time; wall-clock changes and domain seat-hold TTL are unrelated. A production multi-stage operation must propagate one remaining budget rather than restart a full timeout for each stage."
    },
    {
      "title": "Keep the owner until the result is known",
      "text": "The timed demonstration requests 25 milliseconds while the owner is deliberately prevented from leaving its callback. It records false and zero edits, without asserting an exact elapsed duration. The owner is not released because a timer guessed the attempt had finished: the attempt’s return precedes releaseOwner.countDown. Only after the owner has exited and been joined does another timed call acquire and perform exactly one edit."
    },
    {
      "title": "Honor interruption cooperatively",
      "text": "A separate worker deliberately sets its own interrupt flag before calling runWithin while the owner still holds the lock. The timed lock operation detects the existing interruption, throws InterruptedException and clears the flag. The worker records that observation and restores the flag at its boundary; no callback or unlock by a nonowner occurs. Independent checks also interrupt an externally signalled waiter while another owner remains gated. Interrupt is neither forceful thread termination nor automatic rollback of a callback that already ran."
    },
    {
      "title": "Bound what the API actually promises",
      "text": "The budget covers acquisition, not callback execution, scheduler delay, final response latency or rollback. A callback can throw; finally releases the acquired lock and the original failure propagates. A callback must provide its own termination and side-effect policy. Reentrant calls by the current owner can acquire again, so each successful acquisition needs a matching release. The experiment joins both owned non-daemon workers, including failure cleanup; browser cancellation or recorded playback does not interrupt a JVM worker."
    },
    {
      "title": "Read memory through the protocol",
      "text": "A successful unlock/acquire handoff on the same lock gives memory synchronization. Failed tryLock does not give a general license to read protected mutable fields without synchronization. The experiment uses latches for ownership phases, atomic edit counters and joins before final reads. Returning false is an explicit admission outcome; the caller must choose skip, report busy or schedule a bounded later retry rather than spin indefinitely."
    }
  ],
  "quiz": {
    "prompt": "An available BudgetLock is called with Duration.ZERO by an already interrupted thread. Which behavior belongs to runWithin rather than tryRun?",
    "options": [
      {
        "id": "cancel",
        "text": "It throws InterruptedException before invoking the callback and clears the flag",
        "feedback": "Correct. The timed acquisition API checks interruption even with zero wait; the plain untimed tryLock API does not have that interruption contract.",
        "correct": true
      },
      {
        "id": "ignore",
        "text": "It must acquire because zero always means untimed tryLock",
        "feedback": "Duration.ZERO still reaches tryLock(0, NANOSECONDS), which is interruptible and has the timed API contract."
      },
      {
        "id": "rollback",
        "text": "It runs and automatically rolls back the callback",
        "feedback": "Interruption is detected at acquisition here; the callback never ran and no transaction mechanism exists."
      },
      {
        "id": "ttl",
        "text": "It expires the domain resource immediately",
        "feedback": "This duration budgets lock acquisition. Resource expiry and business TTL are separate state and contracts."
      }
    ]
  },
  "exercise": "Build a bounded admission guard for an in-memory thumbnail index. A maintenance refresh skips immediately when busy; a user edit may wait within a documented monotonic acquisition budget. Gate a real owner until both failure attempts return, then release it and accept an edit. Test an interrupted waiter and a throwing edit callback. Keep image processing outside the acquisition-time promise and define whether a rejected edit is retried by the caller.",
  "rubric": [
    "Assert immediate and timed failure while another owner is gated, with zero rejected edit callbacks; release the owner only after failure results are observed.",
    "Validate zero, negative, excessive and null budgets/callbacks without mutating the index; distinguish zero timed acquisition from plain immediate acquisition.",
    "Interrupt a waiter before or during timed acquisition, check no edit occurred and choose an explicit propagate-or-restore interruption policy.",
    "After owner release, assert a successful edit and successful reacquisition from another thread after a callback throws; join and clean up all workers.",
    "Use nanoTime elapsed differences, define one acquisition budget and explain that callback duration, scheduler delay, fairness and domain TTL are separate."
  ],
  "pitfalls": [
    "A timed acquisition does not forcibly stop the owner or the callback.",
    "Do not unlock after false or interrupted acquisition; release only the successful acquisition.",
    "Untimed tryLock can barge even with fair=true; fairness is distinct from CPU scheduling.",
    "A failed acquisition does not publish all protected state; read through a valid synchronization path."
  ],
  "module": {
    "path": "/concert-ticket",
    "title": "Compare immediate cleanup acquisition with a hold TTL",
    "text": "E21 maps Concert SeatLockManager.expireStaleHolds: its immediate tryLock() skips currently locked seats and rechecks a fresh seat under the acquired lock. It has no timeout argument. holdExpiresAt is a domain expiry timestamp, not a timed acquisition budget. This lesson adds an independent CLI timed-acquisition example; it makes no claim that the production booking path supports timed waiting or that one skipped sweep guarantees eventual service under arbitrary contention.",
    "sources": [
      "backend/src/main/java/com/lld/concertticket/service/SeatLockManager.java",
      "backend/src/main/java/com/lld/concertticket/service/ConcertTicketService.java",
      "backend/src/test/java/com/lld/concertticket/ConcertTicketConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "Choose immediate skip or bounded waiting explicitly and state what false means.",
    "An acquisition budget uses elapsed time and ends at acquisition, not at callback completion.",
    "Successful acquisition owns a release; interruption and failure require distinct policies and lifecycle cleanup."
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
      "title": "Java 17 System.nanoTime: elapsed-time differences",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html#nanoTime()"
    }
  ],
  "id": "timed-locking",
  classModel,
  visual: { title: "Recorded timed locking observations", summary: 'Recorded Java results; the browser does not execute Java or schedule workers.', snapshots },
  code: [{ filename: "timedlocking/BudgetLock.java", source: source0 }, { filename: "timedlocking/RunSupport.java", source: source1 }, { filename: "timedlocking/TimedLockDemo.java", source: source2 }, { filename: "timedlocking/TimedLockExperiment.java", source: source3 }, { filename: "timedlocking/TimedLockResult.java", source: source4 }],
  output,
  run: "javac --release 17 -d out timedlocking/BudgetLock.java timedlocking/RunSupport.java timedlocking/TimedLockDemo.java timedlocking/TimedLockExperiment.java timedlocking/TimedLockResult.java\njava -cp out com.lld.learning.examples.timedlocking.TimedLockDemo"
};
