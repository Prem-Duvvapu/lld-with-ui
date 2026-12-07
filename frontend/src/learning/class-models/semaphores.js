export default {
  "title": "Admission without resource identity",
  "summary": "Balances permits around a task; task state safety and resource selection are separate.",
  "classes": [
    {
      "name": "PermitGate",
      "kind": "public final class",
      "source": "semaphores/PermitGate.java",
      "description": "Balances permits around a task; task state safety and resource selection are separate.",
      "fields": [
        "- permits: Semaphore {final}"
      ],
      "methods": [
        "+ PermitGate(capacity: int)",
        "+ call<T>(task: Callable<T>): T {throws Exception}",
        "+ availablePermits(): int"
      ]
    },
    {
      "name": "SemaphoreExperiment",
      "kind": "public final class",
      "source": "semaphores/SemaphoreExperiment.java",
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
      "to": "PermitGate",
      "explanation": "run constructs a capacity-two gate and invokes tasks through call; no PermitGate field is retained.",
      "multiplicity": "One run creates one local teaching object; no persistent relationship or exclusive ownership is implied.",
      "navigation": "Experiment → teaching object through constructor and method calls.",
      "from": "SemaphoreExperiment"
    }
  ],
  "notes": [
    "Only these canonical Java declarations are boxed. JDK Semaphore, Condition, ReentrantLock, Callable, Thread, maps and latches are deliberately omitted; their API contracts do not become authored class declarations.",
    "Experiment state, synchronizers and workers are local to run. Private coordination/row helpers and the thin CLI Demo are omitted from this curated source view.",
    "The dependency arrow describes use of a type. It is not a thread wait edge, lock ownership arrow, memory-layout diagram or proof of a happens-before edge.",
    "Recorded rows and typed relationships are complete normal-size text alternatives. Selection changes the visible pair; the transcript remains complete."
  ]
};
