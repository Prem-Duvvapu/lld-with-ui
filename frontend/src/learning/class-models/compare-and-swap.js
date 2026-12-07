export default {
  "title": "One atomic counter and one immutable versioned reference",
  "summary": "The counter protects stock alone. VersionedSlot atomically replaces one reference to a coherent immutable label/revision value; these are separate objects and invariants.",
  "classes": [
    {
      "name": "StockCounter",
      "source": "cas/StockCounter.java",
      "kind": "public final class",
      "description": "Nonnegative stock with positive decrements, bounded attempts and cooperative interrupt observation.",
      "fields": [
        "- stock: AtomicInteger {final}"
      ],
      "methods": [
        "+ StockCounter(initial: int)",
        "+ remaining(): int",
        "+ take(quantity: int, maxAttempts: int): TakeResult"
      ]
    },
    {
      "name": "TakeResult",
      "source": "cas/TakeResult.java",
      "kind": "public enum",
      "description": "Four independent caller outcomes; CONTENDED differs from insufficient stock and cancellation.",
      "fields": ["+ TAKEN: TakeResult {static final}", "+ INSUFFICIENT: TakeResult {static final}", "+ CONTENDED: TakeResult {static final}", "+ CANCELLED: TakeResult {static final}"],
      "methods": []
    },
    {
      "name": "SlotValue",
      "source": "cas/SlotValue.java",
      "kind": "public record",
      "description": "Exact nonblank immutable label and nonnegative long revision; equal records may have distinct identities.",
      "fields": [
        "- label: String {final}",
        "- revision: long {final}"
      ],
      "methods": [
        "+ SlotValue(label: String, revision: long)",
        "+ label(): String",
        "+ revision(): long"
      ]
    },
    {
      "name": "VersionedSlot",
      "source": "cas/VersionedSlot.java",
      "kind": "public final class",
      "description": "Private atomic reference; publishes fresh validated snapshots and checks revision overflow before CAS.",
      "fields": [
        "- current: AtomicReference<SlotValue> {final}"
      ],
      "methods": [
        "+ VersionedSlot(label: String, initialRevision: long)",
        "+ snapshot(): SlotValue",
        "+ replace(expected: SlotValue, nextLabel: String): boolean"
      ]
    },
    {
      "name": "CasExperiment",
      "source": "cas/CasExperiment.java",
      "kind": "public final class",
      "description": "Owns two baseline workers and eight stock workers; executes an explicit serial ABA history as a separate demonstration.",
      "fields": [],
      "methods": [
        "- CasExperiment()",
        "+ run(): CasResult {static, throws InterruptedException}"
      ]
    }
  ],
  "relationships": [
    {
      "to": "TakeResult",
      "kind": "Dependency",
      "explanation": "take returns a named outcome without exposing the mutable AtomicInteger.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "StockCounter → TakeResult during the operation.",
      "from": "StockCounter"
    },
    {
      "to": "SlotValue",
      "kind": "Association",
      "explanation": "The private AtomicReference retains exactly one current SlotValue. snapshot exposes that immutable value; old snapshots may remain with callers.",
      "multiplicity": "Each slot → 1 current snapshot; a retained snapshot may be held by 0..* callers. No exclusive ownership is asserted.",
      "navigation": "VersionedSlot → current SlotValue through the private atomic wrapper; no reverse slot reference.",
      "from": "VersionedSlot"
    },
    {
      "to": "StockCounter",
      "kind": "Dependency",
      "explanation": "Eight workers invoke take on one locally created counter.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "CasExperiment → StockCounter during the operation.",
      "from": "CasExperiment"
    },
    {
      "to": "VersionedSlot",
      "kind": "Dependency",
      "explanation": "The explicit A/B/A history exercises fresh revisions and a rejected stale expected object.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "CasExperiment → VersionedSlot during the operation.",
      "from": "CasExperiment"
    }
  ],
  "notes": [
    "JDK AtomicInteger and AtomicReference are used library types, not canonical declarations; no JDK class boxes are invented.",
    "CasResult, CasDemo, the nested VolatileCounter baseline and RunSupport are displayed but omitted from this curated view. Generated enum/record Object members are omitted.",
    "Record immutability covers its String/long components. AtomicReference equality here is reference identity; record equals does not change CAS semantics.",
    "No line joins the stock and versioned slot into one transaction. The experiment’s source dependencies do not imply universal lock freedom, fairness or multi-object atomicity."
  ]
};
