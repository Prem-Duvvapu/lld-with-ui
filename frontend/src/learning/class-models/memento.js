export default {
  "title": "An opaque checkpoint and a caretaker",
  "summary": "Editor creates and restores its own snapshots; History stores tokens and requests restoration.",
  "classes": [
    {
      "name": "Editor",
      "kind": "public final class",
      "source": "memento/Editor.java",
      "description": "Originator owns state validation and the only payload-reading restore operation.",
      "fields": [
        "- owner: Object {final}",
        "- lines: List<String>",
        "- cursor: int"
      ],
      "methods": [
        "+ lines(): List<String>",
        "+ cursor(): int",
        "+ replace(value: List<String>, cursor: int): void",
        "+ insert(line: String): void",
        "+ save(): Snapshot",
        "+ restore(snapshot: Snapshot): void"
      ]
    },
    {
      "name": "Editor.Snapshot",
      "kind": "public static final class",
      "source": "memento/Editor.java",
      "description": "Memento exposes its type, but no payload getters or public constructor.",
      "fields": [
        "- owner: Object {final}",
        "- lines: List<String> {final}",
        "- cursor: int {final}"
      ],
      "methods": [
        "- Snapshot(owner: Object, lines: List<String>, cursor: int)"
      ]
    },
    {
      "name": "History",
      "kind": "public final class",
      "source": "memento/History.java",
      "description": "Caretaker retains at most three opaque checkpoints and its originator.",
      "fields": [
        "- editor: Editor {final}",
        "- saved: Deque<Editor.Snapshot> {final}"
      ],
      "methods": [
        "+ History(editor: Editor)",
        "+ size(): int",
        "+ checkpoint(): void",
        "+ undo(): void"
      ]
    }
  ],
  "relationships": [
    {
      "to": "Editor",
      "kind": "Association",
      "explanation": "The caretaker is bound to one editor; multiple histories may retain the same editor.",
      "multiplicity": "Each history → 1 editor; each editor ← 0..* histories.",
      "navigation": "History → Editor.",
      "from": "History"
    },
    {
      "to": "Editor.Snapshot",
      "kind": "Association",
      "explanation": "The stack stores opaque tokens and consumes its top only after successful restore.",
      "multiplicity": "Each history → 0..3 snapshots; a saved token can outlive history if held elsewhere.",
      "navigation": "History → snapshot token; no payload access.",
      "from": "History"
    },
    {
      "to": "Editor.Snapshot",
      "kind": "Dependency",
      "explanation": "The originator constructs snapshots and reads a supplied token on restore, but does not keep a history.",
      "multiplicity": "Each save returns 1 new token; restore accepts only matching owner identity.",
      "navigation": "Editor → snapshot construction and inspection.",
      "from": "Editor"
    }
  ],
  "notes": [
    "Nested static does not mean a global snapshot; each token carries a distinct originator owner identity.",
    "List containers are detached and Strings are immutable. This is sufficient for this payload, not a general deep-copy algorithm.",
    "Owner token is not a reference to the Editor itself. Snapshot lifetime is ordinary reachability; it is neither serialized nor transferable to another editor.",
    "History has no redo, persistence, transactions or thread safety. Ordinary Command undo may instead store an inverse operation and is not automatically Memento."
  ]
};
