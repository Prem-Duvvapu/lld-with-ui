import classModel from '../class-models/thread-lifecycle';
import source0 from '../examples/threadlifecycle/OwnedThreads.java?raw';
import source1 from '../examples/threadlifecycle/StateExperiment.java?raw';
import source2 from '../examples/threadlifecycle/StateObservation.java?raw';
import source3 from '../examples/threadlifecycle/ThreadLifecycleDemo.java?raw';
import output from '../examples/threadlifecycle-output.txt?raw';
import snapshots from '../examples/threadlifecycle-snapshots.json';

export default {
  "id": "thread-lifecycle",
  "summary": "Observe Java 17’s six Thread.State values on owned threads, then explain what those momentary observations do—and do not—say about application progress.",
  "prerequisites": "Processes vs Threads: JVM threads share objects, while a process boundary isolates its address space.",
  "objectives": [
    "Name all six Java Thread.State values and distinguish JVM observations from OS and domain states.",
    "Coordinate monitor contention, timed and untimed waits, then cancel and join the owned workers.",
    "Explain why RUNNABLE, getState and a task-status label cannot establish CPU parallelism or synchronization."
  ],
  "problem": "A dashboard labels a task RUNNING, yet its worker is waiting for work. A developer adds sleep before reading getState and assumes the delay proves a particular state. How can we observe actual JVM states, separate those observations from task status, and finish every worker even when an experiment fails?",
  "explanation": [
    {
      "title": "Start with identity and the exact six values",
      "text": "Thread.State has exactly NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED. They are JVM states, not OS scheduler states or the DRAFT/HELD states of a domain UML model. A Thread object exists before start; start makes it eligible to run once. Calling run directly would execute on the caller and would not start another thread. A terminated Thread cannot be started again; create another Thread for another execution."
    },
    {
      "title": "Observe without using state as a gate",
      "text": "StateExperiment observes separate owned threads; its list is not a mandatory transition sequence for one thread. Before start is a direct NEW observation. A bounded AtomicBoolean-controlled loop keeps another worker RUNNABLE for observation. RUNNABLE includes a worker eligible for CPU time; seeing it says nothing about simultaneous execution on another core. getState is monitoring only and can change immediately. Application correctness must use predicates and coordination, never a check of getState followed by an assumed action."
    },
    {
      "title": "Monitor contention differs from parking",
      "text": "While the caller owns an intrinsic monitor, a contender attempting synchronized(monitor) is observed BLOCKED. That entry acquisition is not made interruptible by Thread.interrupt. The owner leaves synchronized before joining so the contender can finish. An untimed CountDownLatch.await parks a separate worker in WAITING; a timed await is observed in TIMED_WAITING. A ReentrantLock contender uses AQS parking and is observed WAITING on this runtime, not intrinsic-monitor BLOCKED. These observations are mechanisms in this experiment, not a portable promise that every possible lock implementation reports the same intermediate state."
    },
    {
      "title": "Bound observation and own cleanup",
      "text": "OwnedThreads polls an actual state or queue predicate until a five-second deadline. The deadline detects an experiment that cannot establish its precondition; it is not an arbitrary delay used as evidence. The runnable loop has a separate ten-second safety limit. The timed wait has a twenty-second limit but is interrupted before expiry. Untimed waits are owned: finally releases their gate and AutoCloseable interrupts and joins all created workers. No daemon escape, abandoned thread, server or external network is involved. Severe scheduler starvation may make the experiment fail its deadline rather than fabricate a result."
    },
    {
      "title": "Cancellation is cooperative",
      "text": "InterruptedException clears the interrupt flag. The worker records that interruption and restores the flag at its task boundary before returning. AQS acquisition uses lockInterruptibly: the owner still holds its lock while the interrupted contender terminates, so that contender never enters or unlocks the critical section. Interruption requests cooperation; it cannot forcibly stop arbitrary computation or make monitor acquisition interruptible. Closing a browser tab does not send a JVM interrupt."
    },
    {
      "title": "Use happens-before for visibility",
      "text": "Actions before Thread.start happen-before actions in the started thread. Successful join establishes visibility of the worker’s completed actions. Latch countDown/await and AtomicBoolean communication provide their own documented ordering. Merely polling getState does not safely publish unrelated application fields. The returned StateObservation is an immutable historical record; cleanedUp is measured after owned-thread termination. NEW owns no started worker; the separate after-join entry reads TERMINATED from an actually started and joined Thread."
    },
    {
      "title": "Keep domain progress and fairness separate",
      "text": "A task may remain queued while a worker waits, or a task may perform several kinds of waits. One task status is not one permanent Thread.State. Contention can delay progress or starve a worker; neither RUNNABLE nor a fair lock promises fair CPU scheduling. This lesson records controlled interleavings, not natural state frequencies, latency distributions or a speed comparison."
    }
  ],
  "quiz": {
    "prompt": "The owner still holds a ReentrantLock. Its queued lockInterruptibly contender is interrupted and joined before the owner unlocks. What can the experiment conclude?",
    "options": [
      {
        "id": "cooperate",
        "text": "The contender can terminate without acquiring that lock",
        "correct": true,
        "feedback": "Correct. lockInterruptibly throws before acquisition here; the catch restores interruption and exits, so no contender unlock is owed."
      },
      {
        "id": "blocked",
        "text": "Every lock contender must be intrinsic-monitor BLOCKED",
        "feedback": "BLOCKED describes intrinsic-monitor entry. This Java 17 AQS contender is observed parked in WAITING."
      },
      {
        "id": "cpu",
        "text": "WAITING proves both threads executed simultaneously on separate cores",
        "feedback": "A state observation supplies no evidence of simultaneous CPU execution or core placement."
      },
      {
        "id": "force",
        "text": "interrupt forcibly kills the owner and transfers ownership",
        "feedback": "Interruption is cooperative. The owner retains the mutex until its own finally block unlocks it."
      }
    ]
  },
  "exercise": "Build a DownloadProbe with a real owned worker waiting on an initially closed latch. Observe WAITING with a bounded predicate, interrupt the worker, record the cleared flag inside the catch before restoring it, then join and observe TERMINATED. Add a separate pre-interrupted caller path and an observation-timeout path. Use no network or sleeps, and explain why a download domain label cannot be inferred from Thread.State.",
  "rubric": [
    "Assert NEW before start and TERMINATED after a bounded join of a started worker; reject a second start with IllegalThreadStateException.",
    "Establish WAITING through an actual untimed wait, not a delayed guess. Explain why reading getState is observation rather than safe application control.",
    "Verify InterruptedException clears the worker flag, restore it at the task boundary, and record no completed-download claim after cancellation.",
    "Release the gate in finally, interrupt any still-live worker and join it even if observation fails or the caller is already interrupted. Assert no owned thread remains alive.",
    "Distinguish JVM, OS and domain states; do not infer multiple CPU cores, scheduler fairness or browser-driven interruption from these results."
  ],
  "pitfalls": [
    "Do not replace synchronization with a getState check. It is a transient monitoring observation.",
    "Joining a monitor contender while still holding the monitor prevents the very progress needed to finish.",
    "An interrupt cannot make synchronized entry interruptible or forcibly terminate arbitrary work.",
    "Recorded Java results are replayed in the browser; no browser JVM or scheduler executes the illustration."
  ],
  "module": {
    "path": "/thread-pool",
    "title": "Compare task status with real workers",
    "text": "E17 supplies a bounded contrast: Worker.run pulls tasks from CustomThreadPool, and Worker retains its real Thread reference. A PoolTask status is application bookkeeping, not JVM state telemetry. Inspect task execution and idle/shutdown handling without renaming those labels NEW or WAITING. The standalone StateExperiment provides this lesson’s actual state observations; no production scheduler/state-reporting claim is made.",
    "sources": [
      "backend/src/main/java/com/lld/threadpool/model/Worker.java",
      "backend/src/main/java/com/lld/threadpool/model/CustomThreadPool.java",
      "backend/src/main/java/com/lld/threadpool/model/PoolTask.java",
      "frontend/src/learning/examples/threadlifecycle/StateExperiment.java",
      "backend/src/test/java/com/lld/learning/ThreadLifecycleLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Java has six Thread.State values; a state observation is neither an OS state nor domain progress.",
    "Coordinate actual owned workers, observe bounded predicates, and release, interrupt and join on every path.",
    "Use happens-before for visibility and cooperative cancellation for owned work; do not infer scheduling guarantees."
  ],
  "references": [
    {
      "title": "Oracle Java 17: Thread.State",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.State.html"
    },
    {
      "title": "Oracle Java 17: Thread start, join and interruption",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html"
    },
    {
      "title": "Java Language Specification 17: Threads and Locks",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html"
    }
  ],
  classModel,
  visual: { title: "Actual JVM states on owned workers", summary: "Recorded Java results; the browser does not execute Java or schedule threads.", snapshots },
  code: [{ filename: 'threadlifecycle/OwnedThreads.java', source: source0 }, { filename: 'threadlifecycle/StateExperiment.java', source: source1 }, { filename: 'threadlifecycle/StateObservation.java', source: source2 }, { filename: 'threadlifecycle/ThreadLifecycleDemo.java', source: source3 }],
  output,
  run: "javac --release 17 -d out threadlifecycle/OwnedThreads.java threadlifecycle/StateExperiment.java threadlifecycle/StateObservation.java threadlifecycle/ThreadLifecycleDemo.java\njava -cp out com.lld.learning.examples.threadlifecycle.ThreadLifecycleDemo"
};
