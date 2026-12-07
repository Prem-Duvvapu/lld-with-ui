import classModel from '../class-models/processes-vs-threads';
import source0 from '../examples/processthreads/CounterChild.java?raw';
import source1 from '../examples/processthreads/OwnedThreads.java?raw';
import source2 from '../examples/processthreads/ProcessComparison.java?raw';
import source3 from '../examples/processthreads/ProcessReport.java?raw';
import source4 from '../examples/processthreads/SharedCounter.java?raw';
import output from '../examples/processes-vs-threads-output.txt?raw';
import snapshots from '../examples/processes-vs-threads-snapshots.json';

export default {
  "id": "processes-vs-threads",
  "summary": "Pass the same object to two real threads, then launch two fresh owned Java processes. Compare shared parent updates with separately initialized child state and explicit text communication.",
  "prerequisites": "Introduction to Concurrency: shared objects, complete guarded operations, thread start, join and happens-before. The example introduces static fields, records and ProcessBuilder as needed.",
  "objectives": [
    "Distinguish shared JVM objects from separate process address spaces without claiming absolute isolation.",
    "Trace per-invocation local variables and a monitor-protected shared counter.",
    "Launch only owned child JVMs with bounded waits, explicit communication and verified cleanup."
  ],
  "problem": "Two workers must update one inventory count. Would two threads and two new Java processes update the same object merely because they run the same class? The experiment first shares an actual reference within one JVM, then starts two fresh JVMs whose class-associated counters initialize independently.",
  "explanation": [
    {
      "title": "Begin with one parent object",
      "text": "ProcessComparison constructs SharedCounter(10) and reads its value directly as the plain baseline. It then starts two owned threads, both given the same counter reference. Each increments exactly once under the counter monitor, so the parent sees twelve after joins. The seen array uses distinct slots written by distinct jobs; joins order those writes before the parent reads identity. The report records sameObject and samePid as booleans, with no unstable identifier fixture."
    },
    {
      "title": "Separate local frames from shared objects",
      "text": "Each thread has its own JVM stack and method invocation frames; each lambda receives its own captured slot value. That does not make objects reached through local references private. Both jobs reach the same counter and array in the process heap. Synchronizing increment and value on that same counter prevents lost updates and supplies visibility. increment uses checked arithmetic before assignment, so overflow preserves the previous value. A final reference does not itself make its referenced object immutable or its increments atomic."
    },
    {
      "title": "Start a fresh JVM rather than share a reference",
      "text": "CounterChild has a static final reference to SharedCounter(0). Static means class-associated within that JVM/class-loader context, not globally shared across operating-system processes. Each fresh child JVM initializes its own counter, reads zero, increments to one and exits. These children are launched sequentially; this is not a demonstration of child-process overlap or CPU parallelism. The parent counter remains twelve. Java object references from the parent cannot simply be used to access the child heap."
    },
    {
      "title": "Use a small explicit communication protocol",
      "text": "The parent launches only CounterChild through java.home/bin/java and the current classpath. The displayed javac command compiles every required file into out, and java -cp out supplies the child classpath too. Only the positive parent PID is passed as an argument. The child writes a tiny comma-separated response to stdout: before, after, and whether its current PID differs from the parent. The parent waits, checks exit status, reads and validates that text. This pipe carries copied scalar text, not a live shared counter reference. Raw PIDs are never saved as lesson fixtures."
    },
    {
      "title": "Bound process and thread ownership",
      "text": "Only the parent starts children; CounterChild spawns no descendants, server or network work. Each wait has a five-second safety bound. On all exits the parent forcibly destroys a still-live owned child, waits for termination within a separate cleanup deadline and closes streams, preserving a caller interrupt received during cleanup. Merely dropping a Process reference would not terminate it. Reading after exit is safe only for this fixed tiny owned output; arbitrary larger outputs require concurrent draining or redirection to avoid pipe-buffer deadlock. A failed wait or exit never produces a successful report."
    },
    {
      "title": "State resource boundaries accurately",
      "text": "Different processes have separate JVM heaps and normal Java object identities, but can share OS resources such as environment-derived configuration, working directories, files, pipe endpoints and explicitly arranged shared memory. This example uses a pipe and inherited environment/working directory; it proves neither security isolation nor failure isolation for every OS resource. Threads share process resources and heap objects while retaining their own stacks. Separate processes need an explicit protocol, serialization or another deliberate communication mechanism to coordinate one logical inventory."
    },
    {
      "title": "Keep interruption and fairness claims narrow",
      "text": "An already interrupted parent is rejected before creating workers or children. During a run, interruptible waits propagate failure and finally cleanup owns the remaining work. Worker helpers interrupt and join finite lesson jobs and restore interrupts received during cleanup. Process destruction is an owned-resource termination action, unlike cooperative Thread.interrupt and unlike a browser abort. SharedCounter monitors guarantee exclusion, not fair scheduling. Neither a stable child response nor same-process sharing proves CPU parallelism or a universal performance or fault-isolation advantage."
    }
  ],
  "quiz": {
    "prompt": "After both parent threads increment ten, each fresh child increments its own static counter once. What does the parent observe?",
    "options": [
      {
        "id": "0",
        "text": "Parent twelve; each child zero then one",
        "correct": true,
        "feedback": "Correct. The parent threads share one object; each new JVM separately initializes the child class-associated counter and communicates scalar text."
      },
      {
        "id": "1",
        "text": "Parent fourteen because static counters span processes",
        "correct": false,
        "feedback": "Static state belongs to the loaded class within its JVM context. Both child increments occur on different counters, not the parent object."
      },
      {
        "id": "2",
        "text": "Parent ten because every thread receives a private heap copy",
        "correct": false,
        "feedback": "The parent passes the same counter reference to both threads. Local frames are separate, but reached heap objects can be shared."
      },
      {
        "id": "3",
        "text": "Parent twelve proves complete operating-system resource isolation",
        "correct": false,
        "feedback": "The count proves a Java heap-state boundary here. Parent and child still communicate over pipes and can inherit other OS resources."
      }
    ]
  },
  "exercise": "Create a Java 17 document-number exercise with a parent counter starting at twenty. Let three owned threads share that counter and each increment once. Launch two fresh owned canonical Java child processes, each initializing its own class-associated counter at five and incrementing once. Exchange a tiny text response over a pipe and keep raw PIDs out of saved expectations. Do not use shells, application servers, external tools or network access.",
  "rubric": [
    "Assert parent twenty before workers and twenty-three after all joins, plus shared reference identity and same-parent-PID observations. Explain per-thread stacks versus objects reached through local references.",
    "Assert each new JVM reports five then six, differs from its parent PID, exits successfully and cannot change the parent twenty-three. Do not assert the two sequential children have permanently distinct PID values.",
    "Bound waits, destroy and reap live owned children in finally, close streams and join all started threads. Preserve caller interruption and assert no owned thread/process survives both successful and interrupted executions.",
    "Exercise negative counter construction and integer overflow before mutation; use monitor protection for the entire increment. Explain why an in-process monitor does not protect another process counter.",
    "Explain pipe communication, class-associated state and at least two OS resources that can be shared. State the tiny-output restriction and how larger-output protocols would avoid pipe-buffer deadlock."
  ],
  "pitfalls": [
    "Separate thread stacks do not deep-copy objects reached by local references.",
    "A static field is not an operating-system-wide variable, and a final counter reference is not an immutable counter.",
    "A Process object losing references does not terminate its child. Destroy and bounded reaping are explicit owner responsibilities.",
    "Separate JVM heaps do not establish complete security/resource isolation; shared files or a pipe can couple processes."
  ],
  "module": {
    "path": "/thread-pool",
    "title": "Inspect actual in-process worker sharing",
    "text": "E17: Worker implements Runnable, retains a CustomThreadPool reference and repeatedly calls that same pool takeTask/runTask. CustomThreadPool uses a ReentrantLock and a condition around its shared queue and worker bookkeeping; submitted task code runs outside that lock. This is evidence of actual in-process thread collaboration, not child-process isolation. Existing bounded Java subprocess test harnesses are test infrastructure; the separately owned CounterChild here is the process teaching example.",
    "sources": [
      "backend/src/main/java/com/lld/threadpool/model/Worker.java",
      "backend/src/main/java/com/lld/threadpool/model/CustomThreadPool.java"
    ]
  },
  "summaryPoints": [
    "Threads have separate stacks and can share process heap objects and resources.",
    "Fresh JVMs initialize separate Java state; communication needs an explicit mechanism such as the tiny pipe protocol here.",
    "Own child termination, reaping, stream cleanup and interruption separately from object-state correctness."
  ],
  "references": [
    {
      "title": "Java Language Specification 17: shared variables and happens-before",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    },
    {
      "title": "Java 17 API: Thread start, interruption and join",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.html"
    },
    {
      "title": "Java 17 API: Process ownership, output buffering and termination",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Process.html"
    },
    {
      "title": "JVM Specification 17: per-thread stacks and shared heap",
      "url": "https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5"
    }
  ],
  classModel,
  visual: { title: "Shared parent objects and separately initialized child JVMs", summary: "Recorded Java results; the browser does not execute Java or control JVM scheduling.", snapshots },
  code: [{ filename: "processthreads/CounterChild.java", source: source0 }, { filename: "processthreads/OwnedThreads.java", source: source1 }, { filename: "processthreads/ProcessComparison.java", source: source2 }, { filename: "processthreads/ProcessReport.java", source: source3 }, { filename: "processthreads/SharedCounter.java", source: source4 }],
  output,
  run: "javac --release 17 -d out processthreads/CounterChild.java processthreads/OwnedThreads.java processthreads/ProcessComparison.java processthreads/ProcessReport.java processthreads/SharedCounter.java\njava -cp out com.lld.learning.examples.processthreads.ProcessComparison"
};
