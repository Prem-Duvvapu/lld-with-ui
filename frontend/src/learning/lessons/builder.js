import classModel from '../class-models/builder';
import planSource from '../examples/builder/ExportPlan.java?raw';
import demoSource from '../examples/builder/BuilderDemo.java?raw';
import output from '../examples/builder-output.txt?raw';
import snapshots from '../examples/builder-snapshots.json';

export default {
  id: 'builder',
  classModel,
  summary: 'Separate a mutable configuration draft from a valid product. Build an export plan incrementally, put validation at explicit boundaries, and reuse the builder without changing earlier products. Then inspect the real CacheBuilder composition path.',
  prerequisites: 'Constructors and Encapsulation. A constructor establishes valid state; private fields protect it. List membership, fluent return-this methods and defensive copying are explained here.',
  objectives: [
    'Choose between a direct constructor and incremental configuration from the caller’s actual needs.',
    'Trace local setter checks, completed-product validation and recovery after rejection.',
    'Specify product ownership, builder reuse and threading separately from fluent syntax.',
  ],
  problem: 'An export screen collects a filename, optional gzip compression, a chunk size and selected column names over several interactions. Defaults are 100 rows and no compression; at least one column is required. A compressed plan requires a filename ending in .gz. The screen may temporarily contain an incomplete or inconsistent draft, but the export consumer must receive only valid plans. Later edits must never rewrite a plan already handed to a consumer. This example describes configuration only: it writes no files and runs no export.',
  explanation: [
    { title: 'Start with the constructor alternative', text: 'When all inputs are known together, new ExportPlan with filename, chunkRows, gzip and columns is enough. The first demo line constructs plain.csv with one id column. Four arguments do not automatically justify another type. A builder becomes useful when named options and incremental assembly match the caller’s workflow. Setters on the product would let consumers observe half-configured state. Keeping that draft in a separate Builder gives the finished ExportPlan a different contract. This lesson uses a concrete nested builder; an abstract Builder interface or Director coordinating fixed recipes would add no needed variation here.' },
    { title: 'Identify the roles and the call trace', text: 'BuilderDemo is the client. ExportPlan.Builder is the mutable configuration object; ExportPlan is the product. builder() makes a fresh draft, gzip(true) and addColumn("id") modify that same draft, and return this permits chaining. build() calls the product constructor with the accumulated values. The constructor is the single authority for all product invariants, including direct callers. Chaining is convenient syntax: a chain returning one mutable object is not, by itself, evidence that valid products are being built. The exported plan is a value, not the builder itself or an active export job.' },
    { title: 'Validate a local value before changing it', text: 'chunkRows must be in 1..1000 and a column must be nonblank. These conditions need no other draft field, so the setters reject before assignment or insertion. A rejected chunkRows(0) retains the previous 50. The constructor repeats the same private validation helpers because direct construction must also be safe. In contrast, filename and gzip may be supplied in either order. filename(null) is allowed in the draft; it cannot become a product. API contracts must state which calls can fail and whether failure preserves state. No exception handling here silently normalizes invalid rows.' },
    { title: 'Validate the completed configuration at build', text: 'The constructor checks filename first, then rows, then the gzip/extension relation, then nonempty columns and their entries. With no filename, build rejects with "filename is required". After setting audit.csv, the same draft reaches the gzip relation and rejects with "gzip requires a .gz filename". Repairing it to audit.csv.gz succeeds. These are distinct failures; missing required fields and cross-field compatibility cannot be proved by fluent return types. Neither rejection returns a partial product or clears the draft. A staged builder can encode some required steps in types, at a cost in API size; it would still need value and relationship validation.' },
    { title: 'Own a snapshot rather than the draft list', text: 'The constructor validates column entries, then List.copyOf captures membership in an unmodifiable list. Builder keeps its own mutable ArrayList. Strings are immutable, so sharing the string values is safe; copying membership is sufficient for this particular product. If columns later became mutable column objects, an unmodifiable list alone would not isolate their internal state. All product fields are private final, there are no product setters, and columns() cannot edit membership. final alone would not have stopped a retained mutable list from changing. Construction copies caller-supplied lists too, so the direct path has the same protection.' },
    { title: 'Make reuse a documented policy', text: 'This builder is reusable and never resets. Every successful build returns a distinct ExportPlan using the current draft. The first product keeps 100 rows and id; later chunkRows(50).addColumn("total") produces another plan with 50 rows and two columns. A third build without edits still returns a distinct product with equivalent values. Accumulated columns remain in the draft, so a caller wanting a clean configuration should call builder() again. Other libraries can deliberately choose single-use or reset-on-build builders. Do not infer one policy from the pattern name. The JDK HttpRequest.Builder documents another reusable builder API; read its contract independently.' },
    { title: 'Know the costs and limits', text: 'A second type adds code, mutable draft state and a lifecycle to explain. The public constructor remains simpler for small fixed inputs. This draft is confined to one thread: no locks protect setter/build interleavings, and product immutability does not make shared builder access safe. Building has no I/O, registration, payment or resource-allocation side effect to roll back. A factory generally chooses which implementation to create; a builder here gathers configuration for construction. A factory may itself return a builder, and build may compose several implementations, as CacheBuilder does. These roles can cooperate without becoming synonyms.' },
  ],
  visual: {
    title: 'From incomplete draft to independent plans',
    summary: 'Recorded Java results · columnCount is a number and firstColumn is a scalar value · no file is written',
    snapshots,
  },
  code: [
    { filename: 'builder/ExportPlan.java', source: planSource },
    { filename: 'builder/BuilderDemo.java', source: demoSource },
  ],
  output,
  run: 'javac --release 17 -d out builder/ExportPlan.java builder/BuilderDemo.java\njava -cp out com.lld.learning.examples.builder.BuilderDemo',
  quiz: {
    prompt: 'A fresh builder sets filename("x.gz"), adds column "sku", enables gzip and builds p. It then disables gzip, attempts chunkRows(1001), catches the exception, and builds q. Which values do p and q keep?',
    options: [
      { id: 'snapshots', text: 'p: gzip true, rows 100. q: gzip false, rows 100. Both builds succeed', correct: true, feedback: 'Correct. The first product owns its snapshot. gzip(false) changes only the draft, a .gz name is allowed without compression, and the rejected local row setter leaves the default 100 in place.' },
      { id: 'alias', text: 'Both products have gzip false because they share the builder', feedback: 'build returns a new ExportPlan and copies values/list membership. The first product retains gzip true even though the draft later changes.' },
      { id: 'bad-rows', text: 'q has 1001 rows because validation only happens during build', feedback: 'chunkRows validates before assignment, so 1001 is never stored. The constructor also validates direct calls; the second build sees the unchanged 100.' },
      { id: 'reverse-rule', text: 'q is rejected because a .gz filename requires gzip true', feedback: 'The implication is only gzip true → .gz suffix. The contract does not forbid a .gz suffix when gzip is false. Reversing an implication invents a requirement.' },
    ],
  },
  exercise: 'Design a PrintJob value and builder for a library desk, independently of the export example. Required documentName is nonblank; copies defaults to 1 and accepts 1..20. Color defaults to false. Stapling defaults to false and is allowed only for at most 10 copies. A list of selected positive page numbers must be nonempty at build; preserve insertion order and duplicates. Validate copies and each page before changing the draft, but defer documentName and the copies/stapling relation until build. Reuse keeps the draft, and every product has immutable independent page membership. Also provide a direct constructor under the same contract. No printer is invoked.',
  rubric: [
    'Separate draft from product and document defaults, validation timing, reuse and single-thread confinement. Explain when the constructor is the better call site.',
    'Independently test copies 1 and 20, rejection of 0 and 21, and page 1 versus 0/negative values. Rejected setters must leave earlier valid state unchanged.',
    'Test stapling at 10 versus 11 copies, both setter orders, a failed build and successful repair. No partial product escapes.',
    'Build a job, change copies and append a page, then build another. Check the first job, returned page-list mutation rejection, and constructor-input list mutation. Repeated builds retain values but return different products.',
    'Preserve duplicate pages and order; do not quietly sort, deduplicate, reset, or send anything to a printer. Explain what must change if page entries become mutable objects.',
  ],
  pitfalls: [
    'Fluent setters are syntax. Check what build constructs, who validates, and whether the result shares mutable draft state.',
    'A builder may be temporarily incomplete. Product construction must still enforce required and related values, including for a direct constructor.',
    'List.copyOf protects membership, not the mutable internals of arbitrary elements. It suffices here because column entries are immutable strings.',
    'Reusing this draft accumulates columns. It does not imply reset, deduplication, idempotent side effects or thread safety.',
    'The browser displays recorded Java state; pressing a step does not execute a JVM. Cache construction and export configuration have different validation and ownership contracts.',
  ],
  module: {
    path: '/cachelibrary', title: 'Inspect real cache construction',
    text: 'CacheLibraryService.configure uses CacheBuilder to select size, eviction policy, TTL, shards and optional statistics. build constructs a ShardedCache and optionally returns a StatsDecorator through Cache<K,V>. The focused lesson test checks the real builder and service separately from ExportPlan: invalid maximumSize/shardCount setters reject; a one-shard LRU cache evicts the expected key; withStats records hits, misses and eviction; a second build starts empty with independent counters; adding a listener later does not modify an earlier listener list. Service reconfiguration replaces the live cache with a fresh configured instance. These caches are mutable runtime products, unlike immutable ExportPlan. The source copies the listener list but still shares the listener callback objects: it does not promise arbitrary deep copies. TTL arithmetic, all policies, concurrency and HTTP behavior belong to existing cache suites, not this lesson’s bounded evidence.',
    sources: [
      'backend/src/main/java/com/lld/cachelibrary/builder/CacheBuilder.java',
      'backend/src/main/java/com/lld/cachelibrary/service/CacheLibraryService.java',
      'backend/src/main/java/com/lld/cachelibrary/cache/Cache.java',
      'backend/src/main/java/com/lld/cachelibrary/cache/StatsDecorator.java',
      'backend/src/test/java/com/lld/learning/BuilderLessonExampleTest.java',
    ],
  },
  summaryPoints: [
    'A builder separates incremental configuration from the construction boundary; a direct constructor remains a useful simpler alternative.',
    'Validate local inputs before mutation and complete-product relationships before returning a product.',
    'State snapshot depth, reuse and threading explicitly; they do not follow automatically from the Builder name.',
  ],
  references: [
    { title: 'Oracle Java 17 API: HttpRequest.Builder lifecycle and build', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html' },
    { title: 'Oracle Java 17 API: List.copyOf and unmodifiable lists', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)' },
  ],
};
