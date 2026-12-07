export default {
  "title": "One lock, nested holds and final release",
  "summary": "Reuses the same lock when incrementAndRead calls the public read method.",
  "classes": [
    {
      "name": "NestedCounter",
      "kind": "public final class",
      "source": "reentrantlocks/NestedCounter.java",
      "description": "Reuses the same lock when incrementAndRead calls the public read method.",
      "fields": [
        "- lock: ReentrantLock {final}",
        "- value: int"
      ],
      "methods": [
        "+ NestedCounter(initial: int)",
        "+ incrementAndRead(): int",
        "+ read(): int"
      ]
    },
    {
      "name": "ReentranceExperiment",
      "kind": "public final class",
      "source": "reentrantlocks/ReentranceExperiment.java",
      "description": "Owns a bounded CLI experiment with deliberate coordination and immutable recorded observations.",
      "fields": [],
      "methods": [
        "+ run(): List<Map<String, Object>> {static, throws Exception}"
      ]
    }
  ],
  "relationships": [
    {
      "kind": "Dependency",
      "to": "NestedCounter",
      "explanation": "run constructs a NestedCounter and calls its nested operation; the explicit hold-count experiment uses a separate local ReentrantLock.",
      "multiplicity": "One run creates one local teaching object; no persistent relationship or exclusive ownership is implied.",
      "navigation": "Experiment → teaching object through constructor and method calls.",
      "from": "ReentranceExperiment"
    }
  ],
  "notes": [
    "Only these canonical Java declarations are boxed. JDK Semaphore, Condition, ReentrantLock, Callable, Thread, maps and latches are deliberately omitted; their API contracts do not become authored class declarations.",
    "Experiment state, synchronizers and workers are local to run. Private coordination/row helpers and the thin CLI Demo are omitted from this curated source view.",
    "The dependency arrow describes use of a type. It is not a thread wait edge, lock ownership arrow, memory-layout diagram or proof of a happens-before edge.",
    "Recorded rows and typed relationships are complete normal-size text alternatives. Selection changes the visible pair; the transcript remains complete."
  ]
};
