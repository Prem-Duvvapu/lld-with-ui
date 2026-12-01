export default {
  "title": "Same-contract wrappers and their retained collaborator",
  "summary": "Inheritance shares wrapper plumbing; the association to Quote assembles behavior. Two ordered chains can share one base.",
  "classes": [
    {
      "name": "Quote",
      "kind": "public interface",
      "source": "decorator/Quote.java",
      "description": "Common price contract: repeatable, side-effect-free amount calls return nonnegative whole cents, or fail explicitly.",
      "fields": [],
      "methods": [
        "+ amountCents(): long",
        "+ description(): String"
      ]
    },
    {
      "name": "BaseQuote",
      "kind": "public final class",
      "source": "decorator/BaseQuote.java",
      "description": "Immutable concrete component; accepts a nonnegative base amount.",
      "fields": [
        "- cents: long {final}"
      ],
      "methods": [
        "+ BaseQuote(cents: long)",
        "+ amountCents(): long",
        "+ description(): String"
      ]
    },
    {
      "name": "QuoteDecorator",
      "kind": "public abstract class",
      "source": "decorator/QuoteDecorator.java",
      "description": "Same-contract wrapper base with a validated retained link; it shares the collaborator rather than cloning it.",
      "fields": [
        "- wrapped: Quote {final}"
      ],
      "methods": [
        "# QuoteDecorator(wrapped: Quote)",
        "# delegate(): Quote {final}",
        "# wrappedAmount(): long {final}",
        "+ description(): String"
      ]
    },
    {
      "name": "HandlingFee",
      "kind": "public final class",
      "source": "decorator/HandlingFee.java",
      "description": "Adds a nonnegative fee using checked addition.",
      "fields": [
        "- cents: long {final}"
      ],
      "methods": [
        "+ HandlingFee(wrapped: Quote, cents: long)",
        "+ amountCents(): long",
        "+ description(): String"
      ]
    },
    {
      "name": "PercentOff",
      "kind": "public final class",
      "source": "decorator/PercentOff.java",
      "description": "Subtracts a 0..100 percentage with the discount floored in cents; avoids overflowing multiplication.",
      "fields": [
        "- percent: int {final}"
      ],
      "methods": [
        "+ PercentOff(wrapped: Quote, percent: int)",
        "+ amountCents(): long",
        "+ description(): String"
      ]
    },
    {
      "name": "DecoratorDemo",
      "kind": "public final class",
      "source": "decorator/DecoratorDemo.java",
      "description": "main assembles concrete chains; checkout is the separate common-contract client.",
      "fields": [],
      "methods": [
        "+ checkout(quote: Quote): long {static}",
        "+ main(args: String[]): void {static}",
        "- print(label: String, quote: Quote): void {static}"
      ]
    }
  ],
  "relationships": [
    {
      "from": "BaseQuote",
      "to": "Quote",
      "kind": "Realization",
      "explanation": "BaseQuote implements the component directly. Its immutable scalar satisfies the example contract.",
      "multiplicity": "Each base is one Quote implementation.",
      "navigation": "Dispatch through Quote → BaseQuote; hollow triangle points toward Quote."
    },
    {
      "from": "QuoteDecorator",
      "to": "Quote",
      "kind": "Realization",
      "explanation": "The abstract wrapper implements Quote; concrete subclasses supply the amount behavior.",
      "multiplicity": "Every concrete decorator is usable as one Quote.",
      "navigation": "Client dispatch through Quote → concrete wrapper; hollow triangle points toward Quote."
    },
    {
      "from": "HandlingFee",
      "to": "QuoteDecorator",
      "kind": "Generalization",
      "explanation": "HandlingFee extends the abstract base and inherits its retained-link validation and protected accessors.",
      "multiplicity": "Every HandlingFee has one QuoteDecorator superclass part.",
      "navigation": "HandlingFee → QuoteDecorator; solid generalization triangle points toward the superclass."
    },
    {
      "from": "PercentOff",
      "to": "QuoteDecorator",
      "kind": "Generalization",
      "explanation": "PercentOff independently extends the same abstract base; it does not inherit from HandlingFee.",
      "multiplicity": "Every PercentOff has one QuoteDecorator superclass part.",
      "navigation": "PercentOff → QuoteDecorator; solid generalization triangle points toward the superclass."
    },
    {
      "from": "QuoteDecorator",
      "to": "Quote",
      "kind": "Association",
      "explanation": "wrapped stores the collaborator consulted on each call. Several roots may share the same base or inner wrapper, so exclusive composition ownership is not claimed.",
      "multiplicity": "Each decorator → exactly 1 required Quote; each Quote may be referenced by 0..* wrappers and external aliases.",
      "navigation": "Decorator → wrapped Quote; there is no reverse owner field."
    },
    {
      "from": "DecoratorDemo",
      "to": "Quote",
      "kind": "Dependency",
      "explanation": "checkout accepts a Quote parameter and calls amountCents without a concrete-type switch. main separately constructs the demonstrated implementations.",
      "multiplicity": "Each checkout call uses exactly 1 nonnull Quote under its caller precondition.",
      "navigation": "DecoratorDemo.checkout → Quote.amountCents; the client retains no field."
    }
  ],
  "notes": [
    "This curated source model separates is-a connectors from the wrapped reference. Relationship selection preserves the full normal-size transcript, not a heap or execution trace.",
    "The outer QuoteDecorator-to-Quote association can target another decorator or a base. It permits sharing and does not imply a composition diamond, resource deletion or deep copying.",
    "The concrete chains are described in the recorded illustration. These declarations do not impose a universal fee/discount order or prevent arbitrarily deep chains from exhausting the call stack.",
    "The interface specifies behavior but the compiler checks signatures only. No claim of immutability or thread safety is made for arbitrary third-party Quote implementations."
  ]
};
