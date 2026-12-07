export default {
  "title": "Split operations versus one complete critical section",
  "summary": "The client experiments contrast separate volatile accesses with monitor-protected operations, then return an immutable scalar result.",
  "classes": [
    {
      "name": "SplitCounter",
      "kind": "public final class",
      "source": "raceconditions/SplitCounter.java",
      "description": "Deliberately exposes split read and write; volatile visibility does not make the pair atomic.",
      "fields": [
        "- value: int {volatile}"
      ],
      "methods": [
        "+ read(): int",
        "+ write(next: int): void"
      ]
    },
    {
      "name": "CriticalCounter",
      "kind": "public final class",
      "source": "raceconditions/CriticalCounter.java",
      "description": "One instance monitor guards all count access, capacity checks and checked increments.",
      "fields": [
        "- value: int"
      ],
      "methods": [
        "+ CriticalCounter(initial: int)",
        "+ read(): int {synchronized}",
        "+ increment(): void {synchronized}",
        "+ tryIncrement(limit: int): boolean {synchronized}"
      ]
    },
    {
      "name": "RaceResult",
      "kind": "public record",
      "source": "raceconditions/RaceResult.java",
      "description": "Immutable scalar results after every owned worker has terminated.",
      "fields": [
        "- sequential: int {final}",
        "- lostUpdate: int {final}",
        "- protectedCount: int {final}",
        "- winners: int {final}",
        "- finalCount: int {final}",
        "- cleanedUp: boolean {final}"
      ],
      "methods": [
        "+ sequential(): int",
        "+ lostUpdate(): int",
        "+ protectedCount(): int",
        "+ winners(): int",
        "+ finalCount(): int",
        "+ cleanedUp(): boolean"
      ]
    },
    {
      "name": "RaceExperiment",
      "kind": "public final class",
      "source": "raceconditions/RaceExperiment.java",
      "description": "Owns coordination for deliberately staged lost updates and safe operations.",
      "fields": [],
      "methods": [
        "- RaceExperiment()",
        "+ run(): RaceResult {static}"
      ]
    }
  ],
  "relationships": [
    {
      "from": "RaceExperiment",
      "to": "SplitCounter",
      "kind": "Dependency",
      "explanation": "The run method constructs local split counters for the sequential baseline and controlled stale reads.",
      "multiplicity": "Two local counter instances per run; no experiment field retains them.",
      "navigation": "Experiment → local counter operations."
    },
    {
      "from": "RaceExperiment",
      "to": "CriticalCounter",
      "kind": "Dependency",
      "explanation": "The run method invokes complete operations on separate safe and capacity counters.",
      "multiplicity": "Two local protected counter instances per run.",
      "navigation": "Experiment → complete critical sections."
    },
    {
      "from": "RaceExperiment",
      "to": "RaceResult",
      "kind": "Dependency",
      "explanation": "run constructs one immutable result from observed counts after joining its workers.",
      "multiplicity": "One returned result per successful run.",
      "navigation": "Experiment → result construction."
    }
  ],
  "notes": [
    "JDK Thread, CountDownLatch and AtomicInteger are omitted; they are external APIs, not source-curated declarations. OwnedThreads and the CLI demo are displayed sources but omitted boxes.",
    "These are dependencies on local variables and return construction, not composition ownership of live threads. A CriticalCounter monitor belongs to that instance.",
    "The model is an annotated Java source view. It does not model JVM memory layout, processor execution or natural acquisition order."
  ]
};
