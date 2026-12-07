import classModel from '../class-models/condition-variables';
import source0 from '../examples/conditionvariables/Publication.java?raw';
import source1 from '../examples/conditionvariables/ConditionExperiment.java?raw';
import source2 from '../examples/conditionvariables/ConditionVariablesDemo.java?raw';
import output from '../examples/condition-variables-output.txt?raw';
import snapshots from '../examples/condition-variables-snapshots.json';

export default {
  "summary": "Wait on a guarded predicate, release and reacquire its lock, and observe why a signal is only a reason to check again.",
  "prerequisites": "Mutex and Thread Lifecycle: guarded shared state, interruption and bounded thread cleanup. A condition is associated with one lock and is not a stored readiness flag.",
  "objectives": [
    "Explain the atomic release/wait and lock reacquisition surrounding await.",
    "Use a while predicate and distinguish signaling from a stored state change or lock handoff.",
    "Handle deadlines and interruption without consuming nonexistent data or leaking lock ownership."
  ],
  "problem": "A reader needs a published document. If publication already happened, a normal read is enough; the ready-first baseline executes that path. Otherwise polling wastes work and a one-time notification may arrive before the reader waits. How can the reader wait for retained state and safely check it after any wakeup?",
  "explanation": [
    {
      "title": "Keep state and its condition together",
      "text": "Publication owns one ReentrantLock, a Condition obtained from that same lock and nullable text. Null means not yet published; any non-null String, including empty or whitespace-only text, is a valid immutable publication. publish rejects null and a second publication. Both checking and changing text happen while owning the same lock. A condition object is a wait set associated with a lock; it does not replace the predicate or hold the document."
    },
    {
      "title": "Execute the simplest ready-first case",
      "text": "The baseline publishes exact text before awaitText(0). The predicate is already true, so the method returns immediately without awaiting. No signal token needs to be saved. For a sequential caller that never needs to wait, a plain local value is sufficient. The condition is useful when readiness may be established by another thread, not simply because a method reads state."
    },
    {
      "title": "Release atomically, then reacquire before returning",
      "text": "Inside the while loop awaitNanos atomically releases the associated lock and waits. Before it returns normally or throws InterruptedException it reacquires that lock. The caller then checks text again or executes its finally unlock. The controller in ConditionExperiment waits for the reader’s first-wait latch and subsequently acquires the same lock. That acquisition demonstrates the reader released it. There is no exposed interval between releasing the lock and joining the condition wait set in which a correctly locked signal is lost."
    },
    {
      "title": "A signal does not transfer the lock",
      "text": "The controller deliberately calls signalAll while ready remains false and records that it still owns the lock. A notified waiter must compete to reacquire; it cannot complete the guarded operation while the controller retains ownership. The controller later observes another false-predicate check, then sets ready under lock and signals again. The first advisory notification is not a promise of data or an immediate lock handoff."
    },
    {
      "title": "Why while is required",
      "text": "Condition waits permit spontaneous wakeups, and another consumer may use a resource before a notified thread reacquires. Timeout, cancellation and advisory signals can also leave the desired state false. Check the real predicate after every wakeup. The controlled signal-without-change in this example illustrates the need for a loop; it does not prove that a JVM spontaneous spurious wakeup occurred. The recording uses checks>=2 rather than assuming one signal implies exactly one wake."
    },
    {
      "title": "Give waiting and cancellation precise bounds",
      "text": "awaitText rejects negative milliseconds, uses a saturating TimeUnit conversion and feeds awaitNanos remaining time back into the loop. Zero time succeeds if already published and otherwise throws TimeoutException without changing publication. This budget covers condition waiting; initial lock acquisition and mandatory reacquisition can extend wall-clock duration, so it is not an end-to-end deadline guarantee. lockInterruptibly and awaitNanos propagate InterruptedException; the caller owns its interrupt policy. A thrown wait is followed by finally unlock after reacquisition."
    },
    {
      "title": "Publication, ownership and signaling choices",
      "text": "Unlock followed by a later successful lock on the same synchronizer publishes preceding protected writes. signal alone is not a substitute for that discipline. Publication keeps only immutable String text and permits many readers, so it uses signalAll; a queue may use separate notEmpty/notFull conditions and wake one waiter after one unit becomes available. Always hold the associated lock for predicate mutation and signaling. The standalone experiment owns one reader and uses deadlines, finally interruption and join checks; it never identifies an AQS parked thread as JVM monitor BLOCKED."
    }
  ],
  "quiz": {
    "prompt": "The controller signals changed while ready is false and retains the associated lock. Can the reader complete its guarded ready operation at that point?",
    "options": [
      {
        "id": "no",
        "text": "No: signal does not transfer ownership, and the predicate still needs checking",
        "correct": true,
        "feedback": "Correct. The reader must reacquire and loop while ready remains false."
      },
      {
        "id": "handoff",
        "text": "Yes: signal transfers the lock immediately",
        "feedback": "The signaler retains the lock until it unlocks. Notification is not a handoff."
      },
      {
        "id": "token",
        "text": "Yes: the condition stores one ready token",
        "feedback": "The condition wait set does not store readiness. The protected predicate is still false."
      },
      {
        "id": "spurious",
        "text": "The recording proves the JVM generated a spontaneous spurious wakeup",
        "feedback": "The example deliberately calls signal without changing state. It makes no observation that proves a spontaneous JVM wakeup."
      }
    ]
  },
  "exercise": "Build a one-slot draining channel for offline jobs with put, take and close. put waits for space and rejects after close; take waits for data, drains a final retained job after close, then returns an explicit end-of-stream result. Closing wakes every waiting producer and consumer. Coordinate a full-slot producer, an empty-slot consumer and cancellation in separate runs. This reusable lifecycle differs from the sample’s one-shot publication; no network or arbitrary sleeps are needed.",
  "rubric": [
  "Write the predicates explicitly: a producer waits while full and open; a consumer waits while empty and open. Recheck both state and closure after every wake under the same lock.",
  "Use separate notFull/notEmpty conditions and signalAll on close. Test close-before-wait, close-while-waiting and idempotent close; reject new puts without replacing the last retained job.",
  "Assert a retained job drains exactly once after close and subsequent takes return end-of-stream. Distinguish an empty payload from no job.",
  "Interrupt a waiting producer and consumer in separate controlled runs. Assert no item was manufactured, overwritten or consumed by a failed operation and the lock remains usable.",
  "Use latch/lock coordination and finally interrupt/join every worker. Explain why signal is not a stored job, why await reacquires before throwing and why timeout budgets do not guarantee an overall completion deadline."
],
  "pitfalls": [
    "Using if allows a wakeup to continue with a false predicate. The predicate is authoritative.",
    "Signaling outside the associated lock is invalid for ReentrantLock conditions; synchronizing on the Condition object is a different lock.",
    "A deliberately signaled false predicate is not proof of spontaneous spurious wakeup or scheduler fairness.",
    "Browser steps display recorded Java observations; they neither wake threads nor run Java."
  ],
  "module": {
    "path": "/blocking-queue",
    "title": "Inspect the queue’s two predicates",
    "text": "E15 BoundedBlockingQueue protects count, items and circular indices with one ReentrantLock. put loops while count==capacity on notFull, and take loops while count==0 on notEmpty. Mutation and the opposite signal occur under the same lock, with finally unlock. Its initial lock.lock is not interruptible; await is. This is a bounded FIFO queue, not the one-shot immutable Publication contract. The dedicated lesson checks a real queue round trip; source and existing queue tests provide the predicate/call evidence. Browser playback does not schedule its producer or consumer threads.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java",
      "backend/src/main/java/com/lld/concurrency/blockingqueue/service/BlockingQueueService.java",
      "backend/src/test/java/com/lld/concurrency/blockingqueue/BoundedBlockingQueueTest.java"
    ]
  },
  "summaryPoints": [
    "Retain readiness as protected state and await it in a while loop.",
    "Await releases and reacquires; signal retains the signaler’s ownership until unlock.",
    "Specify interruption and condition-wait budgets separately from overall completion deadlines."
  ],
  "references": [
    {
      "title": "Java 17 Condition: associated lock, wakeups and awaitNanos",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Condition.html"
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
  "id": "condition-variables",
  classModel,
  visual: { title: "Controlled observations recorded from Java", summary: "Recorded Java results · the browser does not execute Java or control its scheduler", snapshots },
  code: [{ filename: "conditionvariables/Publication.java", source: source0 }, { filename: "conditionvariables/ConditionExperiment.java", source: source1 }, { filename: "conditionvariables/ConditionVariablesDemo.java", source: source2 }],
  output,
  run: "javac --release 17 -d out conditionvariables/Publication.java conditionvariables/ConditionExperiment.java conditionvariables/ConditionVariablesDemo.java\njava -cp out com.lld.learning.examples.conditionvariables.ConditionVariablesDemo"
};
