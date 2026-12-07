export default {
  "title": "SnapshotStore protocol and its owned experiment",
  "summary": "Thread-owned exclusive-lock lifetime; owner close is idempotent.",
  "classes": [
    {
      "name": "SnapshotStore",
      "kind": "public final class",
      "source": "readerwriter/SnapshotStore.java",
      "description": "Whole-map replacement under exclusive write; fair shared reads return thread-owned leases and immutable snapshots.",
      "fields": [
        "- lock: ReentrantReadWriteLock {final}",
        "- values: Map<String, Integer>"
      ],
      "methods": [
        "+ SnapshotStore()",
        "+ read(): ReadLease {throws InterruptedException}",
        "+ write(next: Map<String, Integer>): WriteLease {throws InterruptedException}",
        "+ trySnapshot(): Optional<Map<String, Integer>>",
        "+ replace(next: Map<String, Integer>): void {throws InterruptedException}",
        "+ tryReplace(next: Map<String, Integer>): boolean",
        "+ replaceAndDowngrade(next: Map<String, Integer>): ReadLease {throws InterruptedException}"
      ]
    },
    {
      "name": "ReaderWriterExperiment",
      "kind": "public final class",
      "source": "readerwriter/ReaderWriterExperiment.java",
      "description": "Runs bounded controlled Java experiments, owns cleanup and returns scalar observations. Local coordination is not scheduler telemetry.",
      "fields": [],
      "methods": [
        "+ run(): List<Map<String, Object>> {static, throws Exception}"
      ]
    },
    {
      "name": "ReaderWriterDemo",
      "kind": "public final class",
      "source": "readerwriter/ReaderWriterDemo.java",
      "description": "CLI entry point prints the actual experiment observations without browser or server execution.",
      "fields": [],
      "methods": [
        "+ main(args: String[]): void {static, throws Exception}"
      ]
    },
    {
      "name": "SnapshotStore.ReadLease",
      "kind": "public final class",
      "source": "readerwriter/SnapshotStore.java",
      "description": "Thread-owned shared-lock lifetime; saved map is detached and immutable.",
      "fields": [
        "- owner: Thread {final}",
        "- snapshot: Map<String, Integer> {final}",
        "- closed: boolean"
      ],
      "methods": [
        "+ snapshot(): Map<String, Integer>",
        "+ close(): void"
      ]
    },
    {
      "name": "SnapshotStore.WriteLease",
      "kind": "public final class",
      "source": "readerwriter/SnapshotStore.java",
      "description": "Thread-owned exclusive-lock lifetime; owner close is idempotent.",
      "fields": [
        "- owner: Thread {final}",
        "- closed: boolean"
      ],
      "methods": [
        "+ close(): void"
      ]
    }
  ],
  "relationships": [
    {
      "from": "ReaderWriterDemo",
      "to": "ReaderWriterExperiment",
      "kind": "Dependency",
      "explanation": "The command-line main calls the experiment and prints returned observations; it retains no experiment instance.",
      "multiplicity": "A call dependency has no object multiplicity assertion.",
      "navigation": "Dashed open arrow points from CLI client to experiment supplier."
    },
    {
      "from": "ReaderWriterExperiment",
      "to": "SnapshotStore",
      "kind": "Dependency",
      "explanation": "The experiment constructs local protocol objects, coordinates real work and inspects results. These are method-local uses, not retained fields.",
      "multiplicity": "Each run uses its own protocol state; no shared global instance is asserted.",
      "navigation": "Dashed open arrow points from experiment to protocol type."
    },
    {
      "from": "SnapshotStore.ReadLease",
      "to": "SnapshotStore",
      "kind": "Association",
      "explanation": "The non-static inner lease has an implicit enclosing-store reference and releases that store’s held lock only on its owning thread.",
      "multiplicity": "Each lease → exactly 1 enclosing store; a store ← 0..* created leases over time.",
      "navigation": "Lease → enclosing SnapshotStore; lexical nesting alone is not UML composition."
    },
    {
      "from": "SnapshotStore.WriteLease",
      "to": "SnapshotStore",
      "kind": "Association",
      "explanation": "The non-static inner lease has an implicit enclosing-store reference and releases that store’s held lock only on its owning thread.",
      "multiplicity": "Each lease → exactly 1 enclosing store; a store ← 0..* created leases over time.",
      "navigation": "Lease → enclosing SnapshotStore; lexical nesting alone is not UML composition."
    }
  ],
  "notes": [
    "Only the listed canonical Java declarations are source-curated. JDK locks, conditions, queues, threads, executors, maps, AutoCloseable and test-client types are omitted boxes, not claimed declarations in these sources.",
    "Private helper methods, local variables and the experiment’s private Work interface (where present) are omitted for readability. All authored type/member and relationship text remains available in the normal-size transcript.",
    "Typed dashed dependencies represent method-local use. A JDK interface implementation is described in source but has no fabricated canonical JDK box or realization edge.",
    "The diagram records source structure; the Java experiment supplies protocol evidence. It does not show heap layout, a scheduler, CPU parallelism or live thread-state telemetry.",
    "ReadLease and WriteLease are public non-static inner classes with private constructors. Association arrows describe real enclosing references; lock ownership is a runtime protocol, not object-lifecycle composition."
  ]
};
