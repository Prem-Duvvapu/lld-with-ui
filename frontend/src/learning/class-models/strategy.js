export default {
  "title": "A quote context delegates to an interchangeable tariff",
  "summary": "QuoteDesk retains one Tariff; implementations calculate costs, while Tariffs chooses and constructs them at a separate boundary.",
  "classes": [
    {
      "name": "Tariff",
      "kind": "public interface",
      "source": "strategy/Tariff.java",
      "description": "Common nonnegative-units/exact-cents contract; a mathematically unrepresentable result raises ArithmeticException.",
      "fields": [],
      "methods": [
        "+ quote(units: long): long {abstract}",
        "+ requireUnits(units: long): void {static}"
      ]
    },
    {
      "name": "PerUnitTariff",
      "kind": "public final class",
      "source": "strategy/PerUnitTariff.java",
      "description": "Concrete strategy with nonnegative immutable rate and checked uncapped multiplication.",
      "fields": [
        "- rateCents: long {final}"
      ],
      "methods": [
        "+ PerUnitTariff(rateCents: long)",
        "+ quote(units: long): long"
      ]
    },
    {
      "name": "CappedTariff",
      "kind": "public final class",
      "source": "strategy/CappedTariff.java",
      "description": "Concrete strategy computing min(units \u00d7 rate, cap) without overflowing an unnecessary intermediate.",
      "fields": [
        "- rateCents: long {final}",
        "- capCents: long {final}"
      ],
      "methods": [
        "+ CappedTariff(rateCents: long, capCents: long)",
        "+ quote(units: long): long"
      ]
    },
    {
      "name": "QuoteDesk",
      "kind": "public final class",
      "source": "strategy/QuoteDesk.java",
      "description": "Context with a fixed nonnull injected strategy; quote contains no policy switch or type test.",
      "fields": [
        "- tariff: Tariff {final}"
      ],
      "methods": [
        "+ QuoteDesk(tariff: Tariff)",
        "+ quote(units: long): long"
      ]
    },
    {
      "name": "Tariffs",
      "kind": "public final class",
      "source": "strategy/Tariffs.java",
      "description": "Wiring boundary normalizing optional names to nested enum Policy and constructing a built-in strategy. Selection is separate from quote execution.",
      "fields": [],
      "methods": [
        "+ select(name: String): Tariff"
      ]
    }
  ],
  "relationships": [
    {
      "from": "QuoteDesk",
      "to": "Tariff",
      "kind": "Association",
      "explanation": "Each context retains its injected algorithm and forwards quote to that interface once.",
      "multiplicity": "One nonnull tariff per desk; one stateless tariff may be shared by 0..* desks.",
      "navigation": "QuoteDesk \u2192 Tariff; no reverse desk reference."
    },
    {
      "from": "PerUnitTariff",
      "to": "Tariff",
      "kind": "Realization",
      "explanation": "PerUnitTariff provides quote with the common input and exact-result contract.",
      "multiplicity": "No ownership multiplicity applies to interface realization.",
      "navigation": "The realization triangle points toward Tariff."
    },
    {
      "from": "CappedTariff",
      "to": "Tariff",
      "kind": "Realization",
      "explanation": "CappedTariff provides the same operation with different bounded cost mathematics.",
      "multiplicity": "No ownership multiplicity applies to interface realization.",
      "navigation": "The realization triangle points toward Tariff."
    },
    {
      "from": "Tariffs",
      "to": "PerUnitTariff",
      "kind": "Dependency",
      "explanation": "Selection constructs a new per-unit strategy for METERED, including absent or blank names.",
      "multiplicity": "One new instance for each normally returned metered selection.",
      "navigation": "Tariffs \u2192 PerUnitTariff at construction."
    },
    {
      "from": "Tariffs",
      "to": "CappedTariff",
      "kind": "Dependency",
      "explanation": "Selection constructs capped pricing for CAPPED; the context does not decide this.",
      "multiplicity": "One new instance for each normally returned capped selection.",
      "navigation": "Tariffs \u2192 CappedTariff at construction."
    }
  ],
  "notes": [
    "The nested Policy enum contains METERED and CAPPED; it is selection vocabulary, not an algorithm or a State hierarchy. It is omitted from the class nodes.",
    "Association means retention, not exclusive lifecycle composition. The built-ins are immutable; third-party strategies must separately satisfy behavior and concurrency requirements.",
    "Tariffs has a selection switch. Adding a public selectable policy requires enum/switch and construction edits, even though QuoteDesk stays unchanged.",
    "Only source declarations are curated. Demo and JDK details are omitted; the complete transcript includes all types and typed relationships under selection."
  ]
};
