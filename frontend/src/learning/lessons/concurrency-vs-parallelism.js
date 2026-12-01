import classModel from '../class-models/concurrency-vs-parallelism';
import source0 from '../examples/parallelism/OwnedThreads.java?raw';
import source1 from '../examples/parallelism/TaskPlan.java?raw';
import source2 from '../examples/parallelism/WorkComparison.java?raw';
import source3 from '../examples/parallelism/WorkReport.java?raw';
import output from '../examples/concurrency-vs-parallelism-output.txt?raw';
import snapshots from '../examples/concurrency-vs-parallelism-snapshots.json';

export default {
  "id": "concurrency-vs-parallelism",
  "summary": "Compare the same two tasks on one worker and two coordinated workers. Observe overlapping unfinished lifetimes while keeping simultaneous CPU execution and speedup outside the evidence.",
  "prerequisites": "Introduction to Concurrency: overlapping task lifetimes, a shared invariant, joins and coordination. TaskPlan is an immutable Java record with component accessors.",
  "objectives": [
    "Distinguish concurrency from physical simultaneous execution.",
    "Compare one-worker and two-worker observations without equating unfinished tasks with CPU occupancy.",
    "Preserve result correctness, input boundaries and cleanup while qualifying performance claims."
  ],
  "problem": "A dashboard needs the sum of two independent squared values. A single worker is sufficient for correctness. Before adding workers to make it faster, determine what a task trace can actually prove: two tasks may both be unfinished while one waits and no two instructions execute simultaneously.",
  "explanation": [
    {
      "title": "Define two different claims",
      "text": "Concurrency concerns task lifetimes that may overlap and the coordination of their progress. Parallelism concerns actual simultaneous execution, usually on distinct execution resources. A single processor can interleave concurrent tasks; two workers on one core still allow overlapping lifetimes. Two tasks waiting together are unfinished concurrently without both doing CPU work. These definitions describe different properties, so a multi-worker trace alone establishes neither hardware utilization nor faster completion."
    },
    {
      "title": "Execute a plain one-worker baseline",
      "text": "TaskPlan holds two values in 0..1000. Its independent expectedSum computes left squared plus right squared, at most 2,000,000 within int. sequential starts one real worker, which finishes the first task before beginning the second. The finish latch is already open. Both tasks execute the same function, and peak unfinished is one. A direct expression is simpler for this tiny calculation; the worker is present to compare task lifetimes, not to recommend threads for two multiplications."
    },
    {
      "title": "Arrange overlap and say what the counter means",
      "text": "overlapping starts two owned workers. Each increments active before signaling bothStarted, then waits on finish. The coordinator opens finish only after both have entered. This makes peak unfinished exactly two regardless of which worker arrives first. Active counts entry until the finally decrement, including time waiting at the gate. It is not Thread.State, a CPU sample or a timestamped scheduler trace. Natural execution order is not recorded; the gate deliberately creates this overlap."
    },
    {
      "title": "Observe the same result before considering performance",
      "text": "Each task adds its square using AtomicInteger.addAndGet so accumulation cannot lose updates. The plan is immutable and shared safely through thread start. The caller reads reports after joins, which supply completion visibility. One and two workers both start and complete two tasks and yield 25 for three and four. Reports contain no worker handles or caller-owned mutable collections. Direct record construction remains possible; only reports returned by WorkComparison are observed runs."
    },
    {
      "title": "Measure only what the experiment supports",
      "text": "The experiment measures counts and peak unfinished lifetimes, not elapsed time, throughput, speedup or simultaneous CPU instructions. It deliberately adds waiting, so timing it would mostly measure coordination and startup. A performance study would need a representative workload, independent correctness checks, controlled inputs, JVM warmup, repeated measurements, resources and contention recorded, and an explanation of allocation and scheduling overhead. More workers may reduce, preserve or worsen throughput depending on I/O, CPU capacity, shared bottlenecks and task granularity. No universal speedup or core-count inference follows here."
    },
    {
      "title": "Keep one-worker coordination possible",
      "text": "The sequential path opens finish before it starts its only worker. If the first task waited for a second task to start on that same occupied worker, progress would be impossible until a timeout. The two-worker path can require both entry signals because two workers are owned. Never transplant a barrier requiring more participants than an execution configuration can run. A larger thread count does not by itself fix arbitrary deadlocks."
    },
    {
      "title": "Bound lifetimes and avoid fairness claims",
      "text": "OwnedThreads captures task failure, uses timed coordination and joins, and interrupts then joins owned jobs on exceptional exit. All tasks have finite arithmetic and interruptible waits. An already interrupted owner is rejected before workers start. Cleanup preserves a caller interrupt after joining. Atomic counters and latches establish ordering and count safety, not starvation freedom or scheduler fairness. A deadline failure is an environmental/execution failure, not a reported partial success. Browser selection replays the recorded Java results."
    }
  ],
  "quiz": {
    "prompt": "The two-worker report has peakUnfinished equal to two. What can you conclude?",
    "options": [
      {
        "id": "0",
        "text": "Two task lifetimes overlapped; simultaneous CPU execution and speedup remain unproved",
        "correct": true,
        "feedback": "Correct. Both entered before completion was released, and waiting is counted. No CPU occupancy or duration was measured."
      },
      {
        "id": "1",
        "text": "Both tasks necessarily executed CPU instructions at the same instant",
        "correct": false,
        "feedback": "A waiting task is unfinished too. Interleaving on one core can produce the identical report."
      },
      {
        "id": "2",
        "text": "Two workers halve the execution time",
        "correct": false,
        "feedback": "Thread startup, deliberate gates, contention and workload size affect cost. This report contains no timing measurement."
      },
      {
        "id": "3",
        "text": "A peak of two proves fair scheduling",
        "correct": false,
        "feedback": "Peak is a count over task lifetimes. It says nothing about equal CPU time, bounded waiting or starvation freedom."
      }
    ]
  },
  "exercise": "Implement two independent shipment checks in Java: compute total weight for two immutable bounded item groups. Compare a plain direct calculation, one owned worker running both checks, and two owned workers held at an explicit completion gate. Use data other than three and four and report only observed counts and results. Write a separate proposed performance protocol; do not turn the classroom gate experiment into a speed benchmark.",
  "rubric": [
    "For weights five and twelve assert the direct total and both worker totals equal seventeen, with two completed checks in each worker configuration. Define the independent operation; do not copy the sum-of-squares code.",
    "Assert peak unfinished one for sequential work and two only after both entry signals in the controlled two-worker case. Explain the inclusion of waiting.",
    "Reject invalid weights before thread creation and retain immutable input. Assert zero live owned workers after success, failure and owner interruption; release gates and bound joins.",
    "Describe one valid single-core interleaving producing the same report. State why overlapping lifetimes and thread names cannot establish simultaneous CPU execution.",
    "Propose representative workloads, warmup, repeated measurements and resource/overhead reporting without claiming a universal speedup or treating a safety deadline as a timing result."
  ],
  "pitfalls": [
    "Worker count is a configuration, not proof of occupied hardware cores.",
    "The explicit gate demonstrates overlap by design and changes execution cost; it is not a throughput benchmark.",
    "Atomic addition protects accumulation here. A wider workflow would need its own invariant and synchronization decisions."
  ],
  "module": {
    "path": "/merge-sort",
    "title": "Inspect actual fork/join decomposition",
    "text": "E18: ParallelMergeSorter clones input, creates a dedicated ForkJoinPool, runs RecursiveAction subtasks and uses a sequential threshold. right.fork and left.compute permit independently schedulable work, followed by joins and merges. Worker trace names do not establish simultaneous CPU execution or a speedup. This lesson does not reuse its pool or claim its shutdown method proves every worker has terminated; the standalone OwnedThreads cleanup is checked separately.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/mergesort/model/ParallelMergeSorter.java",
      "backend/src/test/java/com/lld/concurrency/mergesort/ParallelMergeSorterConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "Concurrency describes overlapping work; parallelism describes simultaneous execution.",
    "Count unfinished lifetimes honestly, including waiting, and compare independent correctness results.",
    "Treat performance, cancellation and worker ownership as separate claims requiring their own evidence."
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
      "title": "Java 17 API: ForkJoinPool parallelism is a target, not a measurement",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ForkJoinPool.html"
    }
  ],
  classModel,
  visual: { title: "One and two workers: observed lifetimes, not CPU occupancy", summary: "Recorded Java results; the browser does not execute Java or control JVM scheduling.", snapshots },
  code: [{ filename: "parallelism/OwnedThreads.java", source: source0 }, { filename: "parallelism/TaskPlan.java", source: source1 }, { filename: "parallelism/WorkComparison.java", source: source2 }, { filename: "parallelism/WorkReport.java", source: source3 }],
  output,
  run: "javac --release 17 -d out parallelism/OwnedThreads.java parallelism/TaskPlan.java parallelism/WorkComparison.java parallelism/WorkReport.java\njava -cp out com.lld.learning.examples.parallelism.WorkComparison"
};
