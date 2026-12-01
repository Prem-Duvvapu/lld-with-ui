import classModel from '../class-models/state';
import source0 from '../examples/state/PublicationState.java?raw';
import source1 from '../examples/state/DraftState.java?raw';
import source2 from '../examples/state/ScheduledState.java?raw';
import source3 from '../examples/state/PublishedState.java?raw';
import source4 from '../examples/state/Publication.java?raw';
import source5 from '../examples/state/StateDemo.java?raw';
import output from '../examples/state-output.txt?raw';
import snapshots from '../examples/state-snapshots.json';

export default {
  "summary": "Let the same publication event behave differently through a current state object. Match handlers to a small statechart and preserve context data when an event rejects.",
  "prerequisites": "Polymorphism and State Machine Diagram: dispatch, lifecycle states, guarded events and terminal outcomes.",
  "objectives": [
    "Distinguish state-object dispatch from an enum label or caller-controlled Strategy.",
    "Trace every chart edge and illegal event through the enforcement point.",
    "Choose when class-per-state behavior helps and when a transition table suffices."
  ],
  "problem": "A newsroom story can be edited in draft, scheduled, cancelled back to draft or published. Conditions in every toolbar handler duplicate lifecycle policy. How can edit and publish retain one public API while accepted behavior changes with the phase?",
  "explanation": [
    {
      "title": "Start with a direct conditional",
      "text": "StateDemo first moves a local string from DRAFT to SCHEDULED after a direct condition. For a small stable lifecycle an enum and one transition table may be clearest. State objects help when phases have distinct event behavior that would otherwise scatter across callers. Naming an enum State alone does not establish the State pattern."
    },
    {
      "title": "Dispatch the same events through different objects",
      "text": "Publication is the context, PublicationState the package-visible protocol, and DraftState, ScheduledState and PublishedState the concrete states. Public events forward to the current object. DraftState accepts edit and schedule; ScheduledState refuses edit but accepts cancel and publish; PublishedState refuses all events. Callers send events rather than assigning states. State objects have no per-story fields; title belongs to the context."
    },
    {
      "title": "Read the corresponding statechart",
      "text": "Initial → DRAFT. schedule: DRAFT → SCHEDULED. cancel: SCHEDULED → DRAFT. publish: SCHEDULED → PUBLISHED. edit is internal to DRAFT: it changes title without transitioning. Every unlisted event rejects unchanged, including repeated schedule/publish. PUBLISHED is terminal in the domain; the Java object remains readable. Class-model realization connectors mean implements, not lifecycle arrows. This textual chart specifies behavior separately from the class view."
    },
    {
      "title": "Enforce before assigning",
      "text": "Handlers request a target through Publication.transition. That single package method rejects null and checks current.allows before the only state assignment after initialization. The allowed-target predicate is an extra guard; event handlers still select the edge. There is no public setter. Draft edit validates nonnull, nonblank title before assignment and preserves significant whitespace. Scheduled edit rejects the event before validating even a null title. Each ordinary rejection preserves phase and title."
    },
    {
      "title": "Trace cancellation and publication",
      "text": "The exact title [  Map room  ] survives scheduling and rejected edit. Cancel returns to a new DraftState; edit stores Evening map; schedule then publish reaches PUBLISHED. Each transition constructs a state object, with no singleton claim. Independent contexts do not share title. Strings have no configured length cap and there is no arithmetic counter to overflow. This example requires thread confinement: dispatch, checking and assignment are not synchronized."
    },
    {
      "title": "Compare State with Strategy and tables",
      "text": "Both patterns delegate through retained contracts. Here lifecycle events drive state changes and constrain future events; clients cannot swap a policy to bypass the lifecycle. Strategy usually selects an interchangeable algorithm independently of legal phase transitions. State does not eliminate branches: targets, construction and guards still encode policy. Class count and cross-state knowledge cost more than a small table. Avoid an empty class per status when a table is sufficient. Adding phases requires updating handlers, targets, chart and tests together."
    },
    {
      "title": "Bound actual production evidence",
      "text": "ATM SessionState and ElevatorLifecycleState use one class per phase to supply legal-next sets, rather than this publication event API. AtmService and Elevator.transitionTo enforce those policies. The dedicated test checks actual ATM descriptors and a real Elevator MOVING_UP → IDLE rejection before legal door/maintenance transitions. Elevator explicitly permits identity no-ops; ATM does not add that general rule. Elevator also exposes a raw setState for fixtures/seeding, so transitionTo is an inspected guarded path rather than universal mutation confinement. This evidence does not imply timers, door interlocks, authentication or complete hardware safety."
    }
  ],
  "quiz": {
    "prompt": "A Publication named Atlas is scheduled. edit(null) is attempted and caught; cancel succeeds; edit(\"  Dusk  \") succeeds. What is observable?",
    "options": [
      {
        "id": "draft",
        "text": "DRAFT with exact title [  Dusk  ]; first failure was a phase refusal",
        "feedback": "Correct. ScheduledState refuses edit before examining input. Cancel returns to draft where the later valid title is stored unchanged.",
        "correct": true
      },
      {
        "id": "null",
        "text": "DRAFT with null title after partial mutation",
        "feedback": "ScheduledState never calls replaceTitle; refusal preserves Atlas. The accepted draft edit later stores the exact Dusk string."
      },
      {
        "id": "scheduled",
        "text": "SCHEDULED with Atlas because cancel is forbidden",
        "feedback": "The chart permits SCHEDULED → DRAFT on cancel. Only PUBLISHED has no outgoing lifecycle edges."
      },
      {
        "id": "trim",
        "text": "DRAFT with title Dusk after automatic trimming",
        "feedback": "State specifies delegation intent, not normalization. validTitle checks blankness and returns the exact string."
      }
    ]
  },
  "exercise": "Design a library hold with RequestedState, ReadyState, CollectedState and CancelledState. Start REQUESTED; markReady moves to READY; collect works only in READY; cancel works in REQUESTED or READY; both terminal states reject further events. Permit pickup-label edits only in REQUESTED. Execute a plain conditional baseline, then class-per-state dispatch with one checked transition method. Specify chart and validation precedence.",
  "rubric": [
    "Reject collect in REQUESTED unchanged; markReady then collect reaches COLLECTED. Check phase and exact label after every event.",
    "Cancel two independent contexts from REQUESTED and READY respectively. Reject subsequent mutations in CANCELLED and COLLECTED.",
    "Cover every event/phase pair, including repeated events; assert no partial mutation after each refusal.",
    "In REQUESTED accept whitespace-bearing labels exactly and reject null/blank. In READY reject edit before validating its argument.",
    "Name context, protocol, handlers and guard. Explain how Strategy swapping could bypass lifecycle and where thread confinement remains necessary."
  ],
  "pitfalls": [
    "A chart edge is not class inheritance; keep behavior and realization connectors distinct.",
    "Terminal publication leaves accessors readable; it is not object destruction.",
    "Package access restricts external clients, not trusted code in that package.",
    "State supplies no locks, durable recovery, timer scheduling or hardware safety."
  ],
  "module": {
    "path": "/elevator",
    "title": "Inspect real Elevator state objects",
    "text": "Bounded positive mappings: ATM SessionState classes and ElevatorLifecycleState classes supply legal-target sets enforced by their contexts. They are not this example’s event handlers. The dedicated test checks ATM IDLE policy and real Elevator.transitionTo accepted/rejected transitions with unchanged rejection. Elevator permits identity no-ops; publication events do not. Elevator retains a raw setState bypass for fixtures/seeding. These checks establish lifecycle delegation and enforcement, not a complete safety, scheduling or concurrency audit.",
    "sources": [
      "backend/src/main/java/com/lld/atm/state/SessionState.java",
      "backend/src/main/java/com/lld/atm/state/IdleSessionState.java",
      "backend/src/main/java/com/lld/atm/state/SessionStates.java",
      "backend/src/main/java/com/lld/atm/service/AtmService.java",
      "backend/src/main/java/com/lld/elevator/state/ElevatorLifecycleState.java",
      "backend/src/main/java/com/lld/elevator/state/ElevatorLifecycleStates.java",
      "backend/src/main/java/com/lld/elevator/model/Elevator.java"
    ]
  },
  "summaryPoints": [
    "Contexts delegate events to current state behavior and enforce legal changes.",
    "Specify every event/phase outcome and preserve all fields on rejection.",
    "State and Strategy share delegation mechanics but express lifecycle and policy respectively."
  ],
  "id": "state",
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  code: [{ filename: "state/PublicationState.java", source: source0 }, { filename: "state/DraftState.java", source: source1 }, { filename: "state/ScheduledState.java", source: source2 }, { filename: "state/PublishedState.java", source: source3 }, { filename: "state/Publication.java", source: source4 }, { filename: "state/StateDemo.java", source: source5 }],
  output,
  run: "javac --release 17 -d out state/PublicationState.java state/DraftState.java state/ScheduledState.java state/PublishedState.java state/Publication.java state/StateDemo.java\njava -cp out com.lld.learning.examples.state.StateDemo",
  visual: { title: "Publication events and recorded statechart outcomes", summary: 'Recorded Java results; the browser does not execute Java.', snapshots }
};
