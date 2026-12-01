import classModel from '../class-models/flyweight';
import source0 from '../examples/flyweight/GlyphStyle.java?raw';
import source1 from '../examples/flyweight/Placement.java?raw';
import source2 from '../examples/flyweight/StylePool.java?raw';
import source3 from '../examples/flyweight/PositionedGlyph.java?raw';
import source4 from '../examples/flyweight/FlyweightDemo.java?raw';
import output from '../examples/flyweight-output.txt?raw';
import snapshots from '../examples/flyweight-snapshots.json';

export default {
  "id": "flyweight",
  "summary": "Share immutable style objects by value while supplying each glyph’s position as external context. Prove sharing with identity checks, then examine pool keys, lifetime and the costs that a small demonstration cannot measure.",
  "prerequisites": "Static vs Instance Members, Composition and Encapsulation: object identity, retained references and immutable boundaries. The example explains record equality and its map lookup locally.",
  "objectives": [
    "Identify intrinsic style versus per-use extrinsic context and trace the shared operation.",
    "Prove actual sharing and context isolation while checking every intrinsic key component.",
    "State pool ownership, strong retention, construction and threading limits without claiming measured memory or speed gains."
  ],
  "problem": "A document repeats the same font, point size and bold choice across many letters, but each letter has a different glyph and position. Constructing a complete style for each occurrence is simple and may be the best choice for a small document. When many occurrences really repeat a few immutable styles, can the occurrences reuse those styles without accidentally sharing a mutable current position?",
  "explanation": [
    {
      "title": "Separate values by the actual use case",
      "text": "For this example, font, size and bold are intrinsic: they belong to reusable text styling and do not vary with a particular placement. Glyph, x and y are extrinsic: Placement supplies them on each render call. PositionedGlyph is a small occurrence object retaining both. This split follows the chosen rendering model, not a universal rule that glyphs must always be extrinsic. A rasterized-glyph cache might legitimately include glyph, scale and rendering context in its intrinsic key. Only share data that is truly equivalent under the operation’s contract."
    },
    {
      "title": "Compare ordinary construction and canonicalization",
      "text": "The plain alternative creates new GlyphStyle(\"Mono\",12,false) for every PositionedGlyph, or lets an assembler pass one ordinary immutable style to a few callers. That is often clearer and has no pool lookup or retention cost. StylePool adds equality-based canonicalization when the assembler cannot easily coordinate repeated style requests. It constructs a validated candidate record and uses HashMap.computeIfAbsent(candidate,key -> key). On a miss the candidate becomes both key and value; on a hit the existing value is returned. A hit still constructs a temporary candidate, so retained sharing is not proof of fewer total allocations or faster execution."
    },
    {
      "title": "Trace the Flyweight roles",
      "text": "GlyphStyle is the immutable flyweight, StylePool is the flyweight factory/pool, and PositionedGlyph is an occurrence client. Placement is external context. Two calls using equal font text, size 12 and bold false return the same style reference, even when the second font was made with new String. Rendering A at 0,0 and B at 10,0 passes two different placements into that shared style and returns two different strings. No draw call writes a current position into the flyweight; this example produces text rather than a raster image or GUI."
    },
    {
      "title": "Make an incorrect mutable design visible",
      "text": "If GlyphStyle retained a mutable currentX/currentY and callers moved it before drawing, moving B could also move A because both occurrences reference the same object. Here every style component is final and String is immutable. Placement is a separate immutable record; moving A means creating a new placement and occurrence while reusing the style. The original occurrence stays at 0,0. Java records do not recursively freeze arbitrary component objects, so replacing String with a mutable font descriptor would require an ownership decision and stronger tests."
    },
    {
      "title": "Define the entire pool key",
      "text": "Record equality and hashCode include font, size and bold. Changing any one must not return the old style. Font strings are exact values: Mono and mono differ, as do Mono and a nonblank value with surrounding spaces; no undocumented case folding or strip occurs. Size must be 1..72; blank/null fonts and invalid sizes reject before insertion. Placement accepts only A..Z and coordinates 0..1000. Those teaching bounds are not a claim about Unicode or real screen geometry. Omitting bold from a key would silently merge distinguishable render behavior."
    },
    {
      "title": "Own retention and concurrency explicitly",
      "text": "One StylePool is assembled for one document. It strongly retains every distinct valid style it has seen, even if all positioned occurrences using a style are dropped. There is no eviction, weak-reference policy, clear or global static pool; releasing all pool references permits ordinary garbage collection, with no deterministic destruction time. Separate pools can produce equal but distinct styles, and direct public record construction bypasses pooling. HashMap mutation is confined to one thread. Immutable styles can be safely published for readers, but a concurrent pool would need a separately specified atomic canonicalization and capacity policy. Mutable or resource-owning font objects would also need ownership and shutdown rules."
    },
    {
      "title": "Choose based on repetition, then measure",
      "text": "Flyweight fits large repetition of small shared intrinsic state with cheap explicit context. It can be unhelpful when styles are mostly unique, when context dominates memory, or when lookups/retention exceed the saved duplication. The example proves two occurrences share one retained style and a bold variant adds a second; it measures neither bytes nor throughput. Use actual workload profiling before making a savings claim. A shared enum, singleton, or arbitrary cache is insufficient pattern evidence unless a client really separates reusable intrinsic data from per-use context."
    }
  ],
  "quiz": {
    "prompt": "Two occurrences share pool.get(\"Mono\",12,false). A new occurrence reuses that style at a new Placement, then the pool is asked for (\"Mono\",12,true). What changes?",
    "options": [
      {
        "id": "separate",
        "text": "The old placements stay unchanged; the bold request adds a second style",
        "correct": true,
        "feedback": "Correct. Placement is extrinsic and immutable. Bold is intrinsic and part of record equality, so the pool retains a separate canonical style."
      },
      {
        "id": "move",
        "text": "Both original occurrences move because the style stores the latest coordinates",
        "feedback": "GlyphStyle stores only font, size and bold. render reads a supplied Placement without retaining it; no latest-coordinate field exists."
      },
      {
        "id": "bold",
        "text": "The original style becomes bold for all occurrences",
        "feedback": "The style record is immutable. A key with a different bold component creates another style rather than mutating the existing canonical value."
      },
      {
        "id": "global",
        "text": "Every new pool returns the same style object because record equality interns it",
        "feedback": "Records generate value equality, not global interning. Only a particular StylePool’s lookup establishes its local identity sharing."
      }
    ]
  },
  "exercise": "Design a map legend with immutable TileStyle(color, borderWidth), a document-scoped style pool and separate Placement(row,column,label). Nonblank exact color values and borderWidth 0..4 define every intrinsic key; row/column accept 0..50 and label is nonblank. A shared style formats a legend entry using a passed placement without retaining it. Show repeated-key sharing, a changed border, movement by replacing context and a second independent pool. Contrast an incorrect style with a mutable current row. Do not add rendering resources, global caching or a measured performance claim.",
  "rubric": [
    "Use independent values: two entries with style teal/2 at 3,4 and 8,9. Assert == sharing separately from equals and assert distinct formatted placements.",
    "Change color alone and borderWidth alone; each must select a different style. Equal strings from distinct objects must select the same pooled instance.",
    "Check border widths 0 and 4, reject -1 and 5; check coordinates 0 and 50, reject -1 and 51; reject null/blank labels and colors without growing the pool.",
    "Replace one placement, render both entries again and prove the old occurrence and other entry stay unchanged. Explain the mutable-current-row counterexample.",
    "Document strong retention until pool release, direct-construction bypass, per-pool identity and single-thread confinement. Count retained canonical objects, then describe what measurements would be needed for a memory/performance claim."
  ],
  "pitfalls": [
    "final on a map field does not make the map immutable or thread-safe. Final record references do not recursively freeze mutable components.",
    "Sharing immutable configuration alone is not a complete teaching mapping; identify the per-use context and operation that consumes it.",
    "Unbounded distinct keys can erase the intended benefit by retaining mostly unique styles. Pool lifetime and eviction are design policies.",
    "The browser displays recorded scalar observations from Java tests. It does not measure heap bytes, render a font or execute the JVM."
  ],
  "module": {
    "path": "/learning-path",
    "title": "Use system practice with an explicit mapping limit",
    "text": "No positive production Flyweight mapping is established by the coverage audit’s E23. This lesson’s verified evidence is the standalone StylePool/GlyphStyle/Placement family: actual local identity sharing, exact key dimensions and context independence. A shared enum or static object in a module would not by itself establish this intrinsic/extrinsic collaboration. The system practice link is a place to inspect candidate clients and state that criterion; it does not claim an existing module implements this pool or benefits from it. No production module is modified.",
    "sources": [
      "frontend/src/learning/examples/flyweight/GlyphStyle.java",
      "frontend/src/learning/examples/flyweight/Placement.java",
      "frontend/src/learning/examples/flyweight/StylePool.java",
      "frontend/src/learning/examples/flyweight/PositionedGlyph.java",
      "backend/src/test/java/com/lld/learning/FlyweightLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Share immutable intrinsic values; supply each use’s extrinsic context without storing it in the shared object.",
    "Key equality must cover every intrinsic dimension that affects behavior; reference identity remains scoped to the owning pool.",
    "Prove sharing and isolation, bound retention/threading and measure real workloads before claiming savings."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher; structural patterns)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    },
    {
      "title": "Oracle Java 17 API: Map.computeIfAbsent and map-key contract",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html#computeIfAbsent(K,java.util.function.Function)"
    },
    {
      "title": "Java Language Specification 17: record components and generated members",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.10"
    }
  ],
  classModel,
  visual: {"title": "Shared styles with separate placements, recorded from Java", "summary": "Recorded Java results · select a verified step; the browser does not execute Java", snapshots },
  code: [{ filename: "flyweight/GlyphStyle.java", source: source0 }, { filename: "flyweight/Placement.java", source: source1 }, { filename: "flyweight/StylePool.java", source: source2 }, { filename: "flyweight/PositionedGlyph.java", source: source3 }, { filename: "flyweight/FlyweightDemo.java", source: source4 }],
  output,
  run: "javac --release 17 -d out flyweight/GlyphStyle.java flyweight/Placement.java flyweight/StylePool.java flyweight/PositionedGlyph.java flyweight/FlyweightDemo.java\njava -cp out com.lld.learning.examples.flyweight.FlyweightDemo"
};
