import classModel from '../class-models/signaling';
import source0 from '../examples/signaling/ReadyGate.java?raw';
import source1 from '../examples/signaling/SignalingExperiment.java?raw';
import source2 from '../examples/signaling/SignalingDemo.java?raw';
import output from '../examples/signaling-output.txt?raw';
import snapshots from '../examples/signaling-snapshots.json';

export default {
  "summary": "Coordinate a one-shot prerequisite with a durable predicate, a lock and a condition. Notification invites another check; it does not grant progress.",
  "prerequisites": "Condition Variables: associated locks, predicate loops and interruptible waiting.",
  "objectives": [
    "Separate durable readiness from transient notification.",
    "Trace release, notification, reacquisition and recheck.",
    "Verify bounded cooperative cancellation and owned-thread cleanup."
  ],
  "problem": "A worker must wait until configuration is ready. A guessed sleep can wake too soon or waste time, and notification before a waiter arrives is not remembered. Execute the local-flag baseline first; once another thread publishes readiness, give both actors one explicit protocol.",
  "explanation": [
    {
      "title": "Store a predicate, not a remembered signal",
      "text": "ReadyGate is a one-shot broadcast. ready starts false and only publish makes it true. Publication holds the same lock as awaitReady, writes ready, then signals all waiters. A late caller reads durable state before deciding whether to wait. Repeated publication is harmless. This is not a counting semaphore, an event-delivery queue or a reusable barrier; another generation would require another protocol. For a simple production startup prerequisite, CountDownLatch is usually the simpler choice."
    },
    {
      "title": "Release and reacquire the associated lock",
      "text": "awaitReady acquires interruptibly and checks ready in a while loop. awaitNanos releases that lock while suspended, then reacquires it before returning or throwing. A signal does not transfer lock ownership or schedule a particular waiter immediately. Spurious wakeups are permitted; in reusable predicates another actor may also consume the available resource first. Therefore waking leads back to the predicate rather than granting unconditional permission."
    },
    {
      "title": "Synchronization supplies memory visibility",
      "text": "ready and waitCycles are ordinary fields consistently guarded by one ReentrantLock. A publishing unlock happens-before a later successful acquisition; signal alone is not the memory-publication boundary. Volatile alone would not implement this blocking protocol. Thread.start publishes setup and a successful join observes completed worker actions. The AtomicBoolean result is safe to inspect while the waiter remains live; it is not a replacement for the gate’s protected predicate."
    },
    {
      "title": "Control interleavings with observable protocol points",
      "text": "awaitCycles observes entry into the actual await loop through a separate condition under the same lock. The coordinator cannot acquire that lock until the waiter releases it. A nudge deliberately signals without changing ready, then another entry demonstrates rechecking. Because spurious wakeups are legal, this is not a one-to-one attribution between a nudge and a specific wakeup. Five-second guards fail missing coordination visibly. No arbitrary sleep or Thread.State polling is used as proof."
    },
    {
      "title": "Define timeout and cancellation precisely",
      "text": "Zero waiting budget succeeds when already ready and otherwise returns false. Negative timeout or null unit rejects. The budget bounds condition waiting, not lock-acquisition time or real-time scheduling. Interrupted acquisition or await throws InterruptedException. The owned worker restores its interrupt flag and stops; it does not reset readiness or roll back earlier work. finally interrupts and joins every owned thread, preserving coordinator interruption after cleanup. Scheduler fairness and starvation freedom are not promised."
    },
    {
      "title": "Compare reusable queue signaling",
      "text": "The actual bounded queue has notEmpty and notFull predicates which can become false again after other operations. Its successful mutation precedes the corresponding signal under one lock. ReadyGate is deliberately one-shot and broadcast, so do not copy its lifecycle into a reusable queue. Use a semaphore for counted permits and a queue for separately delivered work items rather than stretching notifications into those contracts."
    }
  ],
  "quiz": {
    "prompt": "publish completes before a worker calls awaitReady(0, SECONDS). A separate fresh gate is only nudged, then awaited with zero budget. Which results follow?",
    "options": [
      {
        "id": "predicate",
        "text": "Published gate: true; nudged fresh gate: false.",
        "correct": true,
        "feedback": "Correct. ready is durable; nudge changes no predicate. A zero budget never awaits on the fresh false gate."
      },
      {
        "id": "lost",
        "text": "Both false because neither signal reached a waiting worker.",
        "feedback": "Signals are transient, but the published ready value is stored and checked before waiting."
      },
      {
        "id": "permit",
        "text": "Both true because notification stores a permit.",
        "feedback": "Conditions are not semaphores. A nudge stores no permission for a later caller."
      },
      {
        "id": "wait",
        "text": "Both must block until another notification.",
        "feedback": "Zero budget avoids waiting when false and returns immediately when already ready."
      }
    ]
  },
  "exercise": "Implement an independent Java17 VersionNotice with advance() and awaitAfter(lastSeen, timeout, unit). Store a nonnegative long version under one lock; await a version greater than lastSeen or report explicit timeout. Advances may coalesce, and two waiters may observe the same advance. Reject negative inputs and prevent overflow before mutation. Coordinate advance-before-arrival, no-change notification, timeout and interrupted waiting without sleeps. Own and join every thread.",
  "rubric": [
    "Show the direct sequential alternative and define version > lastSeen under one lock. Notifications must never fabricate versions.",
    "Assert advance-before-arrival, two waiters sharing one advance and coalesced advances independently; do not count wakes as events.",
    "Check zero/negative budgets, negative lastSeen, null units and overflow with unchanged version on rejection.",
    "Use latch/predicate handshakes, interrupt and join an actual waiter, and prove all owned threads stop.",
    "Explain visibility, interruption versus timeout, and why this is neither a per-event queue nor a fairness guarantee."
  ],
  "pitfalls": [
    "Use while, retain the associated lock discipline, and never treat notification as immediate lock transfer.",
    "Recorded browser steps do not execute Java, publish memory or control a JVM scheduler.",
    "Interruption is cooperative cancellation, not rollback of a completed publication."
  ],
  "module": {
    "path": "/blocking-queue",
    "title": "Inspect queue signaling predicates",
    "text": "E15 positively maps BoundedBlockingQueue to signaling: one lock protects count and the circular buffer; while loops recheck full/empty; insertion signals notEmpty and removal signals notFull. Inspect those exact mutation-before-signal paths, then name the predicate each awakened caller must recheck. The service creates real producers/consumers, but playback is not a scheduler. That reusable data-transfer protocol differs from this one-shot broadcast gate. No queue fairness or complete service cancellation-cleanup claim follows from this mapping.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java",
      "backend/src/main/java/com/lld/concurrency/blockingqueue/service/BlockingQueueService.java"
    ]
  },
  "summaryPoints": [
    "Store readiness independently of notification.",
    "Lock reacquisition and a predicate decide progress after waking.",
    "Specify timeout, cooperative interruption and cleanup separately from rollback."
  ],
  "references": [
    {
      "title": "Java17 Condition: waiting and notification",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Condition.html"
    },
    {
      "title": "Java17 CountDownLatch: one-shot coordination",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CountDownLatch.html"
    },
    {
      "title": "Java17 Lock: memory synchronization",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Lock.html"
    }
  ],
  "id": "signaling",
  "classModel": classModel,
  "visual": {
    "title": "Signaling protocol observations",
    "summary": "Recorded Java17 results from controlled interleavings; step selection does not execute Java or schedule workers.",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "signaling/ReadyGate.java",
      "source": source0
    },
    {
      "filename": "signaling/SignalingExperiment.java",
      "source": source1
    },
    {
      "filename": "signaling/SignalingDemo.java",
      "source": source2
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out signaling/ReadyGate.java signaling/SignalingExperiment.java signaling/SignalingDemo.java\njava -cp out com.lld.learning.examples.signaling.SignalingDemo"
};
