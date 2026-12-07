export default {
  "title": "An agreed invariant owner and immutable interview values",
  "summary": "One standalone lot owns admission and logical exit. Values carry receipts and coherent historical counts without owning payment resources.",
  "classes": [
    {
      "name": "InterviewParkingLot",
      "kind": "public final class",
      "description": "Owns the complete instance-local capacity/receipt invariant and all reads under one private lock.",
      "source": "interview/InterviewParkingLot.java",
      "fields": [
        "- lock: ReentrantLock {final}",
        "- capacity: int {final}",
        "- fee: long {final}",
        "- tickets: Map<Long, ParkingTicket> {final}",
        "- sequence: long",
        "- active: int",
        "- completed: int"
      ],
      "methods": [
        "+ InterviewParkingLot(capacity: int, fee: long)",
        "+ enter(vehicle: String): ParkingTicket",
        "+ preview(ticketId: long): ParkingTicket",
        "+ completeExit(ticketId: long): ParkingTicket",
        "+ ticket(ticketId: long): ParkingTicket",
        "+ snapshot(): ParkingSnapshot"
      ]
    },
    {
      "name": "ParkingTicket",
      "kind": "public record",
      "description": "Immutable valid receipt. Closed denotes logical finalization, not an actual provider payment.",
      "source": "interview/ParkingTicket.java",
      "fields": [
        "- id: long {final}",
        "- vehicle: String {final}",
        "- fee: long {final}",
        "- closed: boolean {final}"
      ],
      "methods": [
        "+ ParkingTicket(id: long, vehicle: String, fee: long, closed: boolean)",
        "+ id(): long",
        "+ vehicle(): String",
        "+ fee(): long",
        "+ closed(): boolean"
      ]
    },
    {
      "name": "ParkingSnapshot",
      "kind": "public record",
      "description": "Validated immutable count tuple. A returned snapshot is coherent but makes no future availability reservation.",
      "source": "interview/ParkingSnapshot.java",
      "fields": [
        "- capacity: int {final}",
        "- active: int {final}",
        "- completed: int {final}"
      ],
      "methods": [
        "+ ParkingSnapshot(capacity: int, active: int, completed: int)",
        "+ capacity(): int",
        "+ active(): int",
        "+ completed(): int",
        "+ available(): int"
      ]
    }
  ],
  "relationships": [
    {
      "kind": "Association",
      "from": "InterviewParkingLot",
      "to": "ParkingTicket",
      "explanation": "The tickets map retains immutable receipts by ID. Exit replaces the retained value; earlier returned open values remain unchanged.",
      "multiplicity": "One lot retains 0..* receipts; clients may share each immutable value. A receipt has no reverse lot reference.",
      "navigation": "Lot → retained ticket values."
    },
    {
      "kind": "Dependency",
      "from": "InterviewParkingLot",
      "to": "ParkingSnapshot",
      "explanation": "snapshot constructs a new coherent count value under the same lock used by mutations; no snapshot field is retained.",
      "multiplicity": "One value per successful snapshot call; callers may retain historical copies.",
      "navigation": "Lot → snapshot construction and return."
    }
  ],
  "notes": [
    "Only displayed canonical Java declarations are boxed. JDK ReentrantLock, Map and String are external API types, not authored class boxes; the CLI and recorded walkthrough are omitted for readability.",
    "These are annotated Java relationships, not a payment workflow, OS thread state diagram or JVM memory layout. Immutable values do not provide durability or prove real module responses immutable.",
    "Receipt association is not exclusive ownership or destruction semantics. Public record constructors permit valid caller-created values; an ID alone does not authenticate a caller or certify provenance.",
    "The mutex is instance-local and nonfair. The model promises no external side-effect rollback, interruptible acquisition, cross-process coordination or bounded history retention."
  ]
};
