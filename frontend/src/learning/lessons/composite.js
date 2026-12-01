import classModel from '../class-models/composite';
import component from '../examples/composite/WorkItem.java?raw';
import leaf from '../examples/composite/Task.java?raw';
import group from '../examples/composite/TaskGroup.java?raw';
import demo from '../examples/composite/CompositeDemo.java?raw';
import output from '../examples/composite-output.txt?raw';
import snapshots from '../examples/composite-snapshots.json';

export default {
  id: 'composite', classModel,
  summary: 'Treat a task and a nested task group through one query protocol. Trace recursive totals and indented outlines, then make shared references, occurrence counting and cycle rejection explicit.',
  prerequisites: 'Interfaces and Composition: a component protocol and retained child references. Polymorphic dispatch, recursion, sealed implementations and identity-based cycle detection are explained locally; this graph permits sharing rather than exclusive lifecycle ownership.',
  objectives: [
    'Recognize a genuinely recursive part/whole problem and start with ordinary arithmetic when the structure is flat.',
    'Trace Component, Leaf, Composite and Client roles without putting unsupported child operations on leaves.',
    'Specify aliasing, empty groups, failure, cycles and ownership separately from the pattern name.',
  ],
  problem: 'A lesson planner initially adds 20 reading minutes and 10 quiz minutes. Addition is enough. Later a lesson contains reading plus a Practice group containing coding and review; a course may contain lessons and further groups. The planner needs one total and a readable outline at any level. Repeating the same Practice object deliberately schedules that work twice; edits to the shared group should affect both occurrences. A group must never become its own descendant. This is an estimate, with no timers, booking or task execution.',
  explanation: [
    { title: 'Start with the plain solution', text: 'For the original fixed 20 + 10, two numbers and addition satisfy the requirement. A flat list of Task objects also needs only a loop. Composite becomes useful when nesting is part of the domain and clients should ask the same question of a single item or an entire subgroup. A special list-of-lists for each depth forces consumers to know the shape; recursive delegation lets the structure own that work. Do not add recursive types merely to decorate a flat data table.' },
    { title: 'Give leaves and groups one useful protocol', text: 'WorkItem is Component: minutes() returns a nonnegative int or throws on aggregate overflow, and outline() returns readable text. Task is Leaf and returns its own duration. TaskGroup is Composite and retains List<WorkItem>, so a child can be a Task or another TaskGroup. CompositeDemo is Client. A WorkItem variable can refer to either implementation; dynamic dispatch chooses its method body. Only groups expose add and children. This safer child-management API avoids meaningless leaf.add operations or a default method that always throws. Common query behavior does not require identical construction and editing APIs.' },
    { title: 'Trace the recursive calls', text: 'Lesson.minutes starts at zero, calls Read.minutes for 20, then Practice.minutes. Practice calls Code for 30 and review for 10, returns 40, and Lesson returns 60. Each group has the same loop; no client switch examines leaf versus group to compute totals. An empty group returns the additive identity zero. outline similarly delegates to every child, prefixing two spaces to each child line. The review name deliberately contains two leading and two trailing spaces; the recorded outline retains them in addition to structural indentation. The browser shows recorded scalar strings and totals, not a Java interpreter or an expandable live heap.' },
    { title: 'Choose occurrence semantics before sharing', text: 'Adding the same Practice reference twice creates two positions pointing to one group. Lesson now totals 20 + 40 + 40 = 100. This retained structure is a directed acyclic graph (DAG); its outline unfolds it into a tree of occurrences. Adding a five-minute Discuss task to the one Practice changes both paths, giving 20 + 45 + 45 = 110. Totals deliberately do not use a visited set to deduplicate objects. Unique-task accounting would be a different operation with an explicit identity policy. A snapshot of children() copies membership into an unmodifiable list but shares each child object. It is neither a detached graph nor exclusive parent ownership.' },
    { title: 'Reject cycles before modifying the graph', text: 'When Practice.add(Lesson) is proposed, reaches walks from the proposed child Lesson toward the destination Practice. Finding the destination would close a cycle, so add throws before insertion. The same rule rejects group.add(group) and longer ancestor paths. An identity-based visited set bounds repeated traversal through a shared group during this check; it does not turn evaluation into unique-node accounting. A rejected edit preserves child membership and later totals. WorkItem is sealed to Task and TaskGroup, and both are final, so the guard can inspect every composite implementation. An open interface with opaque third-party child graphs would need a traversal protocol or a different invariant; sealing is a deliberate example boundary, not a requirement of Composite.' },
    { title: 'Separate structural validity from query limits', text: 'Names must be nonblank but are never stripped; leaves accept zero and all positive int durations. add rejects null and cyclic links. Aggregate capacity is checked when minutes is queried with Math.addExact: MAX_VALUE plus one throws ArithmeticException rather than silently returning a negative estimate. The two children remain present, and outline still works. There is no cached partial total to corrupt. Acyclic does not mean shallow: very deep graphs can exhaust the Java stack, and many shared paths can make occurrence traversal expensive. No maximum depth, memoization or production-scale traversal budget is implemented.' },
    { title: 'Compare composition, inheritance and Decorator', text: 'TaskGroup composes object references and can change which children it holds. Both concrete types use interface inheritance to share a protocol; no subclass inherits a base total field or copies another implementation’s algorithm. An inheritance-only subclass for every fixed nesting arrangement would not represent runtime membership well. Composite combines zero or more children with a recursive whole/part meaning. Decorator usually wraps one component through the same contract to add behavior to that one result; a group is not a surcharge wrapper simply because both use delegation. Adapter changes a presented interface, while this client-facing query contract stays WorkItem at every level.' },
    { title: 'Use the structure only when its costs pay off', text: 'Composite fits recursive menus, expression structures or work breakdowns when leaves and wholes have useful shared operations. Avoid it for flat data, incompatible leaf/group semantics, or domains that require unique-parent ownership unless you enforce that ownership separately. Every new common operation touches both implementations. This mutable example is confined to one thread: concurrent add and query can race, and simultaneous cycle checks are not atomic. A lock design, immutable rebuilding or another concurrency policy must protect the whole relevant graph. No deletion, task cancellation or JVM object destruction is implied by removing a reference; this API does not provide removal at all.' },
  ],
  visual: {
    title: 'Read the tree of work occurrences',
    summary: 'Recorded Java results · outline indentation is significant · shared object identity is a boolean, not an address · no tasks run in the browser',
    snapshots,
  },
  code: [
    { filename: 'composite/WorkItem.java', source: component },
    { filename: 'composite/Task.java', source: leaf },
    { filename: 'composite/TaskGroup.java', source: group },
    { filename: 'composite/CompositeDemo.java', source: demo },
  ],
  output,
  run: 'javac --release 17 -d out composite/WorkItem.java composite/Task.java composite/TaskGroup.java composite/CompositeDemo.java\njava -cp out com.lld.learning.examples.composite.CompositeDemo',
  quiz: {
    prompt: 'A group g contains a 7-minute task. Root contains the same g twice. After taking root.children() into saved, add a 3-minute task to g. Then try g.add(root) and catch the rejection. What do root.minutes(), saved.size(), and saved.get(0).minutes() return?',
    options: [
      { id: 'occurrences', text: '20, 2, and 10; the rejected cycle changes nothing', correct: true, feedback: 'Correct. Both root positions still refer to g, now totaling 10. saved freezes the two positions but shares g. The proposed back-edge is rejected before insertion.' },
      { id: 'unique', text: '10, 2, and 10 because groups are counted only once', feedback: 'The visited set belongs to cycle detection only. minutes sums each child position, so two paths to the same 10-minute group contribute 20.' },
      { id: 'snapshot', text: '20, 2, and 7 because saved is a deep snapshot', feedback: 'List.copyOf freezes membership, not the internal state of child objects. saved.get(0) is the same g and observes its added task, giving 10.' },
      { id: 'partial', text: 'The next total loops forever because add inserts before checking', feedback: 'The reachability check runs before children.add. g already being reachable from root makes g.add(root) reject without adding the edge; totals still terminate.' },
    ],
  },
  exercise: 'Model a nested shipment estimate independently of the task planner. ShipmentPart exposes weightGrams() and manifest(). Parcel is an immutable nonnegative whole-gram leaf; Crate retains ordered ShipmentPart children, with an empty crate weighing zero and no packaging overhead. Unlike the lesson, require a strict tree: the same part cannot occupy two positions or have two parents. Reject null children, duplicates, reparenting and any cycle before mutation. Keep ownership metadata private and do not expose a mutable child list. State the single-thread constraint, checked-int overflow behavior and what counts as identity. No shipping, persistence or resource destruction occurs.',
  rubric: [
    'Start with a plain sum for a fixed shipment; justify recursion only for nested crates. Trace a parcel and nested crate through the same query protocol, keeping add off the leaf interface.',
    'Test zero, positive and MAX_VALUE parcel weights, negative rejection, empty crate zero, and independent nested expected totals/manifests with preserved label whitespace.',
    'Reject self-link, indirect ancestor link, the same parcel twice, and the same crate/parcel under two parents. Check membership, ownership and valid later queries after every rejection; equality of names is not object identity.',
    'Explain why strict single ownership differs from the lesson’s permitted DAG. If removal is added, release ownership atomically and define whether reparenting becomes legal; do not claim garbage collection or shipment cancellation.',
    'Verify returned child-list mutation fails, MAX_VALUE plus one throws without structural changes, and changing a nested crate is reflected in its one parent. State recursion-depth and concurrency limits explicitly.',
  ],
  pitfalls: [
    'The Composite pattern does not automatically impose UML composition, exclusive parents, copying or deletion. Our association retains shared objects.',
    'A visited set for cycle detection must not silently change the documented occurrence-based total into unique-object accounting.',
    'Unmodifiable list membership does not make shared mutable TaskGroup objects immutable or thread-safe.',
    'Uniform queries do not require adding meaningless group-edit operations to every leaf.',
    'The feature-flag description renders every configured node; short-circuit evaluation may visit fewer nodes. The text is a rule description, not an execution trace.',
    'Recorded scalar fields and class-model connectors explain verified Java behavior; illustration buttons do not execute Java or test concurrent mutation.',
  ],
  module: {
    path: '/featureflag', title: 'Inspect the real condition tree',
    text: 'FeatureFlagController.updateRules sends RuleNodeDto to ConditionTreeBuilder.build, which builds Condition leaves and nested AndCondition, OrCondition and NotCondition. FeatureFlagService evaluates a captured root through Condition.evaluate and calls describe for a complete rule explanation. The lesson’s focused Java test invokes this real controller/service path with country and attribute leaves, nested AND/OR/NOT, valid and rejected updates, and confirms a previously retained root still behaves after replacement. It also checks real AND/OR short-circuiting and complete descriptions with instrumented child Conditions. The production classes copy child-list membership at construction and replace the root rather than editing the lesson’s mutable TaskGroup graph. Condition is an open interface: built-in immutability and safe construction do not prove arbitrary custom implementations are immutable, acyclic or thread-safe. The task example’s cycle guard, sealed implementation set, additive totals and empty-group policy are not claims about feature flags. This is bounded Composite evidence, not an audit of all targeting, HTTP, concurrency or DTO-depth behavior.',
    sources: [
      'backend/src/main/java/com/lld/featureflag/condition/Condition.java',
      'backend/src/main/java/com/lld/featureflag/condition/AndCondition.java',
      'backend/src/main/java/com/lld/featureflag/condition/OrCondition.java',
      'backend/src/main/java/com/lld/featureflag/condition/NotCondition.java',
      'backend/src/main/java/com/lld/featureflag/condition/ConditionTreeBuilder.java',
      'backend/src/main/java/com/lld/featureflag/controller/FeatureFlagController.java',
      'backend/src/main/java/com/lld/featureflag/service/FeatureFlagService.java',
      'backend/src/test/java/com/lld/learning/CompositeLessonExampleTest.java',
    ],
  },
  summaryPoints: [
    'A recursive whole and its leaves can share useful queries while keeping child management specific to composites.',
    'State whether repeated references count as repeated occurrences, whether edits remain live, and how cycles reject before mutation.',
    'The pattern name proves neither exclusive ownership nor thread safety; check arithmetic, traversal and implementation boundaries separately.',
  ],
  references: [
    { title: 'Java 17 language guide: sealed classes and interfaces', url: 'https://docs.oracle.com/en/java/javase/17/language/sealed-classes-and-interfaces.html' },
    { title: 'Oracle Java 17 API: List.copyOf membership contract', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)' },
    { title: 'Oracle Java 17 API: Math.addExact checked integer addition', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Math.html#addExact(int,int)' },
  ],
};
