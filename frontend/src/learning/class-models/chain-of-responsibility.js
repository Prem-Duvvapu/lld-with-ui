export default {
  "title": "Ordered eligibility with early termination",
  "summary": "An immutable next link defines order; each passing gate delegates and each rejecting gate stops.",
  "classes": [
    {
      "name": "Parcel",
      "kind": "public record",
      "source": "chain/Parcel.java",
      "description": "Immutable positive-weight request shared by all handlers.",
      "fields": [
        "- grams: int {final}",
        "- fragile: boolean {final}",
        "- prepaid: boolean {final}"
      ],
      "methods": [
        "+ Parcel(grams: int, fragile: boolean, prepaid: boolean)",
        "+ grams(): int",
        "+ fragile(): boolean",
        "+ prepaid(): boolean"
      ]
    },
    {
      "name": "Decision",
      "kind": "public record",
      "source": "chain/Decision.java",
      "description": "Detached historical result; null reason means accepted.",
      "fields": [
        "- accepted: boolean {final}",
        "- reason: String {final}",
        "- visited: List<String> {final}"
      ],
      "methods": [
        "+ Decision(accepted: boolean, reason: String, visited: List<String>)",
        "+ accepted(): boolean",
        "+ reason(): String",
        "+ visited(): List<String>"
      ]
    },
    {
      "name": "Gate",
      "kind": "public abstract class",
      "source": "chain/Gate.java",
      "description": "Handler protocol centralizes stop/continue and collects a per-call trace.",
      "fields": [
        "- name: String {final}",
        "- next: Gate {final}"
      ],
      "methods": [
        "# Gate(name: String, next: Gate)",
        "+ check(parcel: Parcel): Decision {final}",
        "# rejection(parcel: Parcel): String {abstract}"
      ]
    },
    {
      "name": "WeightGate",
      "kind": "public final class",
      "source": "chain/WeightGate.java",
      "description": "Rejects weights strictly above a configured positive maximum.",
      "fields": [
        "- maxGrams: int {final}"
      ],
      "methods": [
        "+ WeightGate(maxGrams: int, next: Gate)",
        "# rejection(parcel: Parcel): String"
      ]
    },
    {
      "name": "FragileGate",
      "kind": "public final class",
      "source": "chain/FragileGate.java",
      "description": "Rejects fragile parcels strictly above 500g.",
      "fields": [],
      "methods": [
        "+ FragileGate(next: Gate)",
        "# rejection(parcel: Parcel): String"
      ]
    },
    {
      "name": "PrepaidGate",
      "kind": "public final class",
      "source": "chain/PrepaidGate.java",
      "description": "Rejects unpaid parcels; does not itself charge a customer.",
      "fields": [],
      "methods": [
        "+ PrepaidGate(next: Gate)",
        "# rejection(parcel: Parcel): String"
      ]
    }
  ],
  "relationships": [
    {
      "to": "Gate",
      "kind": "Generalization",
      "explanation": "WeightGate supplies a rejection policy and inherits the final traversal.",
      "multiplicity": "Each WeightGate has 1 Gate base.",
      "navigation": "WeightGate extends Gate.",
      "from": "WeightGate"
    },
    {
      "to": "Gate",
      "kind": "Generalization",
      "explanation": "FragileGate implements the same pass-or-reject contract.",
      "multiplicity": "Each FragileGate has 1 Gate base.",
      "navigation": "FragileGate extends Gate.",
      "from": "FragileGate"
    },
    {
      "to": "Gate",
      "kind": "Generalization",
      "explanation": "PrepaidGate is another concrete handler, not a payment processor.",
      "multiplicity": "Each PrepaidGate has 1 Gate base.",
      "navigation": "PrepaidGate extends Gate.",
      "from": "PrepaidGate"
    },
    {
      "kind": "Association",
      "from": "WeightGate",
      "to": "Gate",
      "explanation": "A WeightGate object also retains its successor through the private next field declared in the Gate base class. This retained link is distinct from its extends relationship; the successor can be any Gate subtype.",
      "multiplicity": "Each WeightGate → 0..1 successor Gate; a successor may be shared by multiple heads.",
      "navigation": "Head object → successor through the inherited traversal; no reverse link or public rewiring operation."
    },
    {
      "to": "Parcel",
      "kind": "Dependency",
      "explanation": "Handlers inspect a request without retaining it.",
      "multiplicity": "One request per check; the same request may be checked again.",
      "navigation": "Gate → Parcel for the duration of a call.",
      "from": "Gate"
    },
    {
      "to": "Decision",
      "kind": "Dependency",
      "explanation": "Traversal creates a result from the visited prefix after stop or tail acceptance.",
      "multiplicity": "One result per normally completed check.",
      "navigation": "Gate → Decision construction.",
      "from": "Gate"
    }
  ],
  "notes": [
    "Gate retains 0..1 next Gate. The selected WeightGate → Gate association illustrates that inherited successor link separately from generalization; it does not require a particular concrete successor. Null is the tail, not a rejecting handler.",
    "Constructor-only final links form a fixed finite chain under ordinary construction; no setNext, hot reconfiguration or cycle-forming mutation is provided.",
    "Included handlers are pure, use comparison rather than overflow-prone subtraction, and keep per-call trace local. Arbitrary subclasses may violate purity or add unsafe shared state.",
    "The actual Coupon chain has mutable links and different inputs; immutable-link properties here do not establish production reconfiguration safety. Long recursive chains may exhaust the call stack."
  ]
};
