// Authored design cases, not execution traces or automatic grading of prose.
export const patternDecisions = [
  {
    id: 'creator-workflow', title: 'Keep the export workflow fixed',
    problem: 'An abstract export job already validates input, creates one writer, writes, and records completion. Different job subclasses must supply the writer through an overridden creation operation. Existing job code must retain that workflow. Which change fits this requirement?',
    options: [
      ['hook', 'Override writer creation inside the inherited workflow.', 'This is Factory Method: the creator owns the workflow and a subclass supplies its product. State who constructs the concrete job; the creation hook does not remove assembly decisions.'],
      ['family', 'Introduce one object that creates an entire related product family.', 'Abstract Factory addresses related products. This requirement asks for one overridden creator operation within an existing inherited workflow; a product family is not established.'],
      ['registry', 'Replace subclass selection with a string-to-constructor registry.', 'A registry can be a useful simple factory, but it changes the stated extension contract. Selecting a constructor alone is not an overridden creator operation.'],
    ],
    checks: ['Identify creator, product contract and overridden operation.', 'Distinguish the inherited workflow from a selection registry and a related-product family.'],
    lessons: ['factory-method', 'abstract-factory'],
  },
  {
    id: 'related-products', title: 'Keep two supplied products compatible',
    problem: 'A client needs a document body and a matching heading renderer from a selected provider family. It should use one provider contract to obtain both products, without depending on concrete product constructors. What is the smallest useful boundary?',
    options: [
      ['family', 'Supply one provider with creation operations for both related products.', 'Abstract Factory exposes the related family through one contract. Explain compatibility validation and the edits needed for a new product kind; interfaces alone do not prevent callers from mixing arbitrary products.'],
      ['hook', 'Require every client to subclass a workflow just to choose constructors.', 'Factory Method can appear inside a family implementation, but this client requirement is about obtaining a related set. An inherited client workflow is not required.'],
      ['global', 'Make each concrete product globally unique.', 'Singleton concerns identity and access, not compatibility between related products. Global identity would add a different constraint.'],
    ],
    checks: ['Name the family contract and both product contracts.', 'Say how compatibility is enforced and what remains an assembly or validation responsibility.'],
    lessons: ['abstract-factory', 'factory-method', 'singleton'],
  },
  {
    id: 'incremental-construction', title: 'Assemble one request in steps',
    problem: 'A client receives the parts of one immutable report request over several steps. It must validate the completed combination before producing a request. Reusing the assembly helper must not change earlier requests. There is no related product family or inherited creator workflow. Which boundary addresses the present construction problem?',
    options: [
      ['builder', 'Collect inputs in an assembly helper, validate at build, and return independent immutable results.', 'Builder addresses staged construction of one product. Specify setter-time versus build-time validation, reuse and snapshot ownership explicitly: the pattern alone does not make a result immutable or the builder thread-safe. A constructor or named factory is simpler when a few values are available together.'],
      ['creator', 'Override product creation inside an inherited workflow.', 'Factory Method varies the product supplied by a creator subclass. That is a different extension requirement from assembling one configured product incrementally. A creator may use a builder internally, but the roles should remain explicit.'],
      ['family', 'Introduce a provider that creates several related product kinds.', 'Abstract Factory supplies related product families. This requirement has one product assembled in steps, with no family-selection requirement. A family implementation can use builders without making the two responsibilities equivalent.'],
    ],
    checks: ['Distinguish assembling one product from creator-subclass selection and related-family creation.', 'Define complete-product validation, helper reuse and result ownership; explain when a plain constructor would suffice.'],
    lessons: ['builder', 'factory-method', 'abstract-factory', 'constructors'],
  },
  {
    id: 'policy-lifecycle', title: 'Who chooses the next behavior?',
    problem: 'A reservation accepts different commands before and after confirmation. Accepted commands change its lifecycle; rejected commands must preserve its current state. The context delegates commands to state objects that enforce legal transitions. Which responsibility should remain central?',
    options: [
      ['state', 'Let lifecycle state objects govern allowed actions and transitions.', 'This is State. Identify the context and transition owner, then show a rejected transition leaves state unchanged. A statechart specifies legal behavior; an enum or chart alone does not establish the object protocol.'],
      ['policy', 'Let a caller freely swap a pricing algorithm for each request.', 'That is a Strategy-shaped policy choice. It does not by itself enforce the reservation lifecycle. A design can use both, for different responsibilities.'],
      ['template', 'Use inheritance only to vary steps of a fixed operation.', 'Template Method preserves an algorithm skeleton. Lifecycle-dependent command acceptance is the stated variation here.'],
    ],
    checks: ['Trace one accepted and one rejected command.', 'Separate caller-selected policies from lifecycle-governed behavior.'],
    lessons: ['state', 'strategy', 'state-machine-diagram'],
  },
  {
    id: 'fixed-algorithm', title: 'Preserve lookup and expiry order',
    problem: 'Two read operations must share one algorithm: look up the entry; if it exists and has an expiry, observe time after lookup; choose found or missing behavior from absence and expiry. Subclasses may customize only the found/missing hooks. The base algorithm must not be overridden. Which boundary expresses this requirement?',
    options: [
      ['template', 'Keep the algorithm final in a base class and override its hooks.', 'This is Template Method. Describe the fixed ordering, allowed hooks and subclass obligations. The actual KV read template is a bounded example; it does not make every inherited method a template.'],
      ['strategy', 'Move the entire read algorithm into interchangeable independent objects.', 'Strategy is useful for independently replaceable algorithms, but it does not express the required invariant base-class workflow by itself. Composition is an alternative when that extension requirement changes.'],
      ['copy', 'Copy the common algorithm into both operations.', 'Copying may start simply, but here the invariant ordering is already an explicit shared contract. Explain how a copied version would prevent drift before choosing it.'],
    ],
    checks: ['Name the fixed steps and the permitted hooks.', 'Explain the inheritance cost and when independent strategies would be preferable.'],
    lessons: ['template-method', 'strategy', 'dry'],
  },
  {
    id: 'existing-boundary', title: 'Connect an incompatible supplier',
    problem: 'An existing client sends recipient and message strings and expects a receipt object. An unmodifiable supplier instead takes bytes and a numeric mailbox and returns a status code. Preserve the client contract, exact accepted message text and explicit rejection behavior. What needs to change first?',
    options: [
      ['adapt', 'Translate arguments and results at the supplier boundary.', 'Adapter reconciles the incompatible contracts. Specify encoding, recipient parsing, unsupported responses, validation order and ownership; a delegate field alone proves none of those translations.'],
      ['decorate', 'Add counters while forwarding exactly the same contract.', 'That is Decorator-shaped added behavior. It can coexist with adaptation, but counting calls does not reconcile the incompatible supplier API.'],
      ['proxy', 'Delay access to a subject that already implements the client contract.', 'That is a Proxy-shaped access boundary. Lazy acquisition alone cannot translate the supplied arguments or response type.'],
    ],
    checks: ['Write the before/after signatures and preserved information.', 'Distinguish translation, added behavior and access control; explain possible combinations.'],
    lessons: ['adapter', 'decorator', 'proxy'],
  },
  {
    id: 'independent-axes', title: 'Grow two dimensions independently',
    problem: 'A drawing API is being designed with several shape kinds and several rendering backends. Either family should gain a variant without a new subclass for every shape/backend pair. There is no existing incompatible API to repair. What should vary separately?',
    options: [
      ['bridge', 'Separate the shape hierarchy from a retained rendering contract.', 'Bridge separates these two variation axes. Define a sufficiently useful primitive boundary and test combinations; adding a new primitive can still require backend changes.'],
      ['adapt', 'Wrap one legacy signature to make it callable by the client.', 'Adapter repairs an existing mismatch. The requirement here is an intentionally separated pair of evolving families; a backend may later use an adapter for a legacy renderer.'],
      ['pairs', 'Create a concrete shape class for every backend combination.', 'A few direct combinations can be adequate at small scale. Under the stated independent-growth requirement, explain the multiplying edits before accepting this approach.'],
    ],
    checks: ['Identify both axes and the implementor contract.', 'Name a change that is independent and a change that would cross the boundary.'],
    lessons: ['bridge', 'adapter'],
  },
  {
    id: 'peer-coordination', title: 'Coordinate dependent controls',
    problem: 'Several form controls must coordinate a coherent interaction. Colleagues report events to one explicit coordinator, which decides which other colleagues to update. Colleagues should not retain direct references to each other. What role is missing?',
    options: [
      ['mediator', 'Introduce a coordinator protocol for colleague interactions.', 'Mediator centralizes peer coordination. Specify registration, invalid events, reentrant callbacks and failure boundaries. The coordinator can become too large; it is not automatically a transaction.'],
      ['observer', 'Broadcast every event to independent subscribers.', 'Observer decouples notification to subscribers. It can be used inside coordination, but broadcasting alone does not own the requested interaction rules.'],
      ['facade', 'Expose a simpler entry point over an existing subsystem.', 'Facade simplifies a client-facing workflow. A class called Service is not evidence of Mediator without an explicit colleague/coordination protocol.'],
    ],
    checks: ['Trace colleague → coordinator → colleague for one interaction.', 'Contrast coordinated rules with independent observation and a client-facing facade.'],
    lessons: ['mediator', 'observer', 'facade'],
  },
  {
    id: 'shared-lifetime', title: 'Share within one assembled application',
    problem: 'Several services should use the same configured fee policy within one assembled application. Tests must build two independent applications with different policies in the same JVM. No class-wide uniqueness is required. How should the lifetime be owned?',
    options: [
      ['assembly', 'Construct the policy at assembly and pass the same instance to those services.', 'Ordinary injection meets this requirement and keeps two object graphs independent. Container-managed scope is another bounded lifecycle choice; sharing does not prove Singleton.'],
      ['singleton', 'Enforce one class-associated instance for every application in this class loader.', 'Singleton adds a uniqueness/access constraint that conflicts with these independent configured applications. It also does not automatically make mutable operations thread-safe or globally unique across machines.'],
      ['copies', 'Make every service independently read global configuration and build a policy.', 'Independent construction can be valid when sharing is unnecessary, but it loses the requested assembly-owned shared lifetime and complicates configuration consistency.'],
    ],
    checks: ['Identify the lifetime owner and the exact intended sharing scope.', 'Distinguish equal values, shared references, class-associated identity and container scope.'],
    lessons: ['singleton', 'dependency', 'builder'],
  },
  {
    id: 'plain-solution', title: 'Choose the adequate plain solution',
    problem: 'A small private tool has one approved fee: 50 cents per attendee, with 1–20 attendees. There are no provider families, selectable policies or plugin requirements. Reject invalid input and preserve exact arithmetic. Which initial design is justified by this scope?',
    options: [
      ['plain', 'Use one validated calculation and tests for its actual boundaries.', 'A direct solution is sufficient under these requirements. Record a concrete trigger for introducing variation later. A design-pattern vocabulary is useful for judgment, not a target number of classes.'],
      ['plugins', 'Create a registry, abstract family and plugin loader for future pricing.', 'Those mechanisms solve requirements not present here. Explain their present cost and evidence for a real variation before adding them.'],
      ['unsafe', 'Skip validation because the tool is small.', 'Simple does not mean omitting the contract. Enforce the 1–20 boundary and exact fee behavior in the plain solution too.'],
    ],
    checks: ['State the current contract and boundary tests.', 'Name a specific approved change that would justify a new abstraction.'],
    lessons: ['kiss', 'yagni', 'strategy'],
  },
];

export const patternApplication = {
  prompt: 'Design a community equipment-loan service. A member can reserve an available item, collect it, and return it. Invalid transitions must preserve state. The first release has one fee rule and one in-app receipt. Later changes may add fee policies or independent receipt subscribers, but they are not approved yet. Sketch a plain model, trace one valid workflow and one rejection, and defend each abstraction you actually introduce. Then change only the fee requirement to two selectable policies and show the smallest justified refactoring.',
  rubric: [
    'Identify item/reservation identity, availability ownership and legal transitions; distinguish a statechart from a class-per-state implementation.',
    'Show the rejected command leaves the reservation and availability unchanged. Identify concurrency/atomicity work rather than claiming a sketch solves it.',
    'Keep the first fee rule direct unless present requirements justify more. For the approved policy variation, identify its contract, caller and assembly/registration edits.',
    'Decide whether notifications are direct or need independent observers from stated requirements; discuss failures and duplicate effects explicitly.',
    'Compare at least two plausible designs, the rejected alternative and a concrete future trigger. Explain tests and costs, not just pattern names.',
  ],
  weak: '“Use Singleton, Factory and Observer everywhere because the design must be extensible.” This does not identify an invariant owner, current variation, rejection behavior or the cost of the proposed abstractions.',
  strong: '“Start with a reservation that validates transitions and an availability owner that serializes competing reservations. The current fee can be direct. When two policies are approved, inject a fee contract and register the concrete choices at assembly. Keep one receipt call until independent subscribers are needed; then specify notification failures and deduplication. A class-per-state design is optional until its benefits exceed its extra types.” This is a defensible direction to test, not a complete implementation or a unique correct answer.',
};
