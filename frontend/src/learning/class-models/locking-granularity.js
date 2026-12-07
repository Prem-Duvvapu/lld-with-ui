export default {
  "title": "Fixed key locks with ordered multi-key operations",
  "summary": "Protects two balances independently and takes both locks in fixed order for transfers and total.",
  "classes": [
    {
      "name": "KeyLedger",
      "kind": "public final class",
      "source": "lockinggranularity/KeyLedger.java",
      "description": "Protects two balances independently and takes both locks in fixed order for transfers and total.",
      "fields": [
        "- locks: ReentrantLock[2] {final}",
        "- balances: long[2] {final}"
      ],
      "methods": [
        "+ KeyLedger(first: long, second: long)",
        "+ balance(key: int): long",
        "+ transfer(from: int, to: int, amount: long): void",
        "+ total(): long"
      ]
    },
    {
      "name": "GranularityExperiment",
      "kind": "public final class",
      "source": "lockinggranularity/GranularityExperiment.java",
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
      "to": "KeyLedger",
      "explanation": "run constructs KeyLedger after comparing coarse and fine lock aliases directly. It invokes ordered transfers and reads; it does not inject or retain a ledger.",
      "multiplicity": "One run creates one local teaching object; no persistent relationship or exclusive ownership is implied.",
      "navigation": "Experiment → teaching object through constructor and method calls.",
      "from": "GranularityExperiment"
    }
  ],
  "notes": [
    "Only these canonical Java declarations are boxed. JDK Semaphore, Condition, ReentrantLock, Callable, Thread, maps and latches are deliberately omitted; their API contracts do not become authored class declarations.",
    "Experiment state, synchronizers and workers are local to run. Private coordination/row helpers and the thin CLI Demo are omitted from this curated source view.",
    "The dependency arrow describes use of a type. It is not a thread wait edge, lock ownership arrow, memory-layout diagram or proof of a happens-before edge.",
    "Recorded rows and typed relationships are complete normal-size text alternatives. Selection changes the visible pair; the transcript remains complete."
  ]
};
