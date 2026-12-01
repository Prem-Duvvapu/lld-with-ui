import classModel from '../class-models/command';
import source0 from '../examples/command/UndoableCommand.java?raw';
import source1 from '../examples/command/Cursor.java?raw';
import source2 from '../examples/command/ShiftCommand.java?raw';
import source3 from '../examples/command/CommandHistory.java?raw';
import source4 from '../examples/command/CommandDemo.java?raw';
import output from '../examples/command-output.txt?raw';
import snapshots from '../examples/command-snapshots.json';

export default {
  "summary": "Package a cursor shift as an object, let an invoker record successful operations, and undo only in receiver order. Inspect who owns history and who owns changed state.",
  "prerequisites": "Interfaces and Composition: contract dispatch and retained collaborators. The example explains its deque and checked integer arithmetic locally.",
  "objectives": [
    "Identify client, invoker, command and receiver, including history and reversal-data ownership.",
    "Predict accepted, rejected and undone operations without losing history or overflowing inverse arithmetic.",
    "Choose Command for operation identity/history and distinguish it from Strategy and Memento."
  ],
  "problem": "An editor toolbar and keyboard binding both shift a cursor and need Undo. Direct arithmetic is simple, but each caller must remember the prior position, refuse stale undo and record only successful actions. How can callers schedule an operation without owning its mutation details?",
  "explanation": [
    {
      "title": "Execute the plain alternative first",
      "text": "CommandDemo first saves an int, uses Math.addExact to shift 10 by 4 to 14, then restores the saved 10. That suffices for one local operation. Commands add object identity, retained parameters and lifecycle when different input mechanisms need a shared invoker, history or deferred operation. This example executes immediately; an operation object does not itself supply a queue, serialization or persistence."
    },
    {
      "title": "Name roles and ownership",
      "text": "CommandDemo is the assembling client. CommandHistory is the invoker, UndoableCommand the execute/undo protocol, ShiftCommand the concrete command, and Cursor the receiver. A command binds one cursor and a nonzero delta. Cursor owns position arithmetic. ShiftCommand retains the previous scalar and executed/active flags. The invoker retains successful commands, not copies of cursors. Injected references are aliases, not exclusive composition lifetimes."
    },
    {
      "title": "Record success and enforce two orders",
      "text": "submit executes before pushing history; overflow or command reuse therefore creates no entry. undo peeks, calls undo, then pops only after success. Empty history returns false. Cursor separately retains applied ShiftCommand identities and permits only its newest to restore. That guard supports commands reaching the same cursor through different invokers or direct calls. A failed older undo changes neither receiver nor history. These two deques have different responsibilities and both retain objects until successful undo."
    },
    {
      "title": "Trace the five steps",
      "text": "Starting at 10, first shifts +4 to 14 and second shifts -3 to 11. first.undo rejects with undo newest first. History undo then returns 14, and another returns 10. A ShiftCommand permits one successful execute over its lifetime; after undo it cannot be resubmitted for redo. An overflow has not executed and may be retried after receiver state changes. Direct successful undo of a history-owned command leaves a stale invoker entry that later refuses: use the owning invoker for undo. No automatic reconciliation is claimed."
    },
    {
      "title": "Preserve failures and extreme values",
      "text": "Cursor computes Math.addExact before pushing an identity or changing position. Undo assigns the saved before value; computing -delta would fail for Integer.MIN_VALUE and is unnecessary. Zero delta rejects construction; null receiver/command rejects; inactive undo and repeated successful execute reject. Built-in ordinary rejection preserves position, flags and history. Custom UndoableCommand implementations must honor that contract themselves; the invoker cannot roll back an implementation that mutates then throws. Resource exhaustion, process failure and concurrent calls are outside the guarantee."
    },
    {
      "title": "Choose and compare deliberately",
      "text": "Command models an operation with identity and lifecycle; Strategy models a replaceable algorithm for repeated calls. Memento requires encapsulated saved state and an originator/caretaker boundary: one saved before scalar is not automatically that protocol. Use Command for multiple input sources, undo or scheduling. Avoid it when a direct call is clearer or commands merely wrap every setter. Undo specifies an inverse, not a promise to reverse payments or emails. This single-threaded example has no locks, durable log, bounded history, redo or cancellation."
    },
    {
      "title": "Inspect the bounded Tic Tac Toe mapping",
      "text": "Real GameCommand declares execute only; undo is specific to PlaceMoveCommand. TicTacToeService executes a validated move under a per-game lock and pushes only on success. UndoMoveCommand targets the latest command; the service pops only when wasUndone reports success. PlaceMoveCommand checks its executed move number for reverse order and delegates board/turn/history changes to Game. Completed games retain their no-undo policy. Game exposes a mutable board alias, so this is evidence for the inspected service path, not universal confinement or Memento."
    }
  ],
  "quiz": {
    "prompt": "Cursor starts at 5. One history submits +7, then Integer.MAX_VALUE (catch overflow), then -2. Undo once. What remains?",
    "options": [
      {
        "id": "success",
        "text": "Position 12, history size 1",
        "feedback": "Correct. +7 leaves 12; overflow inserts nothing; -2 leaves 10; undo restores 12 and removes only that successful command.",
        "correct": true
      },
      {
        "id": "failed",
        "text": "Position 12, history size 2",
        "feedback": "The rejected overflow never returned successfully, so the invoker did not record it. Only the first successful command remains."
      },
      {
        "id": "all",
        "text": "Position 5, history size 0",
        "feedback": "Undo reverses one latest successful command, not the whole session. The +7 command remains active."
      },
      {
        "id": "wrap",
        "text": "Position -2147483637, history size 2",
        "feedback": "Math.addExact throws before mutation instead of wrapping. Failure does not alter position or history."
      }
    ]
  },
  "exercise": "Build an audio-volume invoker with SetVolumeCommand, a speaker receiver and successful-command history. Accept only 0..100; each command saves the prior level, executes at most once and supports LIFO undo. Execute a direct set/restore first. Specify rejection without mutation and explain why a real external speaker may need a weaker failure contract.",
  "rubric": [
    "Start at 25, set 60, reject 101, set 45. Undo returns 60 with one entry; undo again returns 25 with none. Empty undo returns false.",
    "Accept 0 and 100; reject -1, 101 and both int extremes with unchanged receiver and no history entry.",
    "Reject an older undo while a newer command is active; compare level, flags and history size before/after.",
    "Reject repeated execute and inactive undo unchanged. Explain one-invoker ownership and retention costs.",
    "Name all roles from calls. State thread confinement and why an external write followed by timeout is not automatically reversible."
  ],
  "pitfalls": [
    "Receiver owns changed state; invoker owns scheduling/history; command owns reversal parameters.",
    "Directly undoing a history-owned command leaves a stale entry; no reconciliation is implemented.",
    "Custom commands can violate failure atomicity. The invoker is no transaction manager.",
    "Browser steps show recorded Java results, not a running JVM or live game."
  ],
  "module": {
    "path": "/tictactoe",
    "title": "Inspect actual Tic Tac Toe commands",
    "text": "Bounded positive mapping: GameCommand, PlaceMoveCommand, UndoMoveCommand and TicTacToeService provide operation objects, service invocation and command-backed LIFO undo. The dedicated test runs two real-service moves, rejects an occupied cell unchanged, then undoes only the newest and checks board, turn and move history. Undo is not on GameCommand; finished games keep their no-undo policy. Per-game locks do not make every Game alias safe. No Memento, redo, persistence or complete module audit is claimed.",
    "sources": [
      "backend/src/main/java/com/lld/tictactoe/command/GameCommand.java",
      "backend/src/main/java/com/lld/tictactoe/command/PlaceMoveCommand.java",
      "backend/src/main/java/com/lld/tictactoe/command/UndoMoveCommand.java",
      "backend/src/main/java/com/lld/tictactoe/service/TicTacToeService.java",
      "backend/src/main/java/com/lld/tictactoe/model/Game.java"
    ]
  },
  "summaryPoints": [
    "Commands package operations and parameters; receivers own changed state.",
    "Push only after accepted execute; pop only after accepted undo; specify history ownership.",
    "Saved reversal data supplies no general rollback, concurrency or Memento guarantee."
  ],
  "id": "command",
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  code: [{ filename: "command/UndoableCommand.java", source: source0 }, { filename: "command/Cursor.java", source: source1 }, { filename: "command/ShiftCommand.java", source: source2 }, { filename: "command/CommandHistory.java", source: source3 }, { filename: "command/CommandDemo.java", source: source4 }],
  output,
  run: "javac --release 17 -d out command/UndoableCommand.java command/Cursor.java command/ShiftCommand.java command/CommandHistory.java command/CommandDemo.java\njava -cp out com.lld.learning.examples.command.CommandDemo",
  visual: { title: "Direct arithmetic and recorded command history", summary: 'Recorded Java results; the browser does not execute Java.', snapshots }
};
