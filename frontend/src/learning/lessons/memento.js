import classModel from '../class-models/memento';
import source0 from '../examples/memento/Editor.java?raw';
import source1 from '../examples/memento/History.java?raw';
import source2 from '../examples/memento/MementoDemo.java?raw';
import output from '../examples/memento-output.txt?raw';
import snapshots from '../examples/memento-snapshots.json';

export default {
  "id": "memento",
  "summary": "Let an originator restore encapsulated state from an opaque, owner-bound token while a caretaker manages checkpoint order.",
  "prerequisites": "Encapsulation and Composition: private state, defensive container copies and ownership boundaries.",
  "objectives": [
    "Identify originator, memento and caretaker from access to state rather than class names.",
    "Predict list aliasing, owner rejection and LIFO restore/consumption.",
    "Separate checkpoint restoration from inverse-command undo, persistence and generic deep copying."
  ],
  "problem": "An editor needs to restore both lines and cursor after a trial edit. A caller can manually copy those values and later reconstruct them, but then every undo client knows the editor representation. Can a caretaker request restoration while the editor alone owns the checkpoint payload?",
  "explanation": [
    {
      "title": "Run a caller-owned backup first",
      "text": "MementoDemo first executes the plain alternative: copy an ArrayList and cursor, append a line, then reconstruct both saved values. That is sufficient for a tiny visible data structure. Once editor invariants and representation belong inside Editor, making every caller rebuild them spreads that knowledge. Memento moves save/restore semantics to the originator while leaving checkpoint timing and ordering to a caretaker."
    },
    {
      "title": "Assign the three roles",
      "text": "Editor is the originator. Its public static final nested Snapshot is the memento type, with private owner, lines and cursor fields, a private constructor and no payload accessors. History is the caretaker: it retains one Editor and a stack of opaque Snapshot references. checkpoint asks editor.save and pushes; undo peeks, requests editor.restore and only then pops. The caretaker never decodes or reconstructs the saved lines. Public snapshot typing does not imply public payload access."
    },
    {
      "title": "Preserve alias and owner boundaries",
      "text": "replace copies its input list; lines returns an immutable detached list; save captures another immutable list of immutable Strings. Later input edits, editor inserts and undo cannot mutate an older snapshot. This is enough for this payload, not arbitrary object graphs, resources or mutable line objects. Each Editor has a unique Object owner token. restore rejects null and foreign-owner snapshots before replacing state, even when another editor has identical text. The token holds the owner token rather than retaining the Editor itself."
    },
    {
      "title": "Validate before mutation and restore both values",
      "text": "replace accepts at most 20 non-null lines of at most 80 UTF-16 units each; cursor is an insertion position from 0 through size, inclusive. Validation and copying complete before assignment. insert validates its line then refuses a full editor, preserving cursor and lines; accepted insert advances cursor by one. The 20-line bound prevents cursor overflow. restore allocates a mutable list copy before assigning lines and cursor. Owner-valid snapshots always contain states created by this Editor’s validated operations; no external snapshot constructor can forge invalid state through the normal public API."
    },
    {
      "title": "Choose caretaker policy explicitly",
      "text": "History retains at most three checkpoints. A fourth checkpoint throws without evicting earlier saves; empty undo throws without editing the originator. Each successful undo consumes exactly one checkpoint, including duplicate saves. Multiple histories may reference one Editor, and directly held snapshots may be restored repeatedly by that same Editor. No automatic checkpoint on edit, redo, new-branch invalidation, version migration or persistence is implemented. A checkpoint retains its line values until ordinary reachability releases it."
    },
    {
      "title": "Compare Command and bound the costs",
      "text": "Command packages an action and may implement undo through an inverse operation or stored prior values. That alone is not the originator-owned opaque snapshot protocol taught here; a command may also use a Memento. Copying a list on save/restore costs memory and work proportional to line count. All sample operations are thread-confined; a snapshot is not a transaction, a concurrent atomic capture or a security boundary against reflection. Avoid snapshots for trivial reconstructible state or external resources whose lifetime cannot be restored by copying values."
    }
  ],
  "quiz": {
    "prompt": "An editor starts with [\"seed\"] at cursor 1. History checkpoints, inserts \"next\", checkpoints again, then replaces state with [\"branch\"] at cursor 0. Two undos follow. What state and history remain?",
    "options": [
      {
        "id": "0",
        "text": "The editor has [\"seed\"], cursor 1 and zero checkpoints",
        "feedback": "Correct. The first undo restores the saved two-line state and consumes it; the second restores the older one-line state and consumes that checkpoint.",
        "correct": true
      },
      {
        "id": "1",
        "text": "The editor still has [\"branch\"] because snapshots share the mutable editor list",
        "feedback": "save detaches the list container and retains immutable Strings. Replacing or inserting in the editor does not mutate checkpoint contents."
      },
      {
        "id": "2",
        "text": "Both undos restore [\"seed\", \"next\"] because the newest checkpoint is never consumed",
        "feedback": "History pops only after a successful restore, so the second undo reaches the older checkpoint."
      },
      {
        "id": "3",
        "text": "The cursor becomes 0 because only text belongs in a snapshot",
        "feedback": "The originator includes cursor in Snapshot and restores it with the lines. The caretaker does not choose which payload fields to restore."
      }
    ]
  },
  "exercise": "Build a SeatingPlan originator with an ordered list of immutable seat labels and a selected index (-1 for none). Provide opaque owner-bound saves and a PlanHistory caretaker retaining at most two checkpoints. Labels must be non-null and unique; selection must be -1 or an existing index. Keep all snapshot payload inaccessible to ordinary caretaker clients.",
  "rubric": [
    "Save [A1, B2] with index 1, change to [C3] with index 0, save, then clear the plan. Two restores must yield [C3]/0 then [A1, B2]/1 with an empty history.",
    "Mutate the caller’s original list after a save and attempt to mutate returned views. Neither may change originator or earlier snapshots; explain why immutable label values make container copying sufficient.",
    "Reject duplicate labels, null labels, index -2 and Integer.MAX_VALUE before any mutation. Confirm a directly held valid token can be reused.",
    "Reject a snapshot from a different plan even with equal values; reject null tokens and empty undo. A third checkpoint must preserve both prior tokens and the plan.",
    "Compile an external client that can hold and restore the token; show that constructing it or reading payload fields fails to compile. Compare with an inverse Command and state the missing redo, persistence and concurrency guarantees."
  ],
  "pitfalls": [
    "A public record exposing the entire payload to the caretaker would weaken this lesson’s opaque snapshot boundary.",
    "A shallow container copy is sufficient only because Strings are immutable here; mutable nested values would require an explicit copy policy.",
    "Owner identity makes checkpoints instance-bound; equal state does not make another originator’s token acceptable.",
    "Browser steps show recorded Java results, not JVM execution or a live editor with automatically saved history."
  ],
  "module": {
    "path": "/tic-tac-toe",
    "title": "Contrast command-based undo",
    "text": "E23 establishes no verified production originator/memento/caretaker mapping. The inspected E06 Tic Tac Toe sources provide a read-source comparison, not a claimed Memento: PlaceMoveCommand.undo calls game.undoLastMove and UndoMoveCommand invokes that inverse operation; no opaque originator snapshot protocol follows from those calls. This lesson’s positive evidence is limited to the displayed Editor, Snapshot and History sources and their independent compiled client tests.",
    "sources": [
      "backend/src/main/java/com/lld/tictactoe/command/PlaceMoveCommand.java",
      "backend/src/main/java/com/lld/tictactoe/command/UndoMoveCommand.java",
      "frontend/src/learning/examples/memento/Editor.java",
      "frontend/src/learning/examples/memento/History.java",
      "backend/src/test/java/com/lld/learning/MementoLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "The originator owns checkpoint meaning; the caretaker stores opaque tokens and chooses restore order.",
    "Validate ownership and input before mutation; detach mutable containers according to an explicit payload policy.",
    "Snapshot restoration does not supply redo, persistence, concurrent transactions or generic resource rollback."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  visual: { title: "memento: recorded Java protocol", summary: "Recorded Java results · the browser does not execute Java", snapshots },
  code: [{ filename: "memento/Editor.java", source: source0 }, { filename: "memento/History.java", source: source1 }, { filename: "memento/MementoDemo.java", source: source2 }],
  output,
  run: "javac --release 17 -d out memento/Editor.java memento/History.java memento/MementoDemo.java\njava -cp out com.lld.learning.examples.memento.MementoDemo"
};
