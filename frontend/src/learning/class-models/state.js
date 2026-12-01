export default {
  "title": "Publication dispatch and guarded state changes",
  "summary": "Class-per-state event behavior matches DRAFT \u2192 SCHEDULED, SCHEDULED \u2192 DRAFT or PUBLISHED; draft edit is internal; all other unlisted events reject.",
  "classes": [
    {
      "name": "Publication",
      "kind": "public final class",
      "source": "state/Publication.java",
      "description": "Context retains title and the current state object; clients send events.",
      "fields": [
        "- state: PublicationState",
        "- title: String"
      ],
      "methods": [
        "+ Publication(title: String)",
        "+ phase(): String",
        "+ title(): String",
        "+ edit(title: String): void",
        "+ schedule(): void",
        "+ cancel(): void",
        "+ publish(): void",
        "~ transition(next: PublicationState): void",
        "~ replaceTitle(title: String): void",
        "~ rejected(event: String): IllegalStateException"
      ]
    },
    {
      "name": "PublicationState",
      "kind": "interface",
      "source": "state/PublicationState.java",
      "description": "Package-visible event protocol and legal-target predicate.",
      "fields": [],
      "methods": [
        "+ name(): String",
        "+ edit(context: Publication, title: String): void",
        "+ schedule(context: Publication): void",
        "+ cancel(context: Publication): void",
        "+ publish(context: Publication): void",
        "+ allows(next: PublicationState): boolean"
      ]
    },
    {
      "name": "DraftState",
      "kind": "final class",
      "source": "state/DraftState.java",
      "description": "Allows edit and schedule; rejects cancel and publish.",
      "fields": [],
      "methods": [
        "+ name(): String",
        "+ edit(c: Publication, title: String): void",
        "+ schedule(c: Publication): void",
        "+ cancel(c: Publication): void",
        "+ publish(c: Publication): void",
        "+ allows(next: PublicationState): boolean"
      ]
    },
    {
      "name": "ScheduledState",
      "kind": "final class",
      "source": "state/ScheduledState.java",
      "description": "Allows cancel or publish; rejects edit and repeated schedule.",
      "fields": [],
      "methods": [
        "+ name(): String",
        "+ edit(c: Publication, title: String): void",
        "+ schedule(c: Publication): void",
        "+ cancel(c: Publication): void",
        "+ publish(c: Publication): void",
        "+ allows(next: PublicationState): boolean"
      ]
    },
    {
      "name": "PublishedState",
      "kind": "final class",
      "source": "state/PublishedState.java",
      "description": "Terminal lifecycle state rejects every event.",
      "fields": [],
      "methods": [
        "+ name(): String",
        "+ edit(c: Publication, title: String): void",
        "+ schedule(c: Publication): void",
        "+ cancel(c: Publication): void",
        "+ publish(c: Publication): void",
        "+ allows(next: PublicationState): boolean"
      ]
    }
  ],
  "relationships": [
    {
      "to": "PublicationState",
      "kind": "Association",
      "explanation": "The context retains one current behavior object and dispatches events to it.",
      "multiplicity": "Context \u2192 1 current state.",
      "navigation": "Context \u2192 state.",
      "from": "Publication"
    },
    {
      "to": "PublicationState",
      "kind": "Realization",
      "explanation": "The concrete state implements the event protocol with its own acceptance behavior.",
      "multiplicity": "Each class implements one state protocol.",
      "navigation": "Interface dispatch \u2192 concrete handler.",
      "from": "DraftState"
    },
    {
      "to": "PublicationState",
      "kind": "Realization",
      "explanation": "The concrete state implements the event protocol with its own acceptance behavior.",
      "multiplicity": "Each class implements one state protocol.",
      "navigation": "Interface dispatch \u2192 concrete handler.",
      "from": "ScheduledState"
    },
    {
      "to": "PublicationState",
      "kind": "Realization",
      "explanation": "The concrete state implements the event protocol with its own acceptance behavior.",
      "multiplicity": "Each class implements one state protocol.",
      "navigation": "Interface dispatch \u2192 concrete handler.",
      "from": "PublishedState"
    },
    {
      "to": "Publication",
      "kind": "Dependency",
      "explanation": "An accepted cancel/publish asks the supplied context to enforce and assign a target; the state stores no context.",
      "multiplicity": "One context parameter per call; no retained context field.",
      "navigation": "State \u2192 transient context argument.",
      "from": "ScheduledState"
    }
  ],
  "notes": [
    "All state types are package-visible. Public operations shown on them are accessible only when the declaring type is accessible.",
    "Statechart: initial \u2192 DRAFT; schedule: DRAFT \u2192 SCHEDULED; cancel: SCHEDULED \u2192 DRAFT; publish: SCHEDULED \u2192 PUBLISHED. Edit is internal to DRAFT. Every unlisted event rejects unchanged.",
    "Class-model realization triangles show implements, not lifecycle transitions. The chart above describes lifecycle behavior separately.",
    "State instances carry no per-publication data; this example constructs a new object on each transition and makes no singleton or concurrency claim."
  ]
};
