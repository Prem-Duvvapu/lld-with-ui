import classModel from '../class-models/reentrant-locks';
import source0 from '../examples/reentrantlocks/NestedCounter.java?raw';
import source1 from '../examples/reentrantlocks/ReentranceExperiment.java?raw';
import source2 from '../examples/reentrantlocks/ReentrantLocksDemo.java?raw';
import output from '../examples/reentrant-locks-output.txt?raw';
import snapshots from '../examples/reentrant-locks-snapshots.json';

export default {
  "summary": "Trace same-thread hold counts, balanced nested release, other-thread exclusion and the distinct interruption policies of lock and lockInterruptibly.",
  "prerequisites": "Mutex: exclusive ownership and finally release. Reentrance means reacquiring the same lock on the same thread; it does not make unrelated code thread-safe.",
  "objectives": [
    "Trace hold counts through nested acquisition and balanced release.",
    "Show that an inner unlock retains the outer hold and excludes another thread.",
    "Separate reentrance, fair admission, interruption and JVM monitor state labels."
  ],
  "problem": "An increment operation wants to reuse a public locked read method before releasing its own critical section. A non-reentrant lock would make this nested call wait on its own owner. A plain sequential counter needs no lock, but shared nested operations need an explicit ownership protocol. How does one thread acquire twice while every other thread remains excluded?",
  "explanation": [
    {
      "title": "Run plain and nested versions",
      "text": "ReentranceExperiment increments a plain local int and separately calls NestedCounter.incrementAndRead from zero. Both yield one. NestedCounter owns a single ReentrantLock; incrementAndRead acquires it, performs checked increment and calls read, which acquires that same instance again. This is a structural nested call on the same thread, not two separate locks or a guarantee about an unrelated counter."
    },
    {
      "title": "Count successful acquisitions",
      "text": "A ReentrantLock records its owning thread and the number of successful holds by that thread. Outer acquisition gives one; same-thread acquisition gives two without waiting. One inner unlock leaves one, so the outer operation remains exclusive. Only the final unlock makes the lock available to another thread. getHoldCount is for the current thread; a non-owner sees zero, not the other owner’s depth. The direct experiment records the controller’s counts1→2→1→0."
    },
    {
      "title": "Ownership still excludes other threads",
      "text": "While the controller owns two holds, an owned probe thread tries to unlock and gets IllegalMonitorStateException. Its immediate tryLock returns false. Reentrance grants a bypass only to the existing owner; it does not let another thread enter or release on its behalf. Never infer a lock reservation from an observation such as isLocked. Balanced lexical try/finally is the release protocol."
    },
    {
      "title": "Interruption depends on the acquisition method",
      "text": "The probe pre-interrupts itself and calls lockInterruptibly, which throws without an acquisition; no unlock is owed for that attempt. A separate owned thread pre-interrupts itself and uses ordinary lock. After the controller’s final release, ordinary lock still succeeds and the recorded interrupt status remains set. The example does not claim this thread was already parked before release. An interrupt request does not forcibly stop an owner, release its holds or roll back state. An interruptible acquisition can cancel waiting; the owner still must cooperate while doing its task."
    },
    {
      "title": "Exceptions must preserve balance and state",
      "text": "Each successful NestedCounter lock has its own finally unlock. Math.incrementExact rejects overflow before assignment, so an overflowing counter remains Integer.MAX_VALUE and the lock is released. Failure of an inner operation must unwind both lexical scopes. Adding an early return or exception branch outside this discipline can leak one hold and indefinitely exclude other threads. Never attempt to fix that by unlocking from a different thread."
    },
    {
      "title": "Memory, fairness and wait states",
      "text": "The final release followed by another thread’s successful acquisition publishes protected writes. Nested reacquisition by the owner is not a substitute for that inter-thread edge. The default lock is nonfair. A fair lock has an admission policy under contention, not a scheduler-fairness or completion guarantee; untimed tryLock may barge. Reentrance and fairness answer different questions. ReentrantLock typically parks contenders through AQS; do not label them monitor-entry BLOCKED. JVM BLOCKED specifically describes waiting for an intrinsic monitor. This example records acquisition facts instead of depending on thread-state sampling."
    },
    {
      "title": "Use reentrance deliberately",
      "text": "Intrinsic synchronized monitors are also reentrant; choose ReentrantLock when its explicit API, conditions or acquisition modes are needed. Nested locking can simplify reuse but hide hold depth and long critical sections. A private helper requiring the caller to hold the lock is another design if that precondition is clear. Reentrance does not prevent cycles across different locks, make callbacks safe or provide bounded waiting. The experiment always releases controller holds before cleanup joins, interrupts remaining workers and asserts that every owned non-daemon thread terminates."
    }
  ],
  "quiz": {
    "prompt": "The same thread acquired one ReentrantLock twice and has called unlock once. What can another thread’s immediate tryLock do while the original thread retains the outer hold?",
    "options": [
      {
        "id": "excluded",
        "text": "Return false: the original thread still owns one hold",
        "correct": true,
        "feedback": "Correct. Two successful acquisitions need two balanced releases before another thread can acquire."
      },
      {
        "id": "free",
        "text": "Return true because any unlock releases all holds",
        "feedback": "Each unlock removes one hold. The final release, not the first, makes the lock available."
      },
      {
        "id": "fair",
        "text": "Return true if the lock was constructed fair",
        "feedback": "Fairness does not override existing ownership or its remaining reentrant count."
      },
      {
        "id": "interrupt",
        "text": "Return true if the other thread interrupts the owner",
        "feedback": "Interrupt requests are cooperative; they do not forcibly unlock an owner or undo its protected work."
      }
    ]
  },
  "exercise": "Build a bounded activity journal whose appendAndSnapshot calls its separately locked public snapshot method on the same thread. snapshot returns detached immutable history. seal prevents future appends while retaining readable history. Reject a full or sealed journal before changing its entries. Use a direct nested-lock experiment and an owned second thread to show exclusion after only the inner release, followed by access after final release.",
  "rubric": [
  "Use exactly one lock per journal for entries, capacity and sealed state. Assert failed full/sealed appends preserve the previous history and never clear it.",
  "Pair every successful acquisition with one finally unlock. Show appendAndSnapshot reacquires the same lock and returns a detached immutable list; later appends cannot change an earlier snapshot.",
  "Coordinate the second-thread immediate attempt while the outer hold remains. Record depth1→2→1→0 and a later successful acquisition after final release.",
  "Compare pre-interrupted lockInterruptibly failure, with no release owed, against ordinary lock acquisition after release with interrupt status preserved. Do not use interruption to force-unlock the journal.",
  "Join all owned threads on success and failure. Explain why reentrance does not imply scheduler fairness, callback safety, general deadlock prevention or monitor BLOCKED labels."
],
  "pitfalls": [
    "Same thread plus same lock permits reentrance; calling a similarly named method or creating a fresh lock does not.",
    "An inner unlock does not release the outer critical section. Another thread cannot fix a leaked owner hold.",
    "Interrupting ordinary lock is not forced cancellation, task rollback or ownership transfer.",
    "Browser playback displays verified Java facts; it does not run lock acquisition or reproduce JVM thread scheduling."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Trace the parking sandbox’s nested state lock",
    "text": "E13 ParkingLotSimService.reset and entry acquire stateLock and return getState while still inside that locked try block. getState acquires the same stateLock again and releases its own hold; the outer finally then releases the original hold. That is real same-thread reentrance. Its detached spot/ticket/event copies prevent caller edits from mutating sandbox state, which is a separate snapshot contract. The dedicated lesson check constructs an isolated sandbox, exercises nested entry/reset snapshots and rejection, and then reads it from a bounded owned worker. This mapping does not promise scheduler fairness, interruptible acquisition or one transaction across the live parking repository’s separate spot and ticket locks.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/service/ParkingLotSimService.java",
      "backend/src/test/java/com/lld/parkinglot/ParkingLotSnapshotTest.java"
    ]
  },
  "summaryPoints": [
    "Same-thread reacquisition increments depth; balanced unlock decrements it.",
    "Another thread stays excluded until the final release and cannot unlock the owner’s lock.",
    "Specify acquisition interruption, operation cancellation, publication and fairness independently."
  ],
  "references": [
    {
      "title": "Java 17 ReentrantLock: hold count, fairness and interruptible acquisition",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Java 17 Thread.State: monitor BLOCKED versus waiting",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.State.html"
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
  "id": "reentrant-locks",
  classModel,
  visual: { title: "Controlled observations recorded from Java", summary: "Recorded Java results · the browser does not execute Java or control its scheduler", snapshots },
  code: [{ filename: "reentrantlocks/NestedCounter.java", source: source0 }, { filename: "reentrantlocks/ReentranceExperiment.java", source: source1 }, { filename: "reentrantlocks/ReentrantLocksDemo.java", source: source2 }],
  output,
  run: "javac --release 17 -d out reentrantlocks/NestedCounter.java reentrantlocks/ReentranceExperiment.java reentrantlocks/ReentrantLocksDemo.java\njava -cp out com.lld.learning.examples.reentrantlocks.ReentrantLocksDemo"
};
