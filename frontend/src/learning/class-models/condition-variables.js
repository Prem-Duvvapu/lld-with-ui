export default {
  "title": "A retained predicate and its wait set",
  "summary": "Owns a one-shot publication protected by one lock and associated condition.",
  "classes": [
    {
      "name": "Publication",
      "kind": "public final class",
      "source": "conditionvariables/Publication.java",
      "description": "Owns a one-shot publication protected by one lock and associated condition.",
      "fields": [
        "- lock: ReentrantLock {final}",
        "- published: Condition {final}",
        "- text: String"
      ],
      "methods": [
        "+ publish(value: String): void",
        "+ awaitText(timeoutMillis: long): String {throws InterruptedException, TimeoutException}"
      ]
    },
    {
      "name": "ConditionExperiment",
      "kind": "public final class",
      "source": "conditionvariables/ConditionExperiment.java",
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
      "to": "Publication",
      "explanation": "run constructs Publication for the ready-first baseline. The separately controlled condition trace uses its own local lock and boolean predicate.",
      "multiplicity": "One run creates one local teaching object; no persistent relationship or exclusive ownership is implied.",
      "navigation": "Experiment → teaching object through constructor and method calls.",
      "from": "ConditionExperiment"
    }
  ],
  "notes": [
    "Only these canonical Java declarations are boxed. JDK Semaphore, Condition, ReentrantLock, Callable, Thread, maps and latches are deliberately omitted; their API contracts do not become authored class declarations.",
    "Experiment state, synchronizers and workers are local to run. Private coordination/row helpers and the thin CLI Demo are omitted from this curated source view.",
    "The dependency arrow describes use of a type. It is not a thread wait edge, lock ownership arrow, memory-layout diagram or proof of a happens-before edge.",
    "Recorded rows and typed relationships are complete normal-size text alternatives. Selection changes the visible pair; the transcript remains complete."
  ]
};
