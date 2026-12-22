# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

`AGENTS.md` is the other half of this context and is **authoritative for per-module behaviour** —
what each of the 60 modules seeds, which service methods exist, which patterns it demonstrates.
Read the relevant module section there before changing a module. This file covers the commands and
the cross-cutting structure that no single module file reveals.

For the current UI/UX completion scope and the next-agent prompt, read
`COMPLETION_HANDOFF.md`. The historical `ROADMAP.md` covers completed module creation.

## Commands

Run everything through WSL (`wsl <command>`) — the repo lives on a Windows drive.

```bash
# Backend (Java 17 / Maven, run from backend/)
mvn test                                  # latest validated: 3978 tests, 388 suites
mvn test -Dtest=SplitwiseServiceTest      # one class
mvn test -Dtest='SplitwiseServiceTest#someTestMethod'            # one method
mvn test -Dtest='com.lld.config.*Test'    # one package's suites
mvn package                               # -> target/lld-all-0.0.1-SNAPSHOT.jar
mvn -o -q compile                         # fast syntax check, no tests

# Frontend (Node 20 / Vite, run from frontend/)
npx vitest run                            # latest validated: 1707 tests, 142 files
npx vitest run src/__tests__/routing.test.js          # one file
npx vitest run -t "<substring of test name>"           # one test by name
npm run build                             # entry chunk must stay under 500 kB (CI gates this)
```

**Never start the servers.** The user runs `mvn spring-boot:run` / `npm run dev` (or `./start.sh`)
manually and controls their lifecycle. Building, packaging and testing are fine; starting a process
that binds port 59190 or 53000 is not.

Backend on 59190, frontend on 53000 — both overridable via `BACKEND_PORT` / `FRONTEND_PORT`
env vars (application.properties, vite.config.js, docker-compose.yml, and start.sh all read
them; defaults live in the IANA dynamic/private range so they don't collide with common dev
ports). Swagger at `http://localhost:59190/swagger-ui.html`.

## Architecture

**One Spring Boot JAR, one React SPA, no database.** All state is in-memory (`ConcurrentHashMap`
+ `ReentrantLock`) and resets on restart — that is deliberate, since the point of the repo is to
demonstrate design and concurrency, not persistence.

**The backend owns all business logic; the frontend is a thin API shell.** A page must not
reimplement a rule (fare calculation, state transitions, lock ordering) that a service already
enforces — if the UI needs a decision, it calls an endpoint.

### Backend layout

`backend/src/main/java/com/lld/{module}/` with `controller / service / model / repository /
strategy / exception / config` sub-packages. `LldApplication` boots all module packages at once
(`concurrency` nests nine primitive sub-packages of its own: `blockingqueue`, `bloomfilter`,
`concurrenthashmap`, `fizzbuzz`, `foobar`, `h2o`, `mergesort`, `ttlcache`, `zeroevenodd` — 51
standalone modules + those 9 concurrency primitives = the 60 LLD problems the frontend exposes as
individual pages).
Each module typically has a `{Module}Initializer` (`@PostConstruct` seed data) and a facade
`{Module}Service` that the controller delegates to wholesale.

`com.lld.config` is the shared layer every module depends on:

| Class | Role |
|---|---|
| `DomainException` | Abstract base — **a class, not an interface**, because `@ExceptionHandler` needs `Class<? extends Throwable>`. Each module's base exception `extends` it. |
| `ErrorResponse` | The response record: `error`, `code`, `status`, `timestamp`. |
| `GlobalExceptionHandler` | `@RestControllerAdvice`. Deliberately narrow — handles `DomainException`, `IllegalArgumentException`/`IllegalStateException`, `NoSuchElementException`. **Do not add a broad `RuntimeException` handler**; it would swallow Spring's own request-parsing exceptions. |

Concrete exceptions carry `@ResponseStatus(...)`; the handler reads it via `AnnotationUtils`.
Never hand-build an error body with `Map.of("error", e.getMessage())` — `Map.of` rejects nulls and
`getMessage()` is null for NPEs.

Modules with an interactive UI simulation expose an **isolated `/sim/*` endpoint set** backed by a
separate sandbox instance, so the demo cannot corrupt the real one.

### Frontend layout

`frontend/src/lld/{module}/` — one folder per module, containing `{Name}Page.jsx` and `api.js`
(thin wrappers over `utils/api.js`'s `apiFetch`, which normalises errors into `ApiError`).

`App.jsx` globs `./lld/**/*Page.jsx` **without `eager`** and wraps each in `React.lazy`. Eagerness
here is a real regression, not a style choice: it once put all 45 pages in a 1,474 kB entry chunk.
CI fails the build if the entry chunk exceeds 500 kB.

`LldPage` is the shared shell. It renders the `design` and `diagram` tabs **itself** and suppresses
`children` for them — a page that also renders `<ClassDiagram>` for those tabs is writing dead code.
Design components take a `module` prop (not `lldKey`, not `moduleKey`). Its function-children render
prop is called as `children(tab, setTab)` — the second argument (added alongside the RCA-055 fix so
`shoppingcart`'s checkout could still jump to the Orders tab after migrating off its own local
`activeTab` state) is optional and every pre-existing caller ignores it; reach for it only when a
page genuinely needs to switch tabs programmatically.

KV Store/CAS keeps draft/result ownership above this shell and attaches a request
scope only while a live tab is visible. Preserve last good reads; only a typed
`KeyNotFoundException`/404 is a miss. Prevent duplicate writes synchronously, ignore
late results and keep unknown outcomes explicit. A fresh read plus a user decision
permits another write; it does not prove cancellation or rollback of the old one
(RCA-109). The KV simulation subsequently shipped in #174: a separate Java sandbox
coordinator owns operation/event boundaries, joins real workers before reset and
returns detached snapshots (RCA-111). Browser playback uses seven acknowledged
steps, not fabricated thread scheduling. See `COMPLETION_HANDOFF.md` for final
review evidence and the separate hosted-deployment verification limit.

KV HTTP value fields are actual strings, numeric fields are whole JSON integers,
and omitted/null TTL means no expiry. Keep checked TTL multiplication and expiry
addition; rejected inputs cannot append commands or change state. The typed
`InvalidKvRequestException` is HTTP 400. CAS experiments accept 1–32 workers
(default eight), validated before seeding or allocating the pool (RCA-110).

### Learning curriculum

Phase 0 evidence is in `LLD_CURRICULUM_COVERAGE.md`: all 69 topics have explicit
outcomes, recommended prerequisites, implementation evidence or a no-mapping
decision, exercises and delivery gaps. Keep its graph aligned with the canonical
manifest; an audit row is not a published lesson. The coverage test also guards
the corrected ATM/KV teaching contracts and shrinkable shared pattern-card grid.

`/learn` and `/learn/:lessonId` are lazy routes backed by the canonical publication
manifest in `src/learning/curriculum.js`. Sixty-nine lessons are implemented: How to
Learn LLD plus all fifteen OOP/relationship concepts (including the four proposed
supplemental fundamentals), followed by their connected OOP capstone, the
five dedicated UML lessons and DRY, YAGNI and KISS Principles plus connected SOLID Pictures and Code lessons and all five creational, seven structural and eleven behavioral patterns, plus all eighteen concurrency topics and Answering LLD Interviews. All 69 topics are implemented, with none planned. All
sixty-nine lessons have source-curated class models with selectable typed connectors
and complete text alternatives; Phase 2 content/assessment/local visual review is
complete. All five dedicated UML lessons are implemented; independent module release/audit gates
remain open. `OopOverviewExampleTest` compiles the
capstone sources and verifies its five snapshots/output and compiler boundaries. Planned
topics must not be presented as delivered content. Lesson data stays separate from
module design data. Its displayed `.java` files live under `src/learning/examples/`
and are compiled by `ClassesAndObjectsExampleTest`, `OopExamplesTest` and
`StateBoundariesExampleTest`, including output
and visual-state contracts. The six new lessons add `HowToLearnLldExampleTest`,
`MethodSelectionLessonExampleTest`, `StaticMembersLessonExampleTest`,
`AggregationLessonExampleTest`, `CompositionLessonExampleTest` and
`DependencyExampleTest`. Use Case Diagram adds `UseCaseDiagramLessonExampleTest`
for canonical `usecase/` Java, output and six scalar/trace states. Its optional lazy
`lesson.diagram` actor/ellipse/subject view is separate from `classModel`; selection
retains all nodes and complete text. Do not infer ownership, sequence, Java
inheritance or authorization from the role/goal view. DRY adds `DryLessonExampleTest` for the exact `dry/` Java,
output/five recorded steps, shared fee boundaries, rejected-write preservation and
real Parking policy reuse with isolated state. Its prerequisite remains Encapsulation;
sharing knowledge must not merge unrelated rules or mutable quote records. Actual-route
visual/deployment checks for new lessons are separate release evidence. Frontend
deployment does not need backend source files.

YAGNI and KISS keep only Classes and Objects as their prerequisite. Their canonical `yagni/` and `kiss/` Java, exact output and five scalar steps each are checked by `YagniLessonExampleTest` and `KissLessonExampleTest`. YAGNI contrasts speculative scope with an approved pickup change; KISS preserves a fixed fee contract while removing needless indirection. Practice mappings are bounded Tic Tac Toe scope review and Parking flat pricing, not blanket claims about the modules. Guided order continues DRY → YAGNI → KISS → SOLID Pictures → SOLID Code. YAGNI/KISS release and production evidence is recorded in PR #190; SOLID release and production evidence is recorded in PR #193.
SOLID Pictures and Code share seven canonical `solid/` Java files, `solid-output.txt`, five scalar snapshots and `solidLessonAssets.js`; `SolidLessonExampleTest` compiles the exact files and checks independent contracts/output/fixtures plus client compiler boundaries. The before/after `principles` picture renderer is lazy, uses labelled conceptual relations rather than UML and preserves all five normal-size transcripts under a native disclosure. Each lesson keeps its own source-curated class model, distinct assessment and independent exercise. Signature realization is not behavioral LSP; construction/registration still change under the bounded OCP extension, and DIP is claimed only at the fee boundary. Keep the intentionally broken bulky/printing alternatives labelled and preserve the recorded-Java vs browser distinction. The dedicated UML lessons and scoped curriculum acceptance are complete; independent module audits remain open.


The dedicated Sequence, Activity and State Machine lessons use canonical `sequence/`, `activity/` and `statemachine/` Java, verified output/scalars and their own curated class models. `SequenceDiagramLessonExampleTest`, `ActivityDiagramLessonExampleTest` and `StateMachineDiagramLessonExampleTest` check the displayed sources. Lazy diagram kinds `sequence`, `activity` and `state-machine` preserve complete normal-size text and all authored lifelines/nodes under selection. Sequence rejection is a normally returned value, not an exception; separate flow buttons are not an alt frame. Activity decisions/merges are not fork/join synchronization. State-machine time is explicit logical-minute input: only accepted commands advance lastMinute, so rejected confirm(22) can still be followed by valid confirm(13) after accepted minute12; cancel(22) and expire(22) can share an outcome. Final completion retains readable Java outcomes, not object destruction or JVM thread states. Keep internal inspection distinct from external renewal and preserve checked-overflow/rejection state. The provenance guard supports records while checking declaration-kind agreement. Next-planned hints use the first ready planned topic in canonical order, not a slice after the last published topic. Scoped curriculum acceptance is complete; independent whole-module release/audit gates remain open.

The creational batch adds canonical Singleton identity/lifetime, creator-subclass Factory Method, related-product Abstract Factory, validated incremental Builder and polymorphic Prototype copying. Keep simple selection factories distinct, copy-depth and compatibility limits explicit, and actual module practice bounded. Guided order continues from Prototype into Adapter. All eleven behavioral patterns and eighteen concurrency topics are implemented; Interview scoped release completed in PR #203; Scoped curriculum Phase 7 is accepted; independent module audits remain open.

Structural lessons cover Adapter, Bridge, Composite, Decorator, Facade, Flyweight and Proxy with canonical Java/output/scalars, curated class models and independent assessments. Adapter translates a genuinely incompatible pager contract, preserves whitespace and documents validation precedence. Bridge has a direct baseline and two independently extensible axes; neither has a claimed positive production mapping. Composite allows shared acyclic nodes and counts occurrences, not unique tasks or exclusive ownership. Feature Flag AND/OR evaluate short-circuit while describe visits all nodes (RCA-143). Decorator keeps one component contract and makes wrapper order explicit; CoffeeMachine mapping is bounded. Facade simplifies workflow while actual Parking rules remain in their owners; completeExit then releaseSpot is not one cross-resource transaction. Flyweight separates immutable intrinsic style from per-use placement, with exact complete keys and explicit per-pool identity/retention limits. Proxy validates before refusal/acquisition, retries failed construction only on a later call and retains a successfully obtained delegate after read failure; no revocation, resource cleanup or concurrency guarantee is claimed. Flyweight/Proxy have no positive production mapping. Guided tail continues Adapter → Bridge → Composite → Decorator → Facade → Flyweight → Proxy, then Iterator. All eleven behavioral patterns and the cross-pattern assessment are implemented; Interview scoped release completed in PR #203; Scoped curriculum Phase 7 is accepted; independent module-audit gates remain open.

Behavioral lessons cover Iterator, Observer, Strategy, Command, State, Template Method, Visitor, Mediator, Memento, Chain of Responsibility and Interpreter with canonical Java, verified output/scalars, curated class models and independent assessment. Keep snapshot membership distinct from deep element copying; observer recipient snapshots and RuntimeException continuation distinct from Error propagation; state objects distinct from enum transition tables; Visitor double dispatch distinct from overload selection; and Interpreter evaluation short-circuiting distinct from complete descriptions. Actual module mappings remain bounded by each lesson.
The lazy `/learn/pattern-review` and `/learn/uml-review` practice routes are outside the 69-topic manifest. Their App-level session providers preserve bounded drafts across related-lesson navigation, outside the pathname-keyed error boundary; reload/close clears them. Export is an explicit text snapshot. Do not persist these drafts in module/lesson storage or treat rubrics as mastery scores. UML practice shares one six-file canonical reservation protocol across all five views, six observations, three mismatch tasks and an independent decline-branch exercise. Optional nonempty `model.legend` paragraphs belong to the authored state-machine model; the shared renderer uses a neutral fallback (RCA-146). Source regions support keyboard scrolling.

Answering LLD Interviews displays five canonical `examples/interview/` Java sources:
`InterviewParkingLot`, `ParkingTicket`, `ParkingSnapshot`, `InterviewWalkthrough` and
`InterviewDemo`. `InterviewLessonExampleTest` compiles the exact files with JDK 17
and verifies output, five recorded scalar snapshots, independent contracts,
preserved-state/overflow boundaries, compiler access and owned contention. Keep
the standalone teaching lot separate from its bounded actual Parking comparison;
no external payment recovery or cross-resource transaction guarantee is claimed.

The ten worked Parking steps cover scope, use cases, invariants, responsibilities,
contracts, interactions, failures, concurrency, tests and tradeoffs. Distinct mocks
use partially guided workshop tool rental and independent expense review. Each mock
has notes bounded to 6000 characters plus manual reflections. These drafts and the
selected prompt use `sessionStorage` key `lld-interview-practice-v1`, separate from
lesson storage and module progress/import/export. Reload can restore drafts when
storage is available; explicit export keeps a separate copy. The optional monotonic
timer resets on departure/reload and never submits or grades work. Manual reflection
is not a mastery score.

Phase 5 concurrency release is closed by PR #201 and the expanded frozen-main local
grid: 2488 browser checks across all eighteen concurrency lessons, both themes and
320/390/768/1280 widths (eight contexts). Phase 6 Interview scoped release
completed separately in PR #203. The #209 real-network repeat passes 94 Interview
checks and 276 rendered lesson visits/four contexts with all 69 notes retained.
Scoped curriculum Phase 7 is accepted; the independent module matrix remains open: eight
modules are locally closed and 52 await local sign-off. Hosted workflow acceptance
is a separate gate; lesson visits do not close module workflows.

Airline/Auction scoped releases shipped in PR #212 (`b7b2f28`) and PR #213
(`9ed8af4`), each with seven green PR checks, successful main CI and both
production deployments. PR213's full baseline is 3978 Java checks/388 suites and
1697 UI checks/141 files; lint has zero errors/13 retained warnings, audit zero
findings, and chunk sizes are 316765/45643 bytes. Focused evidence is 327 Airline
Java checks/eight suites plus 34 UI checks and 80 Auction Java checks/six suites.
Airline input/terminal cancellation/cabin work and Auction captured-generation
ownership/teaching metadata are shipped. A frozen merged grid covers 320 views
across 16 module-theme-width contexts using real Java MockMvc over stdin, not live
HTTP E2E. Screenshot review found a stale Airline error banner after successful
recovery. The RCA-195 recovery correction retains the original passenger and
command flight/sandbox, owns pending Refresh and clears obsolete errors only
after successful reads. Independent review added the cancelled-booking flight
case. Final evidence is 37 focused checks, 3978 Java/388 suites, 1707 UI/142 files,
lint zero errors/13 retained warnings, audit zero and passing build budgets.
The final frozen-build review passes 176 views/eight contexts; source/dist remain
unchanged. This uses real Java MockMvc stdin with disk assets, not live HTTP E2E
or provider settlement; proof: /home/prem/validation/airline-recovery-context. A newer source-only Auction acceptance report identifies further
bid-threshold, recovery, confirmation/departure, race-completion and presentation
boundaries; it adds no runtime proof or closure. The matrix stays at eight local
closures/52 pending. Release proof: /home/prem/validation/module-state-completion/FINAL_RELEASE_PROOF.json
and completion-audit.json; pending Auction findings:
/home/prem/validation/auction-acceptance-readonly/REPORT.md. `COMPLETION_HANDOFF.md`
tracks remaining gates; PR213 counts remain the dated release baseline.

`useLessonProgress` owns the separate `lld-lessons-v1` key. Resume writes must read
the current storage before merging, and notes are bounded at 2000 characters. Do not
mix lesson and module-reviewed state or call review marks mastery. `PageErrorBoundary`
handles failed route imports/rendering; lesson-content failures explicitly reload the
document because a same-document retry was ineffective in production Chromium.

### Design-data content

Every module's prose lives in **one file per module**: `src/data/design/{module}.js` and
`src/data/diagrams/{module}.js`, re-exported through the `designDetails.js` / `classDiagrams.js`
barrels. This split exists because both used to be single giant object literals, and JavaScript
silently discarded duplicate keys at parse time — 653 lines of content vanished before any lookup
ran (RCA-002). **Never add a second key for the same module.**

`src/data/moduleKeys.js` (`resolveModuleData`, `ALIAS_MAP`) is the *only* id→data resolver. New
spellings go in `ALIAS_MAP`, never into a component — the duplicated resolvers are how the two
components drifted apart in the first place.

**Class diagrams (`src/data/diagrams/{module}.js`) show the domain design only** — no exception
classes (no `XxxException` entries, no `throws`/`extends DomainException` relationships) and no
simulation plumbing (no `SimEvent`/`{Module}SimService` classes, no `sim*`-prefixed fields or
methods, no `/sim/*` labels on relationships). The simulation tab exists purely so a user can watch
the flow/sequence play out; it is not part of the class design and clutters the diagram if shown
there (issues #47, #48). This does not apply to `src/data/sequences/{module}.js` — a sequence
diagram walking a `/sim/*` request is fine, since sequence diagrams are about flow, not structure.

### Module maturity is uneven

All 60 modules now have backends — the last three concurrency primitives (`bloom-filter`,
`concurrent-hashmap`, `merge-sort`) graduated from frontend-only fake animations to real Java
backends with genuine threads, and five more modules (`threadpool`, `featureflag`, `notification`,
`jobscheduler`, `workflow`) have since been added at the same bar; `designDataCoverage.test.js`'s
`PENDING_DESIGN_CONTENT` allowlist is empty. **splitwise**, **logging** and **uber** are the
reference implementations — match their depth (layered packages, real patterns, typed exceptions,
concurrency tests, `/sim/*` engine) when building out a module.

`designDataCoverage.test.js` holds a `PENDING_DESIGN_CONTENT` allowlist of modules still lacking
full design data. Filling one in means removing it from that list.

## Guard-rail suites

These fail the build when a new module is half-wired, so read the failure rather than working
around it:

- `config/DomainExceptionContractTest` — every concrete `DomainException` declares
  `@ResponseStatus`, and none maps to 5xx.
- `config/GlobalExceptionHandlerTest` — all 54 exception→status mappings, explicitly.
- `config/ErrorContractIntegrationTest` — real MockMvc requests, proving the advice is registered
  and framework routing is untouched.
- `__tests__/designDataCoverage.test.js` — every id any page requests resolves; no duplicate barrel
  keys; no diagram edge pointing at an undeclared class.
- `__tests__/routing.test.js` — every home card links to a real route, every route has a file,
  every page file is routed, catch-all exists.
- `__tests__/accessibilityContracts.test.js` — every routed page renders through `LldPage`, every
  conditional banner/error (`{error && <div…>}` or `if (error) return <div…>`) is a
  `role="alert"`/`role="status"` region, and status tokens stay ≥ 4.5:1 on their tints.
- `__tests__/statusSurfaces.test.js` — filled status/accent palettes, hover effects and shared
  role pairing. Text/link colors and text-free indicators keep their separate theme roles.
- `__tests__/revealFocus.test.jsx` — reveal/hide preserves a stable keyboard focus location and
  design sections expose their selected state without changing attempt/reveal storage.

## Skills

Project skills live in `.claude/skills/<name>/SKILL.md` and are invocable with `/<name>`.
They encode the conventions below as executable procedure — prefer invoking one over
re-deriving the steps.

| Skill | Use it for |
|---|---|
| `/new-lld` | Add a brand-new LLD problem end to end — backend, page, data, tests, docs |
| `/upgrade-lld` | Raise an existing module to the 17-criteria reference bar |
| `/audit-lld` | Read-only gap analysis of a module (or all of them) against those criteria |
| `/simulation` | Create or improve the 8-step interactive 2D simulation tab and its `/sim/*` engine |
| `/class-diagram` | Create or improve `data/diagrams/<module>.js` |
| `/design-details` | Create or improve `data/design/<module>.js` |
| `/lld-tests` | Write the four test flavours — service, strategy, repository, concurrency |
| `/rca` | Add a structured six-section incident entry to `RCA.md` |
| `/ship` | Run suites, branch, commit, push, open the PR |

Typical chains: `/audit-lld` → `/upgrade-lld` → `/ship` for improving a module;
`/new-lld` → `/simulation` → `/lld-tests` → `/ship` for adding one.

## Workflow rules

**Never commit to `main`.** Branch off main (`<type>/<short-slug>`), conventional-commit messages,
push, open a PR (`gh pr create --base main --fill`), merge only when CI is green. Required checks
are `Backend — mvn test` and `Frontend — vitest + build` (names must match `ci.yml` exactly).
Run both suites locally first so CI confirms rather than discovers.

**After resolving any non-trivial issue** (concurrency race, build failure, port collision,
serialization bug, environment discrepancy), add a structured entry to `RCA.md` with all six
sections: Overview & Severity, Symptoms & Error Logs, Root Cause, Diagnostic Commands,
Step-by-Step Resolution, Preventative Measures.

## Known troubleshooting

A single hard javac error aborts Lombok's annotation processing, producing a flood of spurious
"cannot find symbol" errors on generated getters/setters in unrelated files. Fix the first real
error and the rest disappear — don't chase them individually.
