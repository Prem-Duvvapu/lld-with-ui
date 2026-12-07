export default {
  "title": "Objects within a JVM and a child launch dependency",
  "summary": "The parent shares one counter among threads. CounterChild declares a different class-associated counter in each newly launched JVM. Class dependencies do not connect process heaps.",
  "classes": [
    {
      "name": "SharedCounter",
      "kind": "public final class",
      "source": "processthreads/SharedCounter.java",
      "description": "Monitor-protected per-instance integer with overflow rejected before mutation.",
      "fields": [
        "- value: int"
      ],
      "methods": [
        "+ SharedCounter(value: int)",
        "+ increment(): int {synchronized}",
        "+ value(): int {synchronized}"
      ]
    },
    {
      "name": "ProcessComparison",
      "kind": "public final class",
      "source": "processthreads/ProcessComparison.java",
      "description": "Coordinates parent threads, launches only the owned child class and returns scalar observations.",
      "fields": [],
      "methods": [
        "+ run(): ProcessReport {static}",
        "+ main(args: String[]): void {static}"
      ]
    },
    {
      "name": "CounterChild",
      "kind": "public final class",
      "source": "processthreads/CounterChild.java",
      "description": "Each fresh JVM initializes its own counter; a tiny stdout protocol sends scalar text to its parent.",
      "fields": [
        "- COUNTER: SharedCounter {static final}"
      ],
      "methods": [
        "+ main(args: String[]): void {static}"
      ]
    },
    {
      "name": "ProcessReport",
      "kind": "public record",
      "source": "processthreads/ProcessReport.java",
      "description": "Detached observed values and termination checks; no raw process identifiers or handles.",
      "fields": [
        "- baseline: int {final}",
        "- afterThreads: int {final}",
        "- sameObject: boolean {final}",
        "- threadSamePid: boolean {final}",
        "- childOneBefore: int {final}",
        "- childOneAfter: int {final}",
        "- childTwoBefore: int {final}",
        "- childTwoAfter: int {final}",
        "- childrenDifferentFromParent: boolean {final}",
        "- parentAfterChildren: int {final}",
        "- workersStopped: boolean {final}",
        "- childrenStopped: boolean {final}"
      ],
      "methods": [
        "+ baseline(): int",
        "+ afterThreads(): int",
        "+ sameObject(): boolean",
        "+ threadSamePid(): boolean",
        "+ childOneBefore(): int",
        "+ childOneAfter(): int",
        "+ childTwoBefore(): int",
        "+ childTwoAfter(): int",
        "+ childrenDifferentFromParent(): boolean",
        "+ parentAfterChildren(): int",
        "+ workersStopped(): boolean",
        "+ childrenStopped(): boolean"
      ]
    }
  ],
  "relationships": [
    {
      "kind": "Dependency",
      "from": "ProcessComparison",
      "to": "SharedCounter",
      "explanation": "Constructs a local parent object and supplies the same reference to two thread jobs.",
      "multiplicity": "One run \u2192 one parent counter, shared by two jobs.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    },
    {
      "kind": "Dependency",
      "from": "ProcessComparison",
      "to": "CounterChild",
      "explanation": "Uses the child class name to launch a new JVM through ProcessBuilder; this is a launch dependency, not a direct call or shared object reference.",
      "multiplicity": "One successful run \u2192 two sequential child JVM launches.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    },
    {
      "kind": "Association",
      "from": "CounterChild",
      "to": "SharedCounter",
      "explanation": "The static final field retains a mutable counter in that child JVM. Each fresh JVM initializes its own class-associated field.",
      "multiplicity": "One initialized CounterChild class in each JVM \u2192 one retained counter.",
      "navigation": "Child class \u2192 its own counter; no parent-heap reference."
    },
    {
      "kind": "Dependency",
      "from": "ProcessComparison",
      "to": "ProcessReport",
      "explanation": "Returns immutable observations after reaping both children. A child report is parsed from text, never an object reference crossing a JVM boundary.",
      "multiplicity": "One successful run \u2192 one report.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    }
  ],
  "notes": [
    "ProcessBuilder, Process, ProcessHandle, Thread, the private ChildResult protocol record and the package-private OwnedThreads helper are omitted. No JDK class box is represented as an authored declaration.",
    "These are source-level relationships across declarations, not a single-process object diagram. The class-associated child field is separately initialized in each JVM.",
    "The parent and child may share OS resources such as inherited environment, working directory and pipe endpoints. Separate Java heaps do not imply absolute resource or security isolation."
  ]
};
