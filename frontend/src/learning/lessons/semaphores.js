import classModel from '../class-models/semaphores';
import source0 from '../examples/semaphores/PermitGate.java?raw';
import source1 from '../examples/semaphores/SemaphoreExperiment.java?raw';
import source2 from '../examples/semaphores/SemaphoresDemo.java?raw';
import output from '../examples/semaphores-output.txt?raw';
import snapshots from '../examples/semaphores-snapshots.json';

export default {
  "summary": "Bound admission with counted permits, then separate acquisition, completion, release and ownership using real, bounded Java threads.",
  "prerequisites": "Mutex: mutual exclusion and protecting an invariant. A permit count limits admission; it is not a resource identity or recursive lock.",
  "objectives": [
    "Account for permits separately from active and completed work.",
    "Explain why a failed acquisition owes no release and an admitted failing task does.",
    "Distinguish semaphore admission, resource ownership, reentrancy and barrier completion."
  ],
  "problem": "Two render slots are available, but several callers may request work. Running operations sequentially is sufficient when there is only one caller; the demo executes that baseline first. With concurrent callers, how can at most two operations enter, without claiming that a permit identifies a particular render device or makes the operation’s mutable state safe?",
  "explanation": [
    {
      "title": "Count admission, not objects",
      "text": "PermitGate wraps a nonfair Semaphore with a strictly positive initial capacity. call validates a non-null Callable before acquire. A successful acquire subtracts one permit; the finally block adds it back after the task returns or throws. The permit itself has no identity. A separate resource pool must choose an actual device and protect its own bookkeeping. availablePermits is only a momentary observation; checking it before call is a race and cannot reserve admission."
    },
    {
      "title": "Read the executed baseline and controlled run",
      "text": "SemaphoreExperiment first executes two sequential increments. Next, two owned threads enter a capacity-two gate and count down entered only after acquiring. Both wait at depart before incrementing completed. The controller awaits entered, so admitted=2, available=0 and completed=0 are coordinated facts. This is a deliberate held-work interleaving, not a claim about which thread a natural scheduler runs first or how many CPUs execute simultaneously."
    },
    {
      "title": "Interrupt before acquisition without inflating supply",
      "text": "A third thread sets its own interrupt status before calling the exhausted gate. Semaphore.acquire throws InterruptedException and clears that status; its task is never called and execution never reaches the release finally. This deterministic pre-interruption case does not prove the worker had already parked. Interruption of an actually waiting acquisition is also cooperative cancellation of that wait; it grants no permit. Do not put release in a finally that also encloses a potentially unsuccessful acquire."
    },
    {
      "title": "Release after task failure, but do not promise cancellation",
      "text": "The admitted task can throw, including InterruptedException, and the finally restores its permit. The exact task exception propagates. Gate admission does not interrupt a running task automatically, roll back side effects or guarantee that an arbitrary Callable ever returns. The demo tasks use bounded latch waits and its controller always releases departure, interrupts remaining workers, joins them under deadlines and asserts termination. A real operation needs its own deadline/resource cleanup and cooperative interruption policy."
    },
    {
      "title": "No owner and no recursive hold",
      "text": "The final raw-Semaphore experiment acquires the sole permit and immediately tries again on the same thread. tryAcquire returns false: there is no recursive owner bypass. A different owned thread then releases and the original thread can acquire again. Raw release is legal without prior acquisition and can raise supply above its initial count; the observed two permits demonstrate a deliberately broken accounting protocol, not extra capacity created by work. PermitGate hides release to keep its own acquire/release pairing balanced."
    },
    {
      "title": "Visibility is not task atomicity",
      "text": "Actions before a Semaphore release happen-before actions after a successful acquire in another thread that follows it. This publication guarantee does not serialize two tasks admitted together or make a compound shared update atomic. The demo uses AtomicInteger for shared counters, CountDownLatch for phase publication, and successful joins for final observations. Immutable returned row maps are recorded results; no browser code acquires a Java permit."
    },
    {
      "title": "Fairness and starvation have separate boundaries",
      "text": "The example uses the default nonfair semaphore, so it makes no ordering or starvation guarantee. A fair semaphore orders acquisitions at defined internal ordering points, not at source-code call time, and untimed tryAcquire can bypass fairness. Neither setting promises scheduler fairness or a completed operation. A semaphore can bound concurrent use without being a barrier: the H2O barrier determines when a whole group bonds, separately from admission and departure."
    }
  ],
  "quiz": {
    "prompt": "A capacity-two gate has both tasks admitted. A third, pre-interrupted caller fails in acquire before its task starts. What is available before the first two tasks depart?",
    "options": [
      {
        "id": "zero",
        "text": "Zero: the failed caller acquired nothing and releases nothing",
        "correct": true,
        "feedback": "Correct. Both existing admissions remain held; failed acquire must not add a permit."
      },
      {
        "id": "one",
        "text": "One: every failed call must release in finally",
        "feedback": "That would inflate the supply. The release finally starts only after successful acquisition."
      },
      {
        "id": "two",
        "text": "Two: interruption cancels every admitted task",
        "feedback": "An interrupt belongs to the interrupted thread. It does not cancel the two other workers or return their permits."
      },
      {
        "id": "owner",
        "text": "Undefined because release must run on an owning thread",
        "feedback": "Semaphore has no thread owner. The gate enforces accounting through its call structure, not an ownership check in release."
      }
    ]
  },
  "exercise": "Implement a weighted offline compression budget with four memory units. Each job requests one, two or three permits atomically before its bounded Callable runs, then returns exactly that weight. Hold two two-unit jobs with latches, interrupt a waiting one-unit job, and make one admitted job fail. Reject weights outside1..3 before acquisition. This extends the sample’s one-per-call contract; it is not a real allocator or a claim that a unit names a particular buffer.",
  "rubric": [
  "Assert the sum of admitted weights never exceeds four. With two weight-two jobs held, the one-unit caller cannot enter and its cancelled acquisition must not increase supply.",
  "Use acquire(weight) as one atomic request rather than partially acquiring units in a loop. Validate weights before taking any permits and release exactly the successfully acquired weight.",
  "After one admitted task fails, verify four units return, preserve the exact exception and run a later weight-three job successfully.",
  "Protect shared accounting with atomic operations or locks; separately describe actual buffer assignment, cancellation of running jobs and side effects that cannot be rolled back.",
  "Use finally latch release, interruption and bounded joins for every owned non-daemon worker. Explain head-of-line blocking, absent scheduler guarantees and why a semaphore is not a memory allocator."
],
  "pitfalls": [
    "A permit is not an object lease, a recursive hold, a molecule or a completed operation.",
    "The gate limits concurrency, not rate per second, CPU parallelism, queue length or task duration.",
    "A finally release is correct only for a successful acquisition; task cleanup and cancellation remain separate responsibilities.",
    "All illustrations replay recorded Java results. No browser scheduler or JVM experiment runs when a step is selected."
  ],
  "module": {
    "path": "/h2o",
    "title": "Audit H2O admission and departure",
    "text": "E16 H2OBonder uses two hydrogen permits and one oxygen permit plus a separate three-party CyclicBarrier. Its bond action appends the canonical H O H output before barrier release; a molecule-bond event does not mean every atom has departed or returned its permit. In the inspected base (1e03cef, before the pending cleanup release), hydrogen and oxygen acquire, await and then release without a finally around the acquired region: interruption or a broken barrier after acquisition can skip release. This lesson does not claim safe production cancellation on that main revision. Trace recorder exceptions after acquire have the same risk. The standalone PermitGate demonstrates balanced cleanup for its own bounded tasks; it does not repair the module or make a broken barrier reusable. Separately verified pending cleanup commit8118839cac7b40ce40142e8039ff51635fe56978 balances acquired permits in finally (13 new plus6 existing focused checks reported). It was not merged to main when this lesson was authored. That fix does not reset a broken barrier or roll back a committed bond.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/h2o/model/H2OBonder.java",
      "backend/src/main/java/com/lld/concurrency/h2o/service/H2OService.java",
      "backend/src/test/java/com/lld/concurrency/h2o/H2OBonderTest.java"
    ]
  },
  "summaryPoints": [
    "Count acquired, admitted, completed and released work separately.",
    "Pair release with successful acquisition and keep running-task cleanup explicit.",
    "Permits provide admission and a publication edge, not identity, reentrancy or scheduler fairness."
  ],
  "references": [
    {
      "title": "Java 17 Semaphore: counting, ownership, fairness and memory effects",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Semaphore.html"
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
  "id": "semaphores",
  classModel,
  visual: { title: "Controlled observations recorded from Java", summary: "Recorded Java results · the browser does not execute Java or control its scheduler", snapshots },
  code: [{ filename: "semaphores/PermitGate.java", source: source0 }, { filename: "semaphores/SemaphoreExperiment.java", source: source1 }, { filename: "semaphores/SemaphoresDemo.java", source: source2 }],
  output,
  run: "javac --release 17 -d out semaphores/PermitGate.java semaphores/SemaphoreExperiment.java semaphores/SemaphoresDemo.java\njava -cp out com.lld.learning.examples.semaphores.SemaphoresDemo"
};
