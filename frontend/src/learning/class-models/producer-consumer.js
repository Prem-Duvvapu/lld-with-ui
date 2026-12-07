export default {
  "title": "BoundedChannel protocol and its owned experiment",
  "summary": "Bounded FIFO reference handoff with timed waits and explicit close-and-drain. Null is reserved for closed-and-empty.",
  "classes": [
    {
      "name": "BoundedChannel",
      "kind": "public final class",
      "source": "producerconsumer/BoundedChannel.java",
      "description": "Bounded FIFO reference handoff with timed waits and explicit close-and-drain. Null is reserved for closed-and-empty.",
      "fields": [
        "- capacity: int {final}",
        "- queue: ArrayDeque<E> {final}",
        "- lock: ReentrantLock {final}",
        "- notEmpty: Condition {final}",
        "- notFull: Condition {final}",
        "- observed: Condition {final}",
        "- closed: boolean",
        "- blockedPuts: int",
        "- blockedTakes: int"
      ],
      "methods": [
        "+ BoundedChannel(capacity: int)",
        "+ put(item: E, timeout: long, unit: TimeUnit): void {throws InterruptedException, TimeoutException}",
        "+ take(timeout: long, unit: TimeUnit): E {throws InterruptedException, TimeoutException}",
        "+ close(): void",
        "+ size(): int",
        "+ awaitBlocked(producer: boolean): void {throws InterruptedException}"
      ]
    },
    {
      "name": "ProducerConsumerExperiment",
      "kind": "public final class",
      "source": "producerconsumer/ProducerConsumerExperiment.java",
      "description": "Runs bounded controlled Java experiments, owns cleanup and returns scalar observations. Local coordination is not scheduler telemetry.",
      "fields": [],
      "methods": [
        "+ run(): List<Map<String, Object>> {static, throws Exception}"
      ]
    },
    {
      "name": "ProducerConsumerDemo",
      "kind": "public final class",
      "source": "producerconsumer/ProducerConsumerDemo.java",
      "description": "CLI entry point prints the actual experiment observations without browser or server execution.",
      "fields": [],
      "methods": [
        "+ main(args: String[]): void {static, throws Exception}"
      ]
    }
  ],
  "relationships": [
    {
      "from": "ProducerConsumerDemo",
      "to": "ProducerConsumerExperiment",
      "kind": "Dependency",
      "explanation": "The command-line main calls the experiment and prints returned observations; it retains no experiment instance.",
      "multiplicity": "A call dependency has no object multiplicity assertion.",
      "navigation": "Dashed open arrow points from CLI client to experiment supplier."
    },
    {
      "from": "ProducerConsumerExperiment",
      "to": "BoundedChannel",
      "kind": "Dependency",
      "explanation": "The experiment constructs local protocol objects, coordinates real work and inspects results. These are method-local uses, not retained fields.",
      "multiplicity": "Each run uses its own protocol state; no shared global instance is asserted.",
      "navigation": "Dashed open arrow points from experiment to protocol type."
    }
  ],
  "notes": [
    "Only the listed canonical Java declarations are source-curated. JDK locks, conditions, queues, threads, executors, maps, AutoCloseable and test-client types are omitted boxes, not claimed declarations in these sources.",
    "Private helper methods, local variables and the experiment’s private Work interface (where present) are omitted for readability. All authored type/member and relationship text remains available in the normal-size transcript.",
    "Typed dashed dependencies represent method-local use. A JDK interface implementation is described in source but has no fabricated canonical JDK box or realization edge.",
    "The diagram records source structure; the Java experiment supplies protocol evidence. It does not show heap layout, a scheduler, CPU parallelism or live thread-state telemetry."
  ]
};
