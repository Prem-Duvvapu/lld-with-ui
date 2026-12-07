import classModel from '../class-models/template-method';
import source0 from '../examples/templatemethod/Entry.java?raw';
import source1 from '../examples/templatemethod/ReadTemplate.java?raw';
import source2 from '../examples/templatemethod/RequireValue.java?raw';
import source3 from '../examples/templatemethod/OptionalValue.java?raw';
import source4 from '../examples/templatemethod/TemplateMethodDemo.java?raw';
import output from '../examples/template-method-output.txt?raw';
import snapshots from '../examples/template-method-snapshots.json';

export default {
  "summary": "Fix a read workflow in a final base method while overriding result hooks. Follow lookup-before-expiry order, exact boundary misses and the limits of a final algorithm.",
  "prerequisites": "Inheritance and Overloading/Overriding: inherited code, dynamic dispatch and protected extension points. The concrete result types explain generic T and Optional.",
  "objectives": [
    "Locate a template algorithm that actually invokes overriding hooks.",
    "Trace lookup, time and hook order for absent, expired and invalid inputs.",
    "Compare inheritance variation with injected Strategy and bound the actual KV mapping."
  ],
  "problem": "One caller requires a value or exception; another wants Optional.empty for a normal miss. Both must look up the entry and treat absolute expiry inclusively. Duplicated workflows may observe time differently or accidentally evict data. Where should common order live?",
  "explanation": [
    {
      "title": "Execute direct logic first",
      "text": "TemplateMethodDemo first reads a known entry and evaluates a direct lookup/expiry expression. One caller may need only that expression. Two result policies motivate a shared workflow with explicit variation points. Entry is an immutable record of a nonnull string and optional absolute logical expiry. Null expiry means no TTL. ReadTemplate<T> uses T for its result: RequireValue chooses String, OptionalValue chooses Optional<String>."
    },
    {
      "title": "Find the algorithm and real hooks",
      "text": "ReadTemplate.read is public final. It validates collaborators and nonblank exact key, performs entries.get, handles absence, checks expiry for an expiring hit and invokes onFound. Protected abstract onMissing/onFound are overridden in both subclasses. RequireValue throws NoSuchElementException on miss; OptionalValue returns Optional.empty. Found hooks return the string or Optional.of it. The inherited algorithm actually calls overriding steps. Sharing fields or constructors alone is ordinary inheritance, not evidence of this pattern."
    },
    {
      "title": "Preserve observation order and boundaries",
      "text": "Lookup precedes clock observation. Only an expiring hit reads time, exactly once; absent and nonexpiring entries skip the clock. If get advances time from 99 to 100, expiry 100 is missing when checked. Equality means expired. Queries retain expired mappings. Expiry is reevaluated per query rather than latched: a backwards clock may make a retained entry live again. No expiry arithmetic can overflow, including Long.MAX_VALUE. Negative expiry rejects construction; negative observed time on an expiring hit rejects before either hook. Exact keys and significant value whitespace survive unchanged."
    },
    {
      "title": "Read five recorded outcomes",
      "text": "The direct result is [  north  ]. Required and optional reads at 99 preserve it. At 100 OptionalValue returns empty and RequireValue throws missing: map. One original entry remains with expiry 100 and its exact value. The absent optional scalar is JSON null, not a reference or string null. Browser buttons show recorded Java observations; they neither run the JVM nor contact live KV."
    },
    {
      "title": "State failure and inheritance limits",
      "text": "final prevents overriding read but cannot make hooks pure, safe or terminating. A new subclass could capture and mutate a map, throw arbitrary exceptions or violate its intended result policy. The algorithm does not catch or retry map/clock/hook failures. Immutable Entry avoids mutable value aliases here; the supplied map can still change. Thread safety and freshness after observation are external. No locks, eviction, bounded storage, CAS, persistence or rollback follows. Invalid inputs reject before map access."
    },
    {
      "title": "Compare Strategy and ordinary inheritance",
      "text": "Template Method varies steps through inheritance while fixing surrounding structure. Strategy injects a collaborator and can select policy at runtime without a subclass per policy. They may coexist; neither guarantees substitutability automatically. Prefer narrow hooks within a stable algorithm. Avoid excessive optional hooks or combinatorial subclasses when functions or Strategy are clearer. final is this example’s enforcement choice, not a universal historical requirement of the pattern."
    },
    {
      "title": "Verify E10 and the ATM counterexample",
      "text": "Real KvReadTemplate has final read overloads and protected onMissing/onFound hooks. GetOperation throws on miss; PeekOperation returns Optional.empty. Clock expiry is observed after lookup only for TTL entries. The dedicated test advances a controlled Clock during map.get to prove order without sleeping. Real KvEntry has setters and hooks return entry aliases, unlike the immutable string results here. KvStoreRepository get/peek wrap template results in detached copies; the alias statement describes the hooks, not a live-entry escape through those repository APIs. KV CAS/write atomicity is separate. ATM Transaction shares fields/construction and detachedCopy, but has no execute workflow orchestrating transaction hooks: it is an ordinary inheritance counterexample."
    }
  ],
  "quiz": {
    "prompt": "Expiry is 50. map.get advances a controlled clock from 49 to 50. OptionalValue.read looks up then observes time. What happens?",
    "options": [
      {
        "id": "miss",
        "text": "Optional.empty; the expired mapping remains stored",
        "feedback": "Correct. Time after lookup reaches inclusive expiry. onMissing returns empty without removing the mapping.",
        "correct": true
      },
      {
        "id": "hit",
        "text": "Present value because time was 49 when read began",
        "feedback": "The algorithm does not snapshot time on entry. Its observation follows map.get, which advanced time to 50."
      },
      {
        "id": "delete",
        "text": "Optional.empty and automatic deletion",
        "feedback": "The missing hook returns empty. Neither this hook nor the base evicts the mapping."
      },
      {
        "id": "throw",
        "text": "NoSuchElementException because every template miss throws",
        "feedback": "That is RequireValue behavior. OptionalValue overrides the missing hook to return empty instead."
      }
    ]
  },
  "exercise": "Create a final QuoteTemplate.quote workflow: validate positive quantity, calculate checked base cents at 75 per unit, invoke an overriding discount hook, validate discount between zero and base, then return base minus discount. Supply NoDiscount and FixedDiscount(100). Execute direct arithmetic first. Compile an external subclass and compare an injected Strategy.",
  "rubric": [
    "Quantity 4 gives base 300, totals 300 and 200. FixedDiscount at quantity 1 must reject excessive discount rather than return a negative quote.",
    "Reject zero, negative and overflow inputs before any hook call. Test Integer.MAX_VALUE and the largest safe multiplication quantity.",
    "An external subclass overrides the protected hook while inheriting final quote; attempting to override quote fails compilation for final.",
    "An observing hook proves call order and zero hook calls on invalid inputs. Explain that final cannot roll back hook side effects.",
    "Explain when direct arithmetic suffices and why shared constructors alone are not Template Method."
  ],
  "pitfalls": [
    "The algorithm must call overriding hooks; ordinary subclassing alone is insufficient.",
    "final constrains overriding, not hook purity, ownership, atomicity or thread safety.",
    "Time after lookup specifies one observation, not guaranteed freshness afterward.",
    "Actual KV returns mutable KvEntry aliases; do not transfer the lesson’s immutable-value guarantee."
  ],
  "module": {
    "path": "/kvstore",
    "title": "Inspect the real KV read template",
    "text": "Bounded positive mapping: KvReadTemplate final read orchestrates lookup and inclusive expiry before GetOperation/PeekOperation hooks. Clock observation follows lookup only for TTL entries; a dedicated controlled-clock test verifies both miss policies and retained mappings. Repository CAS/write synchronization is separate. Real hooks return mutable KvEntry aliases, while repository get/peek copy those results. ATM Transaction is a counterexample: shared fields, constructors and detachedCopy do not supply an execution template.",
    "sources": [
      "backend/src/main/java/com/lld/kvstore/template/KvReadTemplate.java",
      "backend/src/main/java/com/lld/kvstore/template/GetOperation.java",
      "backend/src/main/java/com/lld/kvstore/template/PeekOperation.java",
      "backend/src/main/java/com/lld/kvstore/repository/KvStoreRepository.java",
      "backend/src/main/java/com/lld/kvstore/model/KvEntry.java",
      "backend/src/main/java/com/lld/atm/model/Transaction.java"
    ]
  },
  "summaryPoints": [
    "Template Method retains one algorithm and invokes explicit overriding steps.",
    "Test observation order, boundaries and rejected inputs independently.",
    "A final algorithm does not enforce hook purity or supply transactions/concurrency."
  ],
  "id": "template-method",
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  code: [{ filename: "templatemethod/Entry.java", source: source0 }, { filename: "templatemethod/ReadTemplate.java", source: source1 }, { filename: "templatemethod/RequireValue.java", source: source2 }, { filename: "templatemethod/OptionalValue.java", source: source3 }, { filename: "templatemethod/TemplateMethodDemo.java", source: source4 }],
  output,
  run: "javac --release 17 -d out templatemethod/Entry.java templatemethod/ReadTemplate.java templatemethod/RequireValue.java templatemethod/OptionalValue.java templatemethod/TemplateMethodDemo.java\njava -cp out com.lld.learning.examples.templatemethod.TemplateMethodDemo",
  visual: { title: "One read algorithm and two recorded result policies", summary: 'Recorded Java results; the browser does not execute Java.', snapshots }
};
