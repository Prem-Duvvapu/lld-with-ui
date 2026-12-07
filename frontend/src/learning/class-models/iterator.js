export default {
  "title": "Collection creates independent snapshot cursors",
  "summary": "ReadingList hides its mutable storage. TitleIterator owns traversal position over a copied membership list.",
  "classes": [
    {
      "name": "ReadingList",
      "kind": "public final class",
      "source": "iterator/ReadingList.java",
      "description": "Concrete aggregate implementing JDK Iterable<String>. add preserves exact nonblank titles and duplicates; removeAt changes only live membership.",
      "fields": [
        "- titles: List<String> {final}"
      ],
      "methods": [
        "+ add(title: String): void",
        "+ removeAt(index: int): String",
        "+ size(): int",
        "+ iterator(): Iterator<String>"
      ]
    },
    {
      "name": "TitleIterator",
      "kind": "public final class",
      "source": "iterator/TitleIterator.java",
      "description": "Concrete JDK Iterator<String>. The package constructor copies membership; hasNext never advances and remove is unsupported.",
      "fields": [
        "- snapshot: List<String> {final}",
        "- cursor: int"
      ],
      "methods": [
        "~ TitleIterator(titles: List<String>)",
        "+ hasNext(): boolean",
        "+ next(): String",
        "+ remove(): void"
      ]
    }
  ],
  "relationships": [
    {
      "from": "ReadingList",
      "to": "TitleIterator",
      "kind": "Dependency",
      "explanation": "iterator constructs a new TitleIterator and returns it through the JDK Iterator<String> contract. ReadingList retains no iterator field.",
      "multiplicity": "Each call creates one cursor; any number may remain live independently.",
      "navigation": "ReadingList \u2192 TitleIterator during construction; no reverse live collection link."
    }
  ],
  "notes": [
    "JDK Iterable and Iterator are standard external contracts, omitted as source nodes. ReadingList implements Iterable<String>; TitleIterator implements Iterator<String>. This model makes no custom interface declaration claim.",
    "Snapshot copying is shallow. Strings are immutable, so element content cannot later change through an alias. A collection of mutable elements would need a separate content-copy policy.",
    "List storage and cursor details are source members, not JVM memory layout. No ownership of external titles, close operation, fail-fast behavior or concurrent capture is claimed.",
    "All declarations and the constructor visibility are curated from the displayed files. Demo and JDK implementation internals are omitted. Select a pair while the full transcript remains available."
  ]
};
