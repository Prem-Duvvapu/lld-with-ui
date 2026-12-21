# LLD curriculum coverage audit

Audited: 2026-10-23, with source corrections from #167, KV runtime ordering from
#168, and the OOP lesson deliveries below. This is the Phase 0 source and
delivery-gap audit. Updated 2026-12-07: there are 69 published lessons
and zero undelivered topics. Publication does not complete release or module-audit gates. The canonical IDs, publication status, grouping and
prerequisite graph live in `frontend/src/learning/curriculum.js`.

All 69 published lessons also include source-curated class models with
selectable typed connectors and complete text alternatives. This foundational
view does not substitute for the dedicated UML lessons and their delivery gates.

## Reading the matrix

- Each row records a learning outcome, recommended prerequisite IDs, inspected
  source or an explicit no-mapping decision, a concrete exercise, and missing delivery.
- **G:** means the dedicated lesson, explained practice, assessment and applicable
  accessible visual/Java example still need delivery. Existing module code or prose
  does not satisfy that lesson's publication gate.
- Evidence groups below identify actual implementation, call sites and relevant
  tests. They do not certify every behavior or every UX flow of that module.
- **No verified mapping** means this audit did not establish a suitable production
  example. It is not a claim of repository-wide absence. Write a small tested teaching
  example rather than attaching a misleading module-pattern label.
- Prerequisites are conceptual guidance, not enrollment locks or proof of mastery.
  Basic Java variables, control flow and method calls are external readiness skills.
  Catalog grouping is not a strict topological order: follow the prerequisite links
  when authoring lessons and offer review links rather than blocking learners.
- Four supplemental OOP concepts and Interpreter are explicitly proposed additions.
  Concurrency 101 is a section overview; Introduction to Concurrency is its lesson.

## Learning guides

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `how-to-learn-lld` — How to Learn LLD | Distinguish LLD from DSA/HLD and turn a bounded requirement into responsibilities, interactions, invariants and evidence. | None | [E33](#e33): StudySeat accepted/rejected workflows and actual Parking allocation responsibilities. Practice `/parking-lot`. | Scope a locker reservation, trace accepted/rejected operations and explain how a new global constraint changes responsibilities. | Delivered: `/learn/how-to-learn-lld`, canonical Java, verified snapshots/output and compiler boundaries, three learning paths, readiness checks, prediction and exercise/rubric. |
| `oop-overview` — 15 Must-Know OOP Concepts | Defend a coherent object model using all fifteen concepts, trace its contracts and relationships, and assess a changed requirement. | `classes-and-objects`, `constructors`, `access-modifiers`, `enums`, `interfaces`, `encapsulation`, `abstraction`, `inheritance`, `polymorphism`, `overloading-and-overriding`, `static-and-instance`, `association`, `aggregation`, `composition`, `dependency` | [E34](#e34): StudyPlan, owned entries, shared mutable Topic and per-call PromptStyle; verified real Parking policy dispatch. Practice `/parking-lot`. | Add independent per-plan review progress; justify ownership, invariants, multiplicities, rejected-operation state and one alternative design. | Delivered: `/learn/oop-overview`, fifteen linked reviews, canonical Java with five verified snapshots/output, prediction and independent modeling exercise/rubric; foundational class model and Phase 2 local assessment/visual review delivered; production evidence is recorded on the release PR. |

## OOP fundamentals

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `classes-and-objects` — Classes and Objects | Distinguish a class, two independent instances and two references to one instance. | None | [E01](#e01): published `/learn/classes-and-objects`; [E02](#e02): ParkingSpot practice connection. | Predict the two cards' counts and identity; model two independent reading sessions and explain an alias. | Delivered: source, output and three snapshots are Java-tested; prediction feedback, exercise, rubric, notes and review are published. |
| `enums` — Enums | Model a closed set of valid values and separate enum values from arbitrary request strings. | `classes-and-objects` | [E25](#e25): compiled ReviewPriority, normalization/rejection snapshots and compiler checks; [E02](#e02): real enum/factory boundaries. Practice `/parking-lot`. | Add a declared priority with explicit data; test normalized, unknown, blank and null input; explain why user-created labels need a different model. | Delivered: `/learn/enums`, Java-verified illustration/output, prediction, exercise/rubric and verified module/source links. |
| `interfaces` — Interfaces | Explain a behavioral contract and substitute implementations through its declared type. | `classes-and-objects` | [E25](#e25): compiled MessageFormatter implementations, dispatch/contract fixtures and compiler checks; [E02](#e02): production pricing-policy call. Practice `/parking-lot`. | Add BracketFormatter without changing the caller, reuse invalid-input tests and explain the cost of unrelated interface methods. | Delivered: `/learn/interfaces`, Java-verified dispatch/contract illustration and output, prediction, exercise/rubric and verified module/source links. |
| `encapsulation` — Encapsulation | Protect valid state through operations rather than exposing every field for mutation. | `classes-and-objects`, `access-modifiers` | [E26](#e26): LeakyShelf/ReadingShelf mutation boundary, rejected operations and detached snapshots; [E04](#e04): actual mutable ingredient-map copies. Practice `/coffee-machine`. | Add guarded removal, preserve the invariant and an earlier snapshot, then distinguish structural from element immutability. | Delivered: `/learn/encapsulation`, canonical Java counterexample and guarded design, verified snapshots/output, prediction, exercise/rubric and source links. |
| `abstraction` — Abstraction | Choose a caller contract and distinguish interface promises from shared abstract-class implementation. | `encapsulation`, `interfaces` | [E27](#e27): TopicLabel, its bounded abstract base and two concrete shortening styles; [E04](#e04): actual CoffeeComponent/CoffeeDecorator contract and hook. Practice `/coffee-machine`. | Implement a tail label, preserve input/output promises and show why final does not prove every hook result correct. | Delivered: `/learn/abstraction`, canonical Java, verified snapshots/output, compiler and semantic counterexamples, prediction, exercise/rubric and source links. |
| `inheritance` — Inheritance | Explain subtype initialization, inherited state access and instance overriding while distinguishing an is-a promise from object collaboration. | `classes-and-objects`, `access-modifiers`, `constructors` | [E27](#e27): resource/video construction, inherited API, dispatch and a separate playlist; [E04](#e04): actual CoffeeDecorator/ExtraShotDecorator superclass and wrapped reference. Practice `/coffee-machine`. | Add an article subtype without changing the caller, trace base initialization and explain a compiling override that violates the model contract. | Delivered: `/learn/inheritance`, canonical Java, constructor/dispatch fixtures, negative compiler cases, composition comparison, prediction and exercise/rubric. |
| `polymorphism` — Polymorphism | Separate declared API, compile-time overload choice and runtime instance-method dispatch. | `interfaces`, `inheritance` | [E28](#e28): aliases, overload/override selection and hidden members; [E02](#e02): actual repository pricing call through PricingStrategy. Practice `/parking-lot`. | Replace an accidental ask(Object) overload with a contract-preserving ask(String) override and predict calls without downcasts. | Delivered: `/learn/polymorphism`, canonical Java, identity/dispatch/output fixtures, negative compiler/runtime cases, prediction and exercise/rubric. |
| `constructors` — Constructors and Initialization (proposed) | Distinguish allocation, valid initialization, constructor chaining and later mutation. | `classes-and-objects` | [E26](#e26): LearningSession/FocusedSession this/super trace and invalid-construction checks; [E03](#e03): real transaction constructor chain. Practice `/atm`. | Add a convenience default without duplicating validation; explain the base side effect retained after derived-constructor failure and test later updates. | Delivered: `/learn/constructors`, Java-verified trace/output, compiler-negative cases, prediction, exercise/rubric and actual ATM record links; proposed-addition label retained. |
| `access-modifiers` — Access Modifiers (proposed) | Choose public/private/protected/package visibility by the intended collaboration boundary. | `classes-and-objects` | [E26](#e26): compiler-checked caller matrix across two packages, protected receiver restriction and package-private top-level type; [E10](#e10): actual protected read hooks. Practice `/kvstore`. | Compile same-package and external callers; distinguish child-typed from base-typed protected receivers inside the subclass. | Delivered: `/learn/access-modifiers`, compiled matrix and successful demo, prediction, exercise/rubric and verified source links; proposed-addition label retained. |
| `overloading-and-overriding` — Method Overloading vs Overriding (proposed) | Distinguish compile-time overload selection from runtime overriding, covariant results and checked-exception/visibility constraints. | `polymorphism`, `constructors`, `access-modifiers` | [E31](#e31): canonical printer signatures and negative compiler cases; real ErrorResponse overloads and Parking pricing dispatch. Practice `/parking-lot`. | Add a useful overload and override, predict calls through declared types and preserve input contracts and fresh-copy identity. | Delivered: `/learn/overloading-and-overriding`, Java-verified states/output, prediction and exercise/rubric; proposed-addition label retained. |
| `static-and-instance` — Static vs Instance Members (proposed) | Separate per-object state, class-associated state, initialization and static hiding from runtime instance dispatch. | `classes-and-objects`, `constructors`, `polymorphism` | [E31](#e31): canonical counters, constant reads, initialization and compiler cases; actual Parking constants and repository instance fields. Practice `/parking-lot`. | Explain counter scope and partial constructor success, compare static/instance calls and reject thread-safety or persistence inferences. | Delivered: `/learn/static-and-instance`, verified Java class/instance states, output and compiler cases, prediction and exercise/rubric; proposed-addition label retained. |

## Class relationships

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `association` — Association | Explain concrete object links, direction and multiplicity without inferring ownership from a reference or ID. | `classes-and-objects` | [E29](#e29): learner/tutor references and actual Ride-to-Driver link plus independent IDs; [E02](#e02): Ticket.spotId is an ID-based reference to a repository spot. Practice `/uber`. | Add an identity-checked tutor switch, preserve links after invalid requests and distinguish navigation from reverse-directory/ownership rules. | Delivered: `/learn/association`, canonical Java, verified reference/state/output fixtures, multiplicity explanation, prediction and exercise/rubric. |
| `aggregation` — Aggregation | Explain domain-specific shared whole/part contracts without inventing a universal Java lifetime rule. | `association`, `constructors`, `encapsulation` | [E30](#e30): playlist membership, shared mutable tracks, shallow snapshots and explicit playlist-only deletion; actual Floor/spot-index aliases. Practice `/parking-lot`. | Add membership operations while preserving shared identity; distinguish historical snapshots, live membership and independently managed parts. | Delivered: `/learn/aggregation`, canonical Java, verified snapshots/output and compiler boundaries, prediction and exercise/rubric. |
| `composition` — Composition | Implement explicit exclusive ownership and domain retirement while distinguishing those guarantees from Java reachability. | `association`, `constructors`, `encapsulation`, `static-and-instance` | [E30](#e30): Document/Page owner checks and deletion contract; Tic Tac Toe demonstrates controlled construction but exposed mutable aliases. Practice `/tictactoe`. | Enforce owner validation, reject foreign pages and test retained references after removal/deletion; explain the deliberately stricter no-transfer API. | Delivered: `/learn/composition`, verified Java lifecycle states/output and compiler access boundaries, prediction and exercise/rubric; complete UML views remain later lessons. |
| `dependency` — Dependency | Distinguish temporary use, retained association, injection and dependency inversion while keeping behavioral contracts explicit. | `interfaces`, `association` | [E32](#e32): QuoteService/QuoteSession policy use, API failures and real Parking completeExit strategy calls. Practice `/parking-lot`. | Supply and test a minimal policy, trace retained references and explain source versus behavioral changes and DI versus DIP. | Delivered: `/learn/dependency`, canonical Java, verified call/reference/output fixtures and compiler cases, prediction and exercise/rubric. |

## Design principles

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `dry` — DRY Principle | Remove duplicated knowledge without merging unrelated concepts merely because their text looks alike. | `encapsulation` | [E36](#e36): canonical delivery-fee drift/extraction/change, independent quote records and unrelated loyalty counterexample; [E02](#e02): verified shared Parking pricing with isolated live/sandbox state. | Model a shared overdue-fee rule with a grace-period change, cap/boundary checks and separate branch records; keep an independent borrowing limit separate. | Delivered: `/learn/dry`, five canonical Java files, output and five verified recorded steps, accessible class model/text, prediction feedback, independent exercise/rubric, tradeoffs and source-backed practice limits. |
| `yagni` — YAGNI Principle | Keep an implementation within demonstrated requirements and name what evidence would justify expansion. | `classes-and-objects` | [E38](#e38): canonical current/speculative parcel quotes and an approved pickup change; verified Tic Tac Toe scope review, not proof of author intent or in-memory architecture as YAGNI. | Independently quote workshop seats, defend deferral and expansion evidence, implement a fixed voucher discount, and expose a guessed per-seat rate’s failure. | Delivered: `/learn/yagni`, four canonical Java files, exact output/five scalar steps, curated class model/text, prediction feedback, transfer rubric and explicit semantic limits. |
| `kiss` — KISS Principle | Prefer the simplest adequate model while preserving explicit validation and invariants. | `classes-and-objects` | [E39](#e39): canonical fixed parcel-fee contract implemented by rule plumbing and direct code; verified Parking flat-rate policy inside its real strategy factory. | Design community-room quotes with guest/duration validation, rejection precedence and independent boundary expectations; justify any later abstraction with actual variation. | Delivered: `/learn/kiss`, three canonical Java files, exact output/five scalar steps, curated class model/text, distinct prediction feedback, independent exercise/rubric and source-backed limits. |
| `solid-pictures` — SOLID Principles with Pictures | Explain SRP, OCP, LSP, ISP and DIP using before/after responsibility and contract views, naming the preserved behavior, tradeoffs and limits. | `abstraction`, `polymorphism`, `dependency`, `composition` | [E40](#e40): five shared conceptual pictures tied to canonical parcel Java and recorded results; [E02](#e02), [E04](#e04), [E09](#e09) are bounded comparison material, not automatic proof of all five principles. | Model independent community-room quotes and subsidized pricing with five defended before/after pictures, explicit accepted/rejected inputs, separate web/desk clients and one invalid substitute. | Delivered: `/learn/solid-pictures`, five selectable before/after conceptual pictures with complete text alternatives, shared canonical Java/output/scalar snapshots, its own curated class model, prediction and transfer exercise/rubric. Scoped Java/browser/deployment release completed in PR #193; whole-curriculum acceptance remains separate. |
| `solid-code` — SOLID Principles with Code | Refactor the same five examples in Java and validate responsibility boundaries, extension seams, substitutability, role-specific APIs and dependency direction. | `solid-pictures` | [E41](#e41): shared canonical parcel before/after sources, output and five scalar snapshots with dedicated SolidLessonExampleTest contract checks; [E02](#e02), [E04](#e04), [E09](#e09) support only individually justified comparisons. | Implement community-room standard/subsidized quotes, guest-first validation and separate receipt APIs; use independent boundary/contract tests, reject a six-guest counterexample and identify remaining wiring edits. | Delivered: `/learn/solid-code`, connected picture/code views, canonical Java/output/scalar recorded states, its own curated class model, distinct prediction feedback and independent exercise/rubric. Scoped Java/browser/deployment release completed in PR #193; whole-curriculum acceptance remains separate. |

## Creational patterns

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `singleton` — Singleton | Explain one class-associated instance, initialization and scope without conflating it with a Spring bean definition. | `static-and-instance`, `encapsulation` | [E45](#e45): canonical identity/assembly example, independent defining loaders, bounded concurrent first access and negative external construction; [E03](#e03): actual ATM state descriptor. Practice `/atm`. | Design independent 6/12-attendee room policies, compare identity versus results and justify injection against class-associated lifetime. | Delivered: `/learn/singleton`, verified Java/output/scalar illustration, curated class model, prediction and independent exercise; integrated release evidence remains a separate gate. |
| `factory-method` — Factory Method | Identify creator-subclass-controlled product creation and distinguish it from a named factory function or registry. | `inheritance`, `polymorphism`, `interfaces` | [E46](#e46): canonical creator-subclass workflow and product implementations; [E02](#e02)/[E04](#e04) are contrasting selection factories, not proof of creator inheritance. | Introduce two creator subclasses with an overridden creation operation; compare a simpler selection factory and test inherited workflow behavior. | Delivered: `/learn/factory-method`, canonical Java/output/scalars, creator/product model, explicit simple-factory comparison and independent assessment; release evidence is separate. |
| `abstract-factory` — Abstract Factory | Create compatible families of related products through an abstract factory contract. | `factory-method`, `composition` | [E47](#e47): canonical related checkout-product families, compatibility boundaries and factory-driven client; no production family mapping asserted. | Build two related product families, reject a mixed family at the stated boundary and explain compile-time versus runtime guarantees. | Delivered: `/learn/abstract-factory`, related-product model, canonical Java/output/scalars, compatibility limits and independent exercise; release evidence is separate. |
| `builder` — Builder | Separate incremental configuration from construction of a valid composed object. | `constructors`, `encapsulation` | [E48](#e48): canonical incremental export plan and validation/snapshot contract; [E07](#e07): actual CacheBuilder, bounded to inspected behavior. Practice `/cachelibrary`. | Configure a valid independently built object, reject invalid values, check reuse/alias behavior and defend a constructor alternative. | Delivered: `/learn/builder`, canonical Java/output/scalars, class model, constructor comparison and independent exercise; release evidence is separate. |
| `prototype` — Prototype | Explain copying through a prototype contract and distinguish shallow copies from independent nested state. | `composition`, `constructors` | [E49](#e49): canonical polymorphic card copying, shallow aliasing and independent nested state; [E13](#e13) remains a snapshot-copy contrast, not a claimed Prototype implementation. | Copy nested state through a polymorphic contract; demonstrate shared versus independent mutation and state the copy-depth/ownership limits. | Delivered: `/learn/prototype`, canonical Java/output/scalars, curated model, distinct prediction and independent exercise; release evidence is separate. |

## Structural patterns

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `adapter` — Adapter | Translate an incompatible collaborator interface into a client's required contract. | `interfaces`, `dependency` | [E50](#e50): canonical unchanged client, incompatible pager arguments/results and explicit rejection order. [E23](#e23) remains the no-positive-production-mapping limit; Cache StatsDecorator is a same-contract contrast. | Adapt a thermometer’s sensor ID, tenths-Fahrenheit reading and unavailable sentinel to a stable Celsius client contract; test precedence and call counts. | Delivered: `/learn/adapter`, canonical Java/output/scalars, typed class model, interface/result translation, distinct prediction and independent exercise/rubric; released in PR #198; later whole-curriculum gates remain open. |
| `bridge` — Bridge | Vary an abstraction and its implementation dimension independently rather than multiplying subclasses. | `abstraction`, `composition` | [E51](#e51): Circle/Rectangle crossed with Text/SVG implementors, independent abstraction/implementor extension probes and a direct baseline. [E23](#e23) supplies no verified production Bridge mapping; Parking policies are a contrast. | Build notice variants over line-renderer variants, add one type on each axis and count new classes, wiring edits and shared-primitive limits. | Delivered: `/learn/bridge`, canonical Java/output/scalars, both variation dimensions and typed model, state/rejection checks and independent assessment; released in PR #198; later whole-curriculum gates remain open. |
| `composite` — Composite | Treat leaves and groups through one component contract and recursively evaluate a tree. | `interfaces`, `composition` | [E52](#e52): canonical work-item DAG with occurrence totals, shared edits, cycle rejection and overflow; [E08](#e08): actual immutable condition trees and bounded controller/service evaluation. Practice `/featureflag`. | Build a shipment weight/manifest model with a strict tree, rejecting duplicate positions, reparenting and cycles before mutation; contrast that ownership policy with the lesson’s shared DAG. | Delivered: `/learn/composite`, recursive canonical Java/output/scalars, class model, occurrence/ownership limits, bounded production checks and independent exercise/rubric; released in PR #198; later whole-curriculum gates remain open. |
| `decorator` — Decorator | Add behavior through same-contract wrappers while retaining the wrapped component. | `interfaces`, `composition`, `polymorphism` | [E53](#e53): same-contract fee/discount chains, order, repetition and checked cents; [E04](#e04): actual CoffeeDecorator/add-on construction and behavior. Cache StatsDecorator in [E07](#e07) is separate supporting evidence. | Wrap a parcel estimate with a surcharge and cap; independently assert both orders, repeated layers, preserved base and validation/overflow boundaries. | Delivered: `/learn/decorator`, canonical wrapper Java/output/scalars, retained-chain model, explicit arithmetic/order contracts, bounded Coffee checks and independent assessment; released in PR #198; later whole-curriculum gates remain open. |
| `facade` — Facade | Offer a cohesive entry point over several collaborators without pretending that it removes their responsibilities. | `dependency` | [E54](#e54): canonical admission quote/reservation/result workflow with direct assembly and ledger-owned invariant; [E02](#e02)/[E13](#e13): actual Parking facade. Practice `/parking-lot`. | Design a workshop enrollment facade, compare direct assembly, share a capacity ledger across clients and distinguish historical results from payment/transaction authority. | Delivered: `/learn/facade`, canonical Java/output/scalars, typed subsystem model, shared-ledger/overflow and bounded real Parking workflow checks, prediction and independent exercise; released in PR #198; later whole-curriculum gates remain open. |
| `flyweight` — Flyweight | Share immutable intrinsic state while keeping per-use extrinsic context separate. | `static-and-instance`, `composition`, `encapsulation` | [E55](#e55): immutable GlyphStyle, document-scoped StylePool and external Placement prove local sharing and context independence. [E23](#e23) retains the no-positive-production-mapping limit. | Pool immutable tile styles with complete exact-value keys, replace external placement context and test separate-pool identity, invalid insertion and retention limits. | Delivered: `/learn/flyweight`, canonical Java/output/scalars, intrinsic/extrinsic model, key/identity/ownership checks, distinct prediction and independent exercise/rubric; no measured savings or production mapping claimed; released in PR #198; later whole-curriculum gates remain open. |
| `proxy` — Proxy | Control access to another object through the same contract and distinguish that intent from added behavior. | `interfaces`, `composition` | [E56](#e56): same-contract Report proxy, fixed access flag, lazy supplier, failed/null acquisition retry and delegate retention. [E23](#e23) supplies no verified application Proxy mapping. | Create an image-description proxy with explicit input/refusal/acquisition/read-failure policies; test exact factory counts, explicit retries, reuse and unchanged client calls. | Delivered: `/learn/proxy`, canonical Java/output/scalars, optional-delegate model, failure/alias/whitespace checks, prediction and independent exercise/rubric; released in PR #198; later whole-curriculum gates remain open. |

## Behavioral patterns

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `iterator` — Iterator | Traverse creation-time snapshots with independent cursors; specify ordering, exhaustion, removal and later-mutation behavior. | `interfaces`, `encapsulation` | [E57](#e57): E07 proves JDK Iterator consumption in Cache, not a custom production iterator. The teaching iterator snapshots membership and immutable strings, with independent cursors, exhaustion and unsupported removal. | Implement a separate snapshot iterator for a workshop waitlist of immutable Ticket(code, priority) records. Validate nonblank code and priority 0 through 9 before adding. Preserve exact code whitespace, duplicate codes and insertion order. Offer Iterable<Ticket>, add and cancelAt(index), with no mutable backing-list access. Compare a direct local for-each first. Create a cursor before cancellation and another after an append, then interleave them. Keep remove unsupported. Explain what changes if Ticket instead contains a mutable attendee object; choose a content-copy policy explicitly. | Delivered: `/learn/iterator`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `observer` — Observer | Publish once to a declared recipient snapshot; distinguish registration, callback failures, nested publication and real production limits. | `interfaces`, `association` | [E58](#e58): E09 verifies one Inventory publication and both actual observers. Production uses equality registration, mutable StockAlert references and permits nested publication; the teaching subject has different explicit identity and nesting policies. | Design a separate workshop attendance subject publishing immutable Arrival(code) events to a sign-in view and a headcount view. Validate nonblank code without trimming. Declare identity-unique registration, synchronous registration-order dispatch, snapshot membership and a RuntimeException failure count. Reject nested publication on the same subject. Execute a direct two-call baseline first. Add a callback removing headcount and registering a late view during dispatch. Do not call registered views directly as well. Keep publication separate from payment or database operations. | Delivered: `/learn/observer`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `strategy` — Strategy | Select and inject interchangeable policies through one contract; preserve arithmetic and validation while identifying assembly edits. | `interfaces`, `composition`, `polymorphism` | [E59](#e59): E02 verifies actual Parking factory resolution and pricing dispatch. Production uses double-valued Ticket/time semantics; the teaching integer-cents policies have their own checked/capped arithmetic contract. | Build a separate parcel quote context with ShippingRule over nonnegative whole grams. PerGramRule charges 3 cents per gram. BandRule charges zero for zero grams, 50 cents for 1 through 100 and 90 cents above 100. Execute a direct fixed-rule formula first, then inject both rules with no context type switches. Add FreeRule as an independently compiled implementation. Provide a separate named selector with declared absent and unknown-name behavior. Count enum/registration/construction edits separately from context edits. Keep quotes separate from payment and shipment lifecycle state. | Delivered: `/learn/strategy`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `command` — Command | Encapsulate receiver operations and successful-command history; enforce LIFO undo and preserve state after rejection. | `interfaces`, `composition` | [E60](#e60): E06 verifies the actual Tic Tac Toe service path and concrete-command undo. GameCommand itself exposes execute only; mutable Game aliases and the finished-game undo policy limit the claim. | Build an audio-volume invoker with SetVolumeCommand, a speaker receiver and successful-command history. Accept only 0..100; each command saves the prior level, executes at most once and supports LIFO undo. Execute a direct set/restore first. Specify rejection without mutation and explain why a real external speaker may need a weaker failure contract. | Delivered: `/learn/command`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `state` — State | Delegate events to lifecycle state objects; enforce legal transitions and compare caller-selected strategies with state-governed behavior. | `polymorphism`, `state-machine-diagram` | [E61](#e61): E03/E12 support actual class-per-state protocols and guarded ATM/Elevator paths. Elevator retains a raw fixture setter and identity no-ops; the teaching publication protocol is not a hardware-safety or universal mutation guarantee. | Design a library hold with RequestedState, ReadyState, CollectedState and CancelledState. Start REQUESTED; markReady moves to READY; collect works only in READY; cancel works in REQUESTED or READY; both terminal states reject further events. Permit pickup-label edits only in REQUESTED. Execute a plain conditional baseline, then class-per-state dispatch with one checked transition method. Specify chart and validation precedence. | Delivered: `/learn/state`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `template-method` — Template Method | Keep lookup and expiry ordering fixed while subclasses override found/missing hooks; compare inheritance with injected strategies. | `inheritance`, `overloading-and-overriding` | [E62](#e62): E10 verifies the actual final KV read template, overriding hooks and time observation after lookup. Production hooks may return aliases while repository reads copy; ATM Transaction remains an inheritance counterexample. | Create a final QuoteTemplate.quote workflow: validate positive quantity, calculate checked base cents at 75 per unit, invoke an overriding discount hook, validate discount between zero and base, then return base minus discount. Supply NoDiscount and FixedDiscount(100). Execute direct arithmetic first. Compile an external subclass and compare an injected Strategy. | Delivered: `/learn/template-method`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `visitor` — Visitor | Trace accept/visit double dispatch over a stable element family and add independent operations while explaining new-element costs. | `polymorphism`, `overloading-and-overriding` | [E63](#e63): E23 has no verified positive production Visitor mapping. The new Article/Video accept/visit protocol supplies genuine double dispatch; ordinary recursive Condition evaluation and Consumer.accept are contrasts. | Design Visitor for a museum inventory with two stable elements: Painting(title, widthCm, heightCm) and Sculpture(title, kilograms). Start with a direct fixed painting calculation. Create an InsuranceVisitor returning long cents: paintings cost 3 cents per square centimetre and sculptures 300 cents per kilogram. A separate HandlingVisitor returns "Flat: " plus the title for paintings and "Heavy: " plus the title for sculptures, preserving title whitespace. Require positive dimensions/weight, nonblank titles and checked multiplication after widening to long. Add a third independent InventoryCodeVisitor over both existing elements. Do not introduce a third element in code; list every edit that adding Photograph would require. | Delivered: `/learn/visitor`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `mediator` — Mediator | Coordinate colleagues through an explicit event protocol; preserve rejected state and distinguish orchestration, observation and facades. | `association`, `interfaces` | [E64](#e64): E23 has no verified positive production peer/mediator mapping. The canonical form colleagues exchange events through a mediator with explicit identity and rejection rules; arbitrary service orchestration is not relabelled Mediator. | Create a RangeMediator for a start field, an end field and a preview button. Fields report proposed integer values through a mediator protocol; the mediator accepts only its own peers. Enforce 0 ≤ start ≤ end ≤ 60 and enable preview only for a nonempty range. A preview event records an immutable (start, end) pair without changing the range. Compare a small direct-peer implementation with the mediator. | Delivered: `/learn/mediator`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `memento` — Memento | Save and restore opaque owner-bound snapshots; keep caretaker history separate from originator internals and command reversal. | `encapsulation`, `composition` | [E65](#e65): E23 has no verified positive production originator/memento/caretaker mapping. Canonical Editor/History provide opaque owner-bound saves and bounded restore history. E06 Command undo is contrast evidence, not proof of Memento. | Build a SeatingPlan originator with an ordered list of immutable seat labels and a selected index (-1 for none). Provide opaque owner-bound saves and a PlanHistory caretaker retaining at most two checkpoints. Labels must be non-null and unique; selection must be -1 or an existing index. Keep all snapshot payload inaccessible to ordinary caretaker clients. | Delivered: `/learn/memento`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `chain-of-responsibility` — Chain of Responsibility | Trace ordered reject-and-stop/pass-and-continue handlers; distinguish fixed traversal from eligibility and later side effects. | `interfaces`, `association` | [E66](#e66): E11 verifies actual Coupon rejection before redemption/discount. Passing delegates and rejection stops; production mutable setNext links are distinct from the teaching fixed links and confer no concurrent-rewiring guarantee. | Build a document-upload eligibility chain over an immutable request (byteCount, mediaType, authenticated). Require positive byteCount, then check a configured 2048-byte maximum, exact allowed media type, and authentication in that order. Then extend the request schema with filename and add FilenameGate after media and before authentication. Test null/blank, safe.png, blocked.png and preservation of earlier byte/media failure order. Keep traversal and result history separate from upload side effects. | Delivered: `/learn/chain-of-responsibility`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |
| `interpreter` — Interpreter (proposed) | Evaluate a defined Boolean grammar against immutable contexts; explain short-circuiting, missing bindings and bounded production reuse. | `composite` | [E67](#e67): E08 verifies the actual Feature Flag DTO grammar, validated tree construction and recursive interpretation. Its n-ary operators, open Condition family, mutable context and missing-attribute semantics differ from the teaching binary Boolean AST with immutable bindings. | Create an independent parcel-routing language with grammar Route ::= Destination(code)  or  WeightAtMost(grams)  or  Both(Route,Route)  or  Either(Route,Route). Destination matches an exact nonblank code; WeightAtMost accepts a nonnegative int threshold. RouteContext snapshots an exact destination string and a nonnegative int weight. Each terminal returns a Boolean, Both and Either evaluate left-to-right with short-circuit behavior, and describe renders the entire AST. Construct trees directly: no parser, shipping or resource reservation. First execute an ordinary fixed predicate, then model Either(Both(Destination("IN"),WeightAtMost(500)),Destination("NP")). State null, significant whitespace, boundary and sharing policies explicitly; do not reuse the lesson’s variable/missing-binding mechanism. | Delivered: `/learn/interpreter`, canonical Java/output/five scalar steps, curated class model/text, distinct prediction feedback and independent exercise/rubric; scoped browser/release checks completed in PR #199; whole-curriculum acceptance remains separate. |

## UML

Use Parking's existing ticket-entry/scan/payment story across all five views. A
diagram's hypothetical extension must be labelled; do not invent a live external
payment provider or asynchronous processing that the Java module does not implement.

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `class-diagram` — Class Diagram | Read viewpoint, compartments, visibility, six relationships, both endpoint counts and navigation, checking claims against Java. | `association`, `inheritance`, `interfaces`, `aggregation`, `composition`, `dependency` | [E35](#e35): canonical library types, shared shelves, required loan/book links and an optional owned receipt; [E02](#e02): source reconciliation for Parking pricing/Ticket. | Model workshop registrations and owned confirmations; justify multiplicity, lifecycle, omissions and a source-checked Parking edge. | Delivered: `/learn/class-diagram`, canonical Java/output and five verified snapshots, six selected relationship pairs with complete text alternatives, prediction and independent exercise/rubric. |
| `use-case-diagram` — Use Case Diagram | Identify external roles, offered goals and subject scope; justify participation, include, extend and specialization using explicit requirements. | `how-to-learn-lld` | [E37](#e37): canonical lending portal scenarios and selected outcomes, dedicated role/ellipse/subject visual and companion class model; [E22](#e22): Parking source supports behaviors, while Driver/Attendant remain proposed roles. | Model a workshop registration subject, required eligibility, an optional accessibility extension, independent base, condition/extension point and justified coordinator role policy; verify accepted/rejected outcomes. | Delivered: `/learn/use-case-diagram`, four canonical Java files, eight output lines and six verified states, selectable UML visual/full text, scenario, prediction feedback, independent exercise/rubric and explicit mapping limits. |
| `sequence-diagram` — Sequence Diagram | Trace ordered calls, returns, alternate failures and concurrency without inventing timing guarantees. | `dependency`, `class-diagram` | [E42](#e42): canonical synchronous quote calls and normal returned rejection; [E22](#e22) remains a bounded production comparison. | Model accepted/rejected enquiries with object lifelines, replies, retained idle participants and independently checked message order. | Delivered (E42): Java-backed interaction view, complete text, typed class model and independent exercise; full parent release checks remain separate. |
| `activity-diagram` — Activity Diagram | Model decisions and completion, using parallel branches only when the modeled workflow justifies them. | `how-to-learn-lld` | [E43](#e43): canonical sequential room-request workflow; [E13](#e13) supplies bounded Parking entry practice. | Draw validated alternatives with exhaustive guards and a merge; contrast genuine parallel fork/join work without inventing concurrency. | Delivered (E43): guarded activity view, Java outcomes and preservation, fork/join and final-node distinctions, complete text and exercise; release checks separate. |
| `state-machine-diagram` — State Machine Diagram | Model events, guards and legal transitions separately from the classes that implement them. | `enums` | [E44](#e44): canonical reservation lifecycle, logical time and internal/external behavior; Uber practice is source-backed and bounded. | Model events, guards, effects, rejection preservation and final completion; distinguish internal behavior from an external self-transition. | Delivered (E44): statechart, canonical Java and fixtures, text, typed model and independent exercise; terminal outcome is not Java destruction or thread state. |

## Concurrency 101

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `introduction-to-concurrency` — Introduction to Concurrency | Identify shared invariants, force a stale-read failure and guard a complete claim while owning worker cleanup. | `classes-and-objects` | [E68](#e68): E13 compares real Parking search/claim and ticket-exit guards; staged stale reads do not estimate natural race probability. | Build a Java 17 two-request equipment checkout with initial stock two and three owned request threads. First execute three plain sequential calls. Then use coordination to make all three broken requests read stock before any commit and record the over-acceptance. Repair the complete check/decrement under one shared guard. Add a waiting audit task that handles interruption and exits; do not launch a server. Use a different domain and stock from the example. | Delivered: `/learn/introduction-to-concurrency`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `concurrency-vs-parallelism` — Concurrency vs Parallelism | Compare overlapping task lifetimes with sequential work without inferring simultaneous CPU execution or universal speedup. | `introduction-to-concurrency` | [E69](#e69): E18 ForkJoin sorting is comparison evidence, not proof of occupied CPU cores; unfinished lifetimes are not throughput measurements. | Implement two independent shipment checks in Java: compute total weight for two immutable bounded item groups. Compare a plain direct calculation, one owned worker running both checks, and two owned workers held at an explicit completion gate. Use data other than three and four and report only observed counts and results. Write a separate proposed performance protocol; do not turn the classroom gate experiment into a speed benchmark. | Delivered: `/learn/concurrency-vs-parallelism`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `processes-vs-threads` — Processes vs Threads | Contrast shared JVM object identity with fresh child-JVM state and explicitly own thread and process termination. | `introduction-to-concurrency` | [E70](#e70): E17 provides JVM worker context; child JVMs exchange tiny pipe responses and can still share OS resources. | Create a Java 17 document-number exercise with a parent counter starting at twenty. Let three owned threads share that counter and each increment once. Launch two fresh owned canonical Java child processes, each initializing its own class-associated counter at five and incrementing once. Exchange a tiny text response over a pipe and keep raw PIDs out of saved expectations. Do not use shells, application servers, external tools or network access. | Delivered: `/learn/processes-vs-threads`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `thread-lifecycle` — Thread Lifecycle and States | Observe all six JVM thread states with controlled coordination and distinguish observations from application lifecycle decisions. | `processes-vs-threads` | [E71](#e71): E17 task/pool statuses are not JVM thread states; intrinsic BLOCKED differs from AQS waiting and TERMINATED follows actual join. | Build a DownloadProbe with a real owned worker waiting on an initially closed latch. Observe WAITING with a bounded predicate, interrupt the worker, record the cleared flag inside the catch before restoring it, then join and observe TERMINATED. Add a separate pre-interrupted caller path and an observation-timeout path. Use no network or sleeps, and explain why a download domain label cannot be inferred from Thread.State. | Delivered: `/learn/thread-lifecycle`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `race-conditions` — Race Conditions and Critical Sections | Reproduce a controlled lost update and protect the complete invariant rather than only the final assignment. | `thread-lifecycle` | [E72](#e72): E13 supports guarded claims; volatile visibility does not make compound updates atomic. | Implement an AdmissionCounter for a workshop limit of three. First stage four real callers so each checks the same initial count before any commits, demonstrating over-admission. Then expose one synchronized tryAdmit operation and a synchronized snapshot so exactly three of four attempts succeed, count never exceeds three and rejection preserves it. Use different data from the two-increment example and justify whether a multi-room transfer would require a larger invariant. | Delivered: `/learn/race-conditions`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |

## Synchronization primitives

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `mutex` — Mutex (Mutual Exclusion) | Protect related ledger fields and coherent snapshots with one mutex, balanced release and cooperative interruptible acquisition. | `race-conditions` | [E73](#e73): E13/E15 support whole-invariant exclusion, balanced ownership and cooperative cancellation, not multi-resource atomicity. | Implement a ToolDepot with total=4, available and checkedOut, plus interruptible checkout and returnTools. Use one private mutex for read-check-update and coherent snapshots. Stage competing requests for three tools so exactly one succeeds. Reject over-return without mutation, prove a different thread progresses afterward, and separately hold a direct mutex while cancelling an interruptible contender. Explain how two-depot transfers would require an additional lock-order/invariant design. | Delivered: `/learn/mutex`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `semaphores` — Semaphores | Account for successful permit acquisition and release while separating admission, completion, identity and cancellation. | `mutex` | [E74](#e74): E16 separates H/O permits from a barrier; committed bonds do not imply departure, reset or rollback. PR #200 releases acquired H/O permits in finally after failure, preserving committed bonds and broken-barrier behavior (RCA-149). | Implement a weighted offline compression budget with four memory units. Each job requests one, two or three permits atomically before its bounded Callable runs, then returns exactly that weight. Hold two two-unit jobs with latches, interrupt a waiting one-unit job, and make one admitted job fail. Reject weights outside1..3 before acquisition. This extends the sample’s one-per-call contract; it is not a real allocator or a claim that a unit names a particular buffer. | Delivered: `/learn/semaphores`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `condition-variables` — Condition Variables | Wait on a guarded predicate, recheck after notification and explain lock reacquisition, interruption and timeout boundaries. | `mutex`, `thread-lifecycle` | [E75](#e75): E15 has reusable queue predicates; the teaching one-shot publication lifecycle differs and notification does not transfer ownership. | Build a one-slot draining channel for offline jobs with put, take and close. put waits for space and rejects after close; take waits for data, drains a final retained job after close, then returns an explicit end-of-stream result. Closing wakes every waiting producer and consumer. Coordinate a full-slot producer, an empty-slot consumer and cancellation in separate runs. This reusable lifecycle differs from the sample’s one-shot publication; no network or arbitrary sleeps are needed. | Delivered: `/learn/condition-variables`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `locking-granularity` — Coarse-grained vs Fine-grained Locking | Choose lock scope from the invariant and coordinate ordered multi-resource transfers without fabricated performance claims. | `mutex` | [E76](#e76): E13 whole-search locking and E14 exclusive segments have distinct scope. Aggregate size is not one atomic snapshot; unlocked cross-segment trace reads are limited. | Model a three-bin offline stock ledger with nonnegative quantities, single-bin reads, an atomic split shipment from one source into two distinct destination bins and a consistent three-bin snapshot. Compare a single global lock with a fixed per-bin alternative. Reject duplicate bins and insufficient stock before any debit or credit. Use controlled held-bin acquisition observations, then run differently directed splits under one ascending bin order. Do not report timings as performance results. | Delivered: `/learn/locking-granularity`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `reentrant-locks` — Reentrant Locks | Trace same-thread nested acquisition and balanced releases while distinguishing reentrance from fairness and cancellation. | `mutex` | [E77](#e77): E13 sandbox nested getState illustrates reacquisition; only the final release admits another owner. | Build a bounded activity journal whose appendAndSnapshot calls its separately locked public snapshot method on the same thread. snapshot returns detached immutable history. seal prevents future appends while retaining readable history. Reject a full or sealed journal before changing its entries. Use a direct nested-lock experiment and an owned second thread to show exclusion after only the inner release, followed by access after final release. | Delivered: `/learn/reentrant-locks`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `timed-locking` — Try-Lock and Timed Locking | Distinguish immediate and timed admission, preserve rejected work and bound acquisition separately from callback duration. | `reentrant-locks`, `deadlock` | [E80](#e80): E21 immediate tryLock is not a timed lock acquisition; domain TTL and acquisition budgets differ. | Build a bounded admission guard for an in-memory thumbnail index. A maintenance refresh skips immediately when busy; a user edit may wait within a documented monotonic acquisition budget. Gate a real owner until both failure attempts return, then release it and accept an edit. Test an interrupted waiter and a throwing edit callback. Keep image processing outside the acquisition-time promise and define whether a rejected edit is retried by the caller. | Delivered: `/learn/timed-locking`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `compare-and-swap` — Compare-and-Swap (CAS) | Use bounded conditional updates and immutable versioned references while explaining equality, identity, ABA and retry limits. | `race-conditions` | [E81](#e81): E19 stock CAS is one-counter evidence, not globally lock-free checkout; identity, equality, ABA and retry exhaustion remain explicit. | Implement a versioned in-memory job claim containing immutable owner, phase and revision in one AtomicReference. Start with unclaimed→claimed→released transitions, then add a distinct equal snapshot probe and a stale claim after a release/reclaim history. Race bounded claim attempts from real workers, define CONTENDED separately from already claimed, and reject revision overflow before publishing. Cancellation is cooperative; do not perform a real job or external side effect inside the retry loop. | Delivered: `/learn/compare-and-swap`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |

## Concurrency challenges

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `deadlock` — Deadlock | Establish a bounded circular wait, recover owned workers and justify a stable acquisition order as prevention. | `mutex`, `locking-granularity` | [E78](#e78): E20 ordered booking locks support prevention; the teaching interruptible cycle is bounded and cleaned up. | Implement a two-document editor transaction using three stable document IDs. A request may list the same pair in either order. First derive an opposing-order cycle on paper; implement only the corrected ascending-order acquisition in executable Java. Race edits on overlapping pairs, reject unknown or duplicate IDs before running callbacks, and interrupt a waiter while another owner is deliberately gated. Make a callback throw, then prove another thread can edit the pair. Keep document changes and rollback policy explicit; do not leave an intentionally deadlocked monitor in the program. | Delivered: `/learn/deadlock`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `livelock` — Livelock | Record finite active retries without useful progress and compare explicit asymmetric or alternating ownership policies. | `deadlock` | [E79](#e79): E23 has no verified positive production mapping; controlled finite retries do not prove perpetual livelock or scheduler fairness. | Design a finite two-robot doorway simulation with one shared reservation token. Each robot needs to cross twice. Record a controlled symmetric offer-and-withdraw phase with no crossings, then implement alternating token ownership rather than a permanent preferred robot. Use Java coordination primitives to make the bad phase reproducible, bound every wait and retry, and interrupt one robot to show the other can be cancelled and joined safely. No real robot or application endpoint is involved. | Delivered: `/learn/livelock`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |

## Concurrency patterns

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `signaling` — Signaling Pattern | Coordinate a durable readiness predicate and notification while preserving late-arrival, timeout and interruption semantics. | `condition-variables` | [E82](#e82): E15 mutation precedes signal under one queue lock; notification is neither a stored permit nor a delivered job. | Implement an independent Java17 VersionNotice with advance() and awaitAfter(lastSeen, timeout, unit). Store a nonnegative long version under one lock; await a version greater than lastSeen or report explicit timeout. Advances may coalesce, and two waiters may observe the same advance. Reject negative inputs and prevent overflow before mutation. Coordinate advance-before-arrival, no-change notification, timeout and interrupted waiting without sleeps. Own and join every thread. | Delivered: `/learn/signaling`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `thread-pool-pattern` — Thread Pool Pattern | Bound workers and waiting work, expose rejection and Future failures, and terminate or visibly reject incomplete owned cleanup. | `producer-consumer`, `thread-lifecycle` | [E84](#e84): E17 raw Runnable workers differ from JDK submit/Future failure behavior; drained queued Futures are explicitly cancelled, without rollback of running effects. PR #200 fixed finally bookkeeping; unchecked failures still do not automatically replace workers. The integrated normal-idle callback can restore a pending consumer only after normal idle exit with no surviving worker and no immediate shutdown. Admission also ensures a consumer at zero workers. Pending-work disposition, ended-attempt counts, caller-run termination and raw-Runnable ownership limits remain explicit (RCA-150/153/164). | Build an independent Java17 checksum batch owner with one worker, two waiting slots and abort rejection. Hold task1 with a latch, enqueue task2/task3 and prove task4 rejects without executing. Return Future<Integer> values, including one deliberate failure. Release and collect results/failure explicitly, shutdown, reject later work and prove every owned non-daemon worker stops. In a separate cancellation run cancel an interruptible waiting task that already recorded one side effect; show the effect remains. Use no external files or network. | Delivered: `/learn/thread-pool-pattern`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `producer-consumer` — Producer-Consumer Pattern | Transfer references through a bounded FIFO channel with backpressure and explicit close, drain and processing-failure ownership. | `condition-variables` | [E83](#e83): E15 production finite take attempts differ from teaching close/drain; FIFO removal does not order completion. | Implement an independent Java17 thumbnail pipeline: capacity two, immutable Job(id) records, one producer, two consumers and five distinct jobs. Close only after the final successful insertion; drain until end-of-stream. Record insertion, removal and completion separately. Hold the first removed job so a later job completes first. In another run interrupt a producer waiting on full; in a third interrupt a consumer after removal and explicitly record the uncompleted ID and recovery owner. | Delivered: `/learn/producer-consumer`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |
| `reader-writer` — Reader-Writer Pattern | Share read leases, exclude writes and preserve detached snapshots with explicit upgrade refusal and downgrade boundaries. | `mutex`, `locking-granularity` | [E85](#e85): E14 is an exclusive-segment contrast. E10 lifecycle shared admission also admits per-key writes; SnapshotStore alone supplies the textbook data-write-exclusive example. | Implement an independent Java17 price-book store with immutable itemId-to-cents snapshots and revision numbers. Publish whole lists exclusively and let two readers hold consistent same-revision snapshots concurrently. Retain a detached quote across replacements. Add compareAndReplace(expectedRevision, nextPrices) that rechecks revision under write and rejects stale edits without mutation. Demonstrate safe downgrade, interrupted acquisition and explicit unsafe-upgrade refusal without a leaked blocked thread. | Delivered: `/learn/reader-writer`, canonical Java/output/five scalar observations, curated class model/text, prediction and independent exercise/rubric; scoped release completed in PR #201; whole-curriculum acceptance remains separate. |

## Interview preparation

| Topic ID and title | Learning outcome | Prerequisites | Inspected evidence and intended practice | Exercise / assessment | Missing delivery |
|---|---|---|---|---|---|
| `answering-lld-interviews` — How to Answer a LLD Interview Problem | Work from scope/use cases through invariants, objects, contracts, interactions, failures, concurrency, tests and tradeoffs. | `how-to-learn-lld`, `solid-code`, `class-diagram`, `sequence-diagram`, `race-conditions` | [E86](#e86): canonical bounded Parking model and actual source comparison; ten worked steps, optional timed practice and explicit storage/cleanup limits. [E22](#e22), [E24](#e24) remain bounded module assets. | Explain the complete Parking design, complete a partially guided tool-inventory mock, then independently model assigned expense review; compare each with weak/strong reasoning and a manual rubric. | Delivered: `/learn/answering-lld-interviews`, five canonical Java files, exact output/five scalar observations, class model, distinct feedback, guided/independent mocks, optional monotonic timebox, bounded separate tab notes and manual self-assessment/export. Scoped actual-route/production release completed in PR #203; repeated hosted Interview and all-69 navigation checks pass on #209. Whole-curriculum final acceptance remains separate. |

## Evidence register

These entries describe the inspected behavior and the limits on reuse. Test-file
links show which existing suites exercise that code; run the suites before shipping
content. A file-existence or string-matching test alone cannot verify these claims.

<a id="e01"></a>
### E01 — Published reference lesson

[Lesson content](frontend/src/learning/lessons/classes-and-objects.js), canonical
[StudyCard](frontend/src/learning/examples/StudyCard.java) and
[demo](frontend/src/learning/examples/StudyCardDemo.java) are checked by
[ClassesAndObjectsExampleTest](backend/src/test/java/com/lld/learning/ClassesAndObjectsExampleTest.java).
That test compiles the displayed files and checks independent state, alias identity,
all three illustration snapshots, validation and actual command-line output, including
LF/CRLF portability. UI flow coverage is in
[learningLessons](frontend/src/__tests__/learningLessons.test.jsx).

<a id="e02"></a>
### E02 — Parking model and pricing collaboration

[ParkingSpot](backend/src/main/java/com/lld/parkinglot/model/ParkingSpot.java),
[VehicleType](backend/src/main/java/com/lld/parkinglot/model/VehicleType.java),
[PricingStrategy](backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategy.java),
[factory](backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java) and
[service](backend/src/main/java/com/lld/parkinglot/service/ParkingLotService.java)
provide concrete fields, a small interface, actual policy selection and use. The
factory is an enum-backed registry of injected strategies, not a creator-subclass
Factory Method or related-product Abstract Factory. The
[pricing tests](backend/src/test/java/com/lld/parkinglot/ParkingLotPricingStrategyTest.java)
check policy results and selection. Registration still requires edits; do not promise
that every extension is modification-free or that this alone proves all SOLID rules.

<a id="e03"></a>
### E03 — ATM inheritance, overloads and singleton state objects

[Transaction](backend/src/main/java/com/lld/atm/model/Transaction.java) shares record
fields and constructor initialization with
[WithdrawalTransaction](backend/src/main/java/com/lld/atm/model/WithdrawalTransaction.java)
and [DepositTransaction](backend/src/main/java/com/lld/atm/model/DepositTransaction.java).
[AtmService](backend/src/main/java/com/lld/atm/service/AtmService.java) owns execution
and exposes the two withdraw overloads. There is no Transaction.execute algorithm.
[IdleSessionState](backend/src/main/java/com/lld/atm/state/IdleSessionState.java) has
a private constructor and public static final INSTANCE;
[SessionStates](backend/src/main/java/com/lld/atm/state/SessionStates.java) returns
those actual instances. This establishes a class-initialized state singleton example,
not JVM-wide uniqueness across arbitrary class loaders. Spring-managed services are
a separate per-container/per-bean-definition scope. The
[service tests](backend/src/test/java/com/lld/atm/service/AtmServiceTest.java) exercise
session behavior and rejection paths; a standalone singleton identity lesson still
needs its own targeted tests.

<a id="e04"></a>
### E04 — Coffee decorator and visibility contracts

[CoffeeComponent](backend/src/main/java/com/lld/coffeemachine/decorator/CoffeeComponent.java),
[CoffeeDecorator](backend/src/main/java/com/lld/coffeemachine/decorator/CoffeeDecorator.java),
[ExtraShotDecorator](backend/src/main/java/com/lld/coffeemachine/decorator/ExtraShotDecorator.java)
and [BaseCoffee](backend/src/main/java/com/lld/coffeemachine/decorator/BaseCoffee.java)
show same-contract delegation, protected hooks, overridden behavior and defensive
map copying. [CoffeeMachine](backend/src/main/java/com/lld/coffeemachine/model/CoffeeMachine.java)
actually constructs the wrappers during customization. The
[composition tests](backend/src/test/java/com/lld/coffeemachine/CoffeeDecoratorCompositionTest.java)
check the real composition. [CoffeeFactory](backend/src/main/java/com/lld/coffeemachine/factory/CoffeeFactory.java)
is a recipe registry creating a base component, not proof of Factory Method.

<a id="e05"></a>
### E05 — Non-owning group membership

[Group](backend/src/main/java/com/lld/splitwise/model/Group.java) stores User
references. [SplitwiseService](backend/src/main/java/com/lld/splitwise/service/SplitwiseService.java)
creates users independently and resolves existing users when creating a group;
it does not construct replacement users for membership. The
[service tests](backend/src/test/java/com/lld/splitwise/SplitwiseServiceTest.java)
exercise group/expense workflows. This is domain ownership evidence, not a claim
that Java has a special aggregation keyword or automatically enforced UML lifetimes.

<a id="e06"></a>
### E06 — Game-owned board and command execution

[Game](backend/src/main/java/com/lld/tictactoe/model/Game.java) constructs its Board
and retains a final reference; getBoardObj still exposes an alias. The
[GameCommand](backend/src/main/java/com/lld/tictactoe/command/GameCommand.java)
contract and [PlaceMoveCommand](backend/src/main/java/com/lld/tictactoe/command/PlaceMoveCommand.java)
are used by [TicTacToeService](backend/src/main/java/com/lld/tictactoe/service/TicTacToeService.java)
with per-game locking and a command history. The
[command tests](backend/src/test/java/com/lld/tictactoe/TicTacToeCommandTest.java)
and [concurrency tests](backend/src/test/java/com/lld/tictactoe/TicTacToeConcurrencyTest.java)
cover behavior and contention. A command undo/history is not by itself a Memento
originator/caretaker protocol, and a final reference does not make its object immutable.

<a id="e07"></a>
### E07 — Cache builder, decorator and iterator consumption

[CacheBuilder](backend/src/main/java/com/lld/cachelibrary/builder/CacheBuilder.java)
constructs ShardedCache and optionally wraps it in
[StatsDecorator](backend/src/main/java/com/lld/cachelibrary/cache/StatsDecorator.java).
[CacheLibraryService](backend/src/main/java/com/lld/cachelibrary/service/CacheLibraryService.java)
calls that builder. [CacheBuilderTest](backend/src/test/java/com/lld/cachelibrary/builder/CacheBuilderTest.java)
checks construction and choices. [FifoEvictionPolicy](backend/src/main/java/com/lld/cachelibrary/strategy/FifoEvictionPolicy.java)
and [LruEvictionPolicy](backend/src/main/java/com/lld/cachelibrary/strategy/LruEvictionPolicy.java)
consume collection iterators to find a victim; they do not implement a custom
Iterator class. This distinction matters when choosing a teaching example.

<a id="e08"></a>
### E08 — Composite rule structure and narrow grammar interpretation

[RuleNodeDto](backend/src/main/java/com/lld/featureflag/condition/RuleNodeDto.java)
and [ConditionTreeBuilder](backend/src/main/java/com/lld/featureflag/condition/ConditionTreeBuilder.java)
define/validate a finite node vocabulary. [Condition](backend/src/main/java/com/lld/featureflag/condition/Condition.java),
[AndCondition](backend/src/main/java/com/lld/featureflag/condition/AndCondition.java),
[OrCondition](backend/src/main/java/com/lld/featureflag/condition/OrCondition.java)
and [NotCondition](backend/src/main/java/com/lld/featureflag/condition/NotCondition.java)
form the immutable component tree and evaluate it recursively against UserContext.
The [controller](backend/src/main/java/com/lld/featureflag/controller/FeatureFlagController.java)
builds the tree and the [service](backend/src/main/java/com/lld/featureflag/service/FeatureFlagService.java)
evaluates it in production. [ConditionTest](backend/src/test/java/com/lld/featureflag/ConditionTest.java)
and [ConditionTreeBuilderTest](backend/src/test/java/com/lld/featureflag/ConditionTreeBuilderTest.java)
cover composition and malformed grammar nodes. Interpreting this as a narrow
Boolean-tree language is an architectural role mapping for the proposed Interpreter
lesson; it does not mean a general text parser or a completed Interpreter lesson exists.

<a id="e09"></a>
### E09 — Actual observer registration and publication

[StockAlertNotifier](backend/src/main/java/com/lld/inventory/observer/StockAlertNotifier.java)
receives real [StockAlertObserver](backend/src/main/java/com/lld/inventory/observer/StockAlertObserver.java)
implementations and independently publishes to each.
[InventoryService](backend/src/main/java/com/lld/inventory/service/InventoryService.java)
calls targetNotifier.publish after creating an alert. The
[service tests](backend/src/test/java/com/lld/inventory/InventoryServiceTest.java)
exercise both observers receiving alerts. Do not reuse a dead observer interface,
an empty subscriber list, or a frontend polling loop as equivalent evidence.

<a id="e10"></a>
### E10 — Real Template Method on KV reads

[KvReadTemplate](backend/src/main/java/com/lld/kvstore/template/KvReadTemplate.java)
has a final read algorithm and protected onMissing/onFound hooks.
[GetOperation](backend/src/main/java/com/lld/kvstore/template/GetOperation.java)
and [PeekOperation](backend/src/main/java/com/lld/kvstore/template/PeekOperation.java)
vary those hooks. [KvStoreRepository](backend/src/main/java/com/lld/kvstore/repository/KvStoreRepository.java)
calls both implementations. [KvReadTemplateTest](backend/src/test/java/com/lld/kvstore/template/KvReadTemplateTest.java)
checks different miss behavior, shared live-entry handling and read purity. CAS
correctness does not come from this template; its write-path atomicity is separate.
The repository's conditional update uses ConcurrentHashMap.compute, which may block
contending updates; it is not a lock-free progress proof. KvEntry has generated
setters, and WAL replay retains an in-memory log, so neither type-enforced value
immutability nor persistence across restart should be inferred from these examples.
SET/CAS/DELETE append inside each key's compute before publishing the mapping.
The lifecycle gate admits key operations together and excludes them during replay,
reset and snapshots. [KvStoreReplayConcurrencyTest](backend/src/test/java/com/lld/kvstore/repository/KvStoreReplayConcurrencyTest.java)
pauses real appends to verify ordering and lifecycle exclusion, and checks that
independent keys can still proceed. Snapshots contain detached entries and matching
commands; this does not prove complete simulation-event serialization or close the
module's UI review. See [RCA-106](RCA.md#rca-106-kv-map-updates-and-log-appends-could-replay-in-different-orders).

<a id="e11"></a>
### E11 — Coupon eligibility chain

[EligibilityHandler](backend/src/main/java/com/lld/coupon/chain/EligibilityHandler.java),
[EligibilityChainFactory](backend/src/main/java/com/lld/coupon/chain/EligibilityChainFactory.java)
and [CouponService](backend/src/main/java/com/lld/coupon/service/CouponService.java)
provide handler linkage and a real service call. The
[chain tests](backend/src/test/java/com/lld/coupon/chain/EligibilityChainTest.java)
cover rejection and continuation. Explain the actual stopping policy rather than
claiming that every chain broadcasts the request to all handlers.

<a id="e12"></a>
### E12 — Elevator lifecycle objects

[ElevatorLifecycleState](backend/src/main/java/com/lld/elevator/state/ElevatorLifecycleState.java),
[ElevatorLifecycleStates](backend/src/main/java/com/lld/elevator/state/ElevatorLifecycleStates.java)
and [Elevator](backend/src/main/java/com/lld/elevator/model/Elevator.java) define the
state-object protocol, registry and transition enforcement. The
[controller service](backend/src/main/java/com/lld/elevator/service/ElevatorControllerService.java)
uses those transitions. [ElevatorLifecycleStateTest](backend/src/test/java/com/lld/elevator/ElevatorLifecycleStateTest.java)
tests allowed/rejected transitions. These source assets support State; a formal
statechart and a dedicated concept lesson remain separate deliverables.

<a id="e13"></a>
### E13 — Parking invariants, facade and reentrant sandbox

[Ticket](backend/src/main/java/com/lld/parkinglot/model/Ticket.java),
[ParkingLotRepository](backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java)
and [ParkingLotSimService](backend/src/main/java/com/lld/parkinglot/service/ParkingLotSimService.java)
show independent spot/ticket invariants, atomic completeExit and a sandbox-wide
ReentrantLock. Sandbox mutations call getState while still holding that same lock.
[ParkingLotConcurrencyTest](backend/src/test/java/com/lld/parkinglot/ParkingLotConcurrencyTest.java)
and [ParkingLotSnapshotTest](backend/src/test/java/com/lld/parkinglot/ParkingLotSnapshotTest.java)
exercise races and reset/snapshot behavior; service/MockMvc tests cover real API
contracts. Detached sandbox copies are snapshot isolation evidence, not automatically
a polymorphic Prototype contract or an opaque Memento protocol. Live repository
Java getters can retain mutable aliases; HTTP serialization is a separate boundary.

<a id="e14"></a>
### E14 — Exclusive striped locking

[StripedHashMap](backend/src/main/java/com/lld/concurrency/concurrenthashmap/model/StripedHashMap.java)
uses one ReentrantLock per segment and locks one segment per operation. The
[service](backend/src/main/java/com/lld/concurrency/concurrenthashmap/service/ConcurrentHashMapService.java)
drives actual worker threads. [StripedHashMapConcurrencyTest](backend/src/test/java/com/lld/concurrency/concurrenthashmap/StripedHashMapConcurrencyTest.java)
tests contention/isolation. This is not a Reader-Writer implementation: readers
and writers take the same exclusive segment lock. It is not the current JDK
ConcurrentHashMap implementation either.

<a id="e15"></a>
### E15 — Bounded queue predicates and conditions

[BoundedBlockingQueue](backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java)
guards its circular buffer with one lock, two conditions and while-based predicate
checks. [BlockingQueueService](backend/src/main/java/com/lld/concurrency/blockingqueue/service/BlockingQueueService.java)
creates real producer/consumer threads. The
[queue tests](backend/src/test/java/com/lld/concurrency/blockingqueue/BoundedBlockingQueueTest.java)
exercise blocking/FIFO behavior. A notification is not a promise of lock ownership,
and the browser's recorded playback does not control server thread scheduling.

<a id="e16"></a>
### E16 — H2O permits and a separate barrier

[H2OBonder](backend/src/main/java/com/lld/concurrency/h2o/model/H2OBonder.java)
uses two/one semaphore permits and a three-party barrier.
[H2OService](backend/src/main/java/com/lld/concurrency/h2o/service/H2OService.java)
launches actual atom threads. [H2OBonderTest](backend/src/test/java/com/lld/concurrency/h2o/H2OBonderTest.java)
checks grouping/output. Permit acquisition, barrier bonding and departure/release
are different events. A lesson must analyze interruption paths rather than infer
safe cleanup or permit ownership merely from an animation.

<a id="e17"></a>
### E17 — Real worker pool and bounded submissions

[CustomThreadPool](backend/src/main/java/com/lld/threadpool/model/CustomThreadPool.java),
[Worker](backend/src/main/java/com/lld/threadpool/model/Worker.java) and
[ThreadPoolService](backend/src/main/java/com/lld/threadpool/service/ThreadPoolService.java)
provide real workers, a bounded queue, signaling and rejection/shutdown behavior.
[CustomThreadPoolTest](backend/src/test/java/com/lld/threadpool/CustomThreadPoolTest.java)
and [ThreadPoolConcurrencyTest](backend/src/test/java/com/lld/threadpool/ThreadPoolConcurrencyTest.java)
cover those contracts. PoolTask status labels are application observations, not
Java Thread.State values. Do not turn them into fabricated live JVM state telemetry.
Current consumer/cleanup checks include [ZeroCorePoolTest](backend/src/test/java/com/lld/threadpool/model/ZeroCorePoolTest.java),
[WorkerCleanupTest](backend/src/test/java/com/lld/threadpool/model/WorkerCleanupTest.java),
[SimulationResetLifecycleTest](backend/src/test/java/com/lld/threadpool/SimulationResetLifecycleTest.java)
and [ThreadPoolUxContractTest](backend/src/test/java/com/lld/threadpool/ThreadPoolUxContractTest.java).
Normal idle ownership, exceptional-exit limits and raw caller work remain distinct.
Sandbox reset stops and awaits the old pool before replacing handles; failed cleanup
retains them, without guaranteeing arbitrary-task termination.

<a id="e18"></a>
### E18 — Fork/join sorting and qualified parallelism

[ParallelMergeSorter](backend/src/main/java/com/lld/concurrency/mergesort/model/ParallelMergeSorter.java)
uses a dedicated ForkJoinPool, RecursiveAction and a sequential threshold.
[MergeSortService](backend/src/main/java/com/lld/concurrency/mergesort/service/MergeSortService.java)
drives the run. [ParallelMergeSorterConcurrencyTest](backend/src/test/java/com/lld/concurrency/mergesort/ParallelMergeSorterConcurrencyTest.java)
checks concurrent behavior. Worker/task traces show scheduled work, not a hardware
speedup guarantee or proof of simultaneous CPU execution at each recorded event.

<a id="e19"></a>
### E19 — Conditional atomic stock update

[Product](backend/src/main/java/com/lld/shoppingcart/model/Product.java) uses
AtomicInteger.compareAndSet in decrementStock.
[ShoppingCartService](backend/src/main/java/com/lld/shoppingcart/service/ShoppingCartService.java)
uses stock operations in larger guarded workflows. The
[concurrency tests](backend/src/test/java/com/lld/shoppingcart/ShoppingCartConcurrencyTest.java)
exercise stock contention. The atomic field update does not make every multi-item
checkout, payment and compensation step one lock-free transaction.

<a id="e20"></a>
### E20 — Lock ordering prevents a booking deadlock

[SeatLockManager](backend/src/main/java/com/lld/movieticket/service/SeatLockManager.java)
sorts/distincts seat IDs before acquiring their locks.
[MovieTicketService](backend/src/main/java/com/lld/movieticket/service/MovieTicketService.java)
uses that manager. [MovieTicketConcurrencyTest](backend/src/test/java/com/lld/movieticket/MovieTicketConcurrencyTest.java)
checks contested/disjoint bookings and cancellation. This supports a prevention
argument, not an intentionally leaked deadlock or a claimed JVM deadlock detector.

<a id="e21"></a>
### E21 — Immediate try-lock is not timed waiting

[Concert SeatLockManager](backend/src/main/java/com/lld/concertticket/service/SeatLockManager.java)
uses tryLock() in expireStaleHolds so cleanup can skip a seat currently being mutated.
[ConcertTicketService](backend/src/main/java/com/lld/concertticket/service/ConcertTicketService.java)
uses the manager, and [ConcertTicketConcurrencyTest](backend/src/test/java/com/lld/concertticket/ConcertTicketConcurrencyTest.java)
tests booking contention. The acquisition has no timeout argument. Hold expiry is
domain TTL, not a timed lock acquisition. The dedicated lesson must add a separately
tested bounded acquisition rather than relabel this behavior.

<a id="e22"></a>
### E22 — Existing class/sequence assets, not five UML lessons

[Parking design](frontend/src/data/design/parking.js),
[class data](frontend/src/data/diagrams/parking.js) and
[sequence data](frontend/src/data/sequences/parking.js) are rendered by
[ClassDiagram](frontend/src/components/ClassDiagram.jsx) and
[SequenceDiagram](frontend/src/components/SequenceDiagram.jsx).
[Diagram viewer tests](frontend/src/__tests__/diagramViewer.test.jsx) cover shared
interaction. The component/page/data inventory did not establish dedicated use-case,
activity or state-machine curriculum views. Existing requirements and state enums
can ground those future views but do not satisfy their delivery gate.

<a id="e23"></a>
### E23 — Scope and limits of no-mapping decisions

The audit inspected `backend/src/main/java/com/lld`, the module design/diagram data,
related tests, and the route/component inventory. Discovery included:

```bash
rg --files backend/src/main/java/com/lld
rg -n 'getInstance\(|static final .*INSTANCE|private .*State\(' backend/src/main/java/com/lld
rg -n 'abstract class .*Factory|interface .*Factory|extends .*Factory' backend/src/main/java/com/lld
rg -n 'accept\(|visit\(|Iterator|clone\(|copy\(' backend/src/main/java/com/lld
rg -n 'tryLock\(|compareAndSet|ReentrantReadWriteLock|StampedLock' backend/src/main/java/com/lld
rg --files frontend/src/components frontend/src/data
```

Matches were followed into callers and tests. In particular, static INSTANCE
objects establish a useful Singleton even without a getInstance method; JDK
iterator consumption is different from implementing an iterator; and the validated
condition grammar is a useful narrow interpretation example even without an
Interpreter-named class. Conversely, no suitable creator-subclass Factory Method,
related-family Abstract Factory, polymorphic Prototype, Adapter, Bridge, explicit
Flyweight pool, application Proxy, double-dispatch Visitor, peer Mediator or opaque
Memento teaching mapping was established. These are authoring gaps, not assurances
that no differently named implementation could ever be found. Framework facilities
and generic prose labels are not interchangeable with verified application examples.

<a id="e24"></a>
### E24 — Existing learning/practice infrastructure

[App](frontend/src/App.jsx), [LearningPath](frontend/src/pages/LearningPath.jsx),
[catalog](frontend/src/data/moduleCatalog.js), [Learn](frontend/src/pages/Learn.jsx)
and the [curriculum manifest](frontend/src/learning/curriculum.js) establish the
existing routes, ordering and publication distinction. The
[curriculum tests](frontend/src/__tests__/curriculum.test.js) check the canonical
inventory/publication contract. This does not provide an interview timer, mock
rubric, full beginner guide or all concept lessons merely because system modules exist.

<a id="e25"></a>
### E25 — Published Enums and Interfaces examples

[Enums](frontend/src/learning/lessons/enums.js) displays canonical
[ReviewPriority](frontend/src/learning/examples/ReviewPriority.java) and
[EnumDemo](frontend/src/learning/examples/EnumDemo.java). It distinguishes exact
lookup from explicit normalization, rejects unsupported/blank/null input, and
explains declared constant data, identity and ordinal limits.
[Interfaces](frontend/src/learning/lessons/interfaces.js) displays
[MessageFormatter](frontend/src/learning/examples/MessageFormatter.java),
[PlainFormatter](frontend/src/learning/examples/PlainFormatter.java),
[TaggedFormatter](frontend/src/learning/examples/TaggedFormatter.java) and
[InterfaceDemo](frontend/src/learning/examples/InterfaceDemo.java).
[OopExamplesTest](backend/src/test/java/com/lld/learning/OopExamplesTest.java)
compiles these exact files with JDK 17, checks actual outputs and illustration
fixtures, exercises both implementations' input contracts, and verifies compiler
rejection of string-to-enum assignment, enum/interface construction, an incomplete
implementation and an implementation-only call through the interface type.

The illustrations display recorded facts, not a JavaScript parser, formatter or
live JVM. Each lesson includes prediction feedback, a separate exercise/rubric,
references to official Java documentation and links to verified Parking source.
The generic field renderer also preserves the original object/reference lesson.
These two lessons do not complete Phase 2 or the 69-topic curriculum.

<a id="e26"></a>
### E26 — Construction, access and mutation boundaries

[Constructors](frontend/src/learning/lessons/constructors.js) uses canonical
[LearningSession](frontend/src/learning/examples/LearningSession.java),
[FocusedSession](frontend/src/learning/examples/FocusedSession.java) and its
[demo](frontend/src/learning/examples/ConstructorDemo.java). The trace demonstrates
this/super delegation without exposing an unfinished object. Rejection and overflow
checks cover initial and later state; the base trace event remains after a derived
constructor fails, so the lesson does not imply transactional construction.

[Access Modifiers](frontend/src/learning/lessons/access-modifiers.js) compiles
[VisibilityRecord](frontend/src/learning/examples/visibility/VisibilityRecord.java),
[VisibilityPeer](frontend/src/learning/examples/visibility/VisibilityPeer.java),
[VisibilityChild](frontend/src/learning/examples/outside/VisibilityChild.java) and
[VisibilityDemo](frontend/src/learning/examples/outside/VisibilityDemo.java) across
two packages. Its matrix is checked against javac decisions, including the
cross-package protected receiver restriction. It explicitly qualifies separate
top-level classes, nested private access and unnamed-module scope.

[Encapsulation](frontend/src/learning/lessons/encapsulation.js) compares a deliberate
[LeakyShelf](frontend/src/learning/examples/LeakyShelf.java) counterexample with
[ReadingShelf](frontend/src/learning/examples/ReadingShelf.java) and its
[demo](frontend/src/learning/examples/EncapsulationDemo.java). Private mutation,
positive capacity, rejected requests and detached unmodifiable snapshots are
verified; neither owner is described as thread-safe or deeply immutable.
[StateBoundariesExampleTest](backend/src/test/java/com/lld/learning/StateBoundariesExampleTest.java)
compiles all ten displayed files, checks outputs/fixtures and exercises compiler
rejections and state invariants. The frontend only selects recorded facts.

The canonical manifest owns reading durations and an explicit publication sequence
that places published prerequisites before their dependents. Catalog grouping
remains a topic taxonomy; it does not force that sequence or lock learners out.

<a id="e27"></a>
### E27 — Abstraction and inheritance through verified contracts

[Abstraction](frontend/src/learning/lessons/abstraction.js) displays canonical
[TopicLabel](frontend/src/learning/examples/TopicLabel.java),
[BoundedTopicLabel](frontend/src/learning/examples/BoundedTopicLabel.java),
[EllipsisTopicLabel](frontend/src/learning/examples/EllipsisTopicLabel.java),
[ClippedTopicLabel](frontend/src/learning/examples/ClippedTopicLabel.java) and the
[demo](frontend/src/learning/examples/AbstractionDemo.java).
[AbstractionExampleTest](backend/src/test/java/com/lld/learning/AbstractionExampleTest.java)
checks the caller contract, boundaries, abstract hooks, compiler rejections,
semantic violations that still compile, output and every recorded state. UTF-16
character limits are explicitly distinguished from grapheme/pixel layout.

[Inheritance](frontend/src/learning/lessons/inheritance.js) displays the canonical
[resource](frontend/src/learning/examples/inheritance/InheritanceResource.java),
[video](frontend/src/learning/examples/inheritance/InheritanceVideo.java),
[playlist](frontend/src/learning/examples/inheritance/InheritancePlaylist.java) and
[demo](frontend/src/learning/examples/inheritance/InheritanceDemo.java).
[InheritanceLessonExampleTest](backend/src/test/java/com/lld/learning/InheritanceLessonExampleTest.java)
checks superclass initialization, inherited accessors, overriding/dispatch,
rejected construction, legal and illegal compiler examples, output and snapshots.
The playlist's ordinary has-a reference is not presented as UML exclusive ownership;
inheritance is not presented as automatic behavioral substitutability.

Both lesson links trace actual CoffeeComponent/CoffeeDecorator implementations.
The examples do not reproduce recipe calculations or certify the module's runtime
concurrency. The frontend selects recorded Java facts; it does not execute Java.

<a id="e28"></a>
### E28 — Polymorphic calls and separate selection rules

[Polymorphism](frontend/src/learning/lessons/polymorphism.js) uses canonical
[PracticeQuestion](frontend/src/learning/examples/PracticeQuestion.java),
[OpenPracticeQuestion](frontend/src/learning/examples/OpenPracticeQuestion.java),
[HintedPracticeQuestion](frontend/src/learning/examples/HintedPracticeQuestion.java)
and its [demo](frontend/src/learning/examples/PolymorphismDemo.java).
[PolymorphismExampleTest](backend/src/test/java/com/lld/learning/PolymorphismExampleTest.java)
checks shared behavior through aliases, overload choice followed by instance
dispatch, hidden fields/static methods, invalid casts and compiler rejections.
Actual output and every recorded snapshot are tied to those displayed files.
The Parking link traces the factory's policy object into the repository's
`PricingStrategy.calculatePrice` call; selection and ticket locking remain
separate mechanisms rather than properties supplied by polymorphism itself.

<a id="e29"></a>
### E29 — Association without invented ownership

[Association](frontend/src/learning/lessons/association.js) uses canonical
[learner](frontend/src/learning/examples/association/AssociationLearner.java),
[tutor](frontend/src/learning/examples/association/AssociationTutor.java) and
[demo](frontend/src/learning/examples/association/AssociationDemo.java).
[AssociationExampleTest](backend/src/test/java/com/lld/learning/AssociationExampleTest.java)
checks actual reference identity, independent reassignment, rejection preserving
the old link, optional assignment, subject validation, absent reverse navigation,
output and recorded states. Tutor immutability is specific to this example, not a
claim that returning an associated mutable object is always safe.
[Ride](backend/src/main/java/com/lld/uber/model/Ride.java) holds both a driver ID and
a Driver reference; [DriverAssignmentService](backend/src/main/java/com/lld/uber/service/DriverAssignmentService.java)
sets that link and releases the existing driver for reuse.
[UberConcurrencyTest](backend/src/test/java/com/lld/uber/UberConcurrencyTest.java)
separately covers active assignment rules. The tutor model allows sharing; Uber
restricts active assignment. Neither Java references nor clearing a field imply
UML whole/part ownership or garbage-collection timing.

<a id="e30"></a>
### E30 — Explicit whole/part contracts and their implementation limits

The canonical [Playlist](frontend/src/learning/examples/aggregation/Playlist.java)
and [Track](frontend/src/learning/examples/aggregation/Track.java) define shared
membership, object identity, mutable parts and an explicit playlist-only deletion
policy. [AggregationLessonExampleTest](backend/src/test/java/com/lld/learning/AggregationLessonExampleTest.java)
checks the actual output, every recorded field, semantic workflows and compiler
boundaries. Its Parking example proves Floor/index aliases and independent list
maintenance, not that a physical spot may validly belong to several floors.

[Document](frontend/src/learning/examples/composition/Document.java) creates its
private-constructor Page parts, rejects foreign edits and retires content on
removal/deletion, while metadata and outside Java references can remain.
[CompositionLessonExampleTest](backend/src/test/java/com/lld/learning/CompositionLessonExampleTest.java)
checks that explicit domain contract, snapshots/output and access restrictions.
The no-transfer policy is deliberately stricter than UML's at-most-one-composite
rule. The Tic Tac Toe connection checks controlled Board/Cell construction and
exposed grid aliases; it does not claim that module enforces ownership or deletion.
Neither lesson predicts garbage collection or supplies a complete UML curriculum.

<a id="e31"></a>
### E31 — Method selection, class state and initialization

[PromptPrinter](frontend/src/learning/examples/methodselection/PromptPrinter.java)
and [HintPrinter](frontend/src/learning/examples/methodselection/HintPrinter.java)
separate overload applicability, runtime override selection, covariant fresh copies
and declared checked exceptions. [MethodSelectionLessonExampleTest](backend/src/test/java/com/lld/learning/MethodSelectionLessonExampleTest.java)
compiles successful/negative clients and checks actual output and recorded states.
ErrorResponse's overloads and Parking's pricing interface dispatch are real source
connections; neither is evidence of every feature in the teaching example.

[StudyCounter](frontend/src/learning/examples/memberstate/StudyCounter.java) and
[FocusCounter](frontend/src/learning/examples/memberstate/FocusCounter.java) contrast
per-object counts, shared base-constructor counts, initialization and static hiding.
[StaticMembersLessonExampleTest](backend/src/test/java/com/lld/learning/StaticMembersLessonExampleTest.java)
uses fresh JVM/class-loader state and compiler cases. A completed base constructor
still increments the count if a later subclass constructor fails. These deliberately
single-threaded counters establish neither singleton identity nor thread safety.
Actual Parking constants, repository instance fields and explicit locks are checked
separately. Both supplemental lessons retain their proposed-addition labels.

<a id="e32"></a>
### E32 — Dependency, injection and behavioral boundaries

[QuoteService](frontend/src/learning/examples/dependency/QuoteService.java) uses a
per-call FeePolicy and a concrete local default without retaining either;
[QuoteSession](frontend/src/learning/examples/dependency/QuoteSession.java) retains
an injected policy reference. [DependencyExampleTest](backend/src/test/java/com/lld/learning/DependencyExampleTest.java)
checks output, every recorded field, alias identity, policy calls, compiler cases,
invalid contracts and integer-cent overflow. It also calls real Parking pricing
strategies and verifies which ticket/time completeExit passes to a recording policy.
An interface plus injection is not proof of full DIP, absent fields do not imply
object destruction, and a lock or result check does not establish rollback.

<a id="e33"></a>
### E33 — A requirements-to-evidence learning workflow

[StudySeat](frontend/src/learning/examples/howtolearn/StudySeat.java) and
[StudySeatDemo](frontend/src/learning/examples/howtolearn/StudySeatDemo.java) turn
sequential reservation/cancellation requirements into guarded operations and
observable accepted/rejected traces. [HowToLearnLldExampleTest](backend/src/test/java/com/lld/learning/HowToLearnLldExampleTest.java)
compiles those exact sources and verifies output, all recorded fields, compiler
boundaries and unchanged state on rejection. The Parking practice trace checks a
real one-CAR-spot allocation/rejection/release cycle without claiming the seat model
reproduces parking's gates, pricing or locks. The guide explains LLD/DSA/HLD working
boundaries, beginner/revision/interview paths and readiness self-checks. It is the
first published lesson; personal review marks remain separate from mastery.

<a id="e34"></a>
### E34 — An integrated fifteen-concept model assessment

[StudyPlan](frontend/src/learning/examples/oopoverview/StudyPlan.java) owns its
Entry lifecycle and capacity/duplicate checks while selections refer to an
independently mutable [Topic](frontend/src/learning/examples/oopoverview/Topic.java).
[PromptStyle](frontend/src/learning/examples/oopoverview/PromptStyle.java),
PlainPrompt and HintedPrompt provide a per-call contract and runtime override.
[OopOverviewExampleTest](backend/src/test/java/com/lld/learning/OopOverviewExampleTest.java)
compiles the exact sources and checks output, all five snapshots, identity,
invalid/repeated operations, partial collection snapshots, policy-contract limits
and negative compiler cases. A real factory/repository pricing trace demonstrates
₹40 hourly versus ₹50 flat on fixed two-hour CAR tickets; it does not prove
plan ownership, concurrent workflows or rollback. The exercise/rubric asks the
learner to place per-plan review state, defend relationships and prove rejection
preserves state. Review remains a self-check, not automatic model grading.

## Supporting material that must not disappear between lessons

- Atomicity/visibility/happens-before: cover in race conditions and primitives;
  a lock or volatile example is not complete without an ordering explanation.
- Interruption/cancellation: cover in thread lifecycle, conditions, semaphores,
  timed acquisition, queues and pools. A browser abort is not JVM cancellation.
- Starvation/fairness: cover in granularity, reentrant/timed locks, livelock and
  reader/writer comparisons. Lock fairness is not scheduler fairness.
- Pattern comparisons: Factory Method/Abstract Factory/Builder; Strategy/State;
  Template Method/Strategy; Adapter/Decorator/Proxy; Bridge/Adapter;
  Observer/Mediator; Singleton/dependency-managed lifecycle. These are required
  explanations, not additional empty routes or a reason to duplicate lessons.
- Domain assessments: require one OOP relationship model, mutually consistent
  UML views, a justified refactoring, a pattern-free design choice, a concurrency
  invariant proof and an independent interview answer with a self-check rubric.

<a id="e35"></a>
### E35 — Dedicated class diagram notation and source reconciliation

The six displayed files under `frontend/src/learning/examples/classdiagram/`
model Resource/Book, Labelled, Shelf, Loan and Loan.Receipt. Inheritance and
realization are declared by Java. Shelf membership permits a shared Book without
owning its lifecycle; a Loan retains exactly one Book and may create one
fixed-owner Receipt that is retired on close. The latter count includes a retained
retired receipt. Constructor/mutation paths establish the stated counts and
navigation, not a List declaration or one recorded snapshot. The model deliberately
has no lending registry or exclusive-checkout policy.

`ClassDiagramLessonExampleTest` compiles those exact sources with Java17, checks
output and every scalar in five snapshots, seven negative compiler probes with
positive controls, contract/lifecycle boundaries and the linked Parking declarations.
The lesson distinguishes standard UML notation from the viewer's explicit Java
modifier/generic annotations. Its exercise/rubric asks learners to defend a
changed workshop domain rather than copy box shapes. This delivery does not
publish Use Case, Sequence, Activity or State Machine lessons.

<a id="e36"></a>
### E36 — DRY knowledge, requirement drift and a justified shared rule

- [Lesson and assessment](frontend/src/learning/lessons/dry.js),
  [curated class model](frontend/src/learning/class-models/dry.js),
  [recorded output](frontend/src/learning/examples/dry-output.txt) and
  [five recorded scalar-result steps](frontend/src/learning/examples/dry-snapshots.json).
- Canonical Java: [BeforeQuotes](frontend/src/learning/examples/dry/BeforeQuotes.java),
  [DeliveryFeeRule](frontend/src/learning/examples/dry/DeliveryFeeRule.java),
  [OrderQuotes](frontend/src/learning/examples/dry/OrderQuotes.java),
  [RewardRule](frontend/src/learning/examples/dry/RewardRule.java) and
  [DryDemo](frontend/src/learning/examples/dry/DryDemo.java).
- [Java contract checks](backend/src/test/java/com/lld/learning/DryLessonExampleTest.java)
  compile exactly those files with Java 17, verify output/every recorded scalar,
  preserve the original behavior through extraction, expose the changed-threshold
  drift interval, and check inclusive boundaries, rejected writes, independent maps
  and positive/negative compiler access cases.
- [Frontend checks](frontend/src/__tests__/dryLesson.test.jsx) verify raw-source
  integrity, recorded step interaction, feedback, exercise/rubric, actual source
  links and the complete class-model text/selected association. Existing catalog,
  journey and all-published model tests cover integration.

The same Java suite supplies one real recording HourlyPricingStrategy through the
shared factory to live ParkingLotService and ParkingLotSimService. Both pricing
paths execute it; sandbox reset leaves the live ticket and occupied spot intact.
A fixed two-hour CAR ticket pins the real hourly amount to ₹40. This is bounded
evidence for policy reuse and state isolation, not proof every Parking workflow
or validation is deduplicated. The lesson's integer-cent delivery quote books are
single-threaded and do not model parking clocks/locks, real payments or future
quote validity. Similar delivery and reward literals have different units and
reasons to change; the example intentionally gives them no shared domain rule.

Primary teaching references are Hunt and Thomas's publisher-hosted DRY chapter and
Sandi Metz's own Wrong Abstraction essay, linked in the lesson. The independent
exercise transfers the reasoning to capped overdue fees and an unrelated borrowing
limit. This source/assessment delivery does not assert actual-route visual review,
deployment or completion of the other design-principle lessons.

<a id="e37"></a>
### E37 — Use-case subject, roles, offered behavior and justified relationships

- [Dedicated lesson](frontend/src/learning/lessons/use-case-diagram.js),
  [authored diagram](frontend/src/learning/diagrams/use-case-diagram.js),
  [accessible use-case renderer](frontend/src/learning/diagrams/UseCaseDiagram.jsx),
  and [companion class model](frontend/src/learning/class-models/use-case-diagram.js).
- Canonical [Member](frontend/src/learning/examples/usecase/Member.java),
  [Loan](frontend/src/learning/examples/usecase/Loan.java),
  [LibraryPortal](frontend/src/learning/examples/usecase/LibraryPortal.java) and
  [UseCaseDemo](frontend/src/learning/examples/usecase/UseCaseDemo.java).
- [Java contracts](backend/src/test/java/com/lld/learning/UseCaseDiagramLessonExampleTest.java)
  compile the exact displayed files with Java 17 and verify output, six recorded
  states/trace strings, active-member and staff capability boundaries, required
  eligibility, receipt absent/present, return duties, caller-trust limits and
  non-mutation after rejected operations.
- [Lesson integration](frontend/src/__tests__/useCaseDiagramLesson.test.jsx) and
  [viewer interactions](frontend/src/__tests__/useCaseDiagram.test.jsx) cover the
  primary visual, retained subject/nodes during line selection, complete normal-size
  text, native fullscreen/focus, marker isolation and authored-model consistency.

Member and Librarian are external roles, not the internal Member Java class.
The library's explicit policy preserves member capabilities/restrictions for staff;
Java represents roles with data rather than class inheritance. Required membership
checking is included by borrowing and renewal. Requested receipt text extends an
independently meaningful borrowing result at its named loan-confirmed extension
point. Arrows do not impose chronological flow, and subject containment does not
assert ownership. Conditions/extension points appear in the complete text view.
The separate earlier Class Diagram example has different stated copy/receipt
policies; the lesson explicitly reconciles those limits rather than claiming an
identical implementation contract.

The sequential, in-memory Java trusts caller identity/role data; it does not provide
authentication, production authorization, thread safety, email or physical printing.
Parking practice distinguishes observed entry/preview/payment behaviors from
proposed Driver/Attendant roles. Gate records do not prove external hardware
actors; recorded payments do not prove a payment-provider interaction; payment
requires no previous scan. UML 2.5.1 clauses 18.1/18.2 and 9.2/9.9.7 are the
primary notation/semantic references. The independent exercise uses workshop
registration with explicit scope, success/rejection postconditions and a boundary
critique. This delivery does not publish the other three dedicated UML lessons.

<a id="e38"></a>
### E38 — YAGNI: accepted requirements, deferred guesses and an evidenced change

- [Lesson](frontend/src/learning/lessons/yagni.js) and [curated class model](frontend/src/learning/class-models/yagni.js).
- Canonical [CurrentParcelQuote](frontend/src/learning/examples/yagni/CurrentParcelQuote.java), [SpeculativeQuoteEngine](frontend/src/learning/examples/yagni/SpeculativeQuoteEngine.java), [PickupParcelQuote](frontend/src/learning/examples/yagni/PickupParcelQuote.java), and [YagniDemo](frontend/src/learning/examples/yagni/YagniDemo.java); [output](frontend/src/learning/examples/yagni-output.txt) and [five scalar snapshots](frontend/src/learning/examples/yagni-snapshots.json).
- [Java 17 checks](backend/src/test/java/com/lld/learning/YagniLessonExampleTest.java) compile those displayed files, verify exact process output/every scalar, all supported current quantities, actual pickup boundaries, rejected inputs, detached configuration, positive/negative compiler controls and a real-service Tic Tac Toe workflow.
- [Lesson UI checks](frontend/src/__tests__/yagniLesson.test.jsx) verify recorded selection, distinct feedback, source provenance, source links, full class-model text and the retained collaborator association.

The executed speculative named-rate engine satisfies today's 200-cent per-parcel
contract but adds service/configuration decisions. A later approved pickup rule
subtracts 100 cents once per quote; a guessed rate matches one parcel and fails at
three. The lesson distinguishes build/delay/carry/repair costs without claiming
measured savings, keeps validation/design/tests, and records explicit expansion
evidence. Workshop-seat/voucher transfer work is independent of the parcel code.
The current and changed models are teaching stages, not production parcel features.

Practice inspects actual [Game](backend/src/main/java/com/lld/tictactoe/model/Game.java),
[Board](backend/src/main/java/com/lld/tictactoe/model/Board.java),
[TicTacToeService](backend/src/main/java/com/lld/tictactoe/service/TicTacToeService.java)
and [PlaceMoveCommand](backend/src/main/java/com/lld/tictactoe/command/PlaceMoveCommand.java).
The Java test verifies two-player setup, rejected moves preserving count/turn and a
row win. It does not infer author intent or treat in-memory storage as proof of
YAGNI; Board's size parameter and existing command-backed behavior are acknowledged.
The primary principle reference is [Fowler's Yagni](https://martinfowler.com/bliki/Yagni.html).
No payments, tax, persistent migration or concurrency guarantees are modeled.

<a id="e39"></a>
### E39 — KISS: simplify while preserving the complete contract

- [Lesson](frontend/src/learning/lessons/kiss.js) and [curated class model](frontend/src/learning/class-models/kiss.js).
- Canonical [RuleBasedParcelFees](frontend/src/learning/examples/kiss/RuleBasedParcelFees.java), [ParcelFees](frontend/src/learning/examples/kiss/ParcelFees.java), and [KissDemo](frontend/src/learning/examples/kiss/KissDemo.java); [output](frontend/src/learning/examples/kiss-output.txt) and [five scalar snapshots](frontend/src/learning/examples/kiss-snapshots.json).
- [Java 17 checks](backend/src/test/java/com/lld/learning/KissLessonExampleTest.java) compile exactly those sources, verify output/every scalar, test every valid whole-gram weight, invalid extremes and exact rejection messages, compiler access boundaries and real Parking flat-price behavior.
- [Lesson UI checks](frontend/src/__tests__/kissLesson.test.jsx) verify scalar/null rejection states, distinct prediction feedback, canonical code, the complete transcript and selected retained-rule association.

The two teaching alternatives calculate the same fixed fee bands with the same
validation; the direct model removes list/callback/order decisions without dropping
rejection behavior. No performance improvement or universally optimal design is
claimed. Independent community-room work includes guest-count/duration validation,
error precedence and a justified expansion decision. KISS, YAGNI and DRY retain
separate questions about clarity, demonstrated scope and authoritative knowledge.

Practice inspects [FlatRatePricingStrategy](backend/src/main/java/com/lld/parkinglot/strategy/FlatRatePricingStrategy.java),
[PricingStrategy](backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategy.java)
and [PricingStrategyFactory](backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java).
The Java suite pins all three fixed vehicle rates at short/long durations, proves
calculation leaves ticket fields unchanged and verifies factory selection. This is
a small clear policy inside real variation, not proof every Parking workflow is
simple or permission to remove its locks. The primary design reference is
[Google's complexity review guidance](https://google.github.io/eng-practices/review/reviewer/looking-for.html#complexity),
with Oracle Java 17 callback API references linked in the lesson. The example does
not purchase delivery, perform payment or implement an editable rules platform.

<a id="e40"></a>
### E40 — SOLID Pictures: five responsibility and contract comparisons

- [Pictures lesson](frontend/src/learning/lessons/solid-pictures.js) and its own [curated class model](frontend/src/learning/class-models/solid-pictures.js).
- Both SOLID lessons use the same [five before/after conceptual pictures](frontend/src/learning/diagrams/solid-principles.js) through the [shared renderer](frontend/src/learning/diagrams/SolidPrinciplesDiagram.jsx). The selected principle has named directed relationships, a preserved contract and tradeoff; complete text alternatives retain all five principles when selection changes.
- [Shared lesson assets](frontend/src/learning/solidLessonAssets.js) import all seven canonical [Java sources](frontend/src/learning/examples/solid/), [demo](frontend/src/learning/examples/solid/SolidDemo.java), [exact output fixture](frontend/src/learning/examples/solid-output.txt) and [five scalar snapshots](frontend/src/learning/examples/solid-snapshots.json) connect each picture to observable behavior.
- [SolidLessonExampleTest](backend/src/test/java/com/lld/learning/SolidLessonExampleTest.java) is the Java 17 verification contract for those exact sources, output and recorded fields. Its execution results remain pending parent validation; publication metadata and frontend checks alone do not prove the Java or pictures correct.

- [Lesson integration tests](frontend/src/__tests__/solidLessons.test.jsx) cover the two published views; [renderer tests](frontend/src/__tests__/solidPrinciplesDiagram.test.jsx) cover the shared selectable pictures and complete text. Their execution evidence is pending.

The teaching parcel example separates fee calculation from receipt wording (SRP),
supplies policies through a stable caller (OCP), exposes a subtype that rejects a
valid weight (LSP), separates online quoting from a desk's receipt role (ISP), and
moves the service's source dependency toward a policy contract with explicit
construction (DIP). Pictures are conceptual responsibility/contract views, not UML,
object snapshots or JVM execution. The curated class models remain separate: Pictures focuses on FeePolicy and four
implementations, including the deliberately invalid subtype; Code focuses on
CounterExamples client/ISP types plus FeePolicy/StandardFee. Both are partial views
with explicit omissions, not complete class inventories.

The abstraction is justified by stated variation and client contracts, not by
class count, interface syntax or injection alone. Pictures practice uses E02 at
`/parking-lot`: follow the enum-backed factory and selected pricing call, acknowledging
that the real service receives a factory rather than the lesson's direct policy.
E02's pricing seam, E04's wrappers and E09's observers are bounded production
comparison material, not automatic proof of all five principles or a production
parcel feature. Browser accessibility,
actual-route visual fidelity and deployed resource review remain separate gates.

<a id="e41"></a>
### E41 — SOLID Code: the same examples with explicit behavior evidence

- [Code lesson](frontend/src/learning/lessons/solid-code.js) and its own [curated class model](frontend/src/learning/class-models/solid-code.js), paired with E40's shared conceptual pictures.
- The [canonical solid directory](frontend/src/learning/examples/solid/) contains the before/after Java, including [CounterExamples](frontend/src/learning/examples/solid/CounterExamples.java), [FeePolicy](frontend/src/learning/examples/solid/FeePolicy.java), the policy implementations and [SolidDemo](frontend/src/learning/examples/solid/SolidDemo.java). Displayed sources are imported from these files rather than maintained as duplicate code strings.
- The shared [output](frontend/src/learning/examples/solid-output.txt) and [scalar snapshots](frontend/src/learning/examples/solid-snapshots.json) record results/rejections, including null where no result exists. [SolidLessonExampleTest](backend/src/test/java/com/lld/learning/SolidLessonExampleTest.java) checks compilation, exact output, recorded values and behavior boundaries; successful execution must be reported by the parent before being claimed here.

- [Lesson integration tests](frontend/src/__tests__/solidLessons.test.jsx) and [shared picture renderer tests](frontend/src/__tests__/solidPrinciplesDiagram.test.jsx) supply frontend coverage separate from the Java contract; successful runs remain a validation gate.

Before/after receipt equivalence is a bounded SRP observation. OCP keeps the caller
stable for the demonstrated policy extension; choosing or registering a new policy
still changes construction. LSP requires semantic acceptance and result guarantees,
not merely a compiling override. ISP follows actual client roles rather than a rule
that every interface have one method. DIP concerns dependency direction and who owns
the useful contract; constructor injection by itself is insufficient. Counterexamples
are deliberately runnable failures, not recommended production designs.

Both views reuse teaching Java but have separate lesson IDs, outcomes, assessments,
curated class-model files and isolated notes/review marks. Practice mappings remain
limited to inspected production behaviors; E02/E04/E09 do not certify whole modules
as SOLID. Code practice uses E04 at `/coffee-machine`: inspect CoffeeComponent,
real wrapper delegation and ingredient-map copying before stating supported
behavior promises. Implementing the interface does not prove every possible
substitution contract. The examples do not implement parcel purchase, payment, persistent state
or concurrent business workflows. Full parent Java/frontend regression checks,
browser and deployed release evidence remain pending for this integration.

### SOLID integration validation status — 2026-11-19

The final scoped global frontend run passed **89 tests across four files**:
`curriculum.test.js` (30), `curriculumCoverage.test.js` (9), `learnCatalog.test.jsx`
(28) and `learningLessons.test.jsx` (22), using
`--maxWorkers=1 --testTimeout=15000`. This covers publication/source/scalar-field
contracts, prerequisite order and graph consistency, all 69 audit rows and evidence
links, catalog discovery, guided navigation, planned recovery and isolated progress.
Publication/prerequisite/progress guards remain intact. E40/E41's dedicated
lesson/renderer tests, Java contract, full regression/build/chunk budgets, browser
and deployed resource checks still require separate parent evidence; the scoped
result does not complete those gates or Phase 3.

Parent combined local validation passes 2947 Java/1056 frontend tests, package,
lint/build/budgets, and 376 frozen browser checks across eight light/dark contexts.
The exact sources/output/scalars and both lessons' own class models are checked;
source/content review confirms the bounded practice claims. See the current
curriculum plan, release PR and `/home/prem/validation/lld-solid/` for commands,
local worker/timeout settings and evidence. CI and deployed delivery remain
separate gates; this does not close Phase 3 or the whole-module audit.

<a id="e42"></a>
### E42 — Dedicated Sequence Diagram interaction

The [lesson](frontend/src/learning/lessons/sequence-diagram.js),
[authored interaction](frontend/src/learning/diagrams/sequence-diagram.js),
[renderer](frontend/src/learning/diagrams/LessonSequenceDiagram.jsx), and
[source-curated class model](frontend/src/learning/class-models/sequence-diagram.js)
map actual instance calls and normal returned values from the
[canonical Java](frontend/src/learning/examples/sequence/).
[SequenceDiagramLessonExampleTest](backend/src/test/java/com/lld/learning/SequenceDiagramLessonExampleTest.java)
checks independent boundaries, exact output, recorded scalars/message order and
compiler limits. The [frontend checks](frontend/src/__tests__/sequenceDiagramLesson.test.jsx)
review both full transcripts and retained idle lifelines. Selection chooses separate
scenarios, not an alt fragment. Activations are schematic; vertical spacing is not
a duration scale or a universal global schedule. Parking practice traces the real
read-only scan/strategy call and does not equate this teaching example with its
concurrent payment workflow. Actual-route browser and combined release checks are
parent-owned gates.

<a id="e43"></a>
### E43 — Dedicated Activity Diagram control flow

The [lesson](frontend/src/learning/lessons/activity-diagram.js),
[activity model](frontend/src/learning/diagrams/activity-diagram.js),
[renderer](frontend/src/learning/diagrams/LessonActivityDiagram.jsx) and
[class model](frontend/src/learning/class-models/activity-diagram.js) map one
[RoomBookingService.request](frontend/src/learning/examples/activity/RoomBookingService.java)
execution. Complementary read-only guards select invalid, confirmed or occupied
outcomes before a common merge/return. Only confirmation changes the single slot;
rejection preserves the previous booking. Fork/join are explicitly contrasted
with this sequential workflow, and activity final differs from flow final.
[ActivityDiagramLessonExampleTest](backend/src/test/java/com/lld/learning/ActivityDiagramLessonExampleTest.java)
checks canonical Java, independent cases, output and all recorded scalars;
[frontend checks](frontend/src/__tests__/activityDiagramLesson.test.jsx) inspect
all nodes/flows and full text under selection. No concurrency, database, real
room service or whole Parking quality guarantee is inferred. Browser/release
checks remain separate from author-focused evidence.

<a id="e44"></a>
### E44 — Dedicated State Machine Diagram lifecycle

The [lesson](frontend/src/learning/lessons/state-machine-diagram.js),
[lifecycle model](frontend/src/learning/diagrams/state-machine-diagram.js),
[renderer](frontend/src/learning/diagrams/LessonStateMachineDiagram.jsx) and
[class model](frontend/src/learning/class-models/state-machine-diagram.js) map
[Reservation](frontend/src/learning/examples/statemachine/Reservation.java) and
[ReservationState](frontend/src/learning/examples/statemachine/ReservationState.java).
Explicit logical-minute inputs define accepted transitions; equality at the
expiry deadline rejects confirmation, overflow rejects before mutation, and
only accepted commands advance the recorded time. Internal inspect leaves entry/
exit counts unchanged; external renew executes exit/effect/entry. Terminal
outcomes remain readable while commands reject. Initial/completion vertices
are authored UML concepts, not extra Java enum states or object destruction.
[StateMachineDiagramLessonExampleTest](backend/src/test/java/com/lld/learning/StateMachineDiagramLessonExampleTest.java)
checks actual source, independent boundaries, rejection preservation, terminal
commands, output and all snapshots. The [frontend suite](frontend/src/__tests__/stateMachineDiagramLesson.test.jsx)
checks full text, retained vertices and scoped notation. Uber's actual transition
map is bounded comparison evidence; it is not this reservation model or a proof
of all UML semantics. Parent browser/combined/release review is a separate gate.

<a id="e45"></a>
### E45 — Singleton identity and dependency-managed lifetime

The [lesson](frontend/src/learning/lessons/singleton.js) and
[curated model](frontend/src/learning/class-models/singleton.js) bind to
[SharedPrintFees](frontend/src/learning/examples/singleton/SharedPrintFees.java),
ordinary configured policies and injected consumers. The
[Java suite](backend/src/test/java/com/lld/learning/SingletonLessonExampleTest.java)
checks independent fees/rejections, equal values without identity, isolated defining
loaders, bounded concurrent first access, negative external construction, exact
output and all recorded scalars. It separately checks the actual ATM descriptor's
identity and transition set. Private construction is an ordinary access boundary,
not a reflection security guarantee; initialization safety is separate from mutable
operational safety. Spring scope is compared as per bean definition/container.
The [frontend suite](frontend/src/__tests__/singletonLesson.test.jsx) verifies
canonical bindings, feedback, recorded values and typed text/pair views.

<a id="e46"></a>
### E46 — Factory Method creator-controlled creation

The [lesson](frontend/src/learning/lessons/factory-method.js),
[class model](frontend/src/learning/class-models/factory-method.js) and
[canonical Java](frontend/src/learning/examples/factorymethod/) give an inherited
export workflow an overridden creation operation. The separate simple selection
factory is a contrasting alternative. A method named factory or an EnumMap registry
alone does not establish creator-subclass-controlled construction. The
[Java suite](backend/src/test/java/com/lld/learning/FactoryMethodLessonExampleTest.java)
executes the exact displayed sources and independently checks the workflow, product
contracts, output and recorded states. Keep production selection factories labelled
as comparisons rather than retrofitting inheritance into working modules.

<a id="e47"></a>
### E47 — Abstract Factory related product families

The [lesson](frontend/src/learning/lessons/abstract-factory.js),
[class model](frontend/src/learning/class-models/abstract-factory.js) and
[canonical Java](frontend/src/learning/examples/abstractfactory/) supply related
checkout products through a family factory. Compatibility guarantees must be read
at the actual construction/client boundary: a shared interface alone does not
make mixing different families impossible. The
[Java suite](backend/src/test/java/com/lld/learning/AbstractFactoryLessonExampleTest.java)
checks the displayed contracts, distinct family behavior, rejection boundaries,
console output and scalar fixtures. No production related-family mapping is
asserted where the audit established only strategy selection. Compare this design
with Factory Method and a simple factory, including when their added structure
would be unnecessary.

<a id="e48"></a>
### E48 — Builder configuration and construction boundaries

The [lesson](frontend/src/learning/lessons/builder.js),
[class model](frontend/src/learning/class-models/builder.js) and
[ExportPlan](frontend/src/learning/examples/builder/ExportPlan.java) separate a
mutable draft from validated products, with a direct-constructor alternative.
Local setter rejection, complete-product validation, reuse and snapshot depth
have explicit contracts. The
[Java suite](backend/src/test/java/com/lld/learning/BuilderLessonExampleTest.java)
checks the displayed sources and fixtures plus bounded actual CacheBuilder/service
behavior. Do not infer that a mutable cache has the same immutability contract as
an ExportPlan, or that copied listener membership deep-copies callback objects.

<a id="e49"></a>
### E49 — Prototype polymorphic copying and alias limits

The [lesson](frontend/src/learning/lessons/prototype.js),
[class model](frontend/src/learning/class-models/prototype.js) and
[canonical card family](frontend/src/learning/examples/prototype/) define copying
through a common protocol. Assignment, shallow copying and independent nested
state are distinct. The
[Java suite](backend/src/test/java/com/lld/learning/PrototypeLessonExampleTest.java)
checks polymorphic concrete-kind preservation, root/nested independence, mutation
in both directions, invalid changes, output and recorded scalars. The supported
owned shape is bounded; no arbitrary cyclic graph, resource, persistence identity
or concurrent snapshot guarantee follows from the pattern name. Parking snapshots
from the sandbox are a bounded contrast, not a claimed production Prototype implementation.
Live Java repository aliases and copied mutable sandbox models are distinct boundaries.

## Structural publication evidence — 2026-12-01

The manifest now publishes seven structural lessons after Prototype, in the order
Adapter → Bridge → Composite → Decorator → Facade → Flyweight → Proxy. The last
available lesson suggests planned Iterator. This brings the inventory to 39
published / 30 planned within the unchanged 69 topics and five proposed-addition
labels. Durations are reading/practice estimates owned by the manifest, not
measured completion times. Canonical Java is executed by the named suites; browser
illustrations replay verified scalar fixtures rather than running a JVM.

The source and focused author checks below do not establish combined regression,
frozen browser fidelity or production delivery. Those remain parent validation
and release gates. Phase 4 remains open for all 11 behavioral patterns and the
cross-pattern comparison/application assessment; 18 concurrency topics, interview
preparation, recurring-domain UML integration and the separate module audit also
remain open.

<a id="e50"></a>
### E50 — Adapter argument/result translation at a stable client boundary

The [lesson](frontend/src/learning/lessons/adapter.js),
[class model](frontend/src/learning/class-models/adapter.js) and
[canonical Java](frontend/src/learning/examples/adapter/) translate recipient and
text into mailbox/UTF-8 arguments, then numeric status into a receipt without
changing AlertClient. [AdapterLessonExampleTest](backend/src/test/java/com/lld/learning/AdapterLessonExampleTest.java)
checks rejection precedence before invocation, byte limits and exact whitespace,
payload copying, target-only calls, output/scalars and compiler boundaries. Its
real StatsDecorator checks support a same-contract contrast, not a fabricated
production Adapter. Thermometer transfer practice changes units and failure
representation rather than merely renaming the pager.

<a id="e51"></a>
### E51 — Bridge with two independently exercised dimensions

The [lesson](frontend/src/learning/lessons/bridge.js),
[class model](frontend/src/learning/class-models/bridge.js) and
[canonical Java](frontend/src/learning/examples/bridge/) begin with direct text
assembly, then pair two Shape variants with two Renderer implementations.
[BridgeLessonExampleTest](backend/src/test/java/com/lld/learning/BridgeLessonExampleTest.java)
checks every pairing, forwarded primitives, atomic rejected movement, independent
positions and output/scalars. An independent client adds Ring and CompactRenderer
without changing existing types; a new unsupported primitive could require all
implementors to change. Parking policy composition remains a bounded source
contrast, not positive evidence for this two-dimension pattern.

<a id="e52"></a>
### E52 — Composite occurrence semantics and graph validity

The [lesson](frontend/src/learning/lessons/composite.js),
[class model](frontend/src/learning/class-models/composite.js) and
[canonical Java](frontend/src/learning/examples/composite/) expose common queries
for leaves and groups. Shared groups count once per occurrence, retained edits
remain live, and cycle checks reject before insertion. Child membership snapshots
share child objects; checked aggregate overflow does not roll back valid structure.
[CompositeLessonExampleTest](backend/src/test/java/com/lld/learning/CompositeLessonExampleTest.java)
checks these contracts, exact output/scalars and bounded actual Feature Flag
construction/evaluation/replacement behavior. The teaching graph's sealing, cycle
policy and additive identity are not claimed for arbitrary production Conditions.
The independent shipment exercise deliberately requires a strict tree with private
ownership metadata, rejecting duplicates and reparenting instead of reusing the
canonical graph's shared-occurrence policy.

<a id="e53"></a>
### E53 — Decorator wrapper order and a preserved base

The [lesson](frontend/src/learning/lessons/decorator.js),
[class model](frontend/src/learning/class-models/decorator.js) and
[canonical Java](frontend/src/learning/examples/decorator/) use one Quote contract
for base and fee/discount wrappers. Order, repeated layers, floored discount cents
and overflow have explicit contracts; the original base is retained unchanged.
[DecoratorLessonExampleTest](backend/src/test/java/com/lld/learning/DecoratorLessonExampleTest.java)
checks independent orders/boundaries, exact output/scalars and actual Coffee
construction/add-on behavior. Uniform signatures alone prove neither arbitrary
behavioral substitution nor immutable delegates; the lesson keeps those limits
separate from its bounded positive production mapping.

<a id="e54"></a>
### E54 — Facade coordination with subsystem-owned invariants

The [lesson](frontend/src/learning/lessons/facade.js),
[class model](frontend/src/learning/class-models/facade.js) and
[canonical Java](frontend/src/learning/examples/facade/) compare direct assembly
with one cohesive book operation. Pure checked pricing precedes reservation;
SeatLedger owns its complete capacity invariant across direct clients and shared
facades. [FacadeLessonExampleTest](backend/src/test/java/com/lld/learning/FacadeLessonExampleTest.java)
checks refusal/history, shared-ledger behavior, output/scalars and actual Parking
entry, isolated preview, paid exit, released spot and repeated-exit refusal.
Parking completeExit and releaseSpot remain separate operations; the facade does
not manufacture a cross-resource transaction or a Mediator peer protocol.

<a id="e55"></a>
### E55 — Flyweight intrinsic keys, context and retention

The [lesson](frontend/src/learning/lessons/flyweight.js),
[class model](frontend/src/learning/class-models/flyweight.js) and
[canonical Java](frontend/src/learning/examples/flyweight/) separate immutable
style values from external placement. [FlyweightLessonExampleTest](backend/src/test/java/com/lld/learning/FlyweightLessonExampleTest.java)
checks all key dimensions, exact strings, local identity versus equality,
independent contexts, rejected insertion and output/scalars. The pool strongly
retains distinct styles and constructs temporary lookup candidates even on hits;
no eviction, bounded memory, allocation-free lookup, concurrency or measured
performance benefit is promised. Public direct construction and separate pools
can yield equal but distinct styles. No positive production mapping is asserted.

<a id="e56"></a>
### E56 — Proxy validation, access and acquisition failure policies

The [lesson](frontend/src/learning/lessons/proxy.js),
[class model](frontend/src/learning/class-models/proxy.js) and
[canonical Java](frontend/src/learning/examples/proxy/) preserve the Report client
contract while refusing access and delaying delegate acquisition.
[ProxyLessonExampleTest](backend/src/test/java/com/lld/learning/ProxyLessonExampleTest.java)
checks invalid-input-before-denial, zero forbidden factory calls, throwing/null
acquisition with later explicit retry, retained delegates after read failure,
uncached results, supplier aliasing, map snapshots and exact output/scalars.
Permissions are fixed per instance; this is not revocable authentication or a
security boundary against direct access. Single-thread confinement, absent
resource cleanup and the no-positive-production-mapping limit remain explicit.

## Authoritative semantic references

These references constrain future teaching; they are not evidence that its lesson
already exists. The audit's code-role interpretations and no-mapping decisions are
explicitly distinguished from their API/specification contracts.

- [Java 17 Thread.State](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Thread.State.html): six JVM states, not operating-system states or application task labels.
- [Java 17 ReentrantLock](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html): reentrancy, fairness and untimed/timed acquisition contracts.
- [Java 17 ConcurrentHashMap.compute](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html#compute(K,java.util.function.BiFunction)): atomic mapping updates can block contending updates; atomicity does not establish lock-free progress.
- [Java 17 class initialization](https://docs.oracle.com/javase/specs/jls/se17/html/jls-12.html#jls-12.4): initialization semantics for class-associated instances.
- [Spring bean scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html): per-container/per-bean-definition scope is not identical to a class-enforced Singleton. The current documentation may target a later framework; use only this scope distinction, not unsupported new APIs in the Spring Boot 3.2 project.
- [OMG UML 2.5.1 specification entry point](https://www.omg.org/spec/UML/2.5.1/About-UML): normative notation reference for the five connected views.

## Exit gate and update rules

Phase 0 is satisfied by this complete topic-to-outcome/prerequisite/evidence/gap/
exercise mapping and its reviewed source register, not by pretending the gaps are
delivered. `curriculumCoverage.test.js` guards coverage, references, prerequisite
consistency/cycles and the corrected ATM claim; it does not automatically certify
every architectural interpretation above. The actual implementation/call paths
were manually inspected and the relevant Java suites remain required validation.

When publishing a lesson, update its matrix row and manifest status together, add
compile-tested examples and explained assessments, and verify actual practice links.
Preserve the five proposed-addition labels. The remaining 30 topic deliveries,
curriculum integration/release gates, and separate 60-module UX review remain open.


<a id="e57"></a>
### E57 — Iterator delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/iterator.js) and [class model](frontend/src/learning/class-models/iterator.js) use canonical Java: [IteratorDemo.java](frontend/src/learning/examples/iterator/IteratorDemo.java), [ReadingList.java](frontend/src/learning/examples/iterator/ReadingList.java), [TitleIterator.java](frontend/src/learning/examples/iterator/TitleIterator.java).
[Output](frontend/src/learning/examples/iterator-output.txt) and [five scalar steps](frontend/src/learning/examples/iterator-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/IteratorLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/iteratorLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E07 proves JDK Iterator consumption in Cache, not a custom production iterator. The teaching iterator snapshots membership and immutable strings, with independent cursors, exhaustion and unsupported removal.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e58"></a>
### E58 — Observer delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/observer.js) and [class model](frontend/src/learning/class-models/observer.js) use canonical Java: [Bulletin.java](frontend/src/learning/examples/observer/Bulletin.java), [Notice.java](frontend/src/learning/examples/observer/Notice.java), [NoticeLog.java](frontend/src/learning/examples/observer/NoticeLog.java), [NoticeObserver.java](frontend/src/learning/examples/observer/NoticeObserver.java), [ObserverDemo.java](frontend/src/learning/examples/observer/ObserverDemo.java).
[Output](frontend/src/learning/examples/observer-output.txt) and [five scalar steps](frontend/src/learning/examples/observer-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/ObserverLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/observerLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E09 verifies one Inventory publication and both actual observers. Production uses equality registration, mutable StockAlert references and permits nested publication; the teaching subject has different explicit identity and nesting policies.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e59"></a>
### E59 — Strategy delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/strategy.js) and [class model](frontend/src/learning/class-models/strategy.js) use canonical Java: [CappedTariff.java](frontend/src/learning/examples/strategy/CappedTariff.java), [PerUnitTariff.java](frontend/src/learning/examples/strategy/PerUnitTariff.java), [QuoteDesk.java](frontend/src/learning/examples/strategy/QuoteDesk.java), [StrategyDemo.java](frontend/src/learning/examples/strategy/StrategyDemo.java), [Tariff.java](frontend/src/learning/examples/strategy/Tariff.java), [Tariffs.java](frontend/src/learning/examples/strategy/Tariffs.java).
[Output](frontend/src/learning/examples/strategy-output.txt) and [five scalar steps](frontend/src/learning/examples/strategy-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/StrategyLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/strategyLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E02 verifies actual Parking factory resolution and pricing dispatch. Production uses double-valued Ticket/time semantics; the teaching integer-cents policies have their own checked/capped arithmetic contract.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e60"></a>
### E60 — Command delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/command.js) and [class model](frontend/src/learning/class-models/command.js) use canonical Java: [CommandDemo.java](frontend/src/learning/examples/command/CommandDemo.java), [CommandHistory.java](frontend/src/learning/examples/command/CommandHistory.java), [Cursor.java](frontend/src/learning/examples/command/Cursor.java), [ShiftCommand.java](frontend/src/learning/examples/command/ShiftCommand.java), [UndoableCommand.java](frontend/src/learning/examples/command/UndoableCommand.java).
[Output](frontend/src/learning/examples/command-output.txt) and [five scalar steps](frontend/src/learning/examples/command-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/CommandLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/commandLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E06 verifies the actual Tic Tac Toe service path and concrete-command undo. GameCommand itself exposes execute only; mutable Game aliases and the finished-game undo policy limit the claim.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e61"></a>
### E61 — State delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/state.js) and [class model](frontend/src/learning/class-models/state.js) use canonical Java: [DraftState.java](frontend/src/learning/examples/state/DraftState.java), [Publication.java](frontend/src/learning/examples/state/Publication.java), [PublicationState.java](frontend/src/learning/examples/state/PublicationState.java), [PublishedState.java](frontend/src/learning/examples/state/PublishedState.java), [ScheduledState.java](frontend/src/learning/examples/state/ScheduledState.java), [StateDemo.java](frontend/src/learning/examples/state/StateDemo.java).
[Output](frontend/src/learning/examples/state-output.txt) and [five scalar steps](frontend/src/learning/examples/state-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/StateLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/stateLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E03/E12 support actual class-per-state protocols and guarded ATM/Elevator paths. Elevator retains a raw fixture setter and identity no-ops; the teaching publication protocol is not a hardware-safety or universal mutation guarantee.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e62"></a>
### E62 — Template Method delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/template-method.js) and [class model](frontend/src/learning/class-models/template-method.js) use canonical Java: [Entry.java](frontend/src/learning/examples/templatemethod/Entry.java), [OptionalValue.java](frontend/src/learning/examples/templatemethod/OptionalValue.java), [ReadTemplate.java](frontend/src/learning/examples/templatemethod/ReadTemplate.java), [RequireValue.java](frontend/src/learning/examples/templatemethod/RequireValue.java), [TemplateMethodDemo.java](frontend/src/learning/examples/templatemethod/TemplateMethodDemo.java).
[Output](frontend/src/learning/examples/template-method-output.txt) and [five scalar steps](frontend/src/learning/examples/template-method-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/TemplateMethodLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/templateMethodLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E10 verifies the actual final KV read template, overriding hooks and time observation after lookup. Production hooks may return aliases while repository reads copy; ATM Transaction remains an inheritance counterexample.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e63"></a>
### E63 — Visitor delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/visitor.js) and [class model](frontend/src/learning/class-models/visitor.js) use canonical Java: [Article.java](frontend/src/learning/examples/visitor/Article.java), [CostVisitor.java](frontend/src/learning/examples/visitor/CostVisitor.java), [Element.java](frontend/src/learning/examples/visitor/Element.java), [LabelVisitor.java](frontend/src/learning/examples/visitor/LabelVisitor.java), [Video.java](frontend/src/learning/examples/visitor/Video.java), [Visitor.java](frontend/src/learning/examples/visitor/Visitor.java), [VisitorDemo.java](frontend/src/learning/examples/visitor/VisitorDemo.java).
[Output](frontend/src/learning/examples/visitor-output.txt) and [five scalar steps](frontend/src/learning/examples/visitor-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/VisitorLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/visitorLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E23 has no verified positive production Visitor mapping. The new Article/Video accept/visit protocol supplies genuine double dispatch; ordinary recursive Condition evaluation and Consumer.accept are contrasts.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e64"></a>
### E64 — Mediator delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/mediator.js) and [class model](frontend/src/learning/class-models/mediator.js) use canonical Java: [FormMediator.java](frontend/src/learning/examples/mediator/FormMediator.java), [MediatorDemo.java](frontend/src/learning/examples/mediator/MediatorDemo.java), [PlainForm.java](frontend/src/learning/examples/mediator/PlainForm.java), [ReviewForm.java](frontend/src/learning/examples/mediator/ReviewForm.java), [SubmitButton.java](frontend/src/learning/examples/mediator/SubmitButton.java), [TextField.java](frontend/src/learning/examples/mediator/TextField.java).
[Output](frontend/src/learning/examples/mediator-output.txt) and [five scalar steps](frontend/src/learning/examples/mediator-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/MediatorLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/mediatorLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E23 has no verified positive production peer/mediator mapping. The canonical form colleagues exchange events through a mediator with explicit identity and rejection rules; arbitrary service orchestration is not relabelled Mediator.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e65"></a>
### E65 — Memento delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/memento.js) and [class model](frontend/src/learning/class-models/memento.js) use canonical Java: [Editor.java](frontend/src/learning/examples/memento/Editor.java), [History.java](frontend/src/learning/examples/memento/History.java), [MementoDemo.java](frontend/src/learning/examples/memento/MementoDemo.java).
[Output](frontend/src/learning/examples/memento-output.txt) and [five scalar steps](frontend/src/learning/examples/memento-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/MementoLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/mementoLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E23 has no verified positive production originator/memento/caretaker mapping. Canonical Editor/History provide opaque owner-bound saves and bounded restore history. E06 Command undo is contrast evidence, not proof of Memento.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e66"></a>
### E66 — Chain of Responsibility delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/chain-of-responsibility.js) and [class model](frontend/src/learning/class-models/chain-of-responsibility.js) use canonical Java: [ChainDemo.java](frontend/src/learning/examples/chain/ChainDemo.java), [Decision.java](frontend/src/learning/examples/chain/Decision.java), [FragileGate.java](frontend/src/learning/examples/chain/FragileGate.java), [Gate.java](frontend/src/learning/examples/chain/Gate.java), [Parcel.java](frontend/src/learning/examples/chain/Parcel.java), [PrepaidGate.java](frontend/src/learning/examples/chain/PrepaidGate.java), [WeightGate.java](frontend/src/learning/examples/chain/WeightGate.java).
[Output](frontend/src/learning/examples/chain-of-responsibility-output.txt) and [five scalar steps](frontend/src/learning/examples/chain-of-responsibility-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/ChainOfResponsibilityLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/chainOfResponsibilityLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E11 verifies actual Coupon rejection before redemption/discount. Passing delegates and rejection stops; production mutable setNext links are distinct from the teaching fixed links and confer no concurrent-rewiring guarantee.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.


<a id="e67"></a>
### E67 — Interpreter delivery and bounded evidence

The [lesson](frontend/src/learning/lessons/interpreter.js) and [class model](frontend/src/learning/class-models/interpreter.js) use canonical Java: [And.java](frontend/src/learning/examples/interpreter/And.java), [Context.java](frontend/src/learning/examples/interpreter/Context.java), [Expression.java](frontend/src/learning/examples/interpreter/Expression.java), [InterpreterDemo.java](frontend/src/learning/examples/interpreter/InterpreterDemo.java), [Not.java](frontend/src/learning/examples/interpreter/Not.java), [Or.java](frontend/src/learning/examples/interpreter/Or.java), [Variable.java](frontend/src/learning/examples/interpreter/Variable.java).
[Output](frontend/src/learning/examples/interpreter-output.txt) and [five scalar steps](frontend/src/learning/examples/interpreter-snapshots.json) are verified by [the Java test](backend/src/test/java/com/lld/learning/InterpreterLessonExampleTest.java), including independent public-client behavior and relevant compiler boundaries. [UI checks](frontend/src/__tests__/interpreterLesson.test.jsx) render sources, recorded values, feedback and complete model alternatives.

E08 verifies the actual Feature Flag DTO grammar, validated tree construction and recursive interpretation. Its n-ary operators, open Condition family, mutable context and missing-attribute semantics differ from the teaching binary Boolean AST with immutable bindings.

The independent transfer exercise is specified in the matrix and lesson rubric. Recorded steps are verified Java results, not browser JVM execution. Author checks and parent integration/release evidence are distinct; publication alone does not close whole-curriculum or module review.

## Concurrency delivery evidence — 2026-12-01

All eighteen frozen author slices report 157 focused Java /104 focused UI checks,
including the final four patterns at 37 Java /20 UI. Publication is 68 delivered
and one planned interview topic. Combined concurrency release and the independent
59 remaining module audits stay open.

<a id="e68"></a>
### E68 — introduction-to-concurrency delivery

[Lesson](frontend/src/learning/lessons/introduction-to-concurrency.js); [curated class model](frontend/src/learning/class-models/introduction-to-concurrency.js).
Canonical sources and recorded fixtures: [Capacity.java](frontend/src/learning/examples/concurrencyintro/Capacity.java), [IntroExperiment.java](frontend/src/learning/examples/concurrencyintro/IntroExperiment.java), [IntroReport.java](frontend/src/learning/examples/concurrencyintro/IntroReport.java), [OwnedThreads.java](frontend/src/learning/examples/concurrencyintro/OwnedThreads.java), [introduction-to-concurrency-output.txt](frontend/src/learning/examples/introduction-to-concurrency-output.txt), [introduction-to-concurrency-snapshots.json](frontend/src/learning/examples/introduction-to-concurrency-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/IntroductionToConcurrencyLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/introductionToConcurrencyLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E13 compares real Parking search/claim and ticket-exit guards; staged stale reads do not estimate natural race probability.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e69"></a>
### E69 — concurrency-vs-parallelism delivery

[Lesson](frontend/src/learning/lessons/concurrency-vs-parallelism.js); [curated class model](frontend/src/learning/class-models/concurrency-vs-parallelism.js).
Canonical sources and recorded fixtures: [OwnedThreads.java](frontend/src/learning/examples/parallelism/OwnedThreads.java), [TaskPlan.java](frontend/src/learning/examples/parallelism/TaskPlan.java), [WorkComparison.java](frontend/src/learning/examples/parallelism/WorkComparison.java), [WorkReport.java](frontend/src/learning/examples/parallelism/WorkReport.java), [concurrency-vs-parallelism-output.txt](frontend/src/learning/examples/concurrency-vs-parallelism-output.txt), [concurrency-vs-parallelism-snapshots.json](frontend/src/learning/examples/concurrency-vs-parallelism-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ConcurrencyVsParallelismLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/concurrencyVsParallelismLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E18 ForkJoin sorting is comparison evidence, not proof of occupied CPU cores; unfinished lifetimes are not throughput measurements.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e70"></a>
### E70 — processes-vs-threads delivery

[Lesson](frontend/src/learning/lessons/processes-vs-threads.js); [curated class model](frontend/src/learning/class-models/processes-vs-threads.js).
Canonical sources and recorded fixtures: [CounterChild.java](frontend/src/learning/examples/processthreads/CounterChild.java), [OwnedThreads.java](frontend/src/learning/examples/processthreads/OwnedThreads.java), [ProcessComparison.java](frontend/src/learning/examples/processthreads/ProcessComparison.java), [ProcessReport.java](frontend/src/learning/examples/processthreads/ProcessReport.java), [SharedCounter.java](frontend/src/learning/examples/processthreads/SharedCounter.java), [processes-vs-threads-output.txt](frontend/src/learning/examples/processes-vs-threads-output.txt), [processes-vs-threads-snapshots.json](frontend/src/learning/examples/processes-vs-threads-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ProcessesVsThreadsLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/processesVsThreadsLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E17 provides JVM worker context; child JVMs exchange tiny pipe responses and can still share OS resources.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e71"></a>
### E71 — thread-lifecycle delivery

[Lesson](frontend/src/learning/lessons/thread-lifecycle.js); [curated class model](frontend/src/learning/class-models/thread-lifecycle.js).
Canonical sources and recorded fixtures: [OwnedThreads.java](frontend/src/learning/examples/threadlifecycle/OwnedThreads.java), [StateExperiment.java](frontend/src/learning/examples/threadlifecycle/StateExperiment.java), [StateObservation.java](frontend/src/learning/examples/threadlifecycle/StateObservation.java), [ThreadLifecycleDemo.java](frontend/src/learning/examples/threadlifecycle/ThreadLifecycleDemo.java), [threadlifecycle-output.txt](frontend/src/learning/examples/threadlifecycle-output.txt), [threadlifecycle-snapshots.json](frontend/src/learning/examples/threadlifecycle-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ThreadLifecycleLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/threadLifecycleLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E17 task/pool statuses are not JVM thread states; intrinsic BLOCKED differs from AQS waiting and TERMINATED follows actual join.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e72"></a>
### E72 — race-conditions delivery

[Lesson](frontend/src/learning/lessons/race-conditions.js); [curated class model](frontend/src/learning/class-models/race-conditions.js).
Canonical sources and recorded fixtures: [CriticalCounter.java](frontend/src/learning/examples/raceconditions/CriticalCounter.java), [OwnedThreads.java](frontend/src/learning/examples/raceconditions/OwnedThreads.java), [RaceConditionsDemo.java](frontend/src/learning/examples/raceconditions/RaceConditionsDemo.java), [RaceExperiment.java](frontend/src/learning/examples/raceconditions/RaceExperiment.java), [RaceResult.java](frontend/src/learning/examples/raceconditions/RaceResult.java), [SplitCounter.java](frontend/src/learning/examples/raceconditions/SplitCounter.java), [raceconditions-output.txt](frontend/src/learning/examples/raceconditions-output.txt), [raceconditions-snapshots.json](frontend/src/learning/examples/raceconditions-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/RaceConditionsLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/raceConditionsLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E13 supports guarded claims; volatile visibility does not make compound updates atomic.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e73"></a>
### E73 — mutex delivery

[Lesson](frontend/src/learning/lessons/mutex.js); [curated class model](frontend/src/learning/class-models/mutex.js).
Canonical sources and recorded fixtures: [LedgerSnapshot.java](frontend/src/learning/examples/mutex/LedgerSnapshot.java), [MutexDemo.java](frontend/src/learning/examples/mutex/MutexDemo.java), [MutexExperiment.java](frontend/src/learning/examples/mutex/MutexExperiment.java), [MutexResult.java](frontend/src/learning/examples/mutex/MutexResult.java), [OwnedThreads.java](frontend/src/learning/examples/mutex/OwnedThreads.java), [ReservationLedger.java](frontend/src/learning/examples/mutex/ReservationLedger.java), [mutex-output.txt](frontend/src/learning/examples/mutex-output.txt), [mutex-snapshots.json](frontend/src/learning/examples/mutex-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/MutexLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/mutexLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E13/E15 support whole-invariant exclusion, balanced ownership and cooperative cancellation, not multi-resource atomicity.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e74"></a>
### E74 — semaphores delivery

[Lesson](frontend/src/learning/lessons/semaphores.js); [curated class model](frontend/src/learning/class-models/semaphores.js).
Canonical sources and recorded fixtures: [PermitGate.java](frontend/src/learning/examples/semaphores/PermitGate.java), [SemaphoreExperiment.java](frontend/src/learning/examples/semaphores/SemaphoreExperiment.java), [SemaphoresDemo.java](frontend/src/learning/examples/semaphores/SemaphoresDemo.java), [semaphores-output.txt](frontend/src/learning/examples/semaphores-output.txt), [semaphores-snapshots.json](frontend/src/learning/examples/semaphores-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/SemaphoresLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/semaphoresLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E16 separates H/O permits from a barrier; committed bonds do not imply departure, reset or rollback. PR #200 releases acquired H/O permits in finally after failure, preserving committed bonds and broken-barrier behavior (RCA-149).
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e75"></a>
### E75 — condition-variables delivery

[Lesson](frontend/src/learning/lessons/condition-variables.js); [curated class model](frontend/src/learning/class-models/condition-variables.js).
Canonical sources and recorded fixtures: [Publication.java](frontend/src/learning/examples/conditionvariables/Publication.java), [ConditionExperiment.java](frontend/src/learning/examples/conditionvariables/ConditionExperiment.java), [ConditionVariablesDemo.java](frontend/src/learning/examples/conditionvariables/ConditionVariablesDemo.java), [condition-variables-output.txt](frontend/src/learning/examples/condition-variables-output.txt), [condition-variables-snapshots.json](frontend/src/learning/examples/condition-variables-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ConditionVariablesLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/conditionVariablesLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E15 has reusable queue predicates; the teaching one-shot publication lifecycle differs and notification does not transfer ownership.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e76"></a>
### E76 — locking-granularity delivery

[Lesson](frontend/src/learning/lessons/locking-granularity.js); [curated class model](frontend/src/learning/class-models/locking-granularity.js).
Canonical sources and recorded fixtures: [KeyLedger.java](frontend/src/learning/examples/lockinggranularity/KeyLedger.java), [GranularityExperiment.java](frontend/src/learning/examples/lockinggranularity/GranularityExperiment.java), [LockingGranularityDemo.java](frontend/src/learning/examples/lockinggranularity/LockingGranularityDemo.java), [locking-granularity-output.txt](frontend/src/learning/examples/locking-granularity-output.txt), [locking-granularity-snapshots.json](frontend/src/learning/examples/locking-granularity-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/LockingGranularityLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/lockingGranularityLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E13 whole-search locking and E14 exclusive segments have distinct scope. Aggregate size is not one atomic snapshot; unlocked cross-segment trace reads are limited.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e77"></a>
### E77 — reentrant-locks delivery

[Lesson](frontend/src/learning/lessons/reentrant-locks.js); [curated class model](frontend/src/learning/class-models/reentrant-locks.js).
Canonical sources and recorded fixtures: [NestedCounter.java](frontend/src/learning/examples/reentrantlocks/NestedCounter.java), [ReentranceExperiment.java](frontend/src/learning/examples/reentrantlocks/ReentranceExperiment.java), [ReentrantLocksDemo.java](frontend/src/learning/examples/reentrantlocks/ReentrantLocksDemo.java), [reentrant-locks-output.txt](frontend/src/learning/examples/reentrant-locks-output.txt), [reentrant-locks-snapshots.json](frontend/src/learning/examples/reentrant-locks-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ReentrantLocksLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/reentrantLocksLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E13 sandbox nested getState illustrates reacquisition; only the final release admits another owner.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e78"></a>
### E78 — deadlock delivery

[Lesson](frontend/src/learning/lessons/deadlock.js); [curated class model](frontend/src/learning/class-models/deadlock.js).
Canonical sources and recorded fixtures: [DeadlockDemo.java](frontend/src/learning/examples/deadlock/DeadlockDemo.java), [DeadlockExperiment.java](frontend/src/learning/examples/deadlock/DeadlockExperiment.java), [DeadlockResult.java](frontend/src/learning/examples/deadlock/DeadlockResult.java), [OrderedPair.java](frontend/src/learning/examples/deadlock/OrderedPair.java), [RunSupport.java](frontend/src/learning/examples/deadlock/RunSupport.java), [deadlock-output.txt](frontend/src/learning/examples/deadlock-output.txt), [deadlock-snapshots.json](frontend/src/learning/examples/deadlock-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/DeadlockLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/deadlockLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E20 ordered booking locks support prevention; the teaching interruptible cycle is bounded and cleaned up.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e79"></a>
### E79 — livelock delivery

[Lesson](frontend/src/learning/lessons/livelock.js); [curated class model](frontend/src/learning/class-models/livelock.js).
Canonical sources and recorded fixtures: [LivelockDemo.java](frontend/src/learning/examples/livelock/LivelockDemo.java), [LivelockResult.java](frontend/src/learning/examples/livelock/LivelockResult.java), [PoliteActors.java](frontend/src/learning/examples/livelock/PoliteActors.java), [RunSupport.java](frontend/src/learning/examples/livelock/RunSupport.java), [livelock-output.txt](frontend/src/learning/examples/livelock-output.txt), [livelock-snapshots.json](frontend/src/learning/examples/livelock-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/LivelockLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/livelockLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E23 has no verified positive production mapping; controlled finite retries do not prove perpetual livelock or scheduler fairness.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e80"></a>
### E80 — timed-locking delivery

[Lesson](frontend/src/learning/lessons/timed-locking.js); [curated class model](frontend/src/learning/class-models/timed-locking.js).
Canonical sources and recorded fixtures: [BudgetLock.java](frontend/src/learning/examples/timedlocking/BudgetLock.java), [RunSupport.java](frontend/src/learning/examples/timedlocking/RunSupport.java), [TimedLockDemo.java](frontend/src/learning/examples/timedlocking/TimedLockDemo.java), [TimedLockExperiment.java](frontend/src/learning/examples/timedlocking/TimedLockExperiment.java), [TimedLockResult.java](frontend/src/learning/examples/timedlocking/TimedLockResult.java), [timed-locking-output.txt](frontend/src/learning/examples/timed-locking-output.txt), [timed-locking-snapshots.json](frontend/src/learning/examples/timed-locking-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/TimedLockingLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/timedLockingLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E21 immediate tryLock is not a timed lock acquisition; domain TTL and acquisition budgets differ.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e81"></a>
### E81 — compare-and-swap delivery

[Lesson](frontend/src/learning/lessons/compare-and-swap.js); [curated class model](frontend/src/learning/class-models/compare-and-swap.js).
Canonical sources and recorded fixtures: [CasDemo.java](frontend/src/learning/examples/cas/CasDemo.java), [CasExperiment.java](frontend/src/learning/examples/cas/CasExperiment.java), [CasResult.java](frontend/src/learning/examples/cas/CasResult.java), [RunSupport.java](frontend/src/learning/examples/cas/RunSupport.java), [SlotValue.java](frontend/src/learning/examples/cas/SlotValue.java), [StockCounter.java](frontend/src/learning/examples/cas/StockCounter.java), [TakeResult.java](frontend/src/learning/examples/cas/TakeResult.java), [VersionedSlot.java](frontend/src/learning/examples/cas/VersionedSlot.java), [compare-and-swap-output.txt](frontend/src/learning/examples/compare-and-swap-output.txt), [compare-and-swap-snapshots.json](frontend/src/learning/examples/compare-and-swap-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/CompareAndSwapLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/compareAndSwapLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E19 stock CAS is one-counter evidence, not globally lock-free checkout; identity, equality, ABA and retry exhaustion remain explicit.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e82"></a>
### E82 — signaling delivery

[Lesson](frontend/src/learning/lessons/signaling.js); [curated class model](frontend/src/learning/class-models/signaling.js).
Canonical sources and recorded fixtures: [ReadyGate.java](frontend/src/learning/examples/signaling/ReadyGate.java), [SignalingExperiment.java](frontend/src/learning/examples/signaling/SignalingExperiment.java), [SignalingDemo.java](frontend/src/learning/examples/signaling/SignalingDemo.java), [signaling-output.txt](frontend/src/learning/examples/signaling-output.txt), [signaling-snapshots.json](frontend/src/learning/examples/signaling-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/SignalingLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/signalingLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E15 mutation precedes signal under one queue lock; notification is neither a stored permit nor a delivered job.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e83"></a>
### E83 — producer-consumer delivery

[Lesson](frontend/src/learning/lessons/producer-consumer.js); [curated class model](frontend/src/learning/class-models/producer-consumer.js).
Canonical sources and recorded fixtures: [BoundedChannel.java](frontend/src/learning/examples/producerconsumer/BoundedChannel.java), [ProducerConsumerExperiment.java](frontend/src/learning/examples/producerconsumer/ProducerConsumerExperiment.java), [ProducerConsumerDemo.java](frontend/src/learning/examples/producerconsumer/ProducerConsumerDemo.java), [producer-consumer-output.txt](frontend/src/learning/examples/producer-consumer-output.txt), [producer-consumer-snapshots.json](frontend/src/learning/examples/producer-consumer-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ProducerConsumerLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/producerConsumerLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E15 production finite take attempts differ from teaching close/drain; FIFO removal does not order completion.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e84"></a>
### E84 — thread-pool-pattern delivery

[Lesson](frontend/src/learning/lessons/thread-pool-pattern.js); [curated class model](frontend/src/learning/class-models/thread-pool-pattern.js).
Canonical sources and recorded fixtures: [OwnedPool.java](frontend/src/learning/examples/threadpoolpattern/OwnedPool.java), [ThreadPoolPatternExperiment.java](frontend/src/learning/examples/threadpoolpattern/ThreadPoolPatternExperiment.java), [ThreadPoolPatternDemo.java](frontend/src/learning/examples/threadpoolpattern/ThreadPoolPatternDemo.java), [thread-pool-pattern-output.txt](frontend/src/learning/examples/thread-pool-pattern-output.txt), [thread-pool-pattern-snapshots.json](frontend/src/learning/examples/thread-pool-pattern-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ThreadPoolPatternLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/threadPoolPatternLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E17 raw Runnable workers differ from JDK submit/Future failure behavior; drained queued Futures are explicitly cancelled, without rollback of running effects. PR #200 fixed finally bookkeeping; unchecked failures still do not automatically replace workers. The integrated normal-idle callback can restore a pending consumer only after normal idle exit with no surviving worker and no immediate shutdown. Admission also ensures a consumer at zero workers. Pending-work disposition, ended-attempt counts, caller-run termination and raw-Runnable ownership limits remain explicit (RCA-150/153/164).
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e85"></a>
### E85 — reader-writer delivery

[Lesson](frontend/src/learning/lessons/reader-writer.js); [curated class model](frontend/src/learning/class-models/reader-writer.js).
Canonical sources and recorded fixtures: [SnapshotStore.java](frontend/src/learning/examples/readerwriter/SnapshotStore.java), [ReaderWriterExperiment.java](frontend/src/learning/examples/readerwriter/ReaderWriterExperiment.java), [ReaderWriterDemo.java](frontend/src/learning/examples/readerwriter/ReaderWriterDemo.java), [reader-writer-output.txt](frontend/src/learning/examples/reader-writer-output.txt), [reader-writer-snapshots.json](frontend/src/learning/examples/reader-writer-snapshots.json).
[Java contract checks](backend/src/test/java/com/lld/learning/ReaderWriterLessonExampleTest.java) compile the exact Java 17 sources and independently probe behavior and cleanup;
[UI checks](frontend/src/__tests__/readerWriterLesson.test.jsx) cover recorded values, feedback and readable model alternatives.
The matrix records the independent transfer exercise. E14 is an exclusive-segment contrast. E10 lifecycle shared admission also admits per-key writes; SnapshotStore alone supplies the textbook data-write-exclusive example.
Browser steps replay Java observations; they do not execute a JVM. Author checks do not replace combined release gates.

<a id="e86"></a>
### E86 — Interview reasoning and timed independent practice

[Lesson](frontend/src/learning/lessons/answering-lld-interviews.js),
[curated class model](frontend/src/learning/class-models/answering-lld-interviews.js)
and [practice data](frontend/src/learning/interview-practice/data.js) connect the
full ten-step answer to one bounded Parking owner. Canonical
[InterviewParkingLot.java](frontend/src/learning/examples/interview/InterviewParkingLot.java),
[ParkingTicket.java](frontend/src/learning/examples/interview/ParkingTicket.java),
[ParkingSnapshot.java](frontend/src/learning/examples/interview/ParkingSnapshot.java),
[InterviewWalkthrough.java](frontend/src/learning/examples/interview/InterviewWalkthrough.java)
and [InterviewDemo.java](frontend/src/learning/examples/interview/InterviewDemo.java)
provide immutable receipts/counts, validated input, whole-invariant locking,
read-only preview, rejected-repeat preservation and checked overflow boundaries.
Exact [output](frontend/src/learning/examples/interview-output.txt) and
[five recorded steps](frontend/src/learning/examples/interview-snapshots.json)
are verified by [14 Java checks](backend/src/test/java/com/lld/learning/InterviewLessonExampleTest.java),
including independent clients, real owned races, public-record validation and
negative private-access compilation. This does not claim durability, provider
payments, authentication, fairness or recovery from JVM resource exhaustion.

The inspected production Parking workflow uses gate/type/strategy selection,
separate ticket/spot locks and mutable internal models. A one-winner test does not
prove a cross-resource transaction or rollback if an arbitrary pricing strategy
throws. This contrast is explicit rather than an invented production pattern.

[Lesson UI checks](frontend/src/__tests__/interviewLesson.test.jsx) pass eight;
[practice UI checks](frontend/src/__tests__/interviewPractice.test.jsx) pass 22.
The guided tool inventory and independent expense-review mocks require distinct
invariants, request/failure traces and justified extension choices. Weak/strong
answers support manual reflection, not a score. Timing is optional with explicit
start/pause/resume/reset, monotonic elapsed sampling and owned interval cleanup.
Case-specific notes and reflections use their own bounded session draft; lesson
and module progress stay separate. Export remains usable when saving fails.
RCA-155 covers worst-case JSON escaping and non-destructive hydration. Source/UI
checks do not substitute for actual-route visual and production release evidence.

## Current release status — 2026-12-19

The delivered rows retain their canonical outcomes, prerequisites, evidence limits
and distinct assessments. Scoped SOLID, behavioral, concurrency and Interview
release gates are complete in PRs #193, #199, #201 and #203 respectively; their
author-time pending statements are superseded. PR #205 shipped shared integration,
and #209 passed complete regression plus dependency hardening. Latest hosted proof
covers 94 Interview checks and 276 rendered lesson visits/four contexts, with all
69 notes retained through reload. This does not certify every module workflow,
every accessibility criterion. Scoped Phase 7 acceptance is recorded separately in the final plan ledger. See the
current plan and completion matrix for the remaining acceptance gates.
