import classModel from '../class-models/thread-pool-pattern';
import source0 from '../examples/threadpoolpattern/OwnedPool.java?raw';
import source1 from '../examples/threadpoolpattern/ThreadPoolPatternExperiment.java?raw';
import source2 from '../examples/threadpoolpattern/ThreadPoolPatternDemo.java?raw';
import output from '../examples/thread-pool-pattern-output.txt?raw';
import snapshots from '../examples/thread-pool-pattern-snapshots.json';

export default {
  "summary": "Reuse real workers with a bounded waiting queue, explicit rejection and an owned shutdown lifecycle.",
  "prerequisites": "Producer–Consumer Pattern and Thread Lifecycle: bounded handoff, start/join and cooperative interruption.",
  "objectives": [
    "Separate running workers, waiting tasks and rejection.",
    "Verify distinct workers and reuse without claiming CPU parallelism.",
    "Distinguish failure reporting, cancellation, shutdown and cleanup."
  ],
  "problem": "A batch tool can call tasks directly or create a new thread per task. Direct calls are simple and sequential; unrestricted threads lack a deliberate admission bound. Execute direct calls, then keep two owned workers, one waiting slot and abort rejection when admission is saturated.",
  "explanation": [
    {
      "title": "Define admission before tuning",
      "text": "OwnedPool wraps Java17 ThreadPoolExecutor with core=max=2, ArrayBlockingQueue capacity one and AbortPolicy. Creation below core, queue offer, growth below max and rejection are distinct admission stages. Equal core/max disables extra growth. Holding two active tasks fixes worker occupancy, a third waits and a fourth rejects. This bounds workers and queued wrappers, not payload memory, all outstanding requests or task-local resources. Null tasks and nonpositive configuration reject."
    },
    {
      "title": "Observe workers without inventing CPU evidence",
      "text": "A concurrent set stores actual Thread references and a two-count latch confirms two workers entered task bodies. Both stay held until release. The queued task later checks membership in that same set, proving reuse of an existing worker. Neither overlapping task lifetimes nor distinct workers proves simultaneous CPU execution, speedup or scheduler fairness. FIFO waiting queues also do not serialize start or completion among active workers."
    },
    {
      "title": "Choose a rejection policy explicitly",
      "text": "AbortPolicy throws RejectedExecutionException at saturation or after shutdown; the refused task is not executed. Caller-runs would execute work on the submitting thread, potentially delaying a request thread. Discard policies need explicit loss accounting. A queue-size snapshot is not a reservation. Retries of jobs with side effects require an idempotency/recovery contract rather than automatic resubmission. This lesson adds no production API or sizing parameters."
    },
    {
      "title": "submit reports failure through a Future",
      "text": "OwnedPool uses submit. A failed task’s Future.get throws ExecutionException with its original cause. A later task in the one-worker failure pool checks it is using that same worker. This specific submitted-task contract differs from a raw Runnable whose exception escapes a worker invocation. Future cancellation may request interruption but cannot force termination, undo prior side effects or safely stop an uncooperative task."
    },
    {
      "title": "Shutdown defines accepted-work policy",
      "text": "shutdown rejects new submissions while accepted tasks may drain. The experiment releases its latch, gets every accepted Future with a deadline and awaits termination. close requests graceful shutdown, allows one second before shutdownNow fallback and enforces a five-second total cleanup deadline. shutdownNow requests interruption and removes pending work. The owner explicitly cancels every drained Future wrapper, so unstarted accepted tasks are discarded with terminal cancelled Futures; their get throws CancellationException. Running tasks report their own return or failure. This is not rollback or guaranteed termination. Controlled latches are always released before final cleanup."
    },
    {
      "title": "Own and join non-daemon workers",
      "text": "The factory explicitly creates non-daemon threads and records them. close awaits termination, joins all recorded workers and restores coordinator interruption after cleanup. Arbitrary tasks ignoring interruption can outlive the deadline, so close fails visibly. Use bounded cooperative tasks; do not close from one of the owner’s own workers or synchronously await jobs trapped behind the current task in a saturated pool. A direct call is still simpler for an entirely sequential requirement."
    },
    {
      "title": "Keep the custom-pool comparison bounded",
      "text": "The module implements its own Worker loop, bounded queue, notEmpty condition and rejection strategies rather than wrapping JDK executors. Inspect submit, takeTask and shutdown as a useful comparison. Do not transfer JDK Future failure behavior to raw custom Runnables. Historical revision 1e03cef could skip termination bookkeeping after a throwing task; PR #200 fixed deregistration in finally. Unchecked failures still propagate, and the current normal-retirement and sandbox-reset boundaries are described below."
    }
  ],
  "quiz": {
    "prompt": "Two workers are held, core=max=2, queue capacity=1 and AbortPolicy. A third task is queued. What happens to submission four and accepted tasks after shutdown?",
    "options": [
      {
        "id": "reject",
        "text": "Submission four throws; accepted tasks may drain after release.",
        "correct": true,
        "feedback": "Correct. Both admission bounds are full. Graceful shutdown refuses new work and allows accepted tasks to finish cooperatively."
      },
      {
        "id": "grow",
        "text": "A third worker must start beyond max=2.",
        "feedback": "Maximum is a bound, so a full waiting queue triggers AbortPolicy rather than extra growth."
      },
      {
        "id": "caller",
        "text": "Submission four runs automatically on the coordinator.",
        "feedback": "That describes CallerRunsPolicy. This owner explicitly selects AbortPolicy."
      },
      {
        "id": "kill",
        "text": "shutdown kills running tasks and rolls back their effects.",
        "feedback": "shutdown drains. Even shutdownNow merely requests interruption and cannot undo effects."
      }
    ]
  },
  "exercise": "Build an independent Java17 checksum batch owner with one worker, two waiting slots and abort rejection. Hold task1 with a latch, enqueue task2/task3 and prove task4 rejects without executing. Return Future<Integer> values, including one deliberate failure. Release and collect results/failure explicitly, shutdown, reject later work and prove every owned non-daemon worker stops. In a separate cancellation run cancel an interruptible waiting task that already recorded one side effect; show the effect remains. Use no external files or network.",
  "rubric": [
    "Execute a direct baseline and state running=1 and waiting<=2 separately from payload memory.",
    "Establish held-task admission with a handshake before task4; prove refused work never executes.",
    "Get each accepted Future within a deadline; distinguish ExecutionException from CancellationException and verify later work after submitted failure.",
    "Release latches in finally, drain accepted work, reject post-shutdown work and join every owned worker.",
    "For cancellation, establish actual wait entry, prove cooperative interruption and preserve the pre-wait effect; explain why cancellation is not rollback."
  ],
  "pitfalls": [
    "Distinct workers and overlap do not prove CPU parallelism, performance improvement or fairness.",
    "Waiting capacity excludes running-task resources and payload bytes.",
    "Future failure behavior is specific to submit, not every custom worker loop.",
    "Daemon workers and interruption alone are not proof of owned cleanup.",
    "Forced close discards unstarted accepted jobs and explicitly cancels their Futures. It neither executes them nor rolls back running-task effects."
  ],
  "module": {
    "path": "/thread-pool",
    "title": "Inspect custom pool admission and lifecycle",
    "text": "E17 positively maps CustomThreadPool and Worker to real workers, a bounded queue, notEmpty signaling and configurable rejection. Inspect submit, tryAssignDirectly, takeTask and shutdown against this JDK teaching owner. PoolTask statuses are application observations, not Thread.State. The module accepts raw Runnable work, unlike these submitted Future results. PR #200 fixed the historical 1e03cef bookkeeping leak: Worker finally deregisters even after an unchecked failure, which still propagates. Current admission enqueues under the lock and creates a consumer when there are zero workers, including core size zero. A normally idle-retiring worker stays registered until its final callback. That callback restores a queued-work consumer only when retirement was idle, the loop exited normally, no workers remain, pending work exists and shutdownNow has not begun. Unchecked failures do not automatically replace workers or retry tasks. During graceful shutdown, queued work left after exceptional exits with no surviving worker prevents termination until explicit shutdownNow rejects and returns it. COMPLETED/completedCount count ended attempts, including failed worker and caller-run executions. Termination tracks registered workers and queued work, not an already-running submitting caller. Returned pending Runnables remain caller-owned without a Future-cancellation promise. ThreadPoolService.simReset stops and awaits the previous sandbox pool before replacing its handles; failed cleanup retains the old handles for retry. This bounded cooperative sandbox cleanup is not a general task-termination promise. Daemon configuration and service lifecycle also differ from this example’s owned, joined non-daemon workers; these fixes do not establish safety for every pool configuration.",
    "sources": [
      "backend/src/main/java/com/lld/threadpool/model/CustomThreadPool.java",
      "backend/src/main/java/com/lld/threadpool/model/Worker.java",
      "backend/src/main/java/com/lld/threadpool/service/ThreadPoolService.java",
      "backend/src/main/java/com/lld/threadpool/strategy/RejectionPolicy.java"
    ]
  },
  "summaryPoints": [
    "Define running and waiting bounds and a deliberate rejection policy.",
    "Worker identity and reuse do not establish CPU or scheduling guarantees.",
    "Failure reporting, cooperative cancellation, shutdown and cleanup are distinct contracts."
  ],
  "references": [
    {
      "title": "Java17 ThreadPoolExecutor: queues, workers and rejection",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html"
    },
    {
      "title": "Java17 ExecutorService: lifecycle and visibility",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ExecutorService.html"
    },
    {
      "title": "Java17 Future: failure and cancellation",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Future.html"
    }
  ],
  "id": "thread-pool-pattern",
  "classModel": classModel,
  "visual": {
    "title": "Thread pool pattern protocol observations",
    "summary": "Recorded Java17 results from controlled interleavings; step selection does not execute Java or schedule workers.",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "threadpoolpattern/OwnedPool.java",
      "source": source0
    },
    {
      "filename": "threadpoolpattern/ThreadPoolPatternExperiment.java",
      "source": source1
    },
    {
      "filename": "threadpoolpattern/ThreadPoolPatternDemo.java",
      "source": source2
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out threadpoolpattern/OwnedPool.java threadpoolpattern/ThreadPoolPatternExperiment.java threadpoolpattern/ThreadPoolPatternDemo.java\njava -cp out com.lld.learning.examples.threadpoolpattern.ThreadPoolPatternDemo"
};
