export default {
  "title": "A booking entry point with subsystem-owned invariants",
  "summary": "The client calls VisitFacade.book; fee calculation remains pure, and SeatLedger owns availability and its lock. A pass is an immutable historical result.",
  "classes": [
    {
      "name": "VisitFacade",
      "kind": "public final class",
      "source": "facade/VisitFacade.java",
      "description": "Facade role: coordinates a narrow booking use case without absorbing pricing or seat state.",
      "fields": [
        "- fees: AdmissionFees {final}",
        "- seats: SeatLedger {final}"
      ],
      "methods": [
        "+ VisitFacade(fees: AdmissionFees, seats: SeatLedger)",
        "+ book(guests: int): VisitPass"
      ]
    },
    {
      "name": "AdmissionFees",
      "kind": "public final class",
      "source": "facade/AdmissionFees.java",
      "description": "Subsystem: validates guest count and calculates integer cents with checked multiplication.",
      "fields": [
        "- centsPerGuest: int {final}"
      ],
      "methods": [
        "+ AdmissionFees(centsPerGuest: int)",
        "+ quoteCents(guests: int): int"
      ]
    },
    {
      "name": "SeatLedger",
      "kind": "public final class",
      "source": "facade/SeatLedger.java",
      "description": "Subsystem: guards its complete capacity invariant on every reservation and read.",
      "fields": [
        "- capacity: int {final}",
        "- lock: ReentrantLock {final}",
        "- reserved: int"
      ],
      "methods": [
        "+ SeatLedger(capacity: int)",
        "+ reserve(guests: int): int",
        "+ remaining(): int"
      ]
    },
    {
      "name": "VisitPass",
      "kind": "public record",
      "source": "facade/VisitPass.java",
      "description": "Result value: scalar components and their generated accessors, not an authority to reserve or proof of payment.",
      "fields": [
        "- guests: int {final}",
        "- quotedCents: int {final}",
        "- remainingAtBooking: int {final}"
      ],
      "methods": [
        "+ VisitPass(guests: int, quotedCents: int, remainingAtBooking: int)",
        "+ guests(): int",
        "+ quotedCents(): int",
        "+ remainingAtBooking(): int"
      ]
    }
  ],
  "relationships": [
    {
      "to": "AdmissionFees",
      "kind": "Association",
      "explanation": "The facade retains the injected fee calculator. It does not choose a global policy or take payment.",
      "multiplicity": "Each facade → 1 calculator; a calculator ← 0..* facades.",
      "navigation": "Facade → calculator only.",
      "from": "VisitFacade"
    },
    {
      "to": "SeatLedger",
      "kind": "Association",
      "explanation": "The facade retains the caller-supplied ledger. Two facades can share it; the invariant belongs to that ledger lock.",
      "multiplicity": "Each facade → 1 ledger; a ledger ← 0..* facades.",
      "navigation": "Facade → ledger; no reverse facade reference.",
      "from": "VisitFacade"
    },
    {
      "to": "VisitPass",
      "kind": "Dependency",
      "explanation": "book constructs and returns a result after a successful reservation; it stores no pass collection.",
      "multiplicity": "Each successful call returns 1 new pass; a rejected call returns none.",
      "navigation": "Facade → pass construction only.",
      "from": "VisitFacade"
    }
  ],
  "notes": [
    "The demo client and JDK lock box are omitted. Every shown type/member is authored in the displayed sources or generated from the record components.",
    "Retained injection supports associations. No exclusive composition lifetime, hidden transaction, Mediator peer protocol or global service locator is claimed.",
    "remainingAtBooking is a snapshot returned under the ledger lock, not a live reference. Directly constructing a VisitPass neither validates a booking nor changes ledger state.",
    "Two facades sharing one ledger use the same lock. The facade has no independent mutable request state; it adds no atomicity across unrelated subsystems."
  ]
};
