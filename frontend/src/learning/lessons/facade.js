import classModel from '../class-models/facade';
import source0 from '../examples/facade/AdmissionFees.java?raw';
import source1 from '../examples/facade/SeatLedger.java?raw';
import source2 from '../examples/facade/VisitPass.java?raw';
import source3 from '../examples/facade/VisitFacade.java?raw';
import source4 from '../examples/facade/FacadeDemo.java?raw';
import output from '../examples/facade-output.txt?raw';
import snapshots from '../examples/facade-snapshots.json';

export default {
  "id": "facade",
  "summary": "Give clients a cohesive booking operation while leaving calculation and capacity rules with their owners. Compare direct assembly, follow a rejected booking and inspect a real Parking workflow without inferring a transaction from a service name.",
  "prerequisites": "Dependency: passing, constructing and retaining collaborators. The local example also explains an immutable record result and the ledger’s lock boundary.",
  "objectives": [
    "Identify client, facade and subsystem roles from calls and retained fields.",
    "Trace validation, calculation and reservation, including refusal and unchanged state.",
    "Choose a narrow facade boundary and locate concurrency/transaction responsibilities in the subsystem that owns each invariant."
  ],
  "problem": "A museum desk and kiosk both need to quote admission, reserve seats and return a pass. Each client can call AdmissionFees.quoteCents, SeatLedger.reserve and the VisitPass constructor directly. Repeating that order makes each client know the same subsystem workflow. Can one cohesive operation hide that coordination without turning the coordinator into the owner of every rule?",
  "explanation": [
    {
      "title": "Begin with direct assembly",
      "text": "FacadeDemo first shows the plain alternative: quote two guests at 50 cents each, reserve on a three-seat ledger and construct a pass. That is adequate for one small caller; no extra interface or class is mandatory. If several clients need the same workflow, VisitFacade.book makes their dependency smaller. A facade offers a convenient entry point over a subsystem. It need not forbid expert clients from using subsystem APIs directly; these public collaborators remain available."
    },
    {
      "title": "Name roles and trace the call",
      "text": "FacadeDemo is the client, VisitFacade is the facade, and AdmissionFees plus SeatLedger are the subsystems. VisitPass is a result record. book(2) calls quoteCents(2), obtaining 100, then reserve(2), obtaining one remaining seat, then creates a pass. The facade retains the injected collaborators but stores no current guest, payment or list of all passes. Calling book again reuses the subsystem instances selected by the assembler. The plain and facade paths use separate ledgers so their demonstration reservations do not consume each other’s seats."
    },
    {
      "title": "Keep each rule with its owner",
      "text": "AdmissionFees requires a positive unit price, accepts 1..100 guests and uses Math.multiplyExact. Invalid guest counts or integer overflow fail before reserve is called. SeatLedger accepts capacity 1..100, validates the requested group, then holds one ReentrantLock across availability check, reserved-count update and the returned remaining count. Locking only in VisitFacade would not protect direct ledger clients or two facades with different locks. The facade is safe to share here because its fields are final references to a pure immutable calculator and a ledger that protects its own mutable state, assuming ordinary safe publication. That does not make arbitrary future collaborators safe."
    },
    {
      "title": "Read rejection and historical values",
      "text": "After the first two guests, book(2) throws not enough seats and leaves the remaining count at one. book(1) then succeeds and leaves zero. The first pass still says remainingAtBooking = 1 because its scalar record values are historical results. The record constructor is public and is not a reservation authority: making a pass directly cannot reserve anything. A rejected call returns no pass. There is no cancellation, ticket identity, external payment or persistence in this bounded example."
    },
    {
      "title": "Do not infer a transaction from a facade",
      "text": "This example orders a pure calculation before its single mutable reservation. It has no later external action to compensate, and it does not promise rollback for process failure or resource exhaustion. Adding a charge and email would require explicit idempotency, failure and compensation policies; a facade class does not supply them. In ParkingLotService, the ticket exit check and paid mutation are together in repository.completeExit, while releaseSpot is a subsequent call under another lock. That inspected sequence supports a facade mapping and a local ticket invariant, not a single transaction spanning all ticket and spot state."
    },
    {
      "title": "Compare neighboring intents and costs",
      "text": "Facade simplifies a client-facing entry point. Mediator instead defines how peers coordinate through a mediator protocol; these subsystems do not notify the facade as peers. Adapter translates an incompatible contract. A facade may translate inputs too, but its purpose here is cohesive subsystem access. Keep separate facades for distinct use cases when a universal facade would accumulate pricing, storage, UI and notification rules. An extra layer adds names and indirection; avoid it when direct composition is already clear or when it merely forwards every low-level API without reducing client knowledge."
    }
  ],
  "quiz": {
    "prompt": "Two VisitFacade objects share one SeatLedger(3) and AdmissionFees(50). The first books 2; the second tries 2, catches the refusal, then books 1. What remains and where is the capacity invariant protected?",
    "options": [
      {
        "id": "ledger",
        "text": "Zero seats remain; the shared ledger protects each check and reservation",
        "correct": true,
        "feedback": "Correct. Both facades reach the same ledger lock. The refused group consumes no seats, so the later one-guest booking succeeds."
      },
      {
        "id": "facades",
        "text": "Each facade has its own three seats, so one seat remains in each",
        "feedback": "A facade retains the supplied ledger rather than copying it. Both constructors received the same mutable subsystem object."
      },
      {
        "id": "transaction",
        "text": "The failed call rolls back the first booking, leaving two seats",
        "feedback": "A refusal preserves the existing ledger state; it does not undo an earlier successful call. Facade introduces no transaction history or rollback protocol."
      },
      {
        "id": "pass",
        "text": "The first pass changes to zero remaining seats when the last booking succeeds",
        "feedback": "VisitPass stores immutable scalar values from its own booking. remainingAtBooking stays one even though a fresh ledger read returns zero."
      }
    ]
  },
  "exercise": "Design a workshop EnrollmentFacade for two independent clients. A pure MaterialQuote calculates 75 cents per attendee using checked multiplication. A CapacityLedger accepts capacity 1..40 and reserves a group of 1..40 under its own invariant boundary. enroll returns an immutable acknowledgment containing attendees, quoted cents and remainingAtEnrollment. No payment or notification is performed. Compare the plain assembly path with the facade, then demonstrate two facades sharing one ledger. Explain what extra failure policy would be needed before adding an external payment.",
  "rubric": [
    "Use distinct values: capacity 5, enroll 3, reject 3, then enroll 2. Independently assert 225 cents, unchanged remaining 2 after refusal, then 150 cents and zero remaining.",
    "Validate capacities 1 and 40 versus 0 and 41; validate groups 1 and 40 versus 0 and 41. A rejected operation must preserve prior ledger state.",
    "Keep availability check and mutation together in the ledger, including for direct callers and multiple facades. State publication and concurrency assumptions.",
    "Compare direct assembly and facade outcomes on separate fresh ledgers. The acknowledgment must retain its historical scalar values after later enrollments.",
    "Name which object owns each rule and why no payment, rollback, distributed atomicity or Mediator peer protocol follows from this facade. Explain when the extra layer is unnecessary."
  ],
  "pitfalls": [
    "A class named Service is insufficient evidence. Inspect the real client-facing workflow and collaborators.",
    "A facade is neither a license for a god object nor an automatic security, transaction or synchronization boundary.",
    "A stored object reference is an association; injection does not prove exclusive lifecycle ownership.",
    "Browser step buttons show recorded Java outcomes; they do not reserve seats in a live server or execute the JVM."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Trace the real Parking facade",
    "text": "ParkingLotService is a bounded positive Facade mapping: entry validates a gate, resolves a spot-assignment strategy, asks the repository to occupy a spot and saves a ticket; scanTicket makes a throwaway preview and delegates fee calculation; payAndExit resolves pricing, calls completeExit, then releases the spot. The lesson test executes that real entry → preview → payment workflow with FLAT pricing and verifies preview isolation, the paid result, released spot and repeated-exit refusal. The repository owns whole-search spot allocation and ticket exit locks. completeExit and releaseSpot are separate operations, so this evidence does not establish a cross-resource transaction, fairness, every race or complete module correctness. Existing Parking concurrency suites supply their own stronger invariant evidence; they are not rerun by this focused lesson slice.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/service/ParkingLotService.java",
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java",
      "backend/src/test/java/com/lld/learning/FacadeLessonExampleTest.java",
      "backend/src/test/java/com/lld/parkinglot/ParkingLotConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "A facade reduces client knowledge of a cohesive subsystem workflow; collaborators keep their own responsibilities.",
    "Place the full check-and-mutate invariant with its state owner, including paths that bypass the facade.",
    "Trace actual calls and failure boundaries before claiming atomicity or a production pattern mapping."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher; structural patterns)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    },
    {
      "title": "Oracle Java 17 API: ReentrantLock ownership and finally release",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    }
  ],
  classModel,
  visual: {"title": "Direct assembly and a facade booking, recorded from Java", "summary": "Recorded Java results · select a verified step; the browser does not execute Java", snapshots },
  code: [{ filename: "facade/AdmissionFees.java", source: source0 }, { filename: "facade/SeatLedger.java", source: source1 }, { filename: "facade/VisitPass.java", source: source2 }, { filename: "facade/VisitFacade.java", source: source3 }, { filename: "facade/FacadeDemo.java", source: source4 }],
  output,
  run: "javac --release 17 -d out facade/AdmissionFees.java facade/SeatLedger.java facade/VisitPass.java facade/VisitFacade.java facade/FacadeDemo.java\njava -cp out com.lld.learning.examples.facade.FacadeDemo"
};
