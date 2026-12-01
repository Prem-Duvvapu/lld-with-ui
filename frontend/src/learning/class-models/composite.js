export default {
  title: 'One work protocol for leaves and recursive groups',
  summary: 'Task is a leaf; TaskGroup retains WorkItem children and recursively delegates minutes and outline. Repeated references are permitted, so the retained graph is acyclic but need not be an exclusively owned tree.',
  classes: [{
    name: 'WorkItem', kind: 'public sealed interface', source: 'composite/WorkItem.java',
    description: 'Component protocol. Only Task and TaskGroup are permitted implementations in this bounded example.',
    fields: [], methods: ['+ minutes(): int {abstract}', '+ outline(): String {abstract}'],
  }, {
    name: 'Task', kind: 'public final class', source: 'composite/Task.java',
    description: 'Immutable leaf with a preserved nonblank name and nonnegative whole-minute duration. It has no child operations.',
    fields: ['- name: String {final}', '- duration: int {final}'],
    methods: ['+ Task(name: String, duration: int)', '+ minutes(): int', '+ outline(): String'],
  }, {
    name: 'TaskGroup', kind: 'public final class', source: 'composite/TaskGroup.java',
    description: 'Single-thread-confined composite. add checks reachability before insertion; queries delegate recursively and count every occurrence.',
    fields: ['- name: String {final}', '- children: List<WorkItem> {final}'],
    methods: ['+ TaskGroup(name: String)', '+ add(child: WorkItem): TaskGroup', '+ children(): List<WorkItem>', '+ minutes(): int', '+ outline(): String', '- reaches(node: WorkItem, target: TaskGroup, visited: Set<TaskGroup>): boolean {static}'],
  }],
  relationships: [{
    from: 'Task', to: 'WorkItem', kind: 'Realization',
    explanation: 'Task implements the common minutes and outline operations without containing children.',
    multiplicity: 'Each Task instance provides the same two operations; the interface imposes no parent cardinality.',
    navigation: 'Realization points to WorkItem, not to a parent object.',
  }, {
    from: 'TaskGroup', to: 'WorkItem', kind: 'Realization',
    explanation: 'TaskGroup implements the same operations, calculating its answer by calling each child through WorkItem.',
    multiplicity: 'An empty group is valid and its minutes result is zero.',
    navigation: 'The realization triangle points to the component protocol.',
  }, {
    from: 'TaskGroup', to: 'WorkItem', kind: 'Association',
    explanation: 'The children list retains ordered component references. Those components can themselves be groups. Duplicate positions and multiple parents may refer to the same node; no exclusive lifecycle ownership is claimed.',
    multiplicity: 'One group → 0..* child positions; one component ← 0..* group positions. Self and ancestor cycles reject before insertion.',
    navigation: 'TaskGroup → WorkItem through children; no child-to-parent field. The plain line has no implied reverse navigation.',
  }],
  notes: [
    'Composite is the recursive pattern name; UML Composition is a separate ownership claim. Shared nodes and repeated membership make a filled ownership diamond misleading here.',
    'The same TaskGroup/WorkItem endpoints have two different connectors: realization describes implements; association describes retained children. Selecting either preserves the full text alternative.',
    'The sealed interface deliberately closes the implementation set so the cycle guard can inspect every possible group. Supporting arbitrary third-party composites would require a new traversal contract or another graph policy.',
    'A final list field is still mutable. children() returns an unmodifiable membership snapshot, but all snapshots retain the same child objects. Mutating a shared TaskGroup changes later recursive results.',
    'JDK types and CompositeDemo are omitted. The recorded indented outline shows occurrences in a particular graph; these boxes show source declarations, not live objects or JVM execution.',
    'Queries use checked int addition and recursion. No caching, unique-task accounting, stack-depth bound, concurrent editing guarantee, parent ownership, deletion or garbage-collection timing is implied.',
  ],
};
