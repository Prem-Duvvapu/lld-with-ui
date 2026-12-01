export default {
  "title": "Shared immutable style and per-use placement",
  "summary": "A document-scoped pool canonicalizes intrinsic style values. Each occurrence supplies extrinsic glyph/position to the shared style operation.",
  "classes": [
    {
      "name": "GlyphStyle",
      "kind": "public record",
      "source": "flyweight/GlyphStyle.java",
      "description": "Flyweight: immutable intrinsic font, size and weight. The same values define key equality; no placement is stored.",
      "fields": [
        "- font: String {final}",
        "- size: int {final}",
        "- bold: boolean {final}"
      ],
      "methods": [
        "+ GlyphStyle(font: String, size: int, bold: boolean)",
        "+ font(): String",
        "+ size(): int",
        "+ bold(): boolean",
        "+ render(context: Placement): String"
      ]
    },
    {
      "name": "Placement",
      "kind": "public record",
      "source": "flyweight/Placement.java",
      "description": "Extrinsic context: the deliberately bounded A..Z glyph and 0..1000 coordinates for one occurrence.",
      "fields": [
        "- glyph: char {final}",
        "- x: int {final}",
        "- y: int {final}"
      ],
      "methods": [
        "+ Placement(glyph: char, x: int, y: int)",
        "+ glyph(): char",
        "+ x(): int",
        "+ y(): int"
      ]
    },
    {
      "name": "StylePool",
      "kind": "public final class",
      "source": "flyweight/StylePool.java",
      "description": "Flyweight factory/pool: equality-based lookup retains one canonical style per distinct key within this pool.",
      "fields": [
        "- styles: Map<GlyphStyle, GlyphStyle> {final}"
      ],
      "methods": [
        "+ get(font: String, size: int, bold: boolean): GlyphStyle",
        "+ size(): int"
      ]
    },
    {
      "name": "PositionedGlyph",
      "kind": "public record",
      "source": "flyweight/PositionedGlyph.java",
      "description": "Occurrence client: retains shared immutable style and separate immutable placement, forwarding the latter for rendering.",
      "fields": [
        "- style: GlyphStyle {final}",
        "- position: Placement {final}"
      ],
      "methods": [
        "+ PositionedGlyph(style: GlyphStyle, position: Placement)",
        "+ style(): GlyphStyle",
        "+ position(): Placement",
        "+ render(): String"
      ]
    }
  ],
  "relationships": [
    {
      "to": "GlyphStyle",
      "kind": "Association",
      "explanation": "The map retains canonical styles as both keys and values. Lookup equality uses all record components; the map is mutable despite its final field.",
      "multiplicity": "Each pool retains 0..* canonical styles; public construction may also create styles outside every pool.",
      "navigation": "Pool → canonical styles only; styles do not retain a pool.",
      "from": "StylePool"
    },
    {
      "to": "GlyphStyle",
      "kind": "Association",
      "explanation": "Occurrences may retain the same immutable style; sharing is measured with == in the example.",
      "multiplicity": "Each occurrence → 1 style; a style ← 0..* occurrences.",
      "navigation": "Occurrence → style; no stored occurrence collection in the style.",
      "from": "PositionedGlyph"
    },
    {
      "to": "Placement",
      "kind": "Association",
      "explanation": "The occurrence retains a non-null extrinsic context. Immutability permits sharing but no exclusive lifetime is required.",
      "multiplicity": "Each occurrence → 1 placement; a placement may be used by 0..* occurrences.",
      "navigation": "Occurrence → placement; no reverse link.",
      "from": "PositionedGlyph"
    },
    {
      "to": "Placement",
      "kind": "Dependency",
      "explanation": "render receives placement as a parameter, reads it and returns a String. It never stores the most recent context.",
      "multiplicity": "Each render call receives 1 non-null placement; no retained placement cardinality is asserted.",
      "navigation": "Style → placement for the duration of a call only.",
      "from": "GlyphStyle"
    }
  ],
  "notes": [
    "Record fields and accessors are generated from canonical components. Generated equals/hashCode enable value keys; unrelated generated Object operations and demo plumbing are omitted.",
    "Association states retention, not composition ownership. The pool is scoped by its assembler to one document; nothing in the types enforces a globally unique pool or automatic release at document close.",
    "All three key components are immutable scalars/String. The candidate allocated on a lookup hit can be discarded; this is not an allocation-free cache.",
    "The HashMap pool is confined to one thread. Immutable styles may be shared after safe publication, but this does not make concurrent get/size safe.",
    "Coordinates and glyph are extrinsic for this particular text-style model. A raster-glyph cache could instead include glyph in its intrinsic key under a different contract."
  ]
};
