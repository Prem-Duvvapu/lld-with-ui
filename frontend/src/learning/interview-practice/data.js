export default {
  "title": "Practise explaining a design",
  "steps": [
    {
      "id": "scope",
      "title": "1. Scope",
      "prompt": "What are the actors, agreed requirements and exclusions?",
      "weak": "I will build a scalable Parking platform with every pattern.",
      "strong": "One operator admits vehicles to interchangeable bays at a flat fee; clocks, gates, authentication, providers and durable storage are outside this slice.",
      "parking": "Ask whether bays differ, whether fees depend on time, whether a repeat request is idempotent, and which actions must survive restart. For this worked answer agree interchangeable bays, one immutable flat fee per ticket, enter/preview/logical exit, retained receipts and concurrent callers within one JVM instance. A logical exit records completion; it does not charge a bank. Vehicle IDs are exact nonblank labels, not authentication. Repeated labels are allowed: a one-active-ticket-per-vehicle quota is a separate requirement."
    },
    {
      "id": "use-cases",
      "title": "2. Use cases",
      "prompt": "Which successful and rejected requests will the caller observe?",
      "weak": "The user parks and pays.",
      "strong": "Trace admission, full rejection, read-only preview, one successful exit, repeated-exit rejection and reuse.",
      "parking": "List a complete happy path: enter Ada, receive ticket 1, preview its fee without freeing a bay, finalize exit, retain the closed receipt, then admit Ben. Add full-lot, missing-ticket, malformed-input and duplicate-exit paths before drawing classes. Ask the interviewer whether repeated exit should return the original result or reject; this model deliberately rejects, which is different from idempotent retries."
    },
    {
      "id": "invariants",
      "title": "3. Invariants",
      "prompt": "What must stay true before and after every operation?",
      "weak": "Use a concurrent map and all races disappear.",
      "strong": "0 <= active <= capacity; available=capacity-active; an open ticket closes once; rejected operations preserve the previous snapshot.",
      "parking": "Write 0 <= active <= capacity, available = capacity - active, completed >= 0, monotonically assigned positive ticket IDs and one logical exit per open ticket. Closed receipts remain readable. A preview does not change active, completed or closed. At normal operation boundaries the retained open-ticket count matches active. State preservation follows validation and checked calculation before publication; a lock alone does not roll back writes. JVM resource exhaustion is outside this small exception-safety contract."
    },
    {
      "id": "responsibilities",
      "title": "4. Responsibilities",
      "prompt": "Which object owns each decision and each piece of state?",
      "weak": "Create a manager, handler, service and utility for each noun.",
      "strong": "InterviewParkingLot owns the admission/exit invariant; immutable ParkingTicket carries a receipt and ParkingSnapshot carries coherent counts.",
      "parking": "Assign admission, ticket identity, open/closed validation and coherent counters to InterviewParkingLot because those rules need one consistent view. ParkingTicket and ParkingSnapshot are immutable values, not active transaction coordinators. The CLI client supplies requests and prints results. Begin with the shown plain sequential available-count baseline: one entry and exit restore the count, but it has no receipt identity, full-lot rejection or concurrent-call contract. Introduce the shared owner when those requirements are agreed. No Strategy is justified while the agreed policy has one flat fee."
    },
    {
      "id": "contracts",
      "title": "5. Contracts",
      "prompt": "What are the accepted inputs, returns and failure semantics?",
      "weak": "The method names explain the API.",
      "strong": "Document exact labels, immutable return values, normal reads, missing/full/closed failures and what remains unchanged.",
      "parking": "enter requires a nonblank exact vehicle label and available capacity, then returns a new immutable open ticket. preview requires an existing open ticket and returns its receipt without mutation. completeExit replaces an open receipt with a closed value and frees one bay; a repeated call throws. ticket reads retained open or closed receipts. snapshot copies counts while holding the lock. Public record constructors also accept valid caller-created values; such a value is not proof that this lot issued it. Commands take a lot-local ID, not a client-supplied receipt to trust. Negative configuration, invalid IDs and missing IDs are IllegalArgumentException; full or closed conflicts are IllegalStateException in this teaching CLI, not HTTP contracts."
    },
    {
      "id": "interactions",
      "title": "6. Interactions",
      "prompt": "Can you trace one request through objects and returns?",
      "weak": "Draw a class diagram and stop there.",
      "strong": "Walk caller -> lot -> immutable receipt, then preview and finalization with the counts at each return.",
      "parking": "Narrate caller.enter(\"Ada\") -> lot acquires its lock -> validates capacity -> calculates next ID -> stores immutable ticket -> increments active -> unlocks -> returns ticket. caller.preview(id) locks, checks open, returns immutable receipt, unlocks. completeExit locks, verifies the same receipt is still open, calculates the completed count, publishes the replacement receipt and counters, then unlocks. A class model describes declarations; this ordered verbal trace supplies the interaction reasoning."
    },
    {
      "id": "failures",
      "title": "7. Failures",
      "prompt": "What happens on invalid input, conflict, overflow or retry?",
      "weak": "Throw an exception; the runtime undoes everything.",
      "strong": "Check before mutation, retain the receipt and counters on rejection, and state which external effects need a separate recovery policy.",
      "parking": "Try a full-lot admission and verify both the failure and unchanged counts/next successful ID. Try an unknown or already closed ticket and verify no extra bay is released. Math.incrementExact computes the long ID and int completed-count successors before assignment; overflow throws ArithmeticException without publishing a receipt or counter change. Exhaustion is an explicit numeric limit, not automatic wraparound or a claim of unbounded operation. Immutable returned values keep earlier snapshots readable after later operations. This model neither calls external providers nor claims recovery from out-of-memory errors. A real charge-before-release flow needs idempotency, failure reconciliation and recovery requirements; rejecting repeat exits is not a complete distributed retry policy."
    },
    {
      "id": "concurrency",
      "title": "8. Concurrency",
      "prompt": "Which entire operation needs exclusion and visibility?",
      "weak": "Make active volatile and lock only the decrement.",
      "strong": "One instance lock covers read-check-update and receipt changes; assert one winner, not a particular thread.",
      "parking": "Two callers can both observe a free bay or an open ticket unless the full check and mutation share a lock. InterviewParkingLot uses one private nonfair ReentrantLock for all reads, admission and exit, so each successful operation publishes its protected writes to a later acquirer. Independent Java clients contest the last bay and the same exit and check one success. No callback or external payment runs under this lock. Acquisition is noninterruptible; there is no scheduler fairness, cross-instance coordination or multi-service transaction guarantee."
    },
    {
      "id": "tests",
      "title": "9. Tests",
      "prompt": "Which checks could falsify your claims?",
      "weak": "The happy-path demo passed.",
      "strong": "Use boundary, preserved-state, aliasing and controlled-concurrency checks tied to the contracts.",
      "parking": "Test capacity zero, negative configuration, null/blank/exact-whitespace labels, invalid and unknown IDs, full capacity, read-only preview, closed-receipt retention, repeated-exit preservation and reuse. Keep old receipt/snapshot references and verify later changes do not mutate them. Race real owned callers for one bay and one exit using a start gate outside the critical section, count winners and join every worker under deadlines. A passing test is evidence for these bounded scenarios, not proof of every schedule or a complete production audit."
    },
    {
      "id": "tradeoffs",
      "title": "10. Tradeoffs",
      "prompt": "What would change under one new requirement, and what remains unresolved?",
      "weak": "Add every design pattern now so it scales later.",
      "strong": "Defend the simplest agreed model, then name the responsibilities and tests affected by one concrete change.",
      "parking": "One lot-wide lock is easy to explain but serializes independent activity. Receipts remain strongly retained without a history bound, and state disappears on restart. If time-based pricing is approved, separate and test a fee policy rather than inventing all rates now; if physical spot compatibility is approved, add spot identity and search-and-claim ownership. Multiple independent lots can remain separate until a global quota is required. Introduce a pattern only if its responsibility earns the extra structure. Finish by restating scope, guarantees, one rejected scenario and the next requirement to clarify; a pattern name is optional evidence of a justified responsibility."
    }
  ],
  "cases": [
    {
      "id": "guided-rental",
      "title": "Partially guided mock: workshop tool rental",
      "prompt": "A workshop lends two drills and one sander. A named member can borrow an available compatible tool and return that exact loan once. Retain completed loan history. Inventory is fixed, labels are trusted inputs, and there is no billing, login, waiting list or network. Two callers may request the last drill together.",
      "guide": [
        "Given: a RentalDesk sees the complete fixed inventory and active loans; a LoanReceipt carries immutable loan/member/tool IDs. A tool ID identifies a physical item, unlike a semaphore permit.",
        "Fill in the missing scope decision: may one member have two active tools? Record your chosen quota and which owner has enough information to enforce it.",
        "Fill in complete borrow/return contracts: how do unknown tools, wrong members and repeated returns behave, and which state is preserved?",
        "Finish the critical section and test plan: select a compatible item and mark its loan under the same invariant owner; stage two last-drill requests without putting a barrier inside that lock."
      ],
      "acceptance": [
        "Trace one compatible borrow, exhausted-type rejection, wrong-member return rejection, valid return and reuse. Retained history must survive rejection.",
        "Specify exact identity/quota policies and test one winner for the final drill, coherent inventory/loan counts and detached receipts.",
        "Explain one alternative to a lot-wide lock and what additional lock ordering, publication or recovery proof it would need."
      ]
    },
    {
      "id": "independent-expenses",
      "title": "Independent mock: expense review",
      "prompt": "Design an offline expense review model. A draft has a positive integer amount no greater than 1000 units. Submission fixes its amount and assigns one reviewer. Only that assigned reviewer may approve or reject a pending claim; the first final decision wins and final claims stay readable. Reimbursement is a separate future process. No bank transfer, attachment upload, real identity verification, storage service or UI logic is included. Clarify draft edits and repeat submission yourself.",
      "guide": [],
      "acceptance": [
        "Define your draft/submission and trusted-label policies, invariants, responsibilities and API before choosing patterns. Distinguish approval from reimbursement.",
        "Trace invalid amount, assignment, unauthorized review, one accepted decision, competing approve/reject and a repeated decision; assert rejection preserves the prior claim.",
        "Provide one complete interaction, typed class relationships, boundary/alias/concurrency tests and one justified extension with its costs. Do not copy capacity-counter rules into a state-transition problem."
      ]
    }
  ]
};
