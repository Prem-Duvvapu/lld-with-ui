import classModel from '../class-models/producer-consumer';
import source0 from '../examples/producerconsumer/BoundedChannel.java?raw';
import source1 from '../examples/producerconsumer/ProducerConsumerExperiment.java?raw';
import source2 from '../examples/producerconsumer/ProducerConsumerDemo.java?raw';
import output from '../examples/producer-consumer-output.txt?raw';
import snapshots from '../examples/producer-consumer-snapshots.json';

export default {
  "summary": "Transfer work through a bounded FIFO channel, apply backpressure when full and separate dequeue order from processing completion.",
  "prerequisites": "Condition Variables: predicate loops, lock reacquisition and cooperative interruption.",
  "objectives": [
    "Separate capacity, FIFO transfer and completion invariants.",
    "Prove full-channel waiting and progress after a removal.",
    "Define close, timeout, cancellation and payload ownership."
  ],
  "problem": "An importer creates work faster than consumers process it. An unbounded collection can retain ever more pending work, while direct calls force one sequential flow. Execute the simple local ArrayDeque baseline, then introduce a capacity-one channel with real independently owned producer/consumer threads.",
  "explanation": [
    {
      "title": "Bound queued references",
      "text": "BoundedChannel holds at most capacity references, rejecting nonpositive capacity. Full put and empty take wait. Capacity excludes items already being processed and pending producer-local items, and does not bound payload bytes. The queue transfers references, not deep copies. Immutable String payloads make this example’s ownership simple; mutable messages require a no-further-mutation or copying policy. The input object must be safely constructed before handoff."
    },
    {
      "title": "Protect both predicates with one lock",
      "text": "Producers need size < capacity and an open channel. Consumers need data or closed-and-empty end-of-stream. Each await releases and reacquires the same lock and is enclosed by a while recheck. Insertion signals notEmpty; removal signals notFull. Protected unlock/acquisition supplies visibility, while start, latch coordination and join order the experiment. No animation delay supplies memory visibility or establishes an actual wait."
    },
    {
      "title": "Prove backpressure before releasing it",
      "text": "The coordinator inserts A, then starts a producer attempting B. awaitBlocked(true) observes a registered notFull wait while acquiring the channel lock. With A still occupying the only slot, producer completion remains false. Removing A permits insertion of B. Joining the producer then confirms completion and a size of one. This observation is a protocol wait, not a Thread.State label or a promise of immediate scheduling after a signal."
    },
    {
      "title": "FIFO transfer is not FIFO completion",
      "text": "A first consumer removes B and signals its removal, then remains held on a completion latch. The coordinator only then inserts C; a second consumer removes and completes C before the first is released. Actual removal B,C coexists with completion C,B. This is a deliberately controlled interleaving rather than a prediction of every natural schedule. Multiple producers also compete to insert: FIFO orders successful insertion, not producer creation or preassigned job IDs."
    },
    {
      "title": "Own a close-and-drain lifecycle",
      "text": "close is idempotent, refuses new puts and wakes both wait sets. Existing items remain drainable; null means closed-and-empty only, so null payloads reject. Open-and-empty timeout throws TimeoutException instead of claiming end-of-stream. Interrupted or timed-out pending insertion adds nothing. Interruption after a successful insertion or removal cannot retract it, and no acknowledgement/retry/exactly-once processing protocol is supplied. A producer awakened by close is refused without insertion."
    },
    {
      "title": "Cleanup is a separate responsibility",
      "text": "finally releases the held completion latch, closes channels, interrupts owned threads and joins them. A separate empty-channel consumer is interrupted after an actual wait is observed. Five-second bounds expose missing coordination; operation budgets exclude lock-acquisition time and are not real-time guarantees. Real systems also need producer/consumer failure and recovery policies for removed-but-uncompleted work. Normally prefer JDK ArrayBlockingQueue; it supplies no built-in close method, so lifecycle must still be designed."
    }
  ],
  "quiz": {
    "prompt": "Consumer1 removes B then waits before finishing. Consumer2 removes and completes C. After Consumer1 is released, which claim follows?",
    "options": [
      {
        "id": "orders",
        "text": "FIFO removal B,C is compatible with completion C,B.",
        "correct": true,
        "feedback": "Correct. Processing happens after removal, and the held first consumer may complete later."
      },
      {
        "id": "broken",
        "text": "Completion C,B proves FIFO is broken.",
        "feedback": "Compare insertion with removal. FIFO makes no downstream completion-order guarantee."
      },
      {
        "id": "one",
        "text": "Capacity one permits only one in-flight consumer.",
        "feedback": "Capacity bounds queued references; a removed item no longer occupies a slot during processing."
      },
      {
        "id": "rollback",
        "text": "Interrupting Consumer1 automatically puts B back.",
        "feedback": "There is no rollback or acknowledgement protocol. A completed removal remains a removal."
      }
    ]
  },
  "exercise": "Implement an independent Java17 thumbnail pipeline: capacity two, immutable Job(id) records, one producer, two consumers and five distinct jobs. Close only after the final successful insertion; drain until end-of-stream. Record insertion, removal and completion separately. Hold the first removed job so a later job completes first. In another run interrupt a producer waiting on full; in a third interrupt a consumer after removal and explicitly record the uncompleted ID and recovery owner.",
  "rubric": [
    "Define 0 <= queued <= 2, null/end-of-stream rules and immutable payload ownership; bound in-flight work separately.",
    "Assert all five IDs are removed exactly once in the successful run and both consumers terminate. Compare successful insertion/removal order.",
    "Use latches or predicate observers to prove full-channel waiting and reversed completion, not sleeps.",
    "Check buffered close/drain, repeated close, put-after-close, timeout, invalid capacity, null item and interrupted pending put with preserved contents.",
    "Record post-removal cancellation as incomplete work with explicit recovery policy; join all threads and distinguish delivery from exactly-once business processing."
  ],
  "pitfalls": [
    "A size observation is not a reservation for a future operation.",
    "FIFO removal does not guarantee completion order or fair access.",
    "This teaching channel has close-and-drain; JDK BlockingQueue does not define that lifecycle.",
    "Cooperative interruption cannot undo completed transfer or side effects."
  ],
  "module": {
    "path": "/blocking-queue",
    "title": "Inspect real bounded queue backpressure",
    "text": "E15 positively maps production BoundedBlockingQueue to a fixed circular buffer, one lock, two predicate conditions and real service producer/consumer threads. The service atomically claims a finite number of take attempts rather than using close. This teaching channel’s close-and-drain lifecycle, timed operations and null rejection are separate example contracts, not production API additions. Trace sequence records queue events rather than downstream completion order or complete service cancellation cleanup.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java",
      "backend/src/main/java/com/lld/concurrency/blockingqueue/service/BlockingQueueService.java"
    ]
  },
  "summaryPoints": [
    "Backpressure bounds pending transfer, not every in-flight resource.",
    "Successful FIFO removal and processing completion have different orders.",
    "Define lifecycle, interruption and recovery with the happy path."
  ],
  "references": [
    {
      "title": "Java17 BlockingQueue: operation forms and visibility",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/BlockingQueue.html"
    },
    {
      "title": "Java17 ArrayBlockingQueue: bounded FIFO transfer",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ArrayBlockingQueue.html"
    }
  ],
  "id": "producer-consumer",
  "classModel": classModel,
  "visual": {
    "title": "Producer consumer protocol observations",
    "summary": "Recorded Java17 results from controlled interleavings; step selection does not execute Java or schedule workers.",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "producerconsumer/BoundedChannel.java",
      "source": source0
    },
    {
      "filename": "producerconsumer/ProducerConsumerExperiment.java",
      "source": source1
    },
    {
      "filename": "producerconsumer/ProducerConsumerDemo.java",
      "source": source2
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out producerconsumer/BoundedChannel.java producerconsumer/ProducerConsumerExperiment.java producerconsumer/ProducerConsumerDemo.java\njava -cp out com.lld.learning.examples.producerconsumer.ProducerConsumerDemo"
};
