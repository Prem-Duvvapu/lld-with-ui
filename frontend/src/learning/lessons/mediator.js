import classModel from '../class-models/mediator';
import source0 from '../examples/mediator/FormMediator.java?raw';
import source1 from '../examples/mediator/PlainForm.java?raw';
import source2 from '../examples/mediator/ReviewForm.java?raw';
import source3 from '../examples/mediator/SubmitButton.java?raw';
import source4 from '../examples/mediator/TextField.java?raw';
import source5 from '../examples/mediator/MediatorDemo.java?raw';
import output from '../examples/mediator-output.txt?raw';
import snapshots from '../examples/mediator-snapshots.json';

export default {
  "id": "mediator",
  "summary": "Move a concrete two-way peer coordination rule into an explicit event protocol, then distinguish that intent from Facade and Observer.",
  "prerequisites": "Association and Interfaces: retained references, public contracts and concrete implementations.",
  "objectives": [
    "Trace field → mediator → button and button → mediator → field interactions.",
    "Predict identity, validation and disabled-click rejection without partial updates.",
    "Choose a mediator only when explicit coordination justifies moving knowledge out of peers."
  ],
  "problem": "A review form has a text field and a submit button. Editing text enables the button; clicking submits the exact text and clears/disables the form. In a direct design, both peers know and mutate the other. Adding more coordination rules spreads knowledge across peers. Who should own that interaction?",
  "explanation": [
    {
      "title": "Execute the direct peers first",
      "text": "PlainForm runs before ReviewForm. Its Field retains Button and edits enabled state; Button retains Field and clears its text after a click. This direct code is a valid small alternative when there is one stable rule. Mediator adds an interface and a coordinator; it is useful when peer-to-peer coupling and changing coordination rules outweigh those extra names."
    },
    {
      "title": "Follow a real peer event protocol",
      "text": "TextField.edit calls FormMediator.changed(this, text); SubmitButton.click calls clicked(this). ReviewForm implements that protocol, creates its own pair and retains both peers. changed validates the sender and value before updating field text and button state. clicked checks the sender and enabled state, remembers the exact text, clears the field and disables the button. Neither pattern peer retains the other; both initiate events, so this is more than a service with a convenient entry point."
    },
    {
      "title": "Read sender and failure boundaries",
      "text": "ReviewForm accepts only its own peer identities. Constructing an extra TextField(form) is allowed but its edits are rejected as foreign field; an extra button is likewise rejected. Sender checks run before null or length checks. Null text and more than 80 UTF-16 code units fail before either peer changes. Empty or Unicode-blank text is accepted as an edit but disables submission. Nonblank text retains significant spaces; nothing is trimmed. A repeated disabled click leaves the prior submission unchanged."
    },
    {
      "title": "Keep protocol visibility honest",
      "text": "display and enable have package access, so an ordinary external client cannot directly mutate the pattern peers. This is a teaching boundary, not security against same-package code or reflection. A custom FormMediator is allowed to implement a different policy; the interface alone cannot enforce ReviewForm invariants. There is no listener subscription, external server, asynchronous delivery or payment. A form keeps only its latest submitted String, which is immutable."
    },
    {
      "title": "Compare Facade and Observer",
      "text": "Facade primarily simplifies a client’s access to subsystems; in the existing Facade example subsystems do not send peer events to VisitFacade. Here both field and button report events through FormMediator, which decides how other peers react. Observer instead broadcasts an event to independently registered subscribers. This mediator has a fixed pair and central interaction knowledge, not a subscriber registry. A mediator could itself use observers, but the intents and protocols should remain explicit."
    },
    {
      "title": "Bound the cost and lifetime",
      "text": "All form operations are thread-confined. The sequential assignments are not an atomic multi-threaded transaction, and final peer references do not synchronize mutable fields. Construct another form to obtain an independent pair; no global mediator, automatic teardown or cross-form routing exists. Avoid a universal mediator that accumulates unrelated business rules. Use direct peers for a tiny stable interaction, and use Observer when independent subscribers should react without central peer coordination."
    }
  ],
  "quiz": {
    "prompt": "A form edits text containing two spaces, then note, then two spaces. A second TextField(form) tries edit(\"replacement\") and the rejection is caught. The registered button then clicks, followed by another click. What is retained?",
    "options": [
      {
        "id": "0",
        "text": "The first click submits the original text with both pairs of spaces; the second is rejected",
        "feedback": "Correct. The foreign sender never changes the registered peers; submission clears/disables the pair while retaining the exact immutable submitted text.",
        "correct": true
      },
      {
        "id": "1",
        "text": "The extra field replaces the registered field, so \"replacement\" is submitted",
        "feedback": "Construction does not register a peer. ReviewForm compares sender identity with its own final field and rejects the extra field."
      },
      {
        "id": "2",
        "text": "Every field edit is broadcast to all fields and buttons",
        "feedback": "There is no observer list or broadcast. One concrete mediator coordinates exactly its own pair."
      },
      {
        "id": "3",
        "text": "The second click clears lastSubmitted to null",
        "feedback": "A disabled click throws before any update. Rejection preserves the successful submission instead of undoing it."
      }
    ]
  },
  "exercise": "Create a RangeMediator for a start field, an end field and a preview button. Fields report proposed integer values through a mediator protocol; the mediator accepts only its own peers. Enforce 0 ≤ start ≤ end ≤ 60 and enable preview only for a nonempty range. A preview event records an immutable (start, end) pair without changing the range. Compare a small direct-peer implementation with the mediator.",
  "rubric": [
    "Start at (0, 0), accept end=9 then start=4; preview must record (4, 9). Assert both peers read the accepted values.",
    "Reject start=10, end=-1, end=61 and Integer.MAX_VALUE without changing either endpoint, enabled state or the last preview. Avoid overflow-prone subtraction.",
    "Reject an event from another mediator’s field or button before updates. Test two independent mediator instances and a repeated valid preview.",
    "Move back to (9, 9): preview is disabled; clicking must preserve the earlier (4, 9) result. Explain what lifetime and concurrency policies remain absent.",
    "Show both event directions and that neither peer stores the other. Explain why fixed coordination is neither a client-only Facade nor subscriber-based Observer."
  ],
  "pitfalls": [
    "A coordinating service name alone does not prove Mediator; verify peer-originated events and mediator-directed reactions.",
    "A public constructor taking a mediator does not automatically register a peer with that mediator.",
    "This sample stores a submission in memory; it neither sends it to a backend nor handles asynchronous callbacks or thread safety.",
    "Browser step buttons display recorded Java results; the browser does not execute the JVM."
  ],
  "module": {
    "path": "/learning-path",
    "title": "Compare system collaboration boundaries",
    "text": "E23 records no verified positive application Mediator mapping. These canonical form peers supply the lesson protocol. Existing service orchestration may be a comparison candidate, but is not labelled Mediator without tracing peer → mediator events and directed peer reactions. No production Mediator claim or module behavior is invented here.",
    "sources": [
      "frontend/src/learning/examples/mediator/FormMediator.java",
      "frontend/src/learning/examples/mediator/ReviewForm.java",
      "backend/src/test/java/com/lld/learning/MediatorLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Mediator centralizes an explicit interaction among peers that report events through its protocol.",
    "Check sender and proposed state before coordinated mutations; state exactly what a rejected event preserves.",
    "Keep the coordination boundary narrow and distinguish it from Facade convenience and Observer subscription."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  visual: { title: "mediator: recorded Java protocol", summary: "Recorded Java results · the browser does not execute Java", snapshots },
  code: [{ filename: "mediator/FormMediator.java", source: source0 }, { filename: "mediator/PlainForm.java", source: source1 }, { filename: "mediator/ReviewForm.java", source: source2 }, { filename: "mediator/SubmitButton.java", source: source3 }, { filename: "mediator/TextField.java", source: source4 }, { filename: "mediator/MediatorDemo.java", source: source5 }],
  output,
  run: "javac --release 17 -d out mediator/FormMediator.java mediator/PlainForm.java mediator/ReviewForm.java mediator/SubmitButton.java mediator/TextField.java mediator/MediatorDemo.java\njava -cp out com.lld.learning.examples.mediator.MediatorDemo"
};
