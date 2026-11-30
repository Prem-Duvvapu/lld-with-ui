export default {
  title: 'Polymorphic card copying and one owned mutable leaf',
  summary: 'Two final classes realize Card.copy. TextCard retains a Style; its real copy duplicates that leaf, whereas the separately named shallow counterexample deliberately shares it.',
  classes: [{
    name: 'Card', kind: 'public interface', source: 'prototype/Card.java',
    description: 'Behavioral contract: distinct same-kind result, current values and independent owned mutable state.',
    fields: [], methods: ['+ title(): String', '+ rename(title: String): void', '+ copy(): Card'],
  }, {
    name: 'TextCard', kind: 'public final class', source: 'prototype/TextCard.java',
    description: 'Mutable title and nested Style. Ordinary construction creates a leaf; real copy copies it; the explicit shallow alternative shares it.',
    fields: ['- title: String', '- style: Style {final}'],
    methods: ['+ TextCard(title: String, color: String, borderWidth: int)', '- TextCard(title: String, style: Style)', '+ title(): String', '+ rename(value: String): void', '+ style(): Style', '+ copy(): TextCard', '+ shallowCopy(): TextCard'],
  }, {
    name: 'Style', kind: 'public final class', source: 'prototype/Style.java',
    description: 'Mutable leaf with a nonblank color and border width 0..10. copy preserves values in a new leaf.',
    fields: ['- color: String', '- borderWidth: int'],
    methods: ['+ Style(color: String, borderWidth: int)', '+ color(): String', '+ color(value: String): void', '+ borderWidth(): int', '+ borderWidth(value: int): void', '+ copy(): Style'],
  }, {
    name: 'ScoreCard', kind: 'public final class', source: 'prototype/ScoreCard.java',
    description: 'A second concrete prototype with a mutable title and nonnegative scalar score, no mutable nested part.',
    fields: ['- title: String', '- score: int'],
    methods: ['+ ScoreCard(title: String, score: int)', '+ title(): String', '+ rename(value: String): void', '+ score(): int', '+ increment(): void', '+ copy(): ScoreCard'],
  }, {
    name: 'PrototypeDemo', kind: 'public final class', source: 'prototype/PrototypeDemo.java',
    description: 'The duplicate client uses only Card.copy; main supplies two concrete kinds and shows mutation propagation.',
    fields: [], methods: ['+ duplicate(prototype: Card): Card {static}', '+ main(args: String[]): void {static}', '- print(label: String, card: TextCard): void {static}'],
  }],
  relationships: [{
    from: 'TextCard', to: 'Card', kind: 'Realization',
    explanation: 'TextCard implements the public contract and covariantly returns TextCard from copy. Realization alone does not prove nested independence; style.copy and behavioral tests provide that evidence.',
    multiplicity: 'Each TextCard is one Card implementation; copying makes a new TextCard.',
    navigation: 'Client dispatch through Card → TextCard.copy implementation; hollow triangle points toward Card.',
  }, {
    from: 'ScoreCard', to: 'Card', kind: 'Realization',
    explanation: 'ScoreCard implements the same contract with scalar score state. Its copy constructs a fresh ScoreCard with the current score.',
    multiplicity: 'Each ScoreCard is one Card implementation; copying makes a new ScoreCard.',
    navigation: 'Client dispatch through Card → ScoreCard.copy implementation; hollow triangle points toward Card.',
  }, {
    from: 'TextCard', to: 'Style', kind: 'Association',
    explanation: 'The final style field retains one mutable leaf and style() exposes a borrowed reference. copy duplicates it, but shallowCopy shares it, so an exclusive composition diamond would misrepresent the whole displayed API.',
    multiplicity: 'Every TextCard → exactly 1 Style; a Style may be referenced by multiple cards through shallowCopy and by external editing aliases.',
    navigation: 'TextCard → Style; Style has no Card back-reference or arbitrary graph edge.',
  }, {
    from: 'PrototypeDemo', to: 'Card', kind: 'Dependency',
    explanation: 'duplicate accepts a Card parameter and returns prototype.copy; no retained field or concrete construction switch appears in this operation.',
    multiplicity: 'Each duplicate call uses one prototype and returns one new Card under the contract.',
    navigation: 'PrototypeDemo.duplicate → Card.copy; no client reference is retained by Card.',
  }],
  notes: [
    'This source-curated model includes the prototype types and common duplicate client. It omits JDK String/Math boxes and implicit no-argument Demo construction. main also directly uses concrete types to demonstrate the trace; duplicate is the bounded polymorphic client.',
    'Association and realization are structural relationships, not a sequence trace or evidence that the compiler enforces copy semantics. The complete transcript includes all members and relationships even under connector selection.',
    'Style ownership is independent on the promised copy path. Borrowed style aliases remain possible within one root; the shallow counterexample deliberately shares a leaf across roots.',
    'There are no cycles, database identifiers or external resource fields in these declarations. A new object identity and value-preserving copy do not imply arbitrary graph cloning, automatic domain-ID regeneration or JVM destruction.',
  ],
};
