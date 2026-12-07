export default {
  "title": "Acquisition policy separated from recorded observations",
  "summary": "BudgetLock owns one fair lock and invokes callbacks only after acquisition. The experiment controls owner lifetime and records failure, interruption and a later success.",
  "classes": [
    {
      "name": "BudgetLock",
      "source": "timedlocking/BudgetLock.java",
      "kind": "public final class",
      "description": "Retains one private fair ReentrantLock; immediate and timed admission have distinct contracts.",
      "fields": [
        "- lock: ReentrantLock {final}"
      ],
      "methods": [
        "+ tryRun(action: Runnable): boolean",
        "+ runWithin(budget: Duration, action: Runnable): boolean {throws InterruptedException}"
      ]
    },
    {
      "name": "TimedLockExperiment",
      "source": "timedlocking/TimedLockExperiment.java",
      "kind": "public final class",
      "description": "Owns a gated owner and a deliberately pre-interrupted worker, then releases/joins before the positive path.",
      "fields": [],
      "methods": [
        "- TimedLockExperiment()",
        "+ run(): TimedLockResult {static, throws InterruptedException}"
      ]
    },
    {
      "name": "TimedLockResult",
      "source": "timedlocking/TimedLockResult.java",
      "kind": "public record",
      "description": "Immutable acquisition/edit/interruption observations read through synchronization and termination.",
      "fields": [
        "- immediateWhileHeld: boolean {final}",
        "- timedWhileHeld: boolean {final}",
        "- editsWhileHeld: int {final}",
        "- interrupted: boolean {final}",
        "- interruptClearedOnCatch: boolean {final}",
        "- afterRelease: boolean {final}",
        "- finalEdits: int {final}",
        "- allStopped: boolean {final}"
      ],
      "methods": [
        "+ immediateWhileHeld(): boolean",
        "+ timedWhileHeld(): boolean",
        "+ editsWhileHeld(): int",
        "+ interrupted(): boolean",
        "+ interruptClearedOnCatch(): boolean",
        "+ afterRelease(): boolean",
        "+ finalEdits(): int",
        "+ allStopped(): boolean"
      ]
    }
  ],
  "relationships": [
    {
      "to": "BudgetLock",
      "kind": "Dependency",
      "explanation": "The coordinator and owner worker call one local gate. It does not retain a public raw lock.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "TimedLockExperiment → BudgetLock during the operation.",
      "from": "TimedLockExperiment"
    },
    {
      "to": "TimedLockResult",
      "kind": "Dependency",
      "explanation": "The experiment constructs the record from returned outcomes and actual counter/flag observations.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "TimedLockExperiment → TimedLockResult during the operation.",
      "from": "TimedLockExperiment"
    }
  ],
  "notes": [
    "JDK ReentrantLock, Duration, Runnable, Thread, latches and atomics are omitted; none is an authored canonical declaration.",
    "The lock field owns an exclusion mechanism, not a transaction or timeout for callback execution. Callbacks are arguments, not retained associations.",
    "RunSupport and TimedLockDemo are displayed but omitted from boxes. Generated record constructor/Object methods are omitted.",
    "Relations show Java source use only; they are neither wait-for edges nor a statement of scheduling or starvation guarantees."
  ]
};
