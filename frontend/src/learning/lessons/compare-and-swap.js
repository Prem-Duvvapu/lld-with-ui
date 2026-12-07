import classModel from '../class-models/compare-and-swap';
import source0 from '../examples/cas/CasDemo.java?raw';
import source1 from '../examples/cas/CasExperiment.java?raw';
import source2 from '../examples/cas/CasResult.java?raw';
import source3 from '../examples/cas/RunSupport.java?raw';
import source4 from '../examples/cas/SlotValue.java?raw';
import source5 from '../examples/cas/StockCounter.java?raw';
import source6 from '../examples/cas/TakeResult.java?raw';
import source7 from '../examples/cas/VersionedSlot.java?raw';
import output from '../examples/compare-and-swap-output.txt?raw';
import snapshots from '../examples/compare-and-swap-snapshots.json';

export default {
  "summary": "Use conditional atomic updates to preserve one stock invariant, observe why volatile read/write is insufficient, and separate reference identity, ABA and fresh versioned snapshots.",
  "prerequisites": "Race Conditions and Critical Sections: shared read-modify-write invariants, atomicity and visibility.",
  "objectives": [
    "Identify the successful compareAndSet as the single-field update point and distinguish retry exhaustion from insufficient stock.",
    "Explain visibility versus compound atomicity, identity versus equality and the ABA history problem.",
    "Bound cancellation, retry, overflow and ownership claims without inferring universal lock freedom or a multi-field transaction."
  ],
  "problem": "Eight callers want four units of stock. Reading stock and later writing stock minus one can overwrite another caller’s update, even if each access is volatile. A synchronized method is the plain alternative. Can one conditional atomic update preserve nonnegative stock while telling the caller whether it succeeded, saw insufficient stock, or merely exhausted its retry budget?",
  "explanation": [
    {
      "title": "Execute the broken plain baseline",
      "text": "The baseline starts at 1. Two real workers each read the volatile counter before a barrier lets either write observed + 1. Both write 2, although the serially expected final value is 3. This is a deliberately controlled lost update, not a timing-dependent claim about every run. Volatile provides visibility and ordering for individual accesses; it does not combine the read and later write into one indivisible operation. A synchronized increment or AtomicInteger.incrementAndGet would be simpler for an unconditional counter."
    },
    {
      "title": "Make a conditional update atomic",
      "text": "StockCounter uses AtomicInteger.get then compareAndSet(seen, seen - quantity). If another successful take changed the value, CAS fails without writing and the caller rereads. Only a successful CAS is the linearization point of a successful take. Positive quantity and nonnegative initial stock keep successful subtraction nonnegative and prevent arithmetic underflow. An insufficient observation is an explicit rejection; in this decrement-only object, stock can never increase after that read."
    },
    {
      "title": "Bound retries and cancellation",
      "text": "take accepts a positive quantity and 1..1000 maximum attempts. Exhaustion returns CONTENDED, which must not be misreported as out of stock; callers own any later retry policy. An observed interrupt flag returns CANCELLED without clearing the flag. A cancellation arriving after the flag check may race with and lose to a successful CAS; no automatic rollback exists. There are no payments or other side effects inside the retry body. A CAS-based algorithm does not automatically promise scheduler fairness, starvation freedom, wait freedom or universal lock-free behavior for a whole program."
    },
    {
      "title": "Measure a bounded monotonic stock race",
      "text": "A start latch releases eight owned workers, each taking one unit from stock 4. Four succeed and four observe insufficient stock, leaving 0. There are only four successful changes, so a worker cannot repeatedly lose 1000 attempts in this closed decrement-only experiment; the retry bound does not hide a contended result. Which thread wins is unspecified and not recorded. The trace establishes one-field stock behavior, not CPU parallel execution or a throughput benchmark."
    },
    {
      "title": "Compare identity, equality and ABA",
      "text": "AtomicReference.compareAndSet compares expected reference identity with ==, not equals. The reference demonstration first rejects a distinct String with equal text. It then explicitly performs A → B → the original A before the stale observer’s CAS; that CAS succeeds because identity has returned, despite intervening history. These are actual sequential atomic calls modeling a stale observation across an authored history, not a claim of a naturally recorded concurrent ABA schedule."
    },
    {
      "title": "Publish fresh immutable versions",
      "text": "VersionedSlot holds one AtomicReference to an immutable SlotValue record containing exact nonblank label and nonnegative long revision. Every accepted replace creates a fresh snapshot and uses Math.addExact on the expected revision; the old object is never republished through this API. A → B → new A reaches revision 2, so the old snapshot cannot replace it. A distinct but equal record also fails identity comparison. Candidate validation and checked revision overflow happen before CAS, including for a stale expected object. This prevents silent wraparound and preserves the current snapshot on rejection."
    },
    {
      "title": "Keep the transaction and memory boundaries clear",
      "text": "AtomicInteger and AtomicReference get/compareAndSet have volatile memory effects; the atomic update protects their single variable. Publishing one immutable record can update its coherent label/revision pair through one reference, but CAS does not make separate inventory, cart, payment and compensation actions one transaction. Retry functions in convenience atomic APIs may run more than once; external side effects belong elsewhere. Thread start, barriers, latches, atomic counters and completed joins publish the experiment’s observations. All owned workers have bounded waits and finally interruption/join cleanup; the browser replays results only."
    }
  ],
  "quiz": {
    "prompt": "A VersionedSlot now holds label A at revision 2 after A→B→new A. A caller still holds the original A snapshot at revision 0. What does replace(old, \"C\") do?",
    "options": [
      {
        "id": "reject",
        "text": "Returns false and preserves the revision-2 snapshot",
        "feedback": "Correct. CAS requires the exact expected snapshot identity; the API never republishes the old object even when the label returns to A.",
        "correct": true
      },
      {
        "id": "equal",
        "text": "Succeeds because labels are equal",
        "feedback": "AtomicReference compares identities, not label equality or record equals. The current snapshot is a different object."
      },
      {
        "id": "rollback",
        "text": "Rolls back every change that occurred since the old read",
        "feedback": "A failed CAS does not write or roll back history. There is no transaction log in this object."
      },
      {
        "id": "all",
        "text": "Makes all related checkout objects atomic as well",
        "feedback": "Only the one reference is conditionally replaced. Other fields and workflows require their own synchronization and transaction rules."
      }
    ]
  },
  "exercise": "Implement a versioned in-memory job claim containing immutable owner, phase and revision in one AtomicReference. Start with unclaimed→claimed→released transitions, then add a distinct equal snapshot probe and a stale claim after a release/reclaim history. Race bounded claim attempts from real workers, define CONTENDED separately from already claimed, and reject revision overflow before publishing. Cancellation is cooperative; do not perform a real job or external side effect inside the retry loop.",
  "rubric": [
    "State the legal claim transitions and the single-reference invariant; choose CAS or explain a simpler synchronized alternative.",
    "Run a bounded real-worker race with a start latch and assert one accepted claim, readable final immutable state and zero surviving workers.",
    "Show equal-but-distinct expected snapshots fail, stale pre-release claims fail and failed CAS preserves object identity and all fields.",
    "Test invalid input, checked revision overflow and interruption without silently clearing the flag or claiming rollback after a successful claim.",
    "Explain ABA, retry exhaustion, side-effect-free retries and the boundary between an immutable multi-value snapshot and a multi-object transaction; make no fairness or universal lock-free promise."
  ],
  "pitfalls": [
    "Volatile visibility does not make a read followed by a write compound atomic.",
    "CAS failure is contention evidence, not proof of livelock or a general fairness guarantee.",
    "AtomicReference compares identity; equality of records or labels is insufficient.",
    "A revision helps only with a protocol that publishes fresh versions and prevents reuse/wraparound; do not reset it silently."
  ],
  "module": {
    "path": "/shopping-cart",
    "title": "Inspect the stock CAS inside checkout locking",
    "text": "E19 maps Product.decrementStock: it uses AtomicInteger.compareAndSet in a reread loop. ShoppingCartService also takes product locks in sorted product-ID order around checkout. This is a positive single-field conditional-update mapping, not a claim that checkout, payment or compensation is globally lock-free or one atomic transaction. The production method has an unbounded retry loop and does not implement this lesson’s bounded attempts/cancellation results; its caller validation and stock increment behavior require separate review.",
    "sources": [
      "backend/src/main/java/com/lld/shoppingcart/model/Product.java",
      "backend/src/main/java/com/lld/shoppingcart/service/ShoppingCartService.java",
      "backend/src/test/java/com/lld/shoppingcart/ShoppingCartConcurrencyTest.java"
    ]
  },
  "summaryPoints": [
    "CAS conditionally updates one variable; failed comparisons do not write.",
    "Bound attempts and cancellation explicitly, distinguish contention from domain rejection and keep retries free of external side effects.",
    "Reference identity misses ABA history when the same object returns; fresh immutable revisions bound that risk under a documented protocol."
  ],
  "references": [
    {
      "title": "Java 17 AtomicInteger: conditional update memory effects",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html"
    },
    {
      "title": "Java 17 AtomicReference: reference identity comparison",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html"
    },
    {
      "title": "Java Language Specification 17: happens-before and volatile",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-17.html#jls-17.4.5"
    }
  ],
  "id": "compare-and-swap",
  classModel,
  visual: { title: "Recorded compare and swap observations", summary: 'Recorded Java results; the browser does not execute Java or schedule workers.', snapshots },
  code: [{ filename: "cas/CasDemo.java", source: source0 }, { filename: "cas/CasExperiment.java", source: source1 }, { filename: "cas/CasResult.java", source: source2 }, { filename: "cas/RunSupport.java", source: source3 }, { filename: "cas/SlotValue.java", source: source4 }, { filename: "cas/StockCounter.java", source: source5 }, { filename: "cas/TakeResult.java", source: source6 }, { filename: "cas/VersionedSlot.java", source: source7 }],
  output,
  run: "javac --release 17 -d out cas/CasDemo.java cas/CasExperiment.java cas/CasResult.java cas/RunSupport.java cas/SlotValue.java cas/StockCounter.java cas/TakeResult.java cas/VersionedSlot.java\njava -cp out com.lld.learning.examples.cas.CasDemo"
};
