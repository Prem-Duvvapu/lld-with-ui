export default {
  "title": "Task lifetimes and an immutable work plan",
  "summary": "WorkComparison consumes TaskPlan and returns WorkReport. Peak unfinished includes tasks waiting at the explicit finish gate; it does not measure CPUs.",
  "classes": [
    {
      "name": "TaskPlan",
      "kind": "public record",
      "source": "parallelism/TaskPlan.java",
      "description": "Two independent integers bounded to 0..1000; constructor rejects invalid values before any worker is created.",
      "fields": [
        "- left: int {final}",
        "- right: int {final}"
      ],
      "methods": [
        "+ TaskPlan(left: int, right: int)",
        "+ left(): int",
        "+ right(): int",
        "+ expectedSum(): int"
      ]
    },
    {
      "name": "WorkComparison",
      "kind": "public final class",
      "source": "parallelism/WorkComparison.java",
      "description": "Runs the same sum of squares on one sequential worker or two coordinated workers.",
      "fields": [],
      "methods": [
        "+ sequential(plan: TaskPlan): WorkReport {static}",
        "+ overlapping(plan: TaskPlan): WorkReport {static}",
        "+ main(args: String[]): void {static}"
      ]
    },
    {
      "name": "WorkReport",
      "kind": "public record",
      "source": "parallelism/WorkReport.java",
      "description": "Immutable run observations after completion; workers counts configured owned threads.",
      "fields": [
        "- workers: int {final}",
        "- started: int {final}",
        "- completed: int {final}",
        "- peakUnfinished: int {final}",
        "- sum: int {final}",
        "- workersStopped: boolean {final}"
      ],
      "methods": [
        "+ workers(): int",
        "+ started(): int",
        "+ completed(): int",
        "+ peakUnfinished(): int",
        "+ sum(): int",
        "+ workersStopped(): boolean"
      ]
    }
  ],
  "relationships": [
    {
      "kind": "Dependency",
      "from": "WorkComparison",
      "to": "TaskPlan",
      "explanation": "Reads scalar plan components; the same immutable plan can be used for both configurations.",
      "multiplicity": "One call \u2192 one supplied plan; a plan may be used by many calls.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    },
    {
      "kind": "Dependency",
      "from": "WorkComparison",
      "to": "WorkReport",
      "explanation": "Creates a detached scalar report after joins and worker-failure checks.",
      "multiplicity": "One successful call \u2192 one report.",
      "navigation": "Caller \u2192 used declaration; this is not ownership or a memory address."
    }
  ],
  "notes": [
    "Thread, CountDownLatch, atomic counters and package-private OwnedThreads are JDK or lifecycle plumbing, not curated class boxes.",
    "No association to a live worker is retained by WorkReport. Record constructors are public; the observation guarantee applies to reports returned by WorkComparison.",
    "Two unfinished task lifetimes imply overlap in this controlled experiment, not simultaneous instruction execution, fairness, speedup or a pool implementation."
  ]
};
