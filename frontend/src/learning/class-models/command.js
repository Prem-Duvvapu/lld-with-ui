export default {
  "title": "Commands, receiver and two ordering responsibilities",
  "summary": "History schedules successful commands; Cursor protects the undo order of its own applied identities.",
  "classes": [
    {
      "name": "UndoableCommand",
      "kind": "public interface",
      "source": "command/UndoableCommand.java",
      "description": "Command protocol; implementations promise ordinary rejection without partial receiver mutation.",
      "fields": [],
      "methods": [
        "+ execute(): void",
        "+ undo(): void"
      ]
    },
    {
      "name": "ShiftCommand",
      "kind": "public final class",
      "source": "command/ShiftCommand.java",
      "description": "Concrete command binds a receiver and delta, retains its before value and execution lifecycle.",
      "fields": [
        "- receiver: Cursor {final}",
        "- delta: int {final}",
        "- before: int",
        "- executed: boolean",
        "- active: boolean"
      ],
      "methods": [
        "+ ShiftCommand(receiver: Cursor, delta: int)",
        "+ execute(): void",
        "+ undo(): void",
        "+ active(): boolean"
      ]
    },
    {
      "name": "Cursor",
      "kind": "public final class",
      "source": "command/Cursor.java",
      "description": "Receiver owns position arithmetic and identity-based undo ordering; mutation methods have package access.",
      "fields": [
        "- position: int",
        "- applied: Deque<ShiftCommand> {final}"
      ],
      "methods": [
        "+ Cursor(position: int)",
        "+ position(): int",
        "~ shift(command: ShiftCommand, delta: int): int",
        "~ restore(command: ShiftCommand, before: int): void"
      ]
    },
    {
      "name": "CommandHistory",
      "kind": "public final class",
      "source": "command/CommandHistory.java",
      "description": "Invoker retains only commands whose execution returned successfully.",
      "fields": [
        "- history: Deque<UndoableCommand> {final}"
      ],
      "methods": [
        "+ submit(command: UndoableCommand): void",
        "+ undo(): boolean",
        "+ size(): int"
      ]
    }
  ],
  "relationships": [
    {
      "to": "UndoableCommand",
      "kind": "Realization",
      "explanation": "ShiftCommand implements execute and undo.",
      "multiplicity": "Each concrete command satisfies one protocol.",
      "navigation": "Calls through UndoableCommand dispatch to ShiftCommand.",
      "from": "ShiftCommand"
    },
    {
      "to": "Cursor",
      "kind": "Association",
      "explanation": "The command retains exactly the receiver supplied at construction; it does not copy it.",
      "multiplicity": "Command \u2192 1 cursor; cursor \u2190 0..* commands.",
      "navigation": "Command \u2192 receiver.",
      "from": "ShiftCommand"
    },
    {
      "to": "ShiftCommand",
      "kind": "Association",
      "explanation": "Applied identities guard actual receiver order, including commands issued by different histories.",
      "multiplicity": "Cursor \u2192 0..* active commands.",
      "navigation": "Receiver \u2192 applied command identities.",
      "from": "Cursor"
    },
    {
      "to": "UndoableCommand",
      "kind": "Association",
      "explanation": "The invoker retains successful commands until a successful undo pops them.",
      "multiplicity": "History \u2192 0..* entries.",
      "navigation": "History \u2192 command protocol.",
      "from": "CommandHistory"
    }
  ],
  "notes": [
    "JDK deques and the demo are omitted. No exclusive lifetime composition is inferred from retained links.",
    "History ordering is per invoker; receiver ordering spans all active shifts on that cursor. These are single-threaded collections.",
    "Do not manually undo a command already owned by a history: its stale history entry will later refuse undo. No silent reconciliation or redo is implemented."
  ]
};
