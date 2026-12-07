export default {
  "title": "One final read algorithm and overriding result hooks",
  "summary": "ReadTemplate fixes lookup and expiry order; subclasses only select missing/found results.",
  "classes": [
    {
      "name": "ReadTemplate",
      "kind": "public abstract class",
      "source": "templatemethod/ReadTemplate.java",
      "description": "Generic base owns the final algorithm and defines two protected variation points.",
      "fields": [],
      "methods": [
        "+ read(entries: Map<String, Entry>, key: String, clock: LongSupplier): T {final}",
        "# onMissing(key: String): T {abstract}",
        "# onFound(entry: Entry): T {abstract}"
      ]
    },
    {
      "name": "RequireValue",
      "kind": "public final class",
      "source": "templatemethod/RequireValue.java",
      "description": "Specializes T as String; missing throws, found returns the immutable value.",
      "fields": [],
      "methods": [
        "# onMissing(key: String): String",
        "# onFound(entry: Entry): String"
      ]
    },
    {
      "name": "OptionalValue",
      "kind": "public final class",
      "source": "templatemethod/OptionalValue.java",
      "description": "Specializes T as Optional<String>; missing returns empty.",
      "fields": [],
      "methods": [
        "# onMissing(key: String): Optional<String>",
        "# onFound(entry: Entry): Optional<String>"
      ]
    },
    {
      "name": "Entry",
      "kind": "public record",
      "source": "templatemethod/Entry.java",
      "description": "Immutable string and optional absolute logical expiry; no mutable entry alias escapes.",
      "fields": [
        "- value: String {final}",
        "- expiresAt: Long {final}"
      ],
      "methods": [
        "+ Entry(value: String, expiresAt: Long)",
        "+ value(): String",
        "+ expiresAt(): Long"
      ]
    }
  ],
  "relationships": [
    {
      "to": "ReadTemplate",
      "kind": "Generalization",
      "explanation": "Extends ReadTemplate<String> and overrides hooks, while inheriting final read.",
      "multiplicity": "One base specialization per subclass.",
      "navigation": "Subclass \u2192 base algorithm.",
      "from": "RequireValue"
    },
    {
      "to": "ReadTemplate",
      "kind": "Generalization",
      "explanation": "Extends ReadTemplate<Optional<String>> and overrides both hooks.",
      "multiplicity": "One base specialization per subclass.",
      "navigation": "Subclass \u2192 base algorithm.",
      "from": "OptionalValue"
    },
    {
      "to": "Entry",
      "kind": "Dependency",
      "explanation": "The algorithm reads a local entry and passes it to the found hook; no entries field is retained.",
      "multiplicity": "Each lookup \u2192 0..1 entry.",
      "navigation": "Algorithm \u2192 entry parameter/local.",
      "from": "ReadTemplate"
    }
  ],
  "notes": [
    "Protected hooks are real overriding points, not a public alternate query API. Generic T and JDK container/supplier types are annotated Java details.",
    "No association to a stored map is drawn: the base has no retained fields. A client or subclass may retain a map independently.",
    "final fixes algorithm dispatch and order, not hook purity, map atomicity, transaction isolation or subclass behavior."
  ]
};
