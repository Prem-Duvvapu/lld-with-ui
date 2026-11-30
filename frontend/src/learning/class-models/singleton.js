export default {
  title: 'Shared identity and caller-chosen lifetime',
  summary: 'The static accessor returns one class-associated object; PrintDesk receives a policy through its constructor. Ordinary configured policies remain an alternative.',
  classes: [{
    name: 'PrintFees', kind: 'public interface', source: 'singleton/PrintFees.java',
    description: 'A calculation contract used by PrintDesk. No lifecycle or Singleton guarantee is imposed on every implementation.',
    fields: [], methods: ['+ feeCents(pages: int): int'],
  }, {
    name: 'SharedPrintFees', kind: 'public final class', source: 'singleton/SharedPrintFees.java',
    description: 'A private constructor and eagerly initialized static field supply a single object through ordinary calls for this loaded class.',
    fields: ['- INSTANCE: SharedPrintFees {static, final}'],
    methods: ['- SharedPrintFees()', '+ instance(): SharedPrintFees {static}', '+ feeCents(pages: int): int'],
  }, {
    name: 'ConfiguredPrintFees', kind: 'public final class', source: 'singleton/ConfiguredPrintFees.java',
    description: 'Ordinary immutable policy whose configuration and lifetime are chosen by the composing caller.',
    fields: ['- maxPages: int {final}', '- centsPerPage: int {final}'],
    methods: ['+ ConfiguredPrintFees(maxPages: int, centsPerPage: int)', '+ feeCents(pages: int): int'],
  }, {
    name: 'PrintDesk', kind: 'public final class', source: 'singleton/PrintDesk.java',
    description: 'Retains one injected policy. The explicit identity probe is teaching instrumentation; production callers usually need only quoteCents.',
    fields: ['- fees: PrintFees {final}'],
    methods: ['+ PrintDesk(fees: PrintFees)', '+ quoteCents(pages: int): int', '+ sharesPolicyWith(other: PrintDesk): boolean'],
  }],
  relationships: [{
    from: 'SharedPrintFees', to: 'PrintFees', kind: 'Realization',
    explanation: 'SharedPrintFees implements the feeCents contract. This realization arrow does not itself express Singleton identity or prove thread safety.',
  }, {
    from: 'ConfiguredPrintFees', to: 'PrintFees', kind: 'Realization',
    explanation: 'A public ordinary constructor supplies another implementation of the same calculation boundary.',
  }, {
    from: 'PrintDesk', to: 'PrintFees', kind: 'Association',
    explanation: 'The final fees field retains the non-null policy supplied by the caller, without locating a global instance.',
    multiplicity: 'Each PrintDesk → exactly 1 PrintFees; a policy ← 0..* desks.',
    navigation: 'PrintDesk → PrintFees; no desk collection or reverse reference is stored.',
  }],
  notes: [
    'The private static final INSTANCE member and static instance operation carry the Singleton construction/access evidence. A static field is not a separate box, object snapshot or composition diamond.',
    'The bound is one instance via ordinary construction/access for this loaded SharedPrintFees class, not one per machine, process fleet, Spring container or all class loaders. Deliberate reflective access is outside this private-constructor restriction.',
    'Both implementations are immutable and calculate using local parameters; this example stores no request or shared counter. Safe class initialization alone would not protect later mutable state.',
    'PrintDesk need not know either concrete policy. SingletonDemo is the composition root and is omitted as a box; it chooses whether to share or create ordinary policies.',
  ],
};
