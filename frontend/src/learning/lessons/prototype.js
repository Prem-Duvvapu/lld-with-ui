import classModel from '../class-models/prototype';
import cardSource from '../examples/prototype/Card.java?raw';
import styleSource from '../examples/prototype/Style.java?raw';
import textSource from '../examples/prototype/TextCard.java?raw';
import scoreSource from '../examples/prototype/ScoreCard.java?raw';
import demoSource from '../examples/prototype/PrototypeDemo.java?raw';
import output from '../examples/prototype-output.txt?raw';
import snapshots from '../examples/prototype-snapshots.json';

export default {
  id: 'prototype',
  classModel,
  summary: 'Copy a configured object through a polymorphic contract. Distinguish an alias, a new outer object sharing mutable parts, and a copy with independent owned state. Make depth, identity and unsupported graph shapes explicit.',
  prerequisites: 'Composition and Constructors. A card manages nested state and constructors establish initial values. The small Card interface introduces copy dispatch locally; no knowledge of Object.clone is required.',
  objectives: [
    'Explain how a client copies through Card without knowing which concrete constructor to call.',
    'Predict mutation propagation for aliases, shallow outer copies and independent owned parts.',
    'Specify copy depth, shared immutable values, identity, resources and cycle limits before implementing copy.',
  ],
  problem: 'A notice editor duplicates an already configured card so a user can edit the duplicate. Cards may be styled text or a score display. The editor should ask the object for a copy without switching on concrete types, rebuilding every setting itself, or accidentally changing the source’s style. A new variable is insufficient: it can still name the same card. A new card is also insufficient if both cards retain one mutable Style. The contract must say exactly what independence means.',
  explanation: [
    { title: 'Begin with explicit construction when it is enough', text: 'For one known TextCard, calling its constructor with a title, color and border width is straightforward. A copy constructor or static copyOf function can also be clear for a known type. The difficulty appears when the editor holds only Card references and should preserve each object’s concrete kind and current settings. Repeating instanceof tests plus constructors in every caller spreads knowledge of every implementation. Prototype puts that copy operation on the objects behind a common contract. There is no requirement for a registry, serialization framework, Cloneable, or a performance advantage to justify this small example.' },
    { title: 'Identify prototype, concrete roles and client', text: 'Card is the prototype contract. Its documentation requires a distinct result of the same concrete class, with current values and independent owned mutable state. TextCard and ScoreCard implement it; PrototypeDemo.duplicate accepts Card and invokes copy without a concrete-type switch. Dynamic dispatch selects TextCard.copy or ScoreCard.copy. The concrete methods use covariant return types: TextCard.copy returns TextCard while a call through Card is statically a Card result. Constructors still perform the actual creation inside each implementation. The pattern moves the knowledge of construction to the type that owns the data; it does not eliminate construction or guarantee a semantic contract merely by declaring a method.' },
    { title: 'Assignment gives an alias, not a copy', text: 'alias = original assigns the same reference value to another variable. alias == original is true. Calling alias.rename changes the title observed through original because only one root object exists. A title is a String value: rename assigns a different immutable string to that card’s title field. No string is edited in place. Root identity and equal field values are different questions. These examples do not override equals, so Object identity equality remains in effect even when two separate cards start with matching values.' },
    { title: 'A new root can still share its mutable leaf', text: 'TextCard.shallowCopy is an intentionally separate counterexample, outside Card.copy. It constructs a new TextCard but passes the existing Style reference. Renaming original therefore does not rename shallow; each root has its own title field. Changing original.style().color to red does affect shallow, because both style fields name the same mutable Style. A final style field prevents replacing that reference, not mutating the object behind it. style() deliberately returns a borrowed mutable part for editing; retaining that part creates an alias. The shallow counterexample breaks exclusive-part independence and must never replace the promised copy implementation.' },
    { title: 'Copy the owned mutable closure, share safe values', text: 'TextCard.copy invokes style.copy, which constructs a new Style with the current color and borderWidth. The result has a distinct root and distinct style, so changes to either original or copy cannot propagate across that boundary. It may share the immutable String values safely. ScoreCard has only a String and an int, so its copy needs a new ScoreCard with the same values and no mutable nested clone. The depth is exactly Card → Style → immutable/scalar values. Calling this independent at the owned-state boundary is precise; calling it a general-purpose deep graph copier is not. No list of arbitrary objects, external handle or back-reference exists here.' },
    { title: 'Read the recorded mutation trace', text: 'Initially original is Notice, blue, width 2, and alias names that root. After making shallow and independent, all three roots show matching values, but identity comparisons already expose their different sharing. Editing through alias makes original Edited; the original style becomes red and width 4. shallow stays Notice but shows red/4. independent stays Notice/blue/2. Next, changing shallow’s width to 6 also changes original. Renaming independent to Personal and making it green changes only that copy. Finally the common client copies a TextCard and a ScoreCard, preserving their concrete kinds; incrementing a separate score copy makes 8 while the source remains 7. Browser steps display verified Java results, not JVM execution.' },
    { title: 'Object.clone is a mechanism with a different boundary', text: 'Oracle documents Object.clone as field-wise copying; referenced objects are not recursively copied. It is protected, and Cloneable is a marker without a declared clone operation. Merely implementing that marker does not provide the public Card API used here. A class exposing clone may repair owned mutable parts afterwards, but must still define its copy semantics. This example instead uses public copy methods and explicit constructors, avoiding a cast from Object and CloneNotSupportedException. Neither approach automatically decides what the domain means by a duplicate.' },
    { title: 'Declare graph, identity and resource limits', text: 'The supported object shape is finite and acyclic. Style cannot refer to a Card or another Style, and no API inserts an arbitrary graph. A cyclic graph would need an explicit identity map and a policy for repeated references; naive recursive copy can fail or duplicate intentionally shared nodes. Decide whether shared domain entities should remain shared, whether business identifiers must be regenerated, and whether permissions allow duplication. These cards have no database ID, locks, sockets, listeners or files to copy. A new Java object identity does not grant a fresh booking or payment identity. Copying also is not an atomic snapshot under concurrent editing: callers must externally serialize edits and copy. No benchmark is supplied, so no speed or memory-saving claim is made.' },
    { title: 'Use and avoid with a stated contract', text: 'Use this protocol when clients need variants of configured objects through a stable common API and each implementation can define safe copying. Prefer explicit immutable values or a constructor when that is clearer; immutable data can often be shared instead of duplicated. Avoid promising a universal copy over arbitrary resources or graphs. Each new mutable field requires an ownership decision and mutation-isolation tests, so copy methods can drift as classes evolve. A serialization snapshot, repository DTO, Builder or Memento may involve copying for other purposes; none automatically establishes a polymorphic Prototype contract. Memento additionally requires an encapsulated restore protocol, which this lesson does not implement.' },
  ],
  visual: {
    title: 'Alias, shallow part sharing and independent owned state',
    summary: 'Recorded Java results · named scalar fields describe values and identity comparisons · reference labels are outside state fields',
    snapshots,
  },
  code: [
    { filename: 'prototype/Card.java', source: cardSource },
    { filename: 'prototype/Style.java', source: styleSource },
    { filename: 'prototype/TextCard.java', source: textSource },
    { filename: 'prototype/ScoreCard.java', source: scoreSource },
    { filename: 'prototype/PrototypeDemo.java', source: demoSource },
  ],
  output,
  run: 'javac --release 17 -d out prototype/Card.java prototype/Style.java prototype/TextCard.java prototype/ScoreCard.java prototype/PrototypeDemo.java\njava -cp out com.lld.learning.examples.prototype.PrototypeDemo',
  quiz: {
    prompt: 'Create source = new TextCard("Sale", "black", 1), then Card held = source, Card copied = PrototypeDemo.duplicate(held). Rename source to "Ended", rename copied to "Local", and set source.style().borderWidth(9). What does copied retain?',
    options: [
      { id: 'independent', text: 'A TextCard titled Local, black, width 1; distinct from source', correct: true, feedback: 'Correct. Dispatch through Card reaches TextCard.copy, which copies Style. Each rename changes its own root, and the source’s later style edit cannot change the copied style.' },
      { id: 'alias', text: 'The same object as source, titled Local, black, width 9', feedback: 'held is an alias, but duplicate calls copy on that object. The returned root is distinct; a Card-typed variable does not suppress the implementation’s copy behavior.' },
      { id: 'shallow', text: 'A separate TextCard titled Local, black, width 9', feedback: 'That would describe the shallowCopy counterexample. The actual Card.copy contract requires independent owned mutable state and TextCard.copy constructs a new Style.' },
      { id: 'static-type', text: 'A plain Card with no style because held was declared Card', feedback: 'Card is an interface, not a concrete object to instantiate. Dynamic dispatch preserves the TextCard runtime kind; the static result type only controls which methods the client may call without a cast.' },
    ],
  },
  exercise: 'Independently design a polymorphic copy protocol for a study timer template family: ReadingTimer owns a mutable BreakSchedule of positive workMinutes and nonnegative breakMinutes, while CountdownTimer owns only a positive seconds value. Both have a mutable nonblank label and copy preserves concrete kind/current values with independent owned mutable state. Write a generic duplicate operation that knows only the common interface. Compare assignment, a deliberately named shallow ReadingTimer alternative and the real contract. Define whether a borrowed schedule accessor is allowed. Support only this acyclic owned shape; do not add a timer thread, real clock or persistence.',
  rubric: [
    'State the root identity, runtime-kind and value-preservation promises. Invoke duplicate through the common interface for both timer types without instanceof or a type switch.',
    'Use different initial values from the card example. Assert a new root and new mutable schedule for ReadingTimer, while immutable labels may be shared safely.',
    'Change source and copy in both directions, including label replacement and both nested schedule values. Prove two separate copies do not share their owned schedules; compare the deliberate shallow alternative.',
    'Reject blank/null labels, workMinutes <= 0, breakMinutes < 0 and seconds <= 0 without changing a previously valid object. Do not silently clamp invalid durations.',
    'Document aliasing of any schedule accessor, construction-input ownership, repeated-reference/cycle limits, business identity and concurrency limits. Do not claim that copying starts a timer or produces a faster object.',
  ],
  pitfalls: [
    'A new variable gives an alias. A new outer object still can share mutable nested objects. Test identity and mutation propagation separately.',
    'Card.copy is a behavioral promise that the Java compiler cannot fully enforce. The dedicated tests exercise both implementations, repeated copies, invalid edits and independent nested mutations.',
    'The public shallowCopy is a teaching counterexample and violates independent-part ownership. Ordinary TextCard construction creates a new Style, and real copy creates another; no composition diamond is claimed for every TextCard path.',
    'List.copyOf or a copied collection does not recursively copy mutable entries. General graph copying needs policies beyond the one mutable leaf supported here.',
    'A copied Java reference value, detached DTO or serializable object is not automatically a Prototype pattern implementation. Restore, authorization, fresh domain IDs and resource duplication need their own contracts.',
  ],
  module: {
    path: '/parking-lot', title: 'Compare snapshot isolation with a copy protocol',
    text: 'This is a bounded comparison, not a production Prototype mapping. ParkingLotSimService.getState constructs detached spot and ticket models while holding stateLock; getEvents copies event models and their detail maps. ParkingLotSnapshotTest verifies sandbox isolation: editing those returned models does not mutate sandbox state. Detached sandbox models remain mutable; copying does not make them immutable products. The live ParkingLotRepository returns mutable Java aliases, including stored tickets and spots, so its results do not establish the same snapshot boundary. Serialized HTTP responses are value representations, not live Java object references. The coverage audit’s E13/E23 evidence does not establish a common polymorphic copy operation used by those module clients. Inspect these distinct paths and compare their boundaries with Card.copy on heterogeneous configured prototypes. /parking-lot shows the working system for context; it does not execute this card example or prove a Prototype contract. The lesson tests compile and verify their own isolated card family independently.',
    sources: [
      'backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java',
      'backend/src/main/java/com/lld/parkinglot/service/ParkingLotSimService.java',
      'backend/src/test/java/com/lld/parkinglot/ParkingLotSnapshotTest.java',
      'frontend/src/learning/examples/prototype/Card.java',
      'backend/src/test/java/com/lld/learning/PrototypeLessonExampleTest.java',
    ],
  },
  summaryPoints: [
    'Prototype gives the client a polymorphic copying contract; concrete types own their construction and copy rules.',
    'Distinguish root identity, nested mutable aliases and safely shared immutable values. Test mutations in both directions.',
    'Bound the supported ownership graph, identity policy and resource/concurrency limits. A detached snapshot alone is insufficient pattern evidence.',
  ],
  references: [
    { title: 'Oracle Java 17 API: Object.clone and field-wise copying', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Object.html#clone()' },
    { title: 'Oracle Java 17 API: Cloneable marker contract', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Cloneable.html' },
    { title: 'Oracle Java 17 API: List.copyOf and mutable elements', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)' },
  ],
};
