export default {
  "title": "Finite polite retry and priority completion",
  "summary": "PoliteActors measures a deliberately imposed retry phase, then admits leader and follower asymmetrically. The result records useful work separately from attempts.",
  "classes": [
    {
      "name": "PoliteActors",
      "source": "livelock/PoliteActors.java",
      "kind": "public final class",
      "description": "Creates local locks, barrier, counters and two owned workers; run validates the finite round bound before starting any thread.",
      "fields": [],
      "methods": [
        "- PoliteActors()",
        "+ run(rounds: int): LivelockResult {static, throws InterruptedException}"
      ]
    },
    {
      "name": "LivelockResult",
      "source": "livelock/LivelockResult.java",
      "kind": "public record",
      "description": "Immutable measured phase counts and cleanup observation; not a scheduler trace or proof of infinite repetition.",
      "fields": [
        "- serialCompletions: int {final}",
        "- rounds: int {final}",
        "- attempts: int {final}",
        "- releasesWithoutWork: int {final}",
        "- progressBeforePriority: int {final}",
        "- priorityCompletions: int {final}",
        "- allStopped: boolean {final}"
      ],
      "methods": [
        "+ serialCompletions(): int",
        "+ rounds(): int",
        "+ attempts(): int",
        "+ releasesWithoutWork(): int",
        "+ progressBeforePriority(): int",
        "+ priorityCompletions(): int",
        "+ allStopped(): boolean"
      ]
    },
    {
      "name": "LivelockDemo",
      "source": "livelock/LivelockDemo.java",
      "kind": "public final class",
      "description": "CLI client requests four finite rounds and prints the returned scalar observations.",
      "fields": [],
      "methods": [
        "- LivelockDemo()",
        "+ main(args: String[]): void {static, throws InterruptedException}"
      ]
    }
  ],
  "relationships": [
    {
      "to": "LivelockResult",
      "kind": "Dependency",
      "explanation": "run constructs its result after both owned workers have terminated.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "PoliteActors → LivelockResult during the operation.",
      "from": "PoliteActors"
    },
    {
      "to": "PoliteActors",
      "kind": "Dependency",
      "explanation": "main invokes the real bounded experiment; no browser or scheduler simulator is involved.",
      "multiplicity": "A run uses one local collaborator; no retained field or exclusive ownership is asserted.",
      "navigation": "LivelockDemo → PoliteActors during the operation.",
      "from": "LivelockDemo"
    }
  ],
  "notes": [
    "JDK locks, barriers, latches, atomics and Thread are omitted boxes; they are used library types, not canonical declarations here.",
    "Barrier waits impose a reproducible interleaving. Repeated failed tryLock/release attempts, not the barriers, are the modeled no-progress policy.",
    "RunSupport is displayed but omitted as harness plumbing. Implicit record constructor/Object members are omitted; result values do not enforce their own provenance.",
    "A static dependency asserts use, not exclusive actor ownership, fairness, CPU parallelism or guaranteed progress in arbitrary future workloads."
  ]
};
