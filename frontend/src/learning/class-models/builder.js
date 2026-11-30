export default {
  title: 'Mutable draft and valid export product',
  summary: 'A concrete Builder accumulates options and depends on ExportPlan construction. Products retain values and independent column membership; they retain no builder reference.',
  classes: [{
    name: 'ExportPlan', kind: 'public final class', source: 'builder/ExportPlan.java',
    description: 'Immutable configuration value. Both direct callers and build pass through the same validating constructor.',
    fields: ['- filename: String {final}', '- chunkRows: int {final}', '- gzip: boolean {final}', '- columns: List<String> {final}'],
    methods: ['+ ExportPlan(filename: String, chunkRows: int, gzip: boolean, columns: List<String>)', '+ filename(): String', '+ chunkRows(): int', '+ gzip(): boolean', '+ columns(): List<String>', '+ builder(): Builder {static}', '- requireChunkRows(rows: int): void {static}', '- requireColumn(column: String): void {static}'],
  }, {
    name: 'ExportPlan.Builder', kind: 'public static final class', source: 'builder/ExportPlan.java',
    description: 'Reusable mutable draft with 100-row and uncompressed defaults. No automatic reset and no synchronization.',
    fields: ['- filename: String', '- chunkRows: int = 100', '- gzip: boolean', '- columns: List<String> {final}'],
    methods: ['- Builder()', '+ filename(value: String): Builder', '+ gzip(value: boolean): Builder', '+ chunkRows(value: int): Builder', '+ addColumn(value: String): Builder', '+ build(): ExportPlan'],
  }],
  relationships: [{
    from: 'ExportPlan.Builder', to: 'ExportPlan', kind: 'Dependency',
    explanation: 'build invokes the validating product constructor and returns a new ExportPlan; it stores no product field. The constructor copies draft column membership.',
    multiplicity: 'One builder may construct 0..* distinct products across calls. No product is returned from a rejected build.',
    navigation: 'Builder → ExportPlan during construction; no persistent builder/product back-reference.',
  }, {
    from: 'ExportPlan', to: 'ExportPlan.Builder', kind: 'Dependency',
    explanation: 'The static builder entry point invokes the private nested Builder constructor and returns a fresh draft. Nesting enables private access but is not a domain ownership diamond.',
    multiplicity: 'Each builder() call returns one new draft; existing products do not retain it.',
    navigation: 'ExportPlan.builder() → Builder creation only.',
  }],
  notes: [
    'JDK list/string declarations and the demo client are omitted as boxes. Every displayed field/method comes from the canonical source; this is a curated source view rather than a heap or call-sequence diagram.',
    'The two dependencies describe construction in opposite entry paths, not recursive building or retained associations. Select either connector to inspect its direction; the complete transcript retains both.',
    'The product has no setters and copies list membership; the mutable builder’s final list field does not prevent appending columns. Strings may be shared safely because their values are immutable.',
    'No abstract builder interface, Director, composition diamond or product lifecycle deletion is claimed by a static nested class declaration.',
  ],
};
