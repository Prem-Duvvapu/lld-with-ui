export default {
  "title": "Stable elements with two independent visitor operations",
  "summary": "Concrete accept bodies select typed visit overloads. Visitors implement operations without being retained by elements.",
  "classes": [
    {
      "name": "Element",
      "kind": "public sealed interface",
      "source": "visitor/Element.java",
      "description": "Stable Element family restricted to Article and Video; every operation returns its own R.",
      "fields": [],
      "methods": [
        "+ <R> accept(visitor: Visitor<R>): R"
      ]
    },
    {
      "name": "Visitor",
      "kind": "public interface",
      "source": "visitor/Visitor.java",
      "description": "Operation protocol with a required overload for each concrete element kind.",
      "fields": [],
      "methods": [
        "+ visit(article: Article): R",
        "+ visit(video: Video): R"
      ]
    },
    {
      "name": "Article",
      "kind": "public record",
      "source": "visitor/Article.java",
      "description": "ConcreteElement whose accept uses its typed this; validated immutable text and size.",
      "fields": [
        "- title: String {final}",
        "- words: int {final}"
      ],
      "methods": [
        "+ Article(title: String, words: int)",
        "+ title(): String",
        "+ words(): int",
        "+ <R> accept(visitor: Visitor<R>): R"
      ]
    },
    {
      "name": "Video",
      "kind": "public record",
      "source": "visitor/Video.java",
      "description": "ConcreteElement whose accept selects visit(Video), without element-kind tests.",
      "fields": [
        "- title: String {final}",
        "- seconds: int {final}"
      ],
      "methods": [
        "+ Video(title: String, seconds: int)",
        "+ title(): String",
        "+ seconds(): int",
        "+ <R> accept(visitor: Visitor<R>): R"
      ]
    },
    {
      "name": "CostVisitor",
      "kind": "public final class",
      "source": "visitor/CostVisitor.java",
      "description": "Independent Integer operation with checked arithmetic and no accumulator.",
      "fields": [
        "- centsPerWord: int {final}",
        "- centsPerSecond: int {final}"
      ],
      "methods": [
        "+ CostVisitor(centsPerWord: int, centsPerSecond: int)",
        "+ visit(article: Article): Integer",
        "+ visit(video: Video): Integer"
      ]
    },
    {
      "name": "LabelVisitor",
      "kind": "public final class",
      "source": "visitor/LabelVisitor.java",
      "description": "Independent String operation that preserves exact titles and stores no elements.",
      "fields": [],
      "methods": [
        "+ visit(article: Article): String",
        "+ visit(video: Video): String"
      ]
    }
  ],
  "relationships": [
    {
      "to": "Element",
      "kind": "Realization",
      "explanation": "Article implements the common generic accept protocol.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Article → Element; no reverse retained link is implied.",
      "from": "Article"
    },
    {
      "to": "Element",
      "kind": "Realization",
      "explanation": "Video implements the same protocol with a different typed visit call.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Video → Element; no reverse retained link is implied.",
      "from": "Video"
    },
    {
      "to": "Visitor",
      "kind": "Realization",
      "explanation": "CostVisitor implements both required overloads with Integer results.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "CostVisitor → Visitor; no reverse retained link is implied.",
      "from": "CostVisitor"
    },
    {
      "to": "Visitor",
      "kind": "Realization",
      "explanation": "LabelVisitor implements both required overloads with String results.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "LabelVisitor → Visitor; no reverse retained link is implied.",
      "from": "LabelVisitor"
    },
    {
      "to": "Visitor",
      "kind": "Dependency",
      "explanation": "accept uses the visitor argument transiently and invokes visit(Article); it stores no visitor.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Article → Visitor; no reverse retained link is implied.",
      "from": "Article"
    },
    {
      "to": "Visitor",
      "kind": "Dependency",
      "explanation": "accept invokes visit(Video) on the supplied operation object and returns its result.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Video → Visitor; no reverse retained link is implied.",
      "from": "Video"
    },
    {
      "to": "Article",
      "kind": "Dependency",
      "explanation": "The operation signature explicitly names Article; a new element must extend the visitor protocol.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Visitor → Article; no reverse retained link is implied.",
      "from": "Visitor"
    },
    {
      "to": "Video",
      "kind": "Dependency",
      "explanation": "The second operation overload explicitly names Video; Java overload selection uses declared argument types.",
      "multiplicity": "This type relationship asserts no retained object multiplicity.",
      "navigation": "Visitor → Video; no reverse retained link is implied.",
      "from": "Visitor"
    }
  ],
  "notes": [
    "This curated model omits the demo client, JDK record base class and implicit record equals/hashCode/toString methods. Listed accessors are generated from the displayed record components.",
    "Visitor<R> is generic; its two operations share one R per visitor implementation. No visit(Element) fallback exists.",
    "Dependency connectors show parameter/signature use, not retained associations, exclusive ownership, traversal or resource destruction.",
    "Sealing fixes the example family. Adding an element requires permits, protocol and every visitor to change; adding an operation requires a visitor implementation and client wiring."
  ]
};
