import classModel from '../class-models/answering-lld-interviews';
import interviewPractice from '../interview-practice/data';
import source0 from '../examples/interview/InterviewParkingLot.java?raw';
import source1 from '../examples/interview/ParkingTicket.java?raw';
import source2 from '../examples/interview/ParkingSnapshot.java?raw';
import source3 from '../examples/interview/InterviewWalkthrough.java?raw';
import source4 from '../examples/interview/InterviewDemo.java?raw';
import output from '../examples/interview-output.txt?raw';
import snapshots from '../examples/interview-snapshots.json';

export default {
  "id": "answering-lld-interviews",
  "summary": "Build an interview answer from agreed scope and observable invariants through contracts, interactions, failures, concurrency, tests and tradeoffs. Practise explaining evidence instead of collecting pattern names.",
  "prerequisites": "How to Learn LLD, SOLID Code, Class Diagram, Sequence Diagram, and Race Conditions and Critical Sections. Use their responsibilities, behavioral contracts, typed relationships, ordered calls and complete critical sections.",
  "objectives": [
    "Use the ten-step framework to turn an ambiguous brief into a bounded, testable design.",
    "Trace a complete Parking answer while distinguishing the standalone teaching model from inspected application behavior.",
    "Complete a guided mock and an independent mock, optionally timebox practice and reflect with weak/strong examples without claiming a score or mastery."
  ],
  "problem": "“Design a parking lot” is too broad to implement responsibly as stated. A long class list can hide decisions about compatible spots, pricing, repeated requests, concurrent allocation and failure recovery. How can you explain a small complete design, show a successful and rejected interaction, and justify the next extension within an agreed interview timebox?",
  "explanation": [
    {
      "title": "Use the framework as a conversation, not a script",
      "text": "The ten steps below are a practice structure, not an official or universal interview format. Clarify priorities and revisit earlier decisions when requirements change. If you choose a 40-minute timebox, one possible split is 5 minutes on scope/use cases, 5 on invariants/responsibilities, 10 on contracts/interactions, 10 on core code/failures/concurrency and 10 on tests/tradeoffs. Adapt it with the interviewer; finishing a timer or a checklist is not evidence of design mastery."
    },
    {
      "title": "1. Scope",
      "text": "Ask whether bays differ, whether fees depend on time, whether a repeat request is idempotent, and which actions must survive restart. For this worked answer agree interchangeable bays, one immutable flat fee per ticket, enter/preview/logical exit, retained receipts and concurrent callers within one JVM instance. A logical exit records completion; it does not charge a bank. Vehicle IDs are exact nonblank labels, not authentication. Repeated labels are allowed: a one-active-ticket-per-vehicle quota is a separate requirement."
    },
    {
      "title": "2. Use cases",
      "text": "List a complete happy path: enter Ada, receive ticket 1, preview its fee without freeing a bay, finalize exit, retain the closed receipt, then admit Ben. Add full-lot, missing-ticket, malformed-input and duplicate-exit paths before drawing classes. Ask the interviewer whether repeated exit should return the original result or reject; this model deliberately rejects, which is different from idempotent retries."
    },
    {
      "title": "3. Invariants",
      "text": "Write 0 <= active <= capacity, available = capacity - active, completed >= 0, monotonically assigned positive ticket IDs and one logical exit per open ticket. Closed receipts remain readable. A preview does not change active, completed or closed. At normal operation boundaries the retained open-ticket count matches active. State preservation follows validation and checked calculation before publication; a lock alone does not roll back writes. JVM resource exhaustion is outside this small exception-safety contract."
    },
    {
      "title": "4. Responsibilities",
      "text": "Assign admission, ticket identity, open/closed validation and coherent counters to InterviewParkingLot because those rules need one consistent view. ParkingTicket and ParkingSnapshot are immutable values, not active transaction coordinators. The CLI client supplies requests and prints results. Begin with the shown plain sequential available-count baseline: one entry and exit restore the count, but it has no receipt identity, full-lot rejection or concurrent-call contract. Introduce the shared owner when those requirements are agreed. No Strategy is justified while the agreed policy has one flat fee."
    },
    {
      "title": "5. Contracts",
      "text": "enter requires a nonblank exact vehicle label and available capacity, then returns a new immutable open ticket. preview requires an existing open ticket and returns its receipt without mutation. completeExit replaces an open receipt with a closed value and frees one bay; a repeated call throws. ticket reads retained open or closed receipts. snapshot copies counts while holding the lock. Public record constructors also accept valid caller-created values; such a value is not proof that this lot issued it. Commands take a lot-local ID, not a client-supplied receipt to trust. Negative configuration, invalid IDs and missing IDs are IllegalArgumentException; full or closed conflicts are IllegalStateException in this teaching CLI, not HTTP contracts."
    },
    {
      "title": "6. Interactions",
      "text": "Narrate caller.enter(\"Ada\") -> lot acquires its lock -> validates capacity -> calculates next ID -> stores immutable ticket -> increments active -> unlocks -> returns ticket. caller.preview(id) locks, checks open, returns immutable receipt, unlocks. completeExit locks, verifies the same receipt is still open, calculates the completed count, publishes the replacement receipt and counters, then unlocks. A class model describes declarations; this ordered verbal trace supplies the interaction reasoning."
    },
    {
      "title": "7. Failures",
      "text": "Try a full-lot admission and verify both the failure and unchanged counts/next successful ID. Try an unknown or already closed ticket and verify no extra bay is released. Math.incrementExact computes the long ID and int completed-count successors before assignment; overflow throws ArithmeticException without publishing a receipt or counter change. Exhaustion is an explicit numeric limit, not automatic wraparound or a claim of unbounded operation. Immutable returned values keep earlier snapshots readable after later operations. This model neither calls external providers nor claims recovery from out-of-memory errors. A real charge-before-release flow needs idempotency, failure reconciliation and recovery requirements; rejecting repeat exits is not a complete distributed retry policy."
    },
    {
      "title": "8. Concurrency",
      "text": "Two callers can both observe a free bay or an open ticket unless the full check and mutation share a lock. InterviewParkingLot uses one private nonfair ReentrantLock for all reads, admission and exit, so each successful operation publishes its protected writes to a later acquirer. Independent Java clients contest the last bay and the same exit and check one success. No callback or external payment runs under this lock. Acquisition is noninterruptible; there is no scheduler fairness, cross-instance coordination or multi-service transaction guarantee."
    },
    {
      "title": "9. Tests",
      "text": "Test capacity zero, negative configuration, null/blank/exact-whitespace labels, invalid and unknown IDs, full capacity, read-only preview, closed-receipt retention, repeated-exit preservation and reuse. Keep old receipt/snapshot references and verify later changes do not mutate them. Race real owned callers for one bay and one exit using a start gate outside the critical section, count winners and join every worker under deadlines. A passing test is evidence for these bounded scenarios, not proof of every schedule or a complete production audit."
    },
    {
      "title": "10. Tradeoffs",
      "text": "One lot-wide lock is easy to explain but serializes independent activity. Receipts remain strongly retained without a history bound, and state disappears on restart. If time-based pricing is approved, separate and test a fee policy rather than inventing all rates now; if physical spot compatibility is approved, add spot identity and search-and-claim ownership. Multiple independent lots can remain separate until a global quota is required. Introduce a pattern only if its responsibility earns the extra structure. Finish by restating scope, guarantees, one rejected scenario and the next requirement to clarify; a pattern name is optional evidence of a justified responsibility."
    },
    {
      "title": "Reconcile the answer with the real Parking module",
      "text": "The teaching Java uses interchangeable bays, immutable receipts and 25 abstract units per exit. Actual ParkingLotService.entry validates an ENTRY gate, parses a vehicle type, resolves a spot-assignment strategy, calls occupySpot, creates a ticket using the server clock and stores it. occupySpot holds spotLock across the whole search/claim. scanTicket validates an EXIT gate and calculates a read-only preview on a separate ticket copy. payAndExit calls completeExit under ticketLock and then releaseSpot under a separate spotLock. Those calls are not one cross-resource transaction and the service does not call an external payment provider. Production models have generated setters; immutable teaching receipts do not prove module-wide immutability. Actual FLAT pricing is CAR 50, BIKE 25 and TRUCK 100 rupees; this example has no vehicle type or actual tariff mapping. Pricing/assignment factories are justified by multiple implemented policies, unlike the single fee here."
    },
    {
      "title": "Ask the failure question before promising recovery",
      "text": "In the inspected repository completeExit sets exitTime before asking a pricing strategy for the price. The successful built-in flow is source-backed, but this lesson does not claim rollback if an arbitrary strategy throws after that assignment. Entry’s spot occupation, ticket numbering and save are separate steps too. Distinguish a verified one-winner race from complete failure atomicity, and distinguish a recorded payment status from a provider charge. Propose recovery requirements and tests before promising retries, transactions, durability or cross-process coordination."
    }
  ],
  "quiz": {
    "prompt": "Two callers attempt the final bay. Which interview answer actually identifies the required invariant?",
    "options": [
      {
        "id": "whole",
        "text": "Guard availability check, ticket creation and active-count publication as one agreed operation",
        "correct": true,
        "feedback": "Correct for this standalone owner. The complete read-check-update and receipt changes share one lock; actual application stores may need a wider recovery design."
      },
      {
        "id": "map",
        "text": "A thread-safe map makes the whole workflow atomic automatically",
        "feedback": "A map protects its own operations. Capacity decisions and multi-step receipt/counter updates still need an explicit invariant boundary."
      },
      {
        "id": "pattern",
        "text": "Naming Singleton proves only one caller can enter",
        "feedback": "Object identity is separate from operation safety. One shared object can still race unless its state transitions are coordinated."
      },
      {
        "id": "undo",
        "text": "Throwing on failure automatically rolls back every earlier change",
        "feedback": "Exceptions do not provide rollback. Validate and calculate before publishing, or define an explicit recovery policy for earlier effects."
      }
    ]
  },
  "exercise": "Design an offline expense review model. A draft has a positive integer amount no greater than 1000 units. Submission fixes its amount and assigns one reviewer. Only that assigned reviewer may approve or reject a pending claim; the first final decision wins and final claims stay readable. Reimbursement is a separate future process. No bank transfer, attachment upload, real identity verification, storage service or UI logic is included. Clarify draft edits and repeat submission yourself.",
  "rubric": [
    "Explain all ten steps with one complete success trace and one preserved-state rejection before discussing patterns.",
    "For the independent expense mock, state draft/submission and reviewer rules, separate approval from reimbursement and define exact failure/retry behavior.",
    "Tie each class and typed relationship to a responsibility; use a sequence trace to account for callers, validation, state publication and returned results.",
    "Contest approve versus reject using real owned callers if implemented in Java. Assert one accepted final transition and retained readable final state, not a particular winner.",
    "Write boundary, alias and unchanged-state checks plus one approved extension and its tradeoff. Compare weak/strong examples manually; no timer, review mark or self-assessment proves mastery."
  ],
  "pitfalls": [
    "A pattern inventory is not a set of agreed requirements or a proof of behavioral substitutability.",
    "A checked failure can preserve this small model without proving rollback of external calls, process crashes or JVM resource exhaustion.",
    "A model diagram, a sequential Java demo, focused tests and production failure recovery provide different kinds of evidence.",
    "The browser replays recorded Java results and stores practice notes; it does not execute a Parking engine, grade designs or submit an interview answer."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Trace the actual Parking entry, preview and exit",
    "text": "Inspect E22/E24 through ParkingLotService and ParkingLotRepository: gate/type validation and strategy selection precede the allocation call; preview works on a copied ticket; completeExit and releaseSpot acquire separate locks. The dedicated lesson test uses a fresh isolated real service to verify flat-price preview preserves the live ticket/spot, then one successful exit and repeated-exit rejection. These source-backed behaviors do not establish payment-provider integration, durable storage, global failure atomicity or type-enforced immutable module responses.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/service/ParkingLotService.java",
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/FlatRatePricingStrategy.java",
      "backend/src/test/java/com/lld/learning/InterviewLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Agree scope and observable behavior, then make invariants and responsibility ownership explicit.",
    "Walk success, rejection and contention through contracts and interactions, and test the guarantees you actually claim.",
    "Defend one simple design and one approved extension; use manual reflection to choose the next practice gap."
  ],
  "references": [
    {
      "title": "Java 17 ReentrantLock: ownership and memory boundaries",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Java Language Specification 17: Record classes",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.10"
    },
    {
      "title": "Java 17 Math: checked integer arithmetic",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Math.html#incrementExact(long)"
    },
    {
      "title": "OMG UML 2.5.1: specification for structural and interaction models",
      "url": "https://www.omg.org/spec/UML/2.5.1"
    }
  ],
  classModel,
  interviewPractice,
  visual: { title: 'A complete scoped Parking answer, recorded from Java', summary: 'Recorded Java results; the browser does not execute the teaching model.', snapshots },
  code: [{ filename: 'interview/InterviewParkingLot.java', source: source0 }, { filename: 'interview/ParkingTicket.java', source: source1 }, { filename: 'interview/ParkingSnapshot.java', source: source2 }, { filename: 'interview/InterviewWalkthrough.java', source: source3 }, { filename: 'interview/InterviewDemo.java', source: source4 }],
  output,
  run: "javac --release 17 -d out interview/InterviewParkingLot.java interview/ParkingTicket.java interview/ParkingSnapshot.java interview/InterviewWalkthrough.java interview/InterviewDemo.java\njava -cp out com.lld.learning.examples.interview.InterviewDemo"
};
