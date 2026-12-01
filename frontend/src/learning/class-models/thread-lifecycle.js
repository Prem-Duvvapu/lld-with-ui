export default {
  "title": "Observe owned workers and retain immutable history",
  "summary": "The experiment creates recorded state observations. Java Thread and synchronization primitives are intentionally not represented as canonical declarations.",
  "classes": [
    {
      "name": "StateObservation",
      "kind": "public record",
      "source": "threadlifecycle/StateObservation.java",
      "description": "Immutable record of a historical JVM-state observation and measured cleanup; not a thread or domain-state controller.",
      "fields": [
        "- mechanism: String {final}",
        "- observed: Thread.State {final}",
        "- interrupted: boolean {final}",
        "- cleanedUp: boolean {final}"
      ],
      "methods": [
        "+ mechanism(): String",
        "+ observed(): Thread.State",
        "+ interrupted(): boolean",
        "+ cleanedUp(): boolean"
      ]
    },
    {
      "name": "StateExperiment",
      "kind": "public final class",
      "source": "threadlifecycle/StateExperiment.java",
      "description": "Coordinates separate owned workers and returns verified observations. No instances are constructed by clients.",
      "fields": [],
      "methods": [
        "- StateExperiment()",
        "+ observe(): List<StateObservation> {static}"
      ]
    }
  ],
  "relationships": [
    {
      "from": "StateExperiment",
      "to": "StateObservation",
      "kind": "Dependency",
      "explanation": "observe creates immutable result records after each owned worker has been cleaned up. It does not retain a result field.",
      "multiplicity": "One observe call returns seven observations; workers are separate from those values.",
      "navigation": "Experiment → result construction; no retained reverse reference."
    }
  ],
  "notes": [
    "Only source-curated declarations from the displayed canonical Java appear. JDK Thread, Thread.State, CountDownLatch, AtomicBoolean and ReentrantLock boxes are omitted; their API names do not claim canonical declarations.",
    "OwnedThreads is a displayed package-private lifecycle helper, omitted here with the CLI demo for readability. The six JVM states are not six classes or a domain UML statechart.",
    "NEW has no started worker to join. Each started experiment worker is joined before cleanedUp is recorded. Result records do not own running threads."
  ]
};
