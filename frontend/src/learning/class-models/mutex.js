export default {
  "title": "One private mutex around a reservation invariant",
  "summary": "The ledger snapshots all guarded fields together. Experiments own callers and return immutable observations without exposing the mutex.",
  "classes": [
    {
      "name": "ReservationLedger",
      "kind": "public final class",
      "source": "mutex/ReservationLedger.java",
      "description": "Owns a private mutex and one capacity invariant; every state access uses that same mutex.",
      "fields": [
        "- mutex: ReentrantLock {final}",
        "- capacity: int {final}",
        "- available: int",
        "- reserved: int"
      ],
      "methods": [
        "+ ReservationLedger(capacity: int)",
        "+ reserve(units: int): boolean {throws InterruptedException}",
        "+ release(units: int): void {throws InterruptedException}",
        "+ snapshot(): LedgerSnapshot"
      ]
    },
    {
      "name": "LedgerSnapshot",
      "kind": "public record",
      "source": "mutex/LedgerSnapshot.java",
      "description": "Immutable coherent point-in-time copy, not a reservation or mutable live view.",
      "fields": [
        "- capacity: int {final}",
        "- available: int {final}",
        "- reserved: int {final}"
      ],
      "methods": [
        "+ capacity(): int",
        "+ available(): int",
        "+ reserved(): int",
        "+ consistent(): boolean"
      ]
    },
    {
      "name": "MutexResult",
      "kind": "public record",
      "source": "mutex/MutexResult.java",
      "description": "Historical experiment counts, snapshot and measured failure/interruption/cleanup observations.",
      "fields": [
        "- snapshot: LedgerSnapshot {final}",
        "- winners: int {final}",
        "- cleanedUp: boolean {final}"
      ],
      "methods": [
        "+ snapshot(): LedgerSnapshot",
        "+ winners(): int",
        "+ cleanedUp(): boolean"
      ]
    },
    {
      "name": "MutexExperiment",
      "kind": "public final class",
      "source": "mutex/MutexExperiment.java",
      "description": "Coordinates a deliberately narrow lock failure, whole-ledger contention and direct lock ownership/cancellation.",
      "fields": [],
      "methods": [
        "- MutexExperiment()",
        "+ run(): MutexResult {static, throws InterruptedException}"
      ]
    }
  ],
  "relationships": [
    {
      "from": "ReservationLedger",
      "to": "LedgerSnapshot",
      "kind": "Dependency",
      "explanation": "snapshot constructs a new immutable copy while holding the same mutex that guards mutations.",
      "multiplicity": "One result per snapshot call; no snapshot field is retained by the ledger.",
      "navigation": "Ledger → result construction."
    },
    {
      "from": "MutexExperiment",
      "to": "ReservationLedger",
      "kind": "Dependency",
      "explanation": "run uses a local ledger to exercise one-winner admission and recovery after rejection.",
      "multiplicity": "One isolated ledger per successful run; not shared with a live module.",
      "navigation": "Experiment → ledger operations."
    },
    {
      "from": "MutexResult",
      "to": "LedgerSnapshot",
      "kind": "Association",
      "explanation": "The result record retains a coherent immutable ledger snapshot, without retaining the mutable ledger or its lock.",
      "multiplicity": "Each result → one snapshot; a snapshot can be referenced by multiple clients.",
      "navigation": "Result → snapshot; no reverse reference."
    }
  ],
  "notes": [
    "Only displayed canonical Java declarations are boxed. JDK ReentrantLock, Thread, CountDownLatch and atomic types are omitted, so this view makes no canonical-declaration claim about them.",
    "MutexResult lists selected members for readability; its displayed record declaration includes all the remaining scalar outcome accessors. OwnedThreads and MutexDemo are omitted boxes, not omitted source.",
    "A record snapshot does not own the ledger’s lock or resources. snapshot’s lock acquisition is noninterruptible; reserve and release use interruptible acquisition.",
    "The experiment’s direct acquisition probe uses a separate ReentrantLock; no teaching hook exposes the ledger mutex. No cross-resource transaction or CPU scheduling guarantee is represented."
  ]
};
