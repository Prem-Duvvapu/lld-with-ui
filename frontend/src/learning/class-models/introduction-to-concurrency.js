export default {
  "title": "One invariant across competing task lifetimes",
  "summary": "IntroExperiment compares sequential use, a controlled broken compound operation and a Capacity monitor. IntroReport is an immutable record of observed counts.",
  "classes": [
    {
      "name": "Capacity",
      "kind": "public final class",
      "source": "concurrencyintro/Capacity.java",
      "description": "One counter instance serializes complete claims on its own monitor.",
      "fields": [
        "- remaining: int"
      ],
      "methods": [
        "+ Capacity(remaining: int)",
        "+ tryClaim(): boolean {synchronized}",
        "+ remaining(): int {synchronized}"
      ]
    },
    {
      "name": "IntroExperiment",
      "kind": "public final class",
      "source": "concurrencyintro/IntroExperiment.java",
      "description": "Owns bounded real workers and records a deliberately coordinated stale-read schedule.",
      "fields": [],
      "methods": [
        "+ run(): IntroReport {static}",
        "+ cancelWaitingTask(): boolean {static}",
        "+ main(args: String[]): void {static}"
      ]
    },
    {
      "name": "IntroReport",
      "kind": "public record",
      "source": "concurrencyintro/IntroReport.java",
      "description": "Immutable scalar observations, not task handles or a memory layout.",
      "fields": [
        "- sequentialWins: int {final}",
        "- readsReady: int {final}",
        "- brokenWins: int {final}",
        "- brokenRemaining: int {final}",
        "- guardedWins: int {final}",
        "- guardedRemaining: int {final}",
        "- interruptedTaskStopped: boolean {final}",
        "- workersStopped: boolean {final}"
      ],
      "methods": [
        "+ sequentialWins(): int",
        "+ readsReady(): int",
        "+ brokenWins(): int",
        "+ brokenRemaining(): int",
        "+ guardedWins(): int",
        "+ guardedRemaining(): int",
        "+ interruptedTaskStopped(): boolean",
        "+ workersStopped(): boolean"
      ]
    }
  ],
  "relationships": [
    {
      "kind": "Dependency",
      "from": "IntroExperiment",
      "to": "Capacity",
      "explanation": "Constructs distinct sequential and guarded instances; each guarded worker calls the same guarded instance.",
      "multiplicity": "One run \u2192 two Capacity instances, each initially one place.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    },
    {
      "kind": "Dependency",
      "from": "IntroExperiment",
      "to": "IntroReport",
      "explanation": "Returns observed counts only after joining owned workers; winner identity is intentionally absent.",
      "multiplicity": "One successful run \u2192 one report.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    }
  ],
  "notes": [
    "Only canonical declarations are boxed. AtomicInteger, CountDownLatch, Thread and the package-private OwnedThreads lifecycle helper are omitted from this view.",
    "The broken get/set counter is experiment-local, not a Capacity implementation. Its individual atomic operations do not form one atomic claim.",
    "The report record can also be constructed by clients; only reports returned by run carry the experiment observation guarantee. No JDK implementation is claimed as canonical source."
  ]
};
