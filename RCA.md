# Root Cause Analysis (RCA) & Incident Log

A centralized engineering log documenting issues, root cause analyses, diagnostic steps, and resolutions encountered during development and deployment of the **LLD-with-UI** portfolio.

---

## 📑 Incident Index

| RCA # | Date | Component / Domain | Issue Summary | Status |
|---|---|---|---|---|
| [RCA-128](#rca-128-live-atm-transition-focus-could-overwrite-a-newer-focus-choice) | 2026-10-28 | ATM / CI Validation | Deferred focus overwrote a newer control choice; form presence was not readiness | Pre-paint focus handoff plus strict readiness/focus regression |
| [RCA-127](#rca-127-class-model-viewer-skipped-a-heading-level) | 2026-10-28 | Learning / Accessibility | A fixed viewer h4 followed a class-model h2 | Contextual native heading level; module h4 default retained |
| [RCA-126](#rca-126-atm-sandbox-snapshots-and-request-burst-reported-stale-results) | 2026-10-28 | ATM / Sandbox State | Mutable unlocked snapshots and first-response selection hid final state; HTTP success was counted as approval | Coherent detached reads, selected-session checks and explicit UI recovery implemented |
| [RCA-125](#rca-125-atm-sandbox-resource-cards-expanded-the-mobile-page) | 2026-10-28 | ATM / Responsive Simulation | Intrinsic grid/flex minimums made account and cassette cards overflow by 149px at 320px | Resolved with scoped shrinkable tracks and wrapped rows |
| [RCA-124](#rca-124-a-visited-next-suggestion-lost-its-catalog-focus-target) | 2026-10-27 | Learning / Navigation Continuity | Recording a real lesson visit promoted the suggestion to Continue while restoration still trusted the old control ID | Resolved by matching the originating lesson across hero roles |
| [RCA-123](#rca-123-browser-validation-read-assets-while-vite-replaced-the-build-directory) | 2026-10-27 | Validation / Production Assets | Rebuilding Vite during a browser matrix deleted files still being served by its route handler | Resolved by serving an isolated build snapshot |
| [RCA-122](#rca-122-catalog-bookmarks-could-overwrite-newer-lesson-notes) | 2026-10-27 | Learning / Saved Progress | Metadata writes used stale hook state and could overwrite notes saved by another tab before its storage event arrived | Resolved with latest-read merge and failed-write session retention |
| [RCA-120](#rca-120-atm-greedy-policies-rejected-feasible-withdrawals) | 2026-10-27 | ATM / Exact Dispensing | Greedy choices rejected feasible stock; int totals overflowed | Resolved for fixed denominations; broader ATM gaps open |
| [RCA-118](#rca-118-atm-teaching-claims-exceeded-implemented-workflow-contracts) | 2026-10-27 | ATM / Teaching Audit | State, rollback and snapshot claims exceeded Java contracts; planner mapping drifted | Teaching corrected; runtime gaps open |
| [RCA-119](#rca-119-a-kv-lifecycle-test-confused-task-completion-with-thread-death) | 2026-10-27 | KV / Concurrency Test Reliability | Captured worker threads were checked for physical termination before waiting for their final executor bookkeeping to return | Resolved without changing runtime behavior |
| [RCA-117](#rca-117-a-wsl-instance-restart-terminated-validation-and-agent-handles) | 2026-10-27 | Environment / Validation Recovery | WSL shutdown/restart removed live validation processes and agent handles while preserving worktree files | Recovered; validation rerun from preserved sources |
| [RCA-116](#rca-116-atm-requests-could-corrupt-balances-or-debit-more-than-the-dispensed-notes) | 2026-10-27 | ATM / Request and Amount Validation | Nonpositive/non-finite deposits, truncated withdrawals and malformed request fields could mutate money or fail outside the domain contract | Resolved for live/sandbox request validation |
| [RCA-115](#rca-115-atm-live-state-was-lost-and-operations-could-overlap) | 2026-10-26 | ATM / Live Workspace | Tab-local session state, unguarded mutations and stale reads lost confirmed state and obscured failures | Frontend resolved; backend validation and hosted integration follow-up remain |
| [RCA-114](#rca-114-large-valid-expiry-timestamps-were-misreported-as-unknown-writes) | 2026-10-26 | KV / Response Presentation | A valid Java expiry outside browser numeric/date limits rejected the entire acknowledged record and could block further live operations | Resolved |
| [RCA-113](#rca-113-async-tests-observed-intermediate-states-before-the-required-outcome) | 2026-10-26 | Frontend / Async Test Reliability | Heading insertion preceded focus and error clearance preceded reset acknowledgement; immediate assertions intermittently observed intermediate states | Resolved |
| [RCA-112](#rca-112-class-diagram-colors-and-selection-toolbar-reduced-readability-and-keyboard-usability) | 2026-10-26 | Shared Class Diagrams / Accessibility | Identifier colors were reused behind white text; selected-class controls clipped, lacked a consistent touch height and lost keyboard focus on Clear | Resolved |
| [RCA-111](#rca-111-kv-sandbox-operations-could-interleave-and-responses-exposed-live-events) | 2026-10-23 | KV / Sandbox Lifecycle | Reset split mutations from event commit, returned events leaked mutable history, and interrupted coordinators could leave workers running | Resolved; local module browser review complete |
| [RCA-110](#rca-110-kv-request-coercion-crashed-on-missing-values-and-silently-overflowed-ttls) | 2026-10-23 | Backend / KV Request Validation | Missing/null fields threw NPEs, structured values were stringified, TTL overflow disabled expiry, and race sizes were unbounded | Resolved; sandbox snapshot/lifecycle audit remains open |
| [RCA-109](#rca-109-kv-read-failures-were-reported-as-missing-keys-and-writes-could-overlap) | 2026-10-23 | Frontend / KV Live Workspace | Every failed GET became a false 404; unguarded mutations and stale responses could mislead users | Resolved in live workspace; full module audit remains open |
| [RCA-108](#rca-108-the-spa-rewrite-returned-html-for-vercels-analytics-script) | 2026-10-23 | Deployment / Vercel Routing | The SPA fallback captured reserved platform and asset paths; the live analytics script returned HTML and threw a syntax error | Resolved; deployed routing verified |
| [RCA-107](#rca-107-recorded-lesson-values-collapsed-meaningful-whitespace) | 2026-10-23 | Curriculum / Illustration Fidelity | Normal HTML whitespace collapsed recorded input spaces; narrow field columns split implementation names on mobile | Resolved |
| [RCA-106](#rca-106-kv-map-updates-and-log-appends-could-replay-in-different-orders) | 2026-10-23 | Backend / KV / Concurrency | Separate map mutation and command append let replay restore an older value or retain a pre-reset write | Resolved |
| [RCA-105](#rca-105-shared-design-pattern-cards-overflowed-a-320px-page) | 2026-10-23 | Shared Learning UI / Mobile | A fixed 320px grid minimum exceeded the available width after page padding | Resolved |
| [RCA-104](#rca-104-kv-learning-views-overstated-atomicity-immutability-and-durability) | 2026-10-23 | KV Store / Teaching Contracts | Atomic compute was called lock-free, mutable entries were called immutable, and retained-memory replay was called durability proof | Resolved |
| [RCA-103](#rca-103-atm-learning-data-invented-a-transaction-template-method) | 2026-10-23 | ATM / Design Accuracy | Design prose, diagram, filter and README described an execution method absent from the Java transaction record | Resolved |
| [RCA-102](#rca-102-java-example-output-checks-assumed-checkout-and-runtime-newlines-matched) | 2026-10-21 | Curriculum / Windows-WSL Portability | A CRLF text checkout differed from the same Java output emitted with Linux LF | Resolved |
| [RCA-101](#rca-101-recording-a-lesson-visit-overwrote-newer-cross-tab-notes) | 2026-10-21 | Curriculum / Browser Storage | Resume metadata was written from a stale initialization snapshot | Resolved |
| [RCA-100](#rca-100-a-failed-lazy-route-blanked-the-application) | 2026-10-21 | Frontend / Route Recovery | Suspense handled pending imports but there was no boundary for rejected imports or render failures | Resolved |
| [RCA-099](#rca-099-retrying-a-failed-lesson-import-did-not-fetch-the-content-again) | 2026-10-21 | Curriculum / Lazy Loading | A same-document import retry remained rejected after a transient chunk failure | Resolved |
| [RCA-098](#rca-098-shared-learning-controls-had-low-contrast-and-lost-focus-on-disclosure) | 2026-10-18 | Frontend / Shared Learning UI | Text accent colors were reused as fills; revealing solutions moved keyboard focus to BODY | Resolved |
| [RCA-097](#rca-097-parking-duration-depended-on-the-visitors-timezone) | 2026-10-18 | Parking / Time Display | A timezone-free server timestamp was subtracted from the browser clock | Resolved |
| [RCA-096](#rca-096-parking-sandbox-reset-and-returned-snapshots-were-not-isolated-from-mutations) | 2026-10-18 | Parking / Sandbox | Reset bypassed mutation locks and responses exposed live mutable models and events | Resolved |
| [RCA-095](#rca-095-parking-live-workflows-hid-load-failures-and-allowed-unsafe-retries) | 2026-10-18 | Parking / Frontend | Silent gate errors, stale-data loss, duplicate requests and ambiguous payment retry | Resolved |
| [RCA-094](#rca-094-status-text-tokens-were-reused-as-filled-control-backgrounds) | 2026-10-18 | Frontend / Theme & Accessibility | Bright dark-theme status fills washed out white labels; light warning controls also used dark foregrounds | Resolved |
| [RCA-093](#rca-093-logging-simulation-displayed-filter-outcomes-that-java-never-applied) | 2026-10-18 | Logging / Sandbox & Playback | Local-only threshold, incorrect startup telemetry, and timed pipeline claims diverged from Java behavior | Resolved |
| [RCA-092](#rca-092-returning-to-a-visible-tab-started-overlapping-polls) | 2026-10-18 | Frontend / Shared Polling | Visibility events bypassed request serialization and created competing poll loops | Resolved |
| [RCA-091](#rca-091-empty-successful-api-responses-were-reported-as-json-failures) | 2026-10-18 | Frontend / API Client | Empty HTTP 200 responses from successful mutations rejected during JSON parsing | Resolved |
| [RCA-090](#rca-090-logging-console-hid-failures-and-submitted-the-wrong-root-threshold) | 2026-10-18 | Frontend / Logging Framework | Silent failures, discarded MDC, duplicate writes, wrong root threshold, and polling-driven scroll | Resolved |
| [RCA-087](#rca-087-welcome-tour-added-a-duplicate-history-entry-on-arrival-from-the-learning-hub) | 2026-10-05 | Frontend / Navigation | First-visit welcome added a duplicate Home entry and interrupted Back to the hub | Resolved |
| [RCA-001](#rca-001-swagger-ui-404-not-found-due-to-external-windows-tomcat-9-port-9090-collision) | 2026-08-18 | Backend / Swagger UI / Networking | `404 Not Found` (Apache Tomcat/9.0.68) on port 9090 due to background host process | Resolved |
| [RCA-002](#rca-002-duplicate-object-literal-keys-silently-discarding-design-content) | 2026-08-20 | Frontend / Data Layer | Duplicate keys in `designDetails.js` / `classDiagrams.js` let JavaScript discard 653 lines of richer content at parse time | Resolved |
| [RCA-003](#rca-003-domain-exceptions-surfacing-as-http-500-with-the-message-stripped) | 2026-08-20 | Backend / Error Contract | 23 domain exceptions across 4 modules returned bare `500` instead of the documented 4xx codes | Resolved |
| [RCA-004](#rca-004-eager-import-metaglob-shipping-all-45-module-pages-in-the-entry-chunk) | 2026-08-20 | Frontend / Bundling | Every visitor downloaded a 1,474 kB entry chunk containing all 45 pages | Resolved |
| [RCA-005](#rca-005-mismatched-prop-names-and-a-missing-route-alias-rendering-blank-pages) | 2026-08-20 | Frontend / Wiring | `lldKey` / `moduleKey` prop typos and a missing route alias produced blank tabs and a blank page | Resolved |
| [RCA-006](#rca-006-check-then-act-race-assigning-one-uber-driver-to-two-riders) | 2026-08-21 | Backend / Uber / Concurrency | Unsynchronised read-then-write in driver assignment let two riders both claim the same driver | Resolved |
| [RCA-007](#rca-007-zomato-branch-shipped-non-compiling-a-dead-applicationcontext-and-an-untested-agent-leak) | 2026-08-22 | Backend / Zomato / Build & Concurrency | Two build blockers took down all 30 modules' `ApplicationContext`, and the pool-scan agent-assignment path shipped with zero concurrency coverage for a real leaked-agent race | Resolved |
| [RCA-008](#rca-008-duplicate-spring-bean-name-across-modules-crashing-the-whole-applicationcontext) | 2026-08-24 | Backend / Car Rental / Spring Wiring | A `PricingStrategyFactory` class name reused from `parkinglot` collided under Spring's default simple-class-name bean naming, aborting `ApplicationContext` startup for every module, not just car-rental | Resolved |
| [RCA-009](#rca-009-a-one-time-bonus-strategy-re-firing-on-every-subsequent-vote) | 2026-08-24 | Backend / Stack Overflow / Reputation | A `ReputationStrategy` implementation modeled a one-time event as a per-vote calculation, so every vote on an already-accepted answer re-applied the accepted-answer bonus | Resolved |
| [RCA-010](#rca-010-fresh-git-worktrees-start-with-zero-installed-frontend-packages) | 2026-08-24 | Frontend / Environment / Git Worktrees | A fresh `git worktree` had no `frontend/node_modules`, so `vitest`/`vite build` failed with a misleading `ERR_MODULE_NOT_FOUND` that looked like a broken `vite.config.js` rather than a missing install | Resolved |
| [RCA-011](#rca-011-cricinfos-per-match-ball-lock-verified-and-a-case-only-filename-drift-on-the-wsl-mount) | 2026-08-24 | Backend / CricInfo / Concurrency & Environment | The per-match ball-recording lock was verified by disabling it (real lost/duplicated runs resulted); separately, a case-only filename rename silently failed to take effect on the WSL 9p mount | Resolved |
| [RCA-012](#rca-012-an-observer-registered-in-a-notifier-was-also-invoked-directly-double-firing-every-alert) | 2026-08-24 | Backend / Inventory / Observer | `InAppStockAlertObserver` was both a registered observer on `StockAlertNotifier` AND invoked directly by the same call site, so every stock alert was added to its feed twice | Resolved |
| [RCA-013](#rca-013-h2o-bonders-barrier-action-mutated-a-plain-arraylist-while-a-synchronized-reader-provided-no-real-mutual-exclusion) | 2026-08-25 | Backend / H2O / Concurrency | `H2OBonder.bond()` (the `CyclicBarrier` action appending each molecule's tokens) mutated a plain `ArrayList` without synchronizing, while the only other accessor was `synchronized` — a lock held on one side of a shared mutable field provides no mutual exclusion at all | Resolved |
| [RCA-014](#rca-014-snake-and-ladders-creategame-had-no-player-count-validation-and-crashed-with-an-unhandled-500-past-4-players) | 2026-08-25 | Backend / Snake & Ladders / Input Validation | `createGame` never validated player count against the 4-color token palette, so a 5th player name threw an unhandled `IndexOutOfBoundsException` (bare 500) instead of a typed 400 | Resolved |
| [RCA-015](#rca-015-minesweepers-mine-placement-loop-could-spin-forever-on-an-unvalidated-mine-count) | 2026-08-25 | Backend / Minesweeper / Input Validation & Availability | `placeMines`'s `while (placed < totalMines)` loop had no termination guarantee once `totalMines >= rows * cols`, spinning one CPU core forever on a single bad request | Resolved |
| [RCA-016](#rca-016-minesweepers-reveal-and-flag-endpoints-skipped-bounds-checking-and-threw-an-unhandled-500) | 2026-08-25 | Backend / Minesweeper / Input Validation | `revealCell`/`flagCell` indexed the board with caller-supplied `row`/`col` with no bounds check, so an out-of-range request threw a bare, unhandled `ArrayIndexOutOfBoundsException` (500, message stripped) | Resolved |
| [RCA-017](#rca-017-digital-wallets-repository-returned-wallets-in-unspecified-concurrenthashmap-iteration-order) | 2026-08-25 | Backend / Digital Wallet / Data Consistency | `WalletRepository#getAllWallets` returned `ConcurrentHashMap.values()` with no explicit ordering, so `GET /api/wallet` and the new `/sim/*` snapshot's wallet order was unspecified rather than the implied ascending-id order the new sim frontend relies on | Resolved |

---

## RCA-120: ATM Greedy Policies Rejected Feasible Withdrawals

### 1. Overview & Severity

High for ATM dispensing correctness. Both registered note policies could reject
valid requests despite an exact in-stock combination. Inventory totals could
overflow int and falsely report insufficient cash. Resolved for the four supported
denominations; this is not whole-module ATM signoff.

### 2. Symptoms & Error Logs

Largest-first failed ₹600 with one ₹500 and three ₹200 notes, no ₹100 notes.
Smallest-first failed ₹500 with one each of ₹100/₹200/₹500. A cassette whose
value exceeded Integer.MAX_VALUE could fail its total-cash admission check.
Prepared regression/oracle evidence was revalidated after integrating main 1292415.
Logs for this integration live in `/home/prem/validation/lld-atm-exact-integrated/`.

### 3. Root Cause

Single-pass greedy choices cannot establish bounded-change feasibility for this
cassette. Opposite traversal orders did not repair the missing search. The cash
sum also multiplied and accumulated int counts/values as int.

### 4. Diagnostic Commands

Inspect `ExactDenominationPlanner`, both strategy wrappers and `CashDispenser`.
Run `MAVEN_OPTS=-Xmx512m mvn -B -ntp -DargLine=-Xmx512m -Dtest="com.lld.atm.dispenser.*Test" test`.
Run the complete bounded Maven test/package and one-worker frontend suites, lint,
build and chunk budgets. Browser evidence must use the built worktree assets and
real Java MockMvc responses over stdin, without application servers.

### 5. Step-by-Step Resolution

1. Rebase prepared commit 95c6c88 onto origin/main 1292415.
2. Delegate both policies to the shared exact planner. Decompose counts into
   residues and ₹2000 bundles of 1/4/10/20 notes: at most 800 residue vectors,
   then four policy-ordered bundle-allocation steps per vector. Every feasible
   plan has this decomposition; equal-value bundles make that allocation optimal
   for a fixed residue vector. Compare complete candidates globally.
3. Minimize total count for MINIMIZE_NOTES, with larger-note lexicographic ties.
   For CONSERVE_LARGE_NOTES minimize ₹2000, then ₹500, then ₹200 usage; do not
   claim it minimizes total count. Keep the legacy Greedy class name compatible.
4. Keep plan/deduction within the existing cassette lock. Use long cash products
   and sums, reject negative/null restocks and per-denomination count overflow.
5. Verify against independent enumeration (22,016 small-inventory comparisons
   plus 766 bundle-boundary comparisons), extreme amounts/counts, detached maps,
   unchanged inventory on rejection and contested exact withdrawals. Add real
   MockMvc regressions for both stranded-remainder cases, cash-failure balance
   compensation and the serialized long cash total.
6. Validation on main 1292415: 40 focused dispenser cases (including five new
   MockMvc cases); full backend 2,752 cases, including 147 ATM cases; no backend
   failures/errors/skips. The original 58-case dispenser/service/concurrency
   grouping is now 63 cases within that full run. Maven/test heaps were 512 MiB.
   `backend-focused.log`, `backend-full.log`, `atm-test-counts.log` and
   `backend-package.log` retain the evidence. JAR packaging passed separately
   with tests skipped after the complete passing suite.

### 6. Preventative Measures

The proof covers only the fixed ₹2000/₹500/₹200/₹100 list and positive int amounts
in ₹100 steps with valid non-negative int stock. Revisit decomposition, bounds,
objectives and oracle tests before changing denominations. Preserve separate
session/account coordination, sandbox authorization/snapshot and recovery issues
as open; dispenser and scoped browser checks do not resolve them.

## RCA-118: ATM Teaching Claims Exceeded Implemented Workflow Contracts

### 1. Overview & Severity

Medium for teaching accuracy. Design, diagram and sequence data overstated state
transition enforcement, rollback, entity behavior and snapshot guarantees. The
teaching audit is resolved in those data files; broader runtime gaps stay open.

### 2. Symptoms & Error Logs

Teaching described universal state gating and implied stronger transaction and
snapshot semantics than Java implements. Source inspection found direct setState
and simState writes, separate locks, shallow snapshots and no general rollback.
The audit commit also documented the then-current greedy false negatives; after
the exact-planner integration those statements and the int total became stale.
There was no single runtime exception for this documentation drift. Scoped browser
checks also found 345px horizontal overflow at 320px from the sequence description’s
unbroken class-and-test-method identifier; screenshot and DOM evidence are retained
in the integration validation directory.

### 3. Root Cause

Pattern names and intended architecture were treated as guarantees without
following actual call paths, lock ownership, mutation order and return aliases.
Teaching data can drift when an audited implementation subsequently changes.

### 4. Diagnostic Commands

Compare `AtmService`, `CashDispenser`, session state types, controller, models and
`AtmConcurrencyTest` against `frontend/src/data/{design,diagrams,sequences}/atm.js`.
Search `rg -n "greedy|Greedy|chain|Chain|heuristic|getTotalCashAvailable"` in ATM
source/teaching/UI. Run design-data coverage and the full frontend suites. Logs
and scoped browser evidence: `/home/prem/validation/lld-atm-exact-integrated/`.

### 5. Step-by-Step Resolution

1. Cherry-pick 67018a6e175156a6b1bb066f875e852588d851ba, changing only its
   three ATM design/diagram/sequence files.
2. Retain distinctions between guarded insert/auth/eject and direct money-phase
   writes, account/cassette locks and sessionLock, specific InsufficientCash
   compensation and general recovery, and separate sandbox/live behavior.
3. Update affected dispensing requirements, method descriptions, strategy mapping,
   planner node/edges, complexity limits, regression examples and long cash return.
   Preserve the live race sequence fixture and distinguish its sufficient-stock
   assumption from the separate exact-plan regressions.
4. Replace only the stale Greedy mode labels in the live and simulation selectors
   with Exact; retain the legacy Java class name and explain its mapping. No
   Chain of Responsibility label exists in these scoped ATM views.
5. Use a readable same-account test description in the sequence prose and keep the
   exact method mapping in a source comment. This removes the 320px overflow
   without changing shared diagram rendering or the live workspace.
6. Full frontend: 838 tests across 57 files passed with one worker. Lint passed
   (zero errors, 14 existing warnings), and final production build/chunk budgets
   passed (entry 313,174 bytes; largest non-entry 57,287 bytes). A final targeted
   data/workspace recheck passed 397 cases. The preceding supplemental run hit an
   intermittent existing balance-retry focus assertion (input held focus instead
   of Retry); preserve its failure log and treat that reliability gap as open.
7. Scoped browser evidence: four contexts (light/dark × 320/1280), 32 checked
   views plus four layout-follow-up observations and 92 actual Java MockMvc HTTP
   requests over stdin. Both modes rendered the exact ₹600/₹500 plans. Updated
   objectives, long signature, planner node, sequence and open limitations were
   checked in the built UI. The teaching/app/sequence checks had no page overflow
   or page errors; the simulation label was checked separately. Its existing
   320px account/card panel overflow is 149px with both the new Exact label and
   the legacy Greedy label, and remains open. Evidence: `browser-results.json`,
   `browser.log`, screenshots, DOM overflow records and `frontend-*.log` in the
   integration directory. Built assets were copied to a separate stable snapshot
   before the final browser run. Browser route fulfillment does not verify hosted
   MIME/cache/304 behavior, a deployed API, or physical delivery.

### 6. Preventative Measures

Map teaching claims to actual Java calls and tests; absence of a dangling edge or
passing frontend shape tests does not prove concurrency semantics. Keep partial
state enforcement, concurrent session changes, sandbox workflow authorization,
shallow/mixed snapshots, PIN exposure, double-valued money, unbounded events and
the simulation race walkthrough, mobile simulation layout and intermittent live
focus-test reliability as open follow-ups. This audit does not publish
the capstone, redesign the live workspace, or provide hosted/full ATM signoff.

## RCA-119: A KV Lifecycle Test Confused Task Completion with Thread Death

### 1. Overview & Severity

Medium for verification reliability. The full 2622-case backend run failed one
existing KV lifecycle assertion despite completed worker tasks and a correctly
blocked reset. ATM request regressions passed.

### 2. Symptoms & Error Logs

`interruptedCoordinatorJoinsWorkersBeforeResetCanBegin` failed at the immediate
`workers.stream().noneMatch(Thread::isAlive)` check. Earlier latch, interruption,
reset-blocking and coordinator-completion assertions passed. Evidence:
`/home/prem/validation/lld-atm-validation/backend-full.log`.

### 3. Root Cause

The coordinator waits for executor task termination. The test then asserted the
stronger condition that captured physical threads were already dead, without
joining them. OpenJDK 17 `processWorkerExit` calls `tryTerminate` before returning
from the worker, leaving a small observation window. The
[ExecutorService contract](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ExecutorService.html#isTerminated())
covers completed tasks; the
[OpenJDK implementation](https://github.com/openjdk/jdk17u/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java)
explains why that is not an immediate `Thread.isAlive` guarantee.

### 4. Diagnostic Commands

Inspect the failing source line, `KvStoreSimulation.stopAndJoin` and the JDK worker
exit path. Run `mvn -Dtest=KvStoreSimulationLifecycleTest test`. The original run
and JDK source excerpt are retained in `/home/prem/validation/lld-atm-validation/`.

### 5. Step-by-Step Resolution

Join each captured worker with the existing 3000 ms completion bound, then assert
it is no longer alive. Preserve the earlier latch-driven proof that reset cannot
proceed while CAS tasks drain, coordinator interruption, final event check and all
cleanup. All 14 focused lifecycle cases pass. No production code, test timeout,
skip or race-safety expectation changed.

### 6. Preventative Measures

Wait for the exact lifecycle being asserted. Executor task completion and physical
thread termination are separate observations; use task latches for mutation safety
and `Thread.join` when checking thread death. A rerun alone does not resolve an
unsynchronized assertion.

## RCA-117: A WSL Instance Restart Terminated Validation and Agent Handles

### 1. Overview & Severity

Medium for verification reliability. A WSL instance restart interrupted validation;
incomplete logs could not be treated as passing evidence. Source edits survived.

### 2. Symptoms & Error Logs

The pending tool call was aborted. Later `write_stdin` returned `Unknown process id`
for the prior Maven/frontend handles, and agent lookups returned not found. Process
inspection found none of the earlier Java/Node jobs. Kernel logs recorded
`systemctl poweroff did not terminate the instance in 10000 ms, calling reboot(RB_POWER_OFF)`.
Evidence: `/home/prem/validation/lld-atm-validation/wsl-restart.log`.

### 3. Root Cause

The WSL instance lifecycle ended the process/agent runtime independently of Git
worktree storage. The initiator of shutdown is not established by the logs; neither
an application defect nor an out-of-memory cause has been demonstrated.

### 4. Diagnostic Commands

Use `ps -eo pid,ppid,etime,args`, re-poll the original `write_stdin` handles, inspect
`git status --short` in each isolated worktree, and read `dmesg --level=err,warn`.
Inspect test summaries rather than assuming that a present log/report is complete.

### 5. Step-by-Step Resolution

1. Confirm the original processes and handles are missing before restarting work.
2. Preserve all existing source files, staged changes and worktree branches.
3. Restore bounded lesson review tasks from those files; avoid repeating authorship.
4. Resume ATM validation with bounded JVM heaps and fewer concurrent compilation
   jobs. The resumed focused run completes with 104 passes; interrupted logs remain
   distinct from successful evidence. Restart the incomplete frontend verification.

### 6. Preventative Measures

Checkpoint changes and evidence in isolated worktrees. Poll confirmed live jobs
instead of spawning duplicate compilers after observation timeouts. Bound heavy
compilation concurrency on a shared host. A runtime restart requires renewed proof,
not a pass inferred from previous intent or a partially written report.

## RCA-116: ATM Requests Could Corrupt Balances or Debit More Than the Dispensed Notes

### 1. Overview & Severity

High for the demo's money/state consistency. Invalid deposits could reduce or poison
balances. Withdrawal validation ran after narrowing a double to int, allowing a
different account debit from the physical notes dispensed.

### 2. Symptoms & Error Logs

The new 77-case real-service/MockMvc suite originally reported 62 assertion failures,
14 errors and one pass. A ₹500.25 withdrawal could debit ₹500.25 while dispensing
₹500; negative/non-finite deposits were accepted. Missing/null request fields could
throw NPE, and typed string maps could coerce numeric credentials into strings.
A null service-level dispense mode could fail after the debit and leave DISPENSING.
Logs: `/home/prem/validation/lld-atm-validation/red-behavior.log`.

### 3. Root Cause

Controllers called `toString`/`parseDouble` on unvalidated values. The service cast
withdrawals before checking divisibility and lacked positive/finite deposit and
resulting-balance checks. Invalid mode selection was deferred until cash dispensing.
Simulation reused the same permissive narrowing without the live amount check.

### 4. Diagnostic Commands

Inspect `AtmController`, `AtmService`, `CashDispenser` and the strategy factory. Run
`mvn -Dtest=AtmRequestValidationTest test` from `backend`. Recheck the fix with
`mvn -Dtest=AtmRequestValidationTest,AtmServiceTest,AtmConcurrencyTest,DomainExceptionContractTest test`.
No application server is required: requests execute through real MockMvc controllers,
the global advice, service, repositories and dispenser strategies.

### 5. Step-by-Step Resolution

1. Require actual JSON numbers and nonblank string fields; preserve omitted/null
   HTTP mode as the existing MINIMIZE_NOTES default. Reject unknown/mistyped modes.
2. Add `InvalidAtmRequestException` under `AtmException` with `@ResponseStatus(400)`;
   keep the shared `ErrorResponse` contract.
3. Validate finite positive amounts and exact ₹100 withdrawal divisibility/range
   before narrowing, debiting, changing session state or appending simulation events.
4. Validate PIN shape before insertion or consuming failed attempts. Check finite
   resulting deposit balance under the account lock before mutation.
5. Pass all 104 focused cases, including the 77 new regressions and existing ATM,
   concurrent withdrawal and domain-exception checks. Assert rejected requests leave
   balances, inventory, transaction history, session and sandbox snapshots unchanged.

### 6. Preventative Measures

Retain HTTP and direct-service boundary tests, including fractional/out-of-range
withdrawals, non-finite amounts, overflow and invalid modes. Keep valid fractional
deposits, both strategies and live/sandbox isolation covered. Validate the original
amount before narrowing. Full session/snapshot/simulation UX review remains separate;
this fix does not establish overall ATM module completion.

## RCA-115: ATM Live State Was Lost and Operations Could Overlap

**Overview & Severity** — Medium. The live terminal could lose its displayed session
on tab departure, repeat monetary requests, or replace newer data with an old read.

**Symptoms & Error Logs** — The original implementation failed ten initial behavioral
checks: an inventory outage appeared as zero cash, pending actions could repeat,
read/eject failures were silent, and tab return discarded the session. PIN, amount
and strategy controls lacked associated form labels. Evidence is retained outside
the repository in `/home/prem/validation/lld-atm-live/`.

**Root Cause** — The child tab owned state while Java's terminal outlived it.
Async handlers lacked a synchronous operation guard and request lifetime identity;
live API wrappers dropped cancellation options. Failed reads only logged errors.

**Diagnostic Commands** — Inspect `AtmController`, `AtmService`, initializer and
typed exceptions; run `npx vitest run src/__tests__/atmLiveWorkspace.test.jsx
src/__tests__/atmLiveApi.test.js` from `frontend`. The agent also ran shared API,
accessibility and status suites (43 focused cases), scoped lint and production build.
`node /home/prem/validation/lld-atm-live/browser-probe.cjs` checks eight built-browser
contexts using contract-shaped fixtures, not Java execution or a deployed backend.

**Step-by-Step Resolution** — Retain confirmed state in a hook owned by `AtmPage`;
activate requests only while the live child is present. Guard mutations before
React rerenders, invalidate pre-mutation reads, forward abort signals and discard
stale results. Preserve drafts, receipts and good snapshots with explicit retries.
Associate form labels, focus results and errors, and contain the live layout in
both themes. Interrupted writes remain uncertain and are never automatically replayed.

**Preventative Measures** — Keep behavioral and transport regression tests; repeat
keyboard, theme and narrow-screen checks when controls change. Browser abort does
not roll back Java. No live session-read endpoint or idempotency key exists. Source
inspection also found missing positive/finite deposit validation in Java; that
separate backend follow-up remains pending and is outside this frontend fix.

## RCA-114: Large Valid Expiry Timestamps Were Misreported as Unknown Writes

### 1. Overview & Severity

Medium. Java's valid timestamp range exceeds both JavaScript's precise integer
range and Date's supported range. Metadata display limits must not turn a valid
write acknowledgement into an unknown outcome or make the value inaccessible.

### 2. Symptoms & Error Logs

A TTL of 10,000,000,000,000 seconds passes the UI's whole-number validation and
Java's checked arithmetic. Its successful response has an expiry beyond the
browser's precise numeric range. Two pre-fix cases failed: the unsafe integer
blocked the acknowledged record and further writes; a safe integer outside Date's
range appeared as an unlabeled number. Red/green evidence is retained in
`/home/prem/validation/lld-kv-sim/expiry-red.log` and `expiry-green.log`.

### 3. Root Cause

The whole-record validator treated expiry precision as a prerequisite for displaying
value/version. Its exception flowed into mutation failure handling despite a valid
acknowledgement. The date formatter's fallback also printed epoch milliseconds
under a UTC-date label without explaining the unsupported display range.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/kvWorkspace.test.jsx src/__tests__/kvSimulation.test.jsx --maxWorkers=1
node /home/prem/validation/lld-kv-sim/browser-review.cjs
```

The browser verifier sends the large-TTL SET and confirmed DELETE through the real
Java controller/service in MockMvc. It uses no deployed mutations or listening server.

### 5. Step-by-Step Resolution

1. Accept a finite integral expiry as valid metadata independently of whether the
   browser can render its exact number/date. Keep value/version schema validation.
2. Share a presentation formatter between live and sandbox views. For unsafe JSON
   integers, say that the precise timestamp cannot be represented; never print a
   rounded number as exact. For safe integers outside Date range, show the exact
   epoch milliseconds with their unit and explain the date limit.
3. Preserve the confirmed value, version and normal write/delete controls after
   acknowledgement. Do not change Java's expiry policy or infer readability locally.
4. Pass both added range cases and all 25 focused live/simulation checks, including
   confirmed deletion after the acknowledged write.

### 6. Preventative Measures

Separate optional metadata presentation from mutation outcome. Exercise both numeric
precision and date-format limits at the API/browser boundary, not only TTL overflow
inside Java. Never replace an explicit acknowledgement with a warning about network
uncertainty solely because a timestamp cannot be formatted.

## RCA-113: Async Tests Observed Intermediate States Before the Required Outcome

### 1. Overview & Severity

Medium for regression reliability. The full frontend suite intermittently rejected
correct lazy-navigation behavior because it observed heading insertion before
React's effect assigned focus. A later run exposed the same postcondition mistake
in simulation recovery: clearing an error did not mean reset had been acknowledged.
No application behavior was changed.

### 2. Symptoms & Error Logs

The 737-case review run reported 736 passes and one failure in
`learningLessons.test.jsx`: Constructors and Initialization was present, but
`expect(element).toHaveFocus()` observed BODY. The new class-diagram checks passed.
Evidence is retained in `/home/prem/validation/lld-kv-sim/review-vitest.log`.
A later 739-case run passed 738 cases but observed Next disabled immediately after
error clearance in `kvSimulation.test.jsx`; the reset response was still pending.
A subsequent 756-case CI run observed an unpublished completion mark in raw
storage before the lesson visit effect had persisted normalized progress.

### 3. Root Cause

`findByRole` waits for a heading to exist. `LessonContent` assigns focus in
`useEffect`, which is a separate observable condition. An immediate focus assertion
after the DOM query raced that effect under load. The same assertion pattern was
used at three heading transitions. Simulation reset clears the prior error before
awaiting its response, so disappearance of the alert is also an intermediate state.
Likewise, rendering normalized lesson state precedes the visit effect's storage
commit; a rendered textbox does not prove raw storage has been rewritten.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/learningLessons.test.jsx --maxWorkers=1
npx vitest run src/__tests__/kvSimulation.test.jsx --maxWorkers=1
npx vitest run --maxWorkers=1
```

### 5. Step-by-Step Resolution

1. Inspect the failing BODY/heading assertion and the existing focus effect.
2. Use Testing Library `waitFor` around the unchanged focused-heading expectation
   at the three transitions. Missing focus still fails the test.
3. Pass all 18 focused learning-journey checks. Keep existing timeouts, browser
   behavior, route logic and test assertions; no arbitrary sleeps were introduced.
4. Wait for Next to become enabled after reset acknowledgement, rather than using
   earlier error clearance as proof of completion. Retain the error and busy guards.
5. Wait for the unchanged raw-storage cleanup expectation in the unpublished-mark
   test. Keep progress normalization and application behavior unchanged; verify the
   focused journey and full frontend suites again before merging.

### 6. Preventative Measures

Wait for the actual user-visible postcondition of asynchronous navigation, rather
than assuming DOM insertion means all effects have run. Preserve focus assertions
and their default timeout instead of removing them or treating reruns as the fix.
Browser keyboard/navigation checks independently verify the runtime behavior.

## RCA-112: Class Diagram Colors and Selection Toolbar Reduced Readability and Keyboard Usability

### 1. Overview & Severity

Medium for the shared class-diagram renderer, discovered during the final KV
browser review. Four header colors failed text contrast, selected-class actions
clipped on narrow screens, and Clear could leave keyboard focus on BODY.

### 2. Symptoms & Error Logs

The production-build probe recorded 40 failed measurements over light/dark and
320/390/768/1280px: 32 header-color cases, four clipped-toolbar cases and four
undersized Clear targets. The lowest measured header ratio was 3.18:1. The
independent fix verification also reproduced focus loss when Clear removed itself.
Evidence: `/home/prem/validation/lld-kv-sim/diagram-probe-red.json` (red) and
`/home/prem/validation/lld-diagram-accessibility/browser-results.json` (green).

### 3. Root Cause

One palette served both class identity markers and text-bearing fills, despite
different contrast requirements. Relationships used those same hues as text on
theme surfaces. A non-wrapping action row grew when selection inserted Clear, and
that button used small padding without a minimum height or focus restoration.

### 4. Diagnostic Commands

```bash
node /home/prem/validation/lld-kv-sim/diagram-probe.cjs
cd frontend
npx vitest run src/__tests__/classDiagramAccessibility.test.jsx src/__tests__/diagramViewer.test.jsx
npm run build
```

Browser probes intercept static assets and start no application server. The
separate KV workflow review passes requests through actual Java MockMvc; neither
method claims hosted HTTP end-to-end verification.

### 5. Step-by-Step Resolution

1. Preserve class identifier colors on non-text markers/borders and introduce
   darker matching header fills for white text. Remove stereotype opacity so
   small text uses the same readable pair.
2. Use theme text colors for relationship names, retaining class identity in a
   colored border. Wrap relationship labels, the legend and toolbar actions.
3. Give Clear a 44px minimum height and constrain controls to the available width.
   Return focus to the selected graph card, or the named heading in list mode.
4. Pass 22 focused checks and an independent eight-context browser review: minimum
   header ratio 5.02:1, no clipped toolbar, and Enter/Space/list/fullscreen focus
   restoration. Parent integration repeats the complete KV workflow and probe.

### 6. Preventative Measures

Verify text/fill pairs independently of identity colors. Test selection states,
not only the initial empty toolbar, and include both graph and relationship views.
Any control that removes itself needs an intentional stable focus destination.
Keep the transcript, graph semantics and class colors; accessibility changes must
not discard the information or require every learner to use the same view.

## RCA-111: KV Sandbox Operations Could Interleave and Responses Exposed Live Events

### 1. Overview & Severity

High for sandbox correctness and teaching fidelity. Reset, replay and experiment
operations lacked a shared lifecycle gate. Responses exposed the mutable event list,
events and detail maps. The UI also counted expired retained mappings as live entries.

### 2. Symptoms & Error Logs

Three pre-fix regressions failed: mutating a returned event rewrote stored history,
a two-event captured snapshot grew to three after a later operation, and the final
snapshot read lost the completed race result. Evidence is in
`/home/prem/validation/lld-kv-sim/red.log`. Source inspection also found pool shutdown
only on the successful coordinator path, and unexpected worker failures discarded
inside unobserved Futures.

### 3. Root Cause

Only reset synchronized on the service monitor; other sandbox methods never acquired
that monitor. Repository locks protect map/log coherence, not the larger operation's
event commit or the TTL/race experiment. CopyOnWriteArrayList protects iteration but
does not detach a returned list or its mutable elements. CountDownLatch completion
did not propagate worker exceptions, and interruption bypassed executor shutdown.

### 4. Diagnostic Commands

```bash
cd backend
mvn '-Dtest=KvStoreSimulationLifecycleTest' test
mvn '-Dtest=KvStoreServiceTest,KvStoreRequestValidationTest,KvStoreControllerIntegrationTest,DomainExceptionContractTest' test
```

Latch-controlled tests pause a mutation before its event commit, hold all actual
CAS workers concurrently, and hold interrupted workers in cleanup. Observer/reset
Futures must remain pending until release. No application server is started.

### 5. Step-by-Step Resolution

1. Move sandbox state into a separate plain Java coordinator. One fair operation
   gate protects mutations, reset, replay, experiments and snapshot/event reads.
   Reset returns its snapshot under that same gate, without a second controller read.
2. Keep CAS workers outside the coordinator gate. Each still calls the real
   repository CAS concurrently. A separate event monitor orders IDs and event append.
3. Observe Future failures. Always shut down and join the finite worker pool before
   releasing the operation gate. Record interrupted/failed runs without a success
   summary; unexpected failures carry typed HTTP 409 and explicit reset guidance.
4. Copy event models and scalar detail maps on response; persist a detached last
   race summary for final review. Reset clears that summary. Captured responses
   remain independent of later appends and reset.
5. Report server capture time, retained/readable counts, expired keys and event
   count. TTL checks still use the real server clock; expired mappings are retained
   and are never mislabeled as currently readable by browser time arithmetic.
6. Pass 14 new lifecycle cases and 87 combined focused Java cases, retaining typed
   request rejection, actual 1/8/32-worker races and independent live-store state.

### 6. Preventative Measures

Test operation boundaries as well as per-key atomicity. Prove workers reach CAS
concurrently so lifecycle protection cannot accidentally remove the teaching race.
Do not equate cancellation with termination or release reset while workers can still
write. Treat returned collection elements/details as part of snapshot ownership.
Future event detail types beyond the current scalar counters need corresponding
copying rules. Browser progress must represent acknowledged steps, not fabricated
JVM scheduling, and must stop after failure or tab departure.

## RCA-110: KV Request Coercion Crashed on Missing Values and Silently Overflowed TTLs

### 1. Overview & Severity

High for API correctness and bounded sandbox execution. Invalid input could become
an internal failure, overwrite a value after coercion, or create a permanent key
when expiry was requested. Race requests had no upper worker bound.

### 2. Symptoms & Error Logs

Direct calls to the compiled controller/service reproduced:

```text
missing value: NullPointerException — Cannot invoke "Object.toString()" ... null
explicit null TTL: NullPointerException — Cannot invoke "Object.toString()" ... null
structured value: accepted, stored={nested=value}
negative TTL: accepted, expiry=null
overflow TTL: accepted, expiry=null
```

The initial 50-case MockMvc/domain regression run had 35 assertion failures and
nine errors. Before the guard existed, the red race test used at most 33 workers;
huge positive worker inputs were added only after the guard to avoid unbounded
allocation. Evidence is retained in `/home/prem/validation/lld-kv-input/red.log`
and `/home/prem/validation/lld-kv-live/next-backend-probe.log`.

### 3. Root Cause

Controllers called `.toString()` on unvalidated map fields and parsed the result,
conflating JSON strings, numbers and structured values. Both service SET methods
treated nonpositive TTLs as absent and multiplied positive seconds without overflow
checks. Repository expiry addition was also unchecked. The CAS experiment passed
the requested count straight to its thread pool before validating a resource bound.

### 4. Diagnostic Commands

```bash
cd backend
mvn -Dtest=KvStoreRequestValidationTest,DomainExceptionContractTest test
mvn test
mvn package -DskipTests
```

Tests use the real controller, service and repository through MockMvc, with the
application's ISO-date Jackson settings. No application server is started.

### 5. Step-by-Step Resolution

1. Require actual JSON strings for value fields and whole JSON integers within the
   signed 64-bit range for numeric fields. Preserve empty strings; omitted or null
   TTL means no expiry. Keep malformed bodies under the shared framework handler.
2. Add `InvalidKvRequestException` under the module's domain hierarchy with HTTP
   400. Service entry points independently validate keys, values, TTLs and versions.
3. Use checked multiplication for seconds-to-milliseconds and checked addition at
   the repository's actual expiry calculation. Reject before publishing state or
   appending a command; never convert overflow to no expiry.
4. Bound CAS experiments to 1–32 workers before seeding, logging or pool creation.
   Omitted worker count remains eight. Preserve real simultaneous Java CAS workers
   and one-winner semantics within the accepted range.
5. Verify invalid live/sandbox requests leave values, versions, commands and events
   unchanged. Compare detached JSON snapshots in the tests so the existing mutable
   sandbox event list cannot hide changes to the before-state assertion.
6. Pass all 58 new request cases and the four shared domain-contract cases, then
   all 2453 backend tests and 726 frontend tests, Maven package, lint (14 existing
   warnings), Vite build and both chunk budgets.

### 6. Preventative Measures

Exercise the real HTTP parser as well as direct Java entry points. Cover null,
missing, structured, fractional and out-of-range input, both TTL overflow stages,
empty-string round trips, valid expiry preservation, and lower/default/upper worker
bounds. Keep rejected input side-effect free and typed 4xx. Do not use potentially
unbounded resource requests as pre-fix probes. Sandbox operation/event serialization,
detached event responses and UI playback remain separate unfinished work.

## RCA-109: KV Read Failures Were Reported as Missing Keys and Writes Could Overlap

### 1. Overview & Severity

High for correctness of the live Store/CAS workspace. A service failure was shown as
a missing key, and repeated submissions could issue multiple writes. The simulation
and backend request-validation audit remain separate unfinished work.

### 2. Symptoms & Error Logs

The production-build browser reproduction read `welcome` successfully at version 7,
then received a typed HTTP 503. It recorded `falseMisses: 1` and
`confirmedRecordVisible: false`. A focused regression submitted SET twice before the
first response and observed two API calls. These failures are retained in
`/home/prem/validation/lld-state/kv-read-red.*` and
`/home/prem/validation/lld-kv-live/red.log`.

### 3. Root Cause

The GET catch handler replaced the last result with `hit: false` for every error,
without checking HTTP status or the Java domain error code. Mutations had no
synchronous request guard or request ownership. They could overlap, and results
could update the page after tab departure. The shared shell suppresses its children
on built-in design tabs, so putting draft ownership inside the live view would also
discard input on those transitions.

### 4. Diagnostic Commands

```bash
node /home/prem/validation/lld-state/kv-read-red.cjs
cd frontend
npx vitest run src/__tests__/kvWorkspace.test.jsx --maxWorkers=1
npm run lint
```

The browser uses the actual production build and API client with intercepted HTTP
responses; it starts no application server and does not mutate deployed data.

### 5. Step-by-Step Resolution

1. Reproduce the false missing-key result and overlapping writes before fixing them.
2. Preserve the last confirmed record; identify a missing key only from HTTP 404
   with Java's `KeyNotFoundException` code. Pin that code in the real-service MockMvc
   contract. Offer an explicit retry of the failed read's captured key.
3. Keep live drafts above the shared shell. Attach an abortable scope to each live
   tab visit, guard requests synchronously and ignore obsolete responses. Forward
   abort signals through the four live API wrappers.
4. Preserve rejected drafts, validate labeled fields and refresh a CAS version only
   by an explicit read. Require confirmation before DELETE, with safe cancellation
   focus and a stable focus target after dismissal.
5. Explain uncertain write outcomes after cancellation, connection failure or 5xx.
   Require a read and explicit user decision before another write. State clearly
   that a read cannot cancel or prove completion of an earlier server request.
6. Add responsive theme-based controls and bounded recent response history after
   the forms/confirmed record, with non-shrinking mobile Delete labels, without
   treating saved responses as a current inventory or deleting server keys to cap it.
   Sixteen focused regressions passed after these changes.

### 6. Preventative Measures

Test HTTP domain failures separately from route/proxy failures and network outages.
Cover rapid submissions, late responses, tab departure, renewed requests, unknown
write outcomes and keyboard confirmation. Keep Java responsible for key state,
versions, expiry and CAS decisions. Browser cancellation must never be presented as
server rollback. Finish full-suite and production-build browser validation before
merging; these scoped fixes do not close the entire KV module review.

## RCA-108: The SPA Rewrite Returned HTML for Vercel's Analytics Script

### 1. Overview & Severity

Medium deployment issue found by a real production browser check after the
Enums/Interfaces release. Lessons rendered, but loading the analytics script
produced an unhandled syntax error. The configuration fix shipped in #170 and
the deployed platform response was checked on production after that merge.

### 2. Symptoms & Error Logs

The public production endpoint returned:

```text
GET /_vercel/insights/script.js
HTTP/2 200
content-type: text/html; charset=utf-8
<!doctype html>
```

Playwright recorded `Unexpected token '<'`. Actual app/lesson chunks had JavaScript
MIME types. Earlier intercepted browser checks stubbed the analytics script, so
they correctly verified lesson behavior but did not exercise Vercel's routing.

### 3. Root Cause

The negative-lookahead SPA rewrite excluded API/Swagger and several metadata
paths, but included `/_vercel/*` and `/assets/*`. A missing/platform script could
therefore receive index.html with a successful status. Mounting the SDK does not
prove that Vercel Web Analytics is enabled; the app must leave its reserved paths
to Vercel whether the resulting platform response is JavaScript or an unavailable
resource. Dashboard enablement and visitor totals remain separately unverified.

### 4. Diagnostic Commands

```bash
curl -i https://lld-with-ui.vercel.app/_vercel/insights/script.js
cd frontend
npx vitest run src/__tests__/deploymentRouting.test.js
node /home/prem/validation/lld-oop/live.cjs
```

The live response and failing browser evidence are retained under
`/home/prem/validation/lld-oop/`; matcher red/green evidence is under
`/home/prem/validation/lld-routing/`. Two matcher groups failed before the fix:
reserved platform paths and build-asset paths incorrectly matched the HTML fallback.

### 5. Step-by-Step Resolution

1. Inspect actual script response status/MIME and the production page error rather
   than assuming the lesson chunk caused it.
2. Add route-boundary tests using the actual fallback source. Preserve module/
   lesson/not-found deep links, API/Swagger proxies and metadata routes.
3. Exclude `/_vercel/` and `/assets/` from the SPA rewrite. Keep the analytics SDK
   and existing URL redaction unchanged; do not hide the error with an exception filter.
4. Re-run the routing checks, required suites, lint, package and build budgets.
   After deployment, repeat the real production browser and inspect the analytics
   endpoint's status/MIME; do not count a login page or SPA HTML as a working script.

Post-deployment verification on `lld-with-ui.vercel.app` passed six real lesson
views (the three then-published lessons in both themes) and two catalog views with
no runtime JavaScript errors. The analytics and missing-asset endpoints returned
404/text/plain instead of 200/HTML; actual app/lesson chunks remained JavaScript.
No backend mutations were made. Evidence is in `lld-routing/live-final.log`,
`analytics-final-headers.txt`, and `lld-oop/live-results.json` under the external
validation directory. Dashboard collection remains unavailable/unverified.

### 6. Preventative Measures

Keep reserved platform paths and missing asset requests outside SPA fallbacks.
Use [Vercel's analytics troubleshooting guidance](https://vercel.com/docs/analytics/troubleshooting)
for enablement/redeployment and reserved analytics paths. Retain a real deployed
asset/MIME check alongside intercepted browser flows. A successful build or
deployment check alone does not prove routing or dashboard collection works.

## RCA-107: Recorded Lesson Values Collapsed Meaningful Whitespace

### 1. Overview & Severity

Medium teaching-fidelity issue found while adding Enums and Interfaces. Canonical
Java and fixture values were correct, but their browser presentation lost meaningful
input spacing. At 320px the value column also split TaggedFormatter across lines.

### 2. Symptoms & Error Logs

The recorded input `"  Hello  "` retained two spaces in the JSON/DOM but appeared
with one because the definition-list value inherited `white-space: normal`.
The browser regression added after visual inspection failed on the earlier build:

```text
AssertionError: recorded input whitespace must remain visible
false !== true
```

The earlier mobile screenshot also showed the implementation name split into
`TaggedForm` and `atter`. Neither issue caused page overflow, so an overflow-only
check could pass while the illustration was harder to read or visually inaccurate.

### 3. Root Cause

The first reference lesson displayed a topic and a number. Generalizing it to
recorded strings and longer type names exposed assumptions in the inherited
two-column layout and default HTML whitespace handling. Verifying JSON values
against Java proves the facts, not their rendered spacing or line breaks.

### 4. Diagnostic Commands

Build from WSL without starting an application server:

```bash
cd frontend
npm run build
node /home/prem/validation/lld-oop/browser.cjs
```

The intercepted browser checks inspect computed `whiteSpace` on illustration
values, DOM Range line rectangles for the mobile implementation name, page width,
and both themes. The red log is retained as `field-values-red.log` in that directory.

### 5. Step-by-Step Resolution

1. Inspect actual 320px screenshots after the functional browser checks pass.
2. Add a browser assertion for preserved whitespace and reproduce the failure on
   the preceding production build.
3. Apply `white-space: pre-wrap` to recorded values and stack label/value fields
   at widths up to 480px. Preserve the two-column layout on larger screens.
4. Rebuild and verify preserved whitespace plus one-line TaggedFormatter values
   at 320/390px. Repeat the whole light/dark viewport and lesson-flow matrix.
   Canonical Java, fixture strings and parsing/formatting algorithms stay intact.

### 6. Preventative Measures

Treat significant whitespace as part of displayed code/input data. Keep the Java
fixture checks, but also inspect computed styles and representative narrow-screen
renderings. A passing DOM-text assertion or absence of overflow does not prove
that a recorded illustration faithfully displays its values.

## RCA-106: KV Map Updates and Log Appends Could Replay in Different Orders

### 1. Overview & Severity

High correctness issue. Concurrent SET/CAS/DELETE operations could leave the retained
in-memory log in a different order from map mutations. Replay could silently change
the latest committed value or resurrect a removed key. Replay/reset could also split
a write between mutation and append. This does not concern disk persistence; this
application has none.

### 2. Symptoms & Error Logs

A latch-controlled probe paused the first CAS before its append, completed a second
CAS, then released the first. The original code produced:

```text
live=second@v3; replayed=first@v2
AssertionError: Replay must preserve the latest committed value and version
```

The initial repository regression matrix failed all 15 interleavings: paused SET,
CAS or DELETE overtaken by another same-key write, replay or reset. Existing tests
proved CAS winner counts and sequential replay, not their composition.

### 3. Root Cause

ConcurrentHashMap.compute protected only the map mutation. The append happened
after compute returned; delete similarly removed before appending. The log's
CopyOnWriteArrayList made list access safe but supplied no cross-object ordering.
Replay/reset had no common exclusion with key operations. Mutable entry responses
also let callers change stored values without any command, and snapshot reads
collected entries and commands independently.

### 4. Diagnostic Commands

Run in the WSL checkout, without starting application servers:

```bash
cd backend
mvn -Dtest=KvStoreReplayConcurrencyTest test
mvn -Dtest='com.lld.kvstore.**' test
```

The external initial probe and red log are retained under
`/home/prem/validation/lld-coverage/`; the 15-case red matrix and subsequent
validation are under `/home/prem/validation/lld-kv-order/` on this machine.

### 5. Step-by-Step Resolution

1. Reproduce map/log inversion with an append spy and bounded latches.
2. Append SET/CAS/DELETE commands inside the key's compute callback, before
   returning the replacement/removal. A rejected CAS throws inside compute,
   preserving the mapping and command list, including on expiry.
3. Use the shared side of a fair ReentrantReadWriteLock for key operations and its
   exclusive side for replay/reset/snapshots. Independent bins retain concurrent
   writes; readers cannot observe the cleared map midway through reconstruction.
4. Capture detached entries and commands together; build the simulation's entry,
   WAL and WAL-count fields from that snapshot. Remove the public mutable WAL
   accessor. Return detached entries from SET/CAS/GET/peek as well.
5. Verify contention, lifecycle exclusion, independent-key concurrency, rejected
   appends, detached responses and original expiry. Correct sequence/class/design
   views and source comments to explain the actual two layers of coordination.

Validation: 2,360 backend tests / 287 suites and 693 frontend tests / 40 files
passed; Maven package, frontend lint (14 existing warnings), production build and
both chunk budgets passed. The initial frontend run hit one existing Bloom test's
5-second timeout on a loaded host. Its focused file and the complete suite passed
with one worker, unchanged assertions and unchanged timeouts. Eight intercepted
browser contexts passed 80 learning/diagram views across both themes and
320/390/768/1280px, including keyboard flow selection. This is scoped browser
evidence plus real-service MockMvc, not live HTTP end-to-end verification.

### 6. Preventative Measures

Keep deterministic append/replay pause tests alongside simultaneous CAS races.
Do not sort commands by version: DELETE followed by SET restarts the version at 1.
Do not call ConcurrentHashMap updates lock-free or imply that an in-memory log
survives restart. The repository snapshot proves map/log consistency only; complete
sandbox-operation/event serialization and the module-wide UI audit remain open.

## RCA-105: Shared Design Pattern Cards Overflowed a 320px Page

### 1. Overview & Severity

Medium usability defect. Rendering ATM's corrected Design Patterns section at a
320px viewport created page-wide horizontal scrolling. The shared PatternsTab
component made this possible for any module with the same available width.

### 2. Symptoms & Error Logs

Production-asset Chromium checks exercised seven learning/filter views at four
widths in both themes. Two of 56 views failed the page-overflow assertion:

```text
{"theme":"light","width":320,"view":"atm-patterns","overflow":16}
{"theme":"dark","width":320,"view":"atm-patterns","overflow":16}
```

Other measured widths/views had no overflow or page errors. The original failed
browser output is retained in `/home/prem/validation/lld-coverage/browser-red.log`.

### 3. Root Cause

PatternsTab used `repeat(auto-fill, minmax(320px, 1fr))`. The viewport was 320px,
but the actual grid container was narrower after its parent's padding. The fixed
minimum forced the grid track beyond that container rather than allowing it to shrink.

### 4. Diagnostic Commands

```bash
cd frontend
npm run build
node /home/prem/validation/lld-coverage/browser.cjs
npx vitest run src/__tests__/curriculumCoverage.test.js
```

The external harness serves intercepted production assets; no frontend/backend
server is started. It measures document scrollWidth minus viewport width, not just
a component's declared CSS width.

### 5. Step-by-Step Resolution

1. Reproduced the overflow in both themes while checking the corrected ATM content.
2. Changed the shared track minimum to `min(320px, 100%)`, preserving the desktop
   card preference while capping the minimum at the actual container width.
3. Added a regression guard for that responsive minimum without changing themes,
   module data, business behavior or intentional diagram/table scroll containers.
4. Repeated all 56 production-built view checks: no page overflow or page errors.

### 6. Preventative Measures

- Use the available container width, not the viewport width, when choosing minimums.
- Exercise actual design subsections rather than treating a successful module landing
  page check as complete mobile coverage.
- Keep local scrolling for genuinely wide diagrams/tables, but do not mask an
  oversized card grid with document-level overflow hiding.

---

## RCA-104: KV Learning Views Overstated Atomicity, Immutability and Durability

### 1. Overview & Severity

Medium, educational correctness. During the concurrency coverage audit, KV's design
data, diagram, walkthrough, README and source documentation made stronger guarantees
than the implementation and its tests establish. No runtime algorithm was changed.

### 2. Symptoms & Error Logs

The UI called ConcurrentHashMap.compute-based CAS "fully lock-free" and used
"WAL Replay: Durability Proof" for a map rebuilt from a retained in-memory list.
It also called the Lombok @Data KvEntry model an immutable value object.
The new regression failed on the original teaching data:

```text
does not teach per-key atomic compute as a lock-free progress guarantee
Expected not to match: CAS is lock-free / genuinely lock-free
Received: ... genuinely lock-free compare-and-swap ...
```

### 3. Root Cause

- No repository-owned ReentrantLock was incorrectly equated with nonblocking
  progress; internal map coordination is still relevant.
- Repository replacement-on-write discipline was confused with an immutable type,
  although @Data supplies setters.
- Replaying an in-memory command list was confused with surviving a process crash.
  A passing winner/version test also does not prove concurrent WAL append ordering.

The [Java 17 compute contract](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html#compute(K,java.util.function.BiFunction))
specifies atomicity and permits contending updates to block; it does not promise
lock-free progress. The model and log declarations establish the other limits.

### 4. Diagnostic Commands

```bash
rg -n -i 'lock.free|durability|immutable' frontend/src/data/design/kvstore.js frontend/src/lld/kvstore/KvStorePage.jsx
cat backend/src/main/java/com/lld/kvstore/model/KvEntry.java
cat backend/src/main/java/com/lld/kvstore/repository/WriteAheadLog.java
rg -n 'compute|wal.append' backend/src/main/java/com/lld/kvstore/repository/KvStoreRepository.java
cd frontend && npx vitest run src/__tests__/curriculumCoverage.test.js -t 'lock-free progress'
```

The red regression is retained locally in
`/home/prem/validation/lld-coverage/kv-red.log`.

### 5. Step-by-Step Resolution

1. Read the actual compute call, generated-setter model and in-memory log, and
   checked the official Java 17 API contract.
2. Described the CAS operation as per-key atomic conditional replacement and
   explicitly stated that contending updates may block.
3. Replaced immutable-value claims with the repository's replacement discipline
   and renamed the walkthrough to in-memory reconstruction, without changing calls.
4. Corrected shared documentation, source documentation and the class-diagram text.
5. Preserved all existing race/value/version assertions. The focused source/data
   regression now passes; concurrent WAL ordering remains a separately identified
   verification gap, not a newly claimed guarantee or a resolved runtime defect.

### 6. Preventative Measures

- Distinguish safety/atomicity, progress, type immutability and crash persistence.
- Inspect the underlying API's guarantees, not just explicit application locks.
- Name demonstrations by what was actually tested and retain architectural limits
  in the coverage matrix before reusing a module as a teaching example.
- Treat map mutation/log-append ordering as its own future verification concern;
  do not imply that correcting this teaching copy repairs runtime ordering.

---

## RCA-103: ATM Learning Data Invented a Transaction Template Method

### 1. Overview & Severity

Medium, educational correctness. The curriculum source audit found that ATM's
learning views advertised Template Method and `Transaction.execute(...)`, although
the Java base class only holds transaction data and initializes shared fields.

### 2. Symptoms & Error Logs

The design details, class diagram, homepage pattern filter and README repeated the
claim. Two focused regression tests failed against the original data:

```text
does not advertise ATM transaction records as a Template Method implementation
expected false; received true
does not invent an ATM Transaction.execute method in either learning view
expected false; received true
```

No live transaction execution failed; the defect was in what the UI taught.

### 3. Root Cause

An abstract DTO superclass was mistaken for an invariant algorithm with overridable
hooks. The real withdrawal/deposit algorithms are in `AtmService`, not in
`Transaction`. A derived pattern-filter map and README propagated the unsupported
prose without checking the Java call path. The structural content tests checked
data shape, not the truth of this method/pattern claim.

### 4. Diagnostic Commands

```bash
rg -n 'execute|Template Method' frontend/src/data/design/atm.js frontend/src/data/diagrams/atm.js
cat backend/src/main/java/com/lld/atm/model/Transaction.java
rg -n 'withdraw|deposit' backend/src/main/java/com/lld/atm/service/AtmService.java
rg -n 'final T read|onMissing|onFound' backend/src/main/java/com/lld/kvstore/template/KvReadTemplate.java
cd frontend && npx vitest run src/__tests__/curriculumCoverage.test.js -t 'ATM'
```

The original two failures and corrected pass are retained locally in
`/home/prem/validation/lld-coverage/atm-red.log` and `atm-green.log`.

### 5. Step-by-Step Resolution

1. Verified the actual base class, subclasses, and service-owned execution path.
2. Removed the fictional execution method from both learning views and described
   the record's generated accessor and actual initialization/status semantics.
3. Marked Template Method unused in ATM, removed ATM from that homepage filter,
   and replaced the README example with the real `KvReadTemplate` implementation.
4. Kept inheritance, State, Strategy, and the existing live/sandbox behavior intact.
5. Added regression checks linking the claim to source and the real KV repository
   calls to `GetOperation`/`PeekOperation`. Both ATM regressions now pass.

### 6. Preventative Measures

- Verify pattern intent, implementation, and production call sites; names and
  annotations alone do not establish a GoF pattern.
- Keep the per-topic curriculum evidence audit distinct from publication status.
- A class diagram must describe real members, including generated Lombok members,
  rather than methods that would make the design more textbook-like.
- Distinguish class-level singleton state instances from Spring bean scope, and
  simple policy registries from Factory Method or Abstract Factory.

---

## RCA-102: Java Example Output Checks Assumed Checkout and Runtime Newlines Matched

### 1. Overview & Severity

Low, caught before merge. The new teaching example's output contract compared
whole strings. This repository has `core.autocrlf=true`; a Windows-drive checkout
can supply CRLF fixtures while the required WSL Java process emits LF.

### 2. Symptoms & Error Logs

`git cat-file --filters` confirmed that Git would write the text fixture as CRLF.
A deterministic CRLF copy in the test's temporary directory reproduced the failure:

```text
Tests run: 5, Failures: 1, Errors: 0, Skipped: 0
ClassesAndObjectsExampleTest.runnableDemoMatchesTheDisplayedOutput:123
expected: <first: Objects, reviews=2 ...> but was: <first: Objects, reviews=2 ...>
```

The visible text was identical; the internal line separators were not. `.strip()`
removed only outer whitespace and did not normalize the interior line endings.

### 3. Root Cause

The output is instructional line-oriented text, not a byte-level wire protocol.
The test unintentionally asserted an OS/checkout convention instead of its four
meaningful lines. Linux CI alone would not expose this Windows/WSL mismatch.

### 4. Diagnostic Commands

```bash
git config --get core.autocrlf
git check-attr -a -- frontend/src/learning/examples/classes-and-objects-output.txt
git cat-file --filters HEAD:frontend/src/learning/examples/classes-and-objects-output.txt
cd backend && mvn -Dtest=ClassesAndObjectsExampleTest test
```

The red regression is retained in
`/home/prem/validation/lld-curriculum/crlf-red.log` on this machine.

### 5. Step-by-Step Resolution

1. Kept an explicit CRLF fixture copy in the existing output-contract test.
2. Compared `Files.readAllLines(...)` with `actual.lines().toList()` for both the
   canonical fixture and that CRLF copy.
3. Retained all output values, line ordering, exit-code, termination, identity,
   and illustration assertions. No repository line-ending settings were changed.

### 6. Preventative Measures

- Test line-oriented output in both LF and CRLF forms when WSL and Windows checkouts mix.
- Reserve byte-exact comparisons for formats that actually require byte identity.
- Keep generated fixtures/classes in JUnit's temporary directory, not in Git.

---

## RCA-101: Recording a Lesson Visit Overwrote Newer Cross-Tab Notes

### 1. Overview & Severity

Medium, pre-release curriculum data-loss defect. Another tab could save notes
after the progress hook read its initial snapshot but before the lesson recorded
its resume destination. Recording that visit overwrote the newer stored notes.

### 2. Symptoms & Error Logs

The full learning-flow suite intermittently lost a simulated cross-tab update.
A deterministic hook test narrowed the issue to initialization followed by a
storage update and then `visit()`:

```text
does not overwrite notes saved by another tab between initialization and recording a visit
Cannot read properties of undefined (reading 'notes')
```

The old implementation replaced the saved lesson map with its earlier empty map.

### 3. Root Cause

`visit()` merged `lastLessonId` into a ref initialized from an earlier storage read.
It assumed the storage listener had already applied every intervening change.
That assumption is invalid during mounting, before passive subscriptions run.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/learningLessons.test.jsx -t 'between initialization'
npx vitest run src/__tests__/curriculum.test.js src/__tests__/learningLessons.test.jsx src/__tests__/pageRecovery.test.jsx
```

The first command failed on the original implementation; evidence is retained in
`/home/prem/validation/lld-curriculum/storage-visit-red.log` on this machine.

### 5. Step-by-Step Resolution

1. Replaced a timing-dependent symptom with a deterministic initialization/write/visit test.
2. Re-read and normalize the latest stored progress immediately before recording a visit.
3. Merge only the resume ID into that fresh map. If storage cannot be read, preserve
   the current in-page snapshot rather than discarding it.
4. Retained the cross-tab subscription, bounded notes, publication validation, and
   storage-failure warning. The focused 20-test curriculum/recovery suite passes.

### 6. Preventative Measures

- Test cross-tab writes between initial reads and bootstrap metadata writes.
- Do not assume that a DOM node appearing proves every passive effect has run.
- Keep lesson and module progress separate; never infer mastery from review marks.
- Browser storage remains a local, last-writer-wins convenience, not transactional
  multi-user storage or cross-device synchronization.

---

## RCA-100: A Failed Lazy Route Blanked the Application

### 1. Overview & Severity

Medium. While checking curriculum recovery, a rejected route chunk exposed a
pre-existing application-wide gap: the route tree had Suspense but no error
boundary. The same mechanism is used by existing lazy module pages.

### 2. Symptoms & Error Logs

A production-built `/learn` route whose page asset returned HTTP 503 produced:

```text
{"unhandledErrors":["Failed to fetch dynamically imported module: http://lld.test/assets/Learn-D2FkIGEc.js"],"mainCount":0,"alerts":[],"body":""}
```

The error unmounted the page and global navigation; there was no recovery control.

### 3. Root Cause

Suspense displays a loading fallback for a pending lazy import, not for a rejected
one or a component render exception. No ancestor boundary caught these errors.

### 4. Diagnostic Commands

```bash
cd frontend
npm run build
npx vitest run src/__tests__/pageRecovery.test.jsx
node /home/prem/validation/lld-curriculum/route-failure.cjs
```

The external browser probe intercepts production assets and starts no application
server. Its before/after evidence is in `route-failure-red.log` and
`route-failure-green.log` under the same local validation directory.

### 5. Step-by-Step Resolution

1. Reproduced the empty document with a failed route chunk, separately from the
   lesson-content failure in RCA-099.
2. Wrapped the shared route Suspense tree in `PageErrorBoundary`, leaving global
   navigation and utilities outside the failure boundary.
3. Added a named, focused recovery heading, explicit Reload page action, and a
   full-navigation library link. Recovery warns that unsaved changes may be lost.
4. Keyed the boundary by pathname so one failed route does not poison the next.
5. Verified rejected imports and render failures in component tests. The same
   production browser probe now returns one main landmark, a recovery alert,
   preserved global navigation, and zero unhandled page errors.

### 6. Preventative Measures

- Test pending, rejected, and successful lazy loads as distinct cases.
- Keep route/data imports lazy; do not hide loading failures by bundling every page.
- Never automatically clear saved learning or enter automatic reload loops.
- Boundaries do not catch arbitrary event-handler errors or repair the original
  backend/render bug. Those defects still require per-module investigation.

---

## RCA-099: Retrying a Failed Lesson Import Did Not Fetch the Content Again

### 1. Overview & Severity

Medium, caught before release while building the first curriculum lesson. The
initial recovery button re-invoked the same dynamic import; in the production
Chromium test it could not recover after the lesson chunk first returned HTTP 503.
The catalog and saved progress were unaffected, but the lesson stayed unavailable.

### 2. Symptoms & Error Logs

The intercepted production build showed the lesson error panel correctly. After
restoring the asset response and pressing Retry, the heading never appeared:

```text
Context light 320
{"afterRetry":true,"contentRequests":["/assets/classes-and-objects-WZmL3SRX.js"],"failureStillVisible":true}
locator.waitFor: Timeout 10000ms exceeded.
```

There was only one asset request, even after the retry. A unit test whose mocked
loader rejected once and then resolved did not reproduce this browser behavior.

### 3. Root Cause

The component treated dynamic module loading like a repeatable API read. The
browser/build-loader path retained the failed module load in the same document;
changing a React attempt counter did not create a fresh asset request. This is a
measured Chromium production-build behavior, not a claim that every failure is
cached identically by every JavaScript runtime.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/curriculum.test.js src/__tests__/learningLessons.test.jsx
npm run build
node /home/prem/validation/lld-curriculum/browser.cjs
```

The last command is a local external validation harness, not a tracked project
dependency. It intercepts built assets at `http://lld.test`; it starts no frontend
or backend server. Browser requests and the persistent error panel were recorded
in `/home/prem/validation/lld-curriculum/chunk-retry-red.log`.

### 5. Step-by-Step Resolution

1. Reproduced a real asset 503 and the ineffective retry in production Chromium.
2. Removed the attempt counter and same-document retry from the lesson page.
3. Offered an explicit **Reload lesson** action using `window.location.reload()`.
   Reload is user-initiated only; there is no automatic reload loop.
4. Preserved the catalog link and explained that saved notes/progress are unchanged.
5. Updated the component test to assert reload and preservation, then verified
   failure-to-reload-to-lesson recovery with the actual production assets.

### 6. Preventative Measures

- Verify chunk-failure recovery in a browser, not only with a mocked import helper.
- Keep lesson notes in the separate browser-storage namespace; do not clear them
  when content loading fails or an address is invalid/unpublished.
- Keep the lesson asset lazy and expose publication status honestly. Planned topics
  must never render as empty completed lessons.
- Retain mounted-lifecycle guards so late imports cannot update a departed page.

---

## RCA-098: Shared Learning Controls Had Low Contrast and Lost Focus on Disclosure

### 1. Overview & Severity

Medium. Shared selected tabs, view selectors, reveal buttons, tour actions and primary
buttons used bright text-accent colors behind white labels. Keyboard focus was lost
when a reveal button disappeared, and design-section selection had no semantic state.

### 2. Symptoms & Error Logs

Parking's eight browser contexts all recorded `BODY` as the focused element after
revealing a diagram. Two disclosure tests failed for missing region focus and missing
`aria-pressed`. Two palette tests failed before the dedicated accent roles existed.
The active design-section count also inherited reduced opacity over a lightened fill.

### 3. Root Cause

Text, gradients and filled controls shared the same accent token. The reveal action
unmounted the focused button without choosing a stable focus destination. Design
sections exposed selection only through inline colors, not an accessible state.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/statusSurfaces.test.js src/__tests__/revealFocus.test.jsx
```

Check actual computed colors and focus in both themes; exercise reveal/hide, section
selection, fullscreen Escape and narrow layouts independently of token calculations.

### 5. Step-by-Step Resolution

1. Introduced independent solid accent, solid gradient and foreground tokens while
   retaining the existing text/link accent and decorative gradient.
2. Migrated shared primary/tour buttons, main tabs, design sections, class view toggles,
   sequence flow selectors and reveal buttons. Removed low-opacity active-count text.
3. Kept a stable, named diagram solution region and focused it on reveal/hide. Design
   sections now expose `aria-pressed` and regain focus after disclosure.
4. Kept disclosure/view controls at 44px touch height and added focused regressions
   for palette roles and keyboard focus. Reveal storage and attempt drafts are unchanged.
5. Browser checks caught a 3.18:1 intermediate count label while section colors
   animated. Removed broad color transitions on learning sections and main tabs;
   kept the contrast assertion instead of waiting out or suppressing the failure.

### 6. Preventative Measures

Use solid accent roles for white-labelled surfaces, not text/link tokens. Test gradient
endpoints and hover effects. When a user action removes its own control, explicitly
choose a persistent focus target. Module-specific accent fills still require review.

## RCA-097: Parking Duration Depended on the Visitor's Timezone

### 1. Overview & Severity

Medium. The active-ticket duration could differ by hours from the actual parking time.
It was a display defect; backend pricing continued to use server timestamps.

### 2. Symptoms & Error Logs

With a UTC server timestamp `2026-10-18T10:00:00` observed at the same UTC instant,
the old browser calculation reported 330 elapsed minutes in Asia/Kolkata instead of
zero. Java's `LocalDateTime` JSON has no offset, so the browser interpreted it locally.

### 3. Root Cause

The table used `Date.now() - new Date(ticket.entryTime)` during render, mixing a
browser absolute clock with a server-local timestamp and suppressing render purity.

### 4. Diagnostic Commands

```bash
TZ=Asia/Kolkata node -e 'console.log((Date.parse("2026-10-18T10:00:00Z")-new Date("2026-10-18T10:00:00").getTime())/60000)'
cd backend && mvn -Dtest=ParkingTicketElapsedTest,ParkingLotControllerIntegrationTest test
```

### 5. Step-by-Step Resolution

1. Added a Java-derived `elapsedMinutes` property using the server's own entry/exit
   timestamps and clock, with null for an unknown entry and zero for a future entry.
2. Restored the duration column using the returned minutes only. Server-local entry
   times are displayed as such, without silently converting them to a visitor timezone.
3. Tested recorded intervals, live/future entries, unknown time and the real HTTP body.
   Existing pricing strategies and their billing arithmetic are unchanged.

### 6. Preventative Measures

Do not infer an instant from an offset-free timestamp. Prefer server-provided time
observations for domain displays, label their clock, and distinguish elapsed time
from the amount charged. Formatting is presentation; pricing remains on the backend.

## RCA-096: Parking Sandbox Reset and Returned Snapshots Were Not Isolated from Mutations

### 1. Overview & Severity

Medium. Sandbox reset could clear tickets and spots during payment. Snapshot lists
copied containers incompletely or not at all, so older responses changed afterward.

### 2. Symptoms & Error Logs

Three focused regressions failed before the fix: a returned unpaid ticket gained an
exit timestamp after payment; changing a returned spot changed sandbox occupancy;
and reset completed while a deliberately held pricing operation was still running.
The event list and event-detail maps were also shared with callers.

### 3. Root Cause

Entry and payment used separate spot/ticket locks, but reset, reads and event access
did not share either transaction boundary. `getState()` returned live model objects
and the live event list. A collection copy alone cannot detach its mutable elements.

### 4. Diagnostic Commands

```bash
cd backend
mvn -Dtest=ParkingLotSnapshotTest,ParkingLotSimServiceTest test
```

### 5. Step-by-Step Resolution

1. Reproduced all three failures with real services and a latch-controlled payment.
2. Replaced the independent sandbox locks with one reentrant state lock covering
   reset, entry, scan, payment, snapshots and event reads.
3. Detached spots, tickets, events and their detail maps before returning them.
   Stable spot ordering is a presentation convenience, not a new allocation policy.
4. Passed all 10 focused sandbox tests, including retained-snapshot stability,
   caller-mutation isolation and reset waiting for an in-flight payment.

### 6. Preventative Measures

Treat a reset as a transaction, not independent map clears. Keep reset and snapshot
serialization inputs under the same boundary as mutations; never expose mutable
repository objects as historical snapshots. Browser abort does not undo server work.

## RCA-095: Parking Live Workflows Hid Load Failures and Allowed Unsafe Retries

### 1. Overview & Severity

Medium. Parking forms could appear usable without gates, failed polls hid or silently
staled their results, and payment failures offered no safe reconciliation guidance.

### 2. Symptoms & Error Logs

Twelve new workspace tests failed against the original page. Gate directory failures
were swallowed, retries were absent, failed ticket refreshes replaced valid data,
and a pending payment did not freeze every related control. Request helpers accepted
no cancellation options; the old API tests exercised copied functions, not production.

### 3. Root Cause

Each tab managed unrelated fetch/loading/error state, caught poll failures without
rethrowing them for backoff, and relied only on React loading state for write safety.
There was no common abort ownership, synchronous mutation guard, or distinction
between a known rejection and a lost response after a potentially completed write.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/parkingWorkspace.test.jsx src/__tests__/parkingApi.test.js src/__tests__/mobilitySimulation.test.jsx
npx eslint src/lld/parking
```

### 5. Step-by-Step Resolution

1. Added retryable read feedback, explicit no-gates/empty states, retained successful
   snapshots, serial reads, and errors propagated to the shared polling backoff.
2. Guarded mutations synchronously, froze request inputs, preserved failed drafts,
   focused issued tickets/receipts, and explained potentially completed writes.
3. Required a fresh scan after uncertain payment, separated preview from the actual
   charge, and paginated active tickets in a keyboard-scrollable local table.
4. Passed cancellation through real API wrappers and sandbox calls. Replaced copied
   API tests with contract tests importing the production module. Removed the obsolete
   render-time purity suppression rather than adding new blanket suppressions.

### 6. Preventative Measures

Test rejection, timeout, duplicate submission, tab departure and late completion,
not only the happy path. Keep a useful snapshot visible when refresh fails and make
retry an explicit read operation. Never infer mutation failure from a lost response.

## RCA-094: Status Text Tokens Were Reused as Filled Control Backgrounds

### 1. Overview & Severity

Medium. Filled action buttons, badges, elevator cars, and numbered auction steps
reused colors intended for semantic text. Labels failed normal-text contrast in
dark mode. Warning actions with fixed black text also failed in light mode.

### 2. Symptoms & Error Logs

White text on the existing dark status colors measured approximately 1.9–3.35:1.
The historical inventory included text-free dots and bars as well as real labels;
those graphics must not be confused with text contrast failures. New regression
tests initially failed all four cases: missing dedicated palette tokens, unsafe
CSS fills, and 15 inline controls without an explicit matching foreground.

### 3. Root Cause

The theme distinguished status text and tinted surfaces, but not filled surfaces.
Dark-mode text colors were brightened for readability on cards while buttons kept
white labels. Some variants inherited a foreground from an unrelated base class.
Shopping-cart and workflow warning actions instead hardcoded black text, although
the light warning color had been darkened for its separate text role.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/statusSurfaces.test.js src/__tests__/accessibilityContracts.test.js
rg -n 'background.*var\(--(success|danger|warning|info)\)' src --glob '*.{jsx,css}'
```

Inspect computed foreground, fill, opacity, and brightness in Chromium for both
themes, including enabled hover and focus states. Separate CSS cascade probes
from routed application checks; neither implies a completed module-wide review.

### 5. Step-by-Step Resolution

1. Added four dedicated `--*-solid` fills and `--on-status-solid`, inherited in
   both themes without changing existing text/tint tokens.
2. Migrated 49 CSS/inline rules across the shared danger button and 18 modules,
   explicitly pairing each fill with its foreground instead of relying on inheritance.
3. Preserved text-free progress dots, bars, and signal indicators, as well as
   existing semantic text, borders, tint backgrounds, and business/API behavior.
4. Added palette tests for normal text, opacity and brightness hover effects, plus
   source contracts covering CSS and inline control pairings. The original tinted
   text contrast contract continues to pass.
5. Verified 48 distinct source controls in 576 Chromium cascade probes at 320/1280px
   across both themes and normal/hover/focus states; minimum measured contrast was
   4.85:1. Separately checked three production-built routes across eight theme/viewport
   contexts (24 views, 56 control checks), including keyboard actions, retry, and
   approval completion. These routed checks intercepted API fixtures, not live servers.
6. Passed 629 frontend tests, 2320 backend tests, both production builds, and chunk
   budgets (310,324-byte entry; 55,479-byte largest non-entry). Lint retains 14 existing
   warnings and no errors.

### 6. Preventative Measures

Use `--success/--danger/--warning/--info` for text and their `-bg` counterparts for
tints. Text-bearing filled surfaces use `--*-solid` with `--on-status-solid`.
Test both foreground roles independently and include actual hover effects rather
than checking the base palette alone. Brand/accent surfaces need their own audit;
this fix does not claim that every UI color or every module is fully accessible.

## RCA-093: Logging Simulation Displayed Filter Outcomes That Java Never Applied

### 1. Overview & Severity

Medium. The educational sandbox could label an accepted log as filtered or a
filtered log as accepted. Its animated steps also claimed async processing that
the synchronous sandbox never performed.

### 2. Symptoms & Error Logs

Changing the threshold only changed React state. The browser compared selected
levels locally while Java retained its existing threshold. Startup telemetry said
DEBUG, but a DEBUG emission before the first reset returned null; a regression
test failed its `assertNotNull` assertion. Pipeline cards claimed a capacity-50
queue and async worker activity while telemetry reported capacity 20 and sync mode.

### 3. Root Cause

There was no sandbox configuration endpoint. Animation timers advanced local cards
independently of backend operations. A separate `simGlobalLevel` field disagreed
with `LogManager`'s initial INFO root logger, and reset, emission, and telemetry
had no common lock protecting their multi-object state.

### 4. Diagnostic Commands

```bash
cd backend
mvn -Dtest=LoggingSimulationServiceTest,LoggingControllerIntegrationTest,LoggingServiceTest test
cd ../frontend
npx vitest run src/__tests__/loggingSimulation.test.jsx src/__tests__/loggingApi.test.js
```

### 5. Step-by-Step Resolution

1. Reproduce the startup threshold mismatch before any reset.
2. Initialize the real root logger to DEBUG and derive telemetry from that logger.
   Add a typed sandbox-only threshold endpoint reusing the existing level parser.
3. Serialize reset, configuration, emission, and snapshot reads under one sandbox
   lock; verify consistent counters during concurrent emission/reset/read activity.
4. Return HTTP 204 for filtered emissions and preserve the live/sandbox separation.
5. Replace timer-driven pseudo-execution with eight shared guided steps: reset,
   configure, emit, inspect repository, and inspect each of the four real sinks.
6. Display returned outcomes and metrics, label synchronous dispatch and snapshots,
   bound rendered records, and forward cancellation through every sandbox API helper.
7. Test server-authoritative outcomes, typed failures, recovery, duplicate starts,
   pause/unmount cleanup, isolation, and bounded snapshot rendering.

### 6. Preventative Measures

Every working configuration control must reach the backend. Educational outcomes
come from API responses; frontend comparisons must not substitute for Java rules.
Keep illustrative architecture separate from execution evidence, initialize real
state before reporting it, and guard aggregate snapshot reads with the same lock
as writes. Test startup as well as reset-seeded fixtures.

## RCA-092: Returning to a Visible Tab Started Overlapping Polls

### 1. Overview & Severity

Medium. Pages using `usePolling` could issue overlapping reads after a learner
switched away and returned while a request was still pending. Slow backends made
the overlap last longer and could produce competing refresh loops.

### 2. Symptoms & Error Logs

A controlled pending-request regression failed before the fix:

```text
expected "spy" to be called 1 times, but got 3 times
```

One initial request followed by two visible-state notifications invoked the fetch
callback three times before the first request completed.

### 3. Root Cause

The timeout path waited for the fetch to settle before scheduling its next read,
but `visibilitychange` called the same async executor immediately. The executor
checked lifecycle and visibility only; it had no in-flight guard. Clearing a timer
did not stop an already pending request, so visibility notifications bypassed the
intended serialization.

### 4. Diagnostic Commands

```bash
cd frontend
npx vitest run src/__tests__/apiResilience.test.jsx
rg -n 'executePoll|visibilitychange|polling' src/hooks/usePolling.js
```

### 5. Step-by-Step Resolution

1. Reproduce the race using a controlled unresolved promise and repeated visibility
   notifications; assert callback count and peak concurrent requests.
2. Add a shared in-flight guard at the executor entry used by all trigger paths.
3. Release the guard in `finally`, preserving error backoff and abort cleanup.
4. Verify hidden tabs do not schedule reads, return-to-view refresh remains immediate
   when idle, and unmount aborts the pending request without rescheduling.

### 6. Preventative Measures

Protect every entry point to asynchronous work, including browser events as well
as timers. Test slow requests across hide/show transitions, repeated notifications,
and cleanup. A visibility change does not cancel or replace an in-flight request;
the existing request remains the sole poll until it settles.

## RCA-091: Empty Successful API Responses Were Reported as JSON Failures

### 1. Overview & Severity

Medium. A successful mutation with an empty HTTP 200 response could appear to fail,
inviting duplicate requests. Logging clear and sandbox reset return empty bodies.

### 2. Symptoms & Error Logs

The client could reject an otherwise successful response with a JSON parsing error
such as `Unexpected end of JSON input`. A new logging clear confirmation exposed
the need to distinguish successful empty responses from malformed JSON payloads.

### 3. Root Cause

`apiFetch` handled HTTP 204 and explicit non-JSON content types, but called
`res.json()` for empty HTTP 200 responses without a content type or labeled JSON.
Existing resilience tests used a hand-built response with only a JSON reader,
so they did not exercise real empty-body behavior.

### 4. Diagnostic Commands

```bash
rg -n 'ResponseEntity<Void>|clear\(|simReset\(' backend/src/main/java/com/lld/logging/controller/LoggingController.java
cd frontend
npx vitest run src/__tests__/apiResilience.test.jsx
```

### 5. Step-by-Step Resolution

1. Read successful response text once and return null for empty bodies or HTTP 204.
2. Parse declared JSON normally, keeping malformed nonempty JSON failures visible.
3. Preserve plain-text responses and JSON payloads without explicit content types.
4. Use real `Response` objects in resilience fixtures and cover empty HTTP 200,
   empty JSON HTTP 200, HTTP 204, JSON data, plain text, and malformed JSON.

### 6. Preventative Measures

Validate API helpers against real HTTP response objects, including empty successful
mutations. Do not infer failure solely from the absence of JSON, and do not retry
mutations automatically after an ambiguous result.

## RCA-090: Logging Console Hid Failures and Submitted the Wrong Root Threshold

### 1. Overview & Severity

Medium. The live logging console, appender controls, and hierarchy configuration
could fail without visible feedback or submit a different threshold than selected.

### 2. Symptoms & Error Logs

Failed reads only called `console.error`; failed writes had no local rejection
handler. Malformed MDC printed `Invalid JSON context` but still sent the log without
its context. Selecting ERROR on the root selector could post INFO. Every successful
poll called `scrollIntoView`, moving the page while the learner read or edited it.

### 3. Root Cause

Mutation handlers lacked a shared pending/error lifecycle. JSON parse failures fell
through to submission. The root selector reused emitter severity state and ignored
the change event's selected value. Formatter state changed optimistically without
rollback, and per-category updates bypassed configuration refresh. Reads neither
forwarded abort signals nor rejected obsolete snapshots. Fixed desktop grids and
unassociated labels compounded the usability defects.

### 4. Diagnostic Commands

```bash
rg -n 'scrollIntoView|catch|handleGlobalConfig|setLoggerLevel' frontend/src/lld/logging-framework/LoggingFrameworkPage.jsx
cd frontend
npx vitest run src/__tests__/loggingWorkspace.test.jsx
npm run lint
```

### 5. Step-by-Step Resolution

1. Scope the live workspace lifecycle separately from the sandbox and built-in tabs.
2. Forward abort signals, ignore obsolete reads, preserve the last successful
   snapshot, and display retryable read errors without swallowing polling failures.
3. Route writes through one synchronous duplicate guard and pending/error lifecycle.
   Preserve failed input and distinguish a successful write from a failed refresh.
4. Require valid JSON objects for MDC; report backend-filtered logs accurately.
5. Bind thresholds to backend configuration and send the actual selected value.
   Apply formatter/category/appender changes only through guarded backend requests.
6. Remove polling-driven scrolling, add clear confirmation and accessible control
   names, and adapt console/card layouts to narrow viewports.
7. Add behavioral regression tests for failures, retries, duplicate submission,
   invalid context, confirmed configuration, stale reads, cancellation, and scroll.

### 6. Preventative Measures

Keep write success distinct from follow-up read failure so recovery cannot prompt
an accidental duplicate mutation. Backend-confirmed settings are the display's
source of truth. Test selected payloads and out-of-order responses, not only the
presence of controls. Keep browser checks for both themes and mobile widths in the
completion matrix; the separate pipeline simulation still requires its own review.

## RCA-001: Swagger UI 404 Not Found due to External Windows Tomcat 9 Port 9090 Collision

### 1. Incident Overview
- **Date / Time**: 2026-08-18 22:15 IST
- **Severity**: High (Blocked access to Swagger UI & REST API verification)
- **Impacted Area**: Spring Boot REST API (`http://localhost:9090`), Swagger UI (`/swagger-ui.html`, `/swagger-ui/index.html`)

---

### 2. Symptoms & Error Log
When attempting to access `http://localhost:9090/swagger-ui.html` in the browser, the server responded with an Apache Tomcat error page:

```text
HTTP Status 404 – Not Found
Type Status Report
Message The requested resource [/swagger-ui.html] is not available
Description The origin server did not find a current representation for the target resource or is not willing to disclose that one exists.

Apache Tomcat/9.0.68
```

---

### 3. Root Cause Analysis (RCA)
1. **Container Version Discrepancy**: 
   - Our Spring Boot 3.2.0 backend runs an embedded **Apache Tomcat/10.1.16** container (Jakarta EE 10 servlet spec).
   - The returned error page explicitly identified the server as **Apache Tomcat/9.0.68** (Java EE 8 servlet spec).
2. **Host Port Binding Collision**:
   - A standalone Windows Service / process (`Tomcat9.exe`, PID `5712`) was already running on the Windows host and listening on TCP port `9090`.
   - Browser requests to `http://localhost:9090` were being intercepted and handled by the external Tomcat 9 server (which had no `/swagger-ui.html` endpoint deployed), rather than reaching our Spring Boot application.
3. **Privilege Limitations**:
   - Attempting `Stop-Service Tomcat9` in a standard (non-admin) PowerShell session failed due to Windows Service Controller permission restrictions (`Cannot open Tomcat9 service on computer '.'`).

---

### 4. Diagnostic Steps
To identify which process is holding port `9090`:

#### Windows PowerShell:
```powershell
# Identify process details occupying port 9090
Get-Process -Id (Get-NetTCPConnection -LocalPort 9090).OwningProcess

# Output:
# Handles  NPM(K)    PM(K)      WS(K)     CPU(s)     Id  SI ProcessName       
# -------  ------    -----      -----     ------     --  -- -----------       
#     515      31   247080      71384              5712   0 Tomcat9
```

#### WSL / Linux:
```bash
lsof -i :9090
# or
ss -lptn 'sport = :9090'
```

---

### 5. Resolution & Recovery

#### Immediate Fix (Kill conflicting process by PID without needing Admin rights):
```powershell
# Windows PowerShell
Stop-Process -Id 5712 -Force

# Or Windows Command Prompt (CMD)
taskkill /PID 5712 /F

# Or WSL / Linux
fuser -k 9090/tcp
```

#### If Stopping as a Windows Service (Requires Admin PowerShell):
```powershell
Stop-Service Tomcat9
```

#### Start Spring Boot Backend:
```bash
cd backend
mvn spring-boot:run
```
Verify startup log displays:
```text
Tomcat started on port 9090 (http) with context path '' [Apache Tomcat/10.1.16]
Started LldApplication in ... seconds
```

#### Access Verified Endpoints:
- **Swagger UI**: [http://localhost:9090/swagger-ui/index.html](http://localhost:9090/swagger-ui/index.html) *(or `/swagger-ui.html`)*
- **OpenAPI JSON Spec**: [http://localhost:9090/v3/api-docs](http://localhost:9090/v3/api-docs)

---

### 6. Preventative & Best Practices
1. **Pre-flight Port Verification**: Always check port availability with `fuser -k 9090/tcp` (WSL) or `Get-NetTCPConnection -LocalPort 9090` (Windows) before launching dev servers.
2. **Alternative Port Configuration**: If an external Tomcat 9 server is required for other workloads, change our application port in `application.properties` (`server.port=9091`) and update `vite.config.js` proxy target accordingly.

---

## RCA-002: Duplicate Object-Literal Keys Silently Discarding Design Content

### 1. Incident Overview
- **Date**: 2026-08-20
- **Severity**: High (silent, ongoing content loss across 7 modules; no error surfaced anywhere)
- **Impacted Area**: `frontend/src/data/designDetails.js`, `frontend/src/data/classDiagrams.js`

### 2. Symptoms
No error, no warning, no failing test. Modules simply displayed a *thinner* Design Details or Class Diagram tab than the content that existed in the repository:

- Movie Ticket's Design Details rendered an **empty `<h3>` heading**, because the surviving entry had no `title` field.
- Coffee Machine's Class Diagram showed **6 classes** while a **19-class** diagram sat in the same file.
- Stock Brokerage's Class Diagram was **blank**.
- Zomato showed 15 requirements and no trade-offs section; a richer entry with 8 more requirements and 4 trade-offs existed.

### 3. Root Cause
Both files were single object literals of ~5,400 and ~1,000 lines that had grown by appending a new block per module. Seven keys were declared **twice in the same literal**:

```js
const designDetails = {
  zomato: { /* 171 lines, includes tradeoffs */ },   // <-- discarded by the parser
  ...
  zomato: { /* 50 lines  */ },                       // <-- this one wins
};
```

Per the ECMAScript object-initialiser semantics, a later duplicate property **overwrites** the earlier one. There is no error and no warning: `Object.keys()` simply returns 41 entries for 48 declared blocks. In three of the seven cases the *richer* entry was the one discarded — 653 lines of authored content unreachable.

A second, distinct defect compounded it: four modules had content under two *different* spellings (`pubSub` / `pubsub`, `stockBrokerage` / `stockbroker`, `lruCache` / `lrucache`, `coffee` / `coffeemachine`). The lookup order in `DesignDetails.jsx` (exact → camelCase → de-hyphenated) picked whichever matched first, not whichever was better — and the two files disagreed about which spelling was richer, so Pub/Sub got its better *design details* but its weaker *diagram*.

### 4. Diagnostic Commands
```bash
# Count declared blocks vs surviving keys
grep -cE "^  '?[A-Za-z][A-Za-z0-9_-]*'?\s*:\s*\{\s*$" frontend/src/data/designDetails.js   # 48
node --input-type=module -e "import d from './src/data/designDetails.js'; \
  console.log(Object.keys(d).length)"                                                          # 41

# Identify which duplicate wins and how much is discarded
python3 - <<'EOF'
import re, collections
lines = open('frontend/src/data/designDetails.js').read().split('\n')
keys = [(m.group(1), i+1) for i, l in enumerate(lines)
        if (m := re.match(r"^  '?([A-Za-z][A-Za-z0-9_-]*)'?\s*:\s*\{\s*$", l))]
for k, c in collections.Counter(k for k, _ in keys).items():
    if c > 1:
        print(k, [ln for kk, ln in keys if kk == k])
EOF
```

### 5. Resolution
1. Extracted all 48 + 42 declared blocks from source text (not via `import`, which only yields survivors) by rewriting each key with a unique suffix and importing the result.
2. Merged per module **field by field**, taking the richest variant of each field — necessary because neither spelling dominated: `pubSub` had the better `requirements`/`principles` while `pubsub` had the only `tldr` and `tradeoffs`.
3. Split both stores into **one file per module** under `frontend/src/data/design/` and `frontend/src/data/diagrams/`, re-exported through a barrel index. Duplicate keys are now structurally impossible — a module is a filename.
4. Extracted the duplicated lookup logic from `DesignDetails.jsx` and `ClassDiagram.jsx` into a single `frontend/src/data/moduleKeys.js`, which is what let the two drift apart.
5. Authored the two class diagrams that were genuinely absent (`library`, `inventory`) from the backend sources.

Net effect: **14 modules gained content**, zero regressed (verified field-by-field against the pre-change live values).

### 6. Preventative Measures
1. **One file per module.** The structural fix; a duplicate now requires two files with the same name.
2. **`designDataCoverage.test.js`** (237 assertions) enforces: every module id any page requests resolves to data; every entry has a non-empty `title`, `requirements`, `entities` and `designPatterns`; every barrel key is declared exactly once; every file in the directory is registered in the barrel.
3. **Dangling-edge check.** `ClassDiagram` looks up relationship endpoints with `querySelector([data-class="…"])` and silently drops an edge that misses, so the suite asserts every `from`/`to` names a declared class. This immediately caught a real dangling `BankingService` edge in the ATM diagram.
4. **Dev-time warning.** Both components now `console.warn` in DEV when a module resolves to nothing, instead of rendering a silent empty state.

---

## RCA-003: Domain Exceptions Surfacing as HTTP 500 With the Message Stripped

### 1. Incident Overview
- **Date**: 2026-08-20
- **Severity**: High (every domain rule violation in 4 modules was unreportable to the user)
- **Impacted Area**: `airline`, `library`, `linkedin`, `stockbroker`

### 2. Symptoms
Any domain rule violation returned `HTTP 500` with no usable body. The UI, whose `apiFetch` reads `body.error || body.message`, fell through to its last resort and displayed:

```text
HTTP 500 Internal Server Error
```

A caller trying to hold a seat another passenger already held, borrow a book with no copies left, or trade without funds got no reason at all — while `AGENTS.md` and `README.md` both documented precise codes (`409`, `410`, `422`, `404`).

### 3. Root Cause
Two independent causes stacked:

1. **No status mapping existed.** The four modules declared 27 exceptions in clean hierarchies (`SeatNotAvailableException extends AirlineException extends RuntimeException`) but had **no `@ResponseStatus`, no `@ControllerAdvice`, and zero `try`/`catch` in their controllers**. An uncaught `RuntimeException` from a `@RestController` is a 500 by definition. The documented status codes existed only in prose. (`movieticket` was the sole module that had done this properly, via `@ExceptionHandler` methods on the controller itself.)
2. **Spring Boot 3 strips messages by default.** `server.error.include-message` defaults to `never`, so even the fallback error body carried an empty `message` — which is why the frontend had nothing to show.

A third, related defect made error reporting itself fragile: `Map.of("error", e.getMessage())` appeared **92 times** across 16 other controllers. `Map.of` throws NPE on a null value, and `getMessage()` is null for `NullPointerException` and many `ClassCastException`s — precisely the failures those `catch (Exception e)` blocks were wrapping. The handler threw while handling, converting an intended 400 into a 500.

### 4. Diagnostic Commands
```bash
# Exceptions with no status mapping and no controller-level handling
for m in airline library linkedin stockbroker; do
  printf "%-14s exceptions=%s @ResponseStatus=%s ControllerAdvice=%s catches=%s
" "$m"     "$(ls backend/src/main/java/com/lld/$m/exception/*.java | wc -l)"     "$(grep -rl '@ResponseStatus' backend/src/main/java/com/lld/$m | wc -l)"     "$(grep -rl 'ControllerAdvice' backend/src/main/java/com/lld/$m | wc -l)"     "$(grep -rc 'catch (' backend/src/main/java/com/lld/$m/controller/*.java | awk -F: '{s+=$2} END{print s+0}')"
done

# The null-message hazard
grep -rn 'Map.of("error", e.getMessage())' backend/src/main/java --include='*.java' | wc -l   # 92
```

### 5. Resolution
1. Added `com.lld.config.DomainException`, an abstract `RuntimeException` base. Each module's base exception now extends it, so the advice can match a whole hierarchy without `config` importing every module. *A marker interface was the first attempt and does not compile — `@ExceptionHandler` requires a `Class<? extends Throwable>`.*
2. Added `@ResponseStatus` to all 23 concrete exceptions, using the codes the docs already promised.
3. Added `com.lld.config.GlobalExceptionHandler` (`@RestControllerAdvice`) resolving the status from `@ResponseStatus` on the concrete class, defaulting to 400 — a domain rule violation is the caller's fault, never a 5xx. Kept **deliberately narrow** (domain exceptions plus `IllegalArgument`/`IllegalState`/`NoSuchElement`) so Spring's own routing, media-type and validation handling is untouched. An earlier draft with a broad `@ExceptionHandler(RuntimeException.class)` was discarded for exactly this reason.
4. Added `com.lld.config.ErrorResponse`, a record with a guaranteed non-null `error` (falling back to the exception's simple name), and replaced all 92 unsafe sites plus 13 more that paired a null-prone message with a simulation snapshot.
5. Set `server.error.include-message=always` so anything still reaching the default error body keeps its reason.

### 6. Preventative Measures
1. **`DomainExceptionContractTest`** scans the real classpath for every `DomainException` subclass and fails the build if a concrete one lacks `@ResponseStatus`, or if any domain exception is mapped to a 5xx. A newly added exception cannot silently become a 500.
2. **`GlobalExceptionHandlerTest`** asserts all 23 exception→status mappings explicitly, so a status change is a deliberate, visible edit.
3. **`ErrorContractIntegrationTest`** drives real requests through MockMvc, proving the advice is registered and reached — not merely correct in isolation — and asserting that a genuinely unmapped path still gets Spring's own 404.
4. **`ErrorResponseTest`** pins the null-message behaviour, including an assertion that the *old* `Map.of` idiom throws, so the reason for the change stays documented in code.

---

## RCA-004: Eager `import.meta.glob` Shipping All 45 Module Pages in the Entry Chunk

### 1. Incident Overview
- **Date**: 2026-08-20
- **Severity**: Medium (performance; every visitor paid for all 45 modules to view one)
- **Impacted Area**: `frontend/src/App.jsx`

### 2. Symptoms
`npm run build` emitted a single JavaScript chunk and Vite's own size warning:

```text
dist/assets/index-qNWjYUea.js   1,474.33 kB │ gzip: 364.71 kB
(!) Some chunks are larger than 500 kB after minification.
```

### 3. Root Cause
```js
const lldModules = import.meta.glob('./lld/**/*.jsx', { eager: true })
```

`eager: true` resolves every match at build time into static imports, so all 45 page components — Zomato alone is 1,655 lines — landed in the entry chunk regardless of route. The glob pattern `*.jsx` also swept in `src/lld/pub-sub/`, a 499-line directory that **no route referenced** (the `pub-sub` path maps to `lld/pubsub/`), so dead code was being shipped too.

### 4. Diagnostic Commands
```bash
cd frontend && rm -rf dist && npm run build      # observe single chunk + size warning
grep -n "import.meta.glob" src/App.jsx
# Find page files no route points at:
grep -oE "module: '\./lld/[^']+'" src/App.jsx | sort -u > /tmp/routed
find src/lld -name '*Page.jsx' | sed "s|^|module: './|;s|$|'|" | sort -u | comm -23 - /tmp/routed
```

### 5. Resolution
1. Dropped `eager` and narrowed the pattern to `'./lld/**/*Page.jsx'`.
2. Wrapped each loader in `React.lazy`, memoised in a `Map` so alias routes (`/tic-tac-toe` and `/tictactoe`) share one component, and wrapped `<Routes>` in `<Suspense>` with a fallback built from the existing `Skeleton` component.
3. Deleted the unroutable `src/lld/pub-sub/` directory and the unused `components/ui/Modal.{jsx,css}`.

Entry chunk: **1,474 kB → 260 kB** (365 kB → 83 kB gzip); each page is now its own 13–50 kB chunk fetched on first visit. Vite's size warning is gone.

**Known residual:** the design-data barrels still import all module files eagerly, producing a ~300 kB shared chunk. It is off the entry path — fetched only when a Design Details or Class Diagram tab is first opened — so it was left as a follow-up rather than making those components async.

### 6. Preventative Measures
1. `routing.test.js` asserts every page file is reachable through some route, so unroutable directories cannot accumulate.
2. Same suite asserts every route points at a file that exists and that no route path is declared twice.

---

## RCA-005: Mismatched Prop Names and a Missing Route Alias Rendering Blank Pages

### 1. Incident Overview
- **Date**: 2026-08-20
- **Severity**: Medium (user-visible blank page and four permanently empty tabs)
- **Impacted Area**: `AtmPage.jsx`, `pubsub/PubSubPage.jsx`, `App.jsx`, `Home.jsx`

### 2. Symptoms
- Clicking **Snake & Ladders** on the home page produced a **completely blank page** — layout chrome, no content.
- ATM's *Class Diagram* and *Design Details* tabs both read "not available", despite both having substantial content in the data files.
- Pub/Sub's two design tabs did the same.

### 3. Root Cause
Three separate wiring slips, all silent:

1. `Home.jsx` linked Snake & Ladders to `/snakeladders`; `App.jsx` registered only `/snake-ladders`. Every other module with two spellings had both registered (`tictactoe`, `hotel`, `airline`, `inventory`, `shoppingcart`, `pubsub`), so this was an omission rather than a design choice.
2. **No catch-all route existed.** With no `path="*"`, React Router matched nothing and rendered nothing — turning a wrong link into a blank page instead of a visible error. This is what kept (1) unnoticed.
3. `AtmPage` passed `lldKey="atm"` and `PubSubPage` passed `moduleKey="pubsub"`, but both components destructure `{ module }`. The prop arrived `undefined`, the lookup returned nothing, and the components rendered their empty state. React does not warn about unknown props on a custom component.

A related trap found while fixing this: `LldPage` renders the built-in `design`/`diagram` tabs *itself* and suppresses `children` for them, so a page that also renders `<ClassDiagram>` inside its children for those tabs is writing dead code. `LruCachePage` did exactly that — its `module="lrucache"` calls never ran, and the live key was `LldPage`'s `module="lru-cache"`.

### 4. Diagnostic Commands
```bash
# Home links with no matching route
node -e "
const fs=require('fs'), app=fs.readFileSync('frontend/src/App.jsx','utf8'),
      home=fs.readFileSync('frontend/src/pages/Home.jsx','utf8');
const routes=new Set([...app.matchAll(/path: '([^']+)'/g)].map(m=>m[1]));
const targets=[...home.matchAll(/'[^']+': '([a-z0-9-]+)'/g)].map(m=>m[1]);
console.log(targets.filter(t=>!routes.has(t)));"

# Pages handing the design components the wrong prop
grep -rn '<ClassDiagram\|<DesignDetails' frontend/src/lld/ | grep -v 'module='
```

### 5. Resolution
1. Registered the `snakeladders` alias route.
2. Added a `path="*"` route rendering a themed 404 with a link home, so an unknown path is now visible instead of blank.
3. Renamed both props to `module`.

### 6. Preventative Measures
1. **`routing.test.js`** asserts every home-page card links to a registered route, every card has a link target at all, no duplicate route paths, and that a catch-all route exists.
2. **`designDataCoverage.test.js`** derives the module ids from the page sources — reading both the `<LldPage module=…>` and the direct `<ClassDiagram module=…>` positions — and asserts each one resolves. A prop typo now fails the build, because the id it scans for simply will not be there.
3. The nine concurrency modules that genuinely have no content yet sit in an explicit `PENDING_DESIGN_CONTENT` allowlist, with a test asserting they are *still* uncovered — so the list cannot rot into a place where real gaps hide.

---

## RCA-006: Check-Then-Act Race Assigning One Uber Driver to Two Riders

**Severity:** High
**Date:** 2026-08-21
**Status:** Resolved
**Affected:** `com.lld.uber.service.UberService` (driver assignment), `com.lld.uber.model.Driver`

### 1. Overview & Severity
Accepting a ride read a driver's availability and then wrote their status with nothing holding
the driver in between. Two riders accepting the same driver concurrently could both pass the
availability check before either wrote, so both rides became `ACCEPTED` bound to the same driver
and the same vehicle. High severity: it silently double-books a real resource, and the second
rider has no way to detect it — the API returns success to both.

### 2. Symptoms & Error Logs
No exception, no log line, no failing request. That is what makes this class of bug dangerous:
the failure is a corrupt end state, not an error. Reproduced by two threads released together:

```
rideA -> ACCEPTED, driverId=D1, vehicle=KA-01-D1
rideB -> ACCEPTED, driverId=D1, vehicle=KA-01-D1   <-- same driver, both succeeded
repository.getDriver("D1").getStatus() == ON_TRIP  <-- one write silently overwrote the other
```

### 3. Root Cause
Textbook check-then-act. The code was:

```java
if (!driver.isAvailable()) {          // check  — thread A and thread B both pass
    throw new RuntimeException(...);
}
driver.setStatus(DriverStatus.ON_TRIP); // act    — both write; the second wins
```

`ConcurrentHashMap` makes each individual `get` and `put` atomic, but it cannot make a
*read-then-decide-then-write* sequence atomic — that requires the caller to hold a lock across
the whole compound operation. The module had thread-safe storage and still had a race, which is
the standard trap: a concurrent collection guarantees the safety of each operation, never the
safety of a sequence of them.

### 4. Diagnostic Commands
```bash
# Compound read-then-write on the same entity inside a service
grep -rn "isAvailable()\|getStatus() ==" backend/src/main/java/com/lld/uber/service/

# Does anything actually hold a lock across the decision?
grep -rn "ReentrantLock\|synchronized" backend/src/main/java/com/lld/uber/

# Confirm the race exists before fixing it — two threads, one driver
mvn -o test -Dtest='UberConcurrencyTest#twoRidersRacingForOneDriver_onlyOneWins'
```

### 5. Step-by-Step Resolution
1. Extracted assignment into `DriverAssignmentService`, so the contended operation has one owner
   rather than being inlined in a general-purpose service method.
2. Added a fair per-driver `ReentrantLock`, kept in a `ConcurrentHashMap` and created with
   `computeIfAbsent` so two threads cannot mint two different locks for the same driver.
3. **Re-read the driver from the repository inside the lock and re-checked availability there** —
   the line the original was missing. Checking a stale object read before the lock would have
   reproduced the same bug with more ceremony.
4. Also re-checked that the ride has no driver yet, closing the mirror-image race where many
   drivers accept one ride.
5. Threw `DriverUnavailableException` (409) for the loser instead of a bare `RuntimeException`,
   so the rejected rider gets a real status code rather than a 500.
6. Documented the lock ordering in the class javadoc: only one lock is ever held, so deadlock is
   not possible; a future change needing both a driver and a ride lock must take driver-then-ride.
7. Verified by disabling the lock and re-running `UberConcurrencyTest`. The first attempt at this
   was itself instructive: with the lock removed the tests still **passed**, because the delay used
   to widen the window had been placed *before* the availability check rather than between the
   check and the write — leaving the actual unguarded gap nanoseconds wide. Moving the delay into
   the real window made four tests fail immediately (2 winners instead of 1, 14 of 20, 10 of 10),
   proving the assertions do detect the defect. The lock was then restored and the file confirmed
   byte-identical to the committed version.

### 6. Preventative Measures
1. **`UberConcurrencyTest`** guards it with four scenarios: two riders racing one driver, twenty
   riders storming one driver, ten drivers racing one ride, and ten disjoint pairs that must all
   succeed (proving the per-driver lock does not serialise unrelated work). All release their
   threads from a single `CountDownLatch` — staggered starts do not race.
2. Each test asserts an **invariant** (`exactly one winner`, `exactly one driver ON_TRIP`) rather
   than a timing, so it cannot pass by luck, and every wait is bounded so a deadlock fails the
   test instead of hanging CI.
3. `repeatedRaceNeverProducesTwoWinners` runs the two-rider race 300 times with fresh state each
   round. A single run can pass by luck — the unguarded window is only nanoseconds wide, so one
   attempt may simply fail to interleave, which is exactly what the first verification attempt
   showed. Repetition makes a narrow window overwhelmingly likely to be hit at least once.
4. The tests were verified to fail against the unguarded implementation (see step 7 above). A
   concurrency test that still passes against the broken code certifies the bug as fixed and is
   worse than no test at all — and it is easy to write one by accident.
5. `AGENTS.md` records the pattern for the other modules: `ConcurrentHashMap` for storage,
   `ReentrantLock` for any compound mutation, and a comment stating the lock ordering.

---

## RCA-007: Zomato Branch Shipped Non-Compiling, a Dead ApplicationContext, and an Untested Agent Leak

**Severity:** Critical
**Date:** 2026-08-22
**Status:** Resolved
**Affected:** `com.lld.zomato.service.{ZomatoService,DeliveryAssignmentService}`,
`com.lld.zomato.strategy.DeliveryFeeStrategyFactory`, `ZomatoServiceTest`, `ZomatoConcurrencyTest`,
`frontend/src/lld/zomato/ZomatoPage.jsx` — and, transitively, every one of the other 29 backend
modules via the shared Spring `ApplicationContext`.

### 1. Overview & Severity
Commit `510ee6e` landed on `feat/zomato-module-depth` under time pressure and was explicitly
flagged in its own commit message as "WIP" with a "Not yet done" list. Two of the four problems it
fixed were build blockers: `mvn test` could not even compile, which means **no test in the entire
203-test suite had ever run on this branch** — not just zomato's. The second blocker was worse than
a red build: `ZomatoService` had two public constructors with no `@Autowired` hint, so Spring could
not disambiguate which one to use and the whole `ApplicationContext` failed to start. Since
`LldApplication` boots all 30 module packages in one context, one module's ambiguous bean took down
every module's integration tests, including `ErrorContractIntegrationTest`. Separately, the commit
fixed a real concurrency defect — two threads assigning the *same* order could each claim a
*different* agent and leak the loser out of the pool forever — but left the fix's only regression
test covering a secondary code path that production code never calls. Combined severity: Critical.
A non-compiling branch and a dead `ApplicationContext` are total build failures; the untested
production path meant the leaked-agent race could still resurface with zero test signal.

### 2. Symptoms & Error Logs
```
# Blocker 1 — test sources do not compile
[ERROR] .../ZomatoServiceTest.java:[NN,NN] local variables referenced from a lambda expression
        must be final or effectively final
        (order was reassigned by service.markReadyForPickup(...) and then captured in a
        lambda passed to assertThrows/assertDoesNotThrow later in the same test method)

# Blocker 2 — ambiguous constructor, whole context fails to load
[ERROR] Parameter 0 of constructor in com.lld.zomato.service.ZomatoService required a single
        constructor, but 2 were found
org.springframework.beans.factory.UnsatisfiedDependencyException: Error creating bean with
        name 'zomatoController' ... nested exception is
        org.springframework.beans.factory.BeanCreationException: ... Ambiguous constructors
[ERROR] Tests run: 5, Failures: 0, Errors: 5  -- ErrorContractIntegrationTest (every module,
        not just zomato — the whole context refused to start)

# Leaked-agent race (pre-fix), reproduced by two threads sharing one order
Thread-A: candidates = [AGENT-1, AGENT-2]; locks AGENT-1; claims it; order.agentId = AGENT-1
Thread-B: candidates = [AGENT-1, AGENT-2]; locks AGENT-2 (AGENT-1 still "available" from B's
          stale read of the candidate list); claims it; order.agentId = AGENT-2  <-- overwrites A
repository.getDeliveryAgent("AGENT-1").isAvailable() == false   <-- permanently unavailable
repository.getOrder(orderId).getDeliveryAgentId() == "AGENT-2"  <-- but no order references AGENT-1
# AGENT-1 is now leaked: unavailable forever, assigned to no order, never released.
```

### 3. Root Cause
Three independent root causes bundled into one WIP commit:

1. **Effectively-final violation.** A test method reassigned a local `order` variable (rebinding it
   to the result of `service.markReadyForPickup(...)`) and then referenced that same variable
   inside a lambda passed to `assertThrows`/`assertDoesNotThrow` later in the method. Java requires
   captured locals to be final or effectively final; a lambda closes over the *variable*, not a
   snapshot of its value, so the compiler rejects any capture of a variable that is reassigned
   anywhere in its scope — this is a hard compile error, not a warning.
2. **Ambiguous bean constructor.** `ZomatoService` had grown a second, one-argument constructor
   (probably left over from before `DeliveryAssignmentService` was introduced) alongside the
   two-argument constructor Spring was actually meant to use. With more than one public constructor
   and no `@Autowired` to pick a winner, Spring's constructor-resolution strategy has no rule to
   apply and fails bean creation outright — and because `LldApplication` boots all 30 module
   packages into a single context, that failure is global, not scoped to zomato.
3. **Leaked-agent race — lock scope too narrow.** `DeliveryAssignmentService.assignAgent()` (and
   `assign()`) originally serialised only on a per-*agent* `ReentrantLock`. That is sufficient to
   stop two orders from claiming the *same* agent, but it does nothing when two threads are
   assigning the *same order* to two *different* agents: each thread takes a different agent's
   lock, so they never contend, and both write `order.setDeliveryAgentId(...)` — the second write
   silently wins, permanently stranding the first agent as `unavailable` with no order pointing
   back at it. Classic check-then-act, but at the *order* granularity rather than the *agent*
   granularity the original lock protected.

A fourth, adjacent gap was caught but is process rather than product: the regression test added for
root cause 3 (`ZomatoConcurrencyTest`) exercised only `assign(orderId, agentId)` — the path that
claims one pre-chosen agent. `assignAgent(orderId)` — the pool-scan path that `ZomatoService`
actually calls in both the real flow (`markReadyForPickup`) and the `/sim/*` engine (`simReady`) —
had no concurrency test at all. Disabling the per-agent lock inside `assign()` failed 4 of 7
existing tests; disabling it inside `assignAgent()` left all 7 green. A fix with no test on its own
call path is one refactor away from silently regressing.

### 4. Diagnostic Commands
```bash
# Blocker 1: does the branch even compile?
mvn -o -q compile
mvn -o test 2>&1 | grep -i "must be final or effectively final"

# Blocker 2: is a @Service hiding more than one public constructor?
grep -n "public ZomatoService(" backend/src/main/java/com/lld/zomato/service/ZomatoService.java
mvn -o test -Dtest='com.lld.config.ErrorContractIntegrationTest' 2>&1 | tail -30

# Root cause 3: which lock actually guards assignAgent vs assign?
grep -n "orderLockFor\|lockFor\|assignAgent\|public DeliveryAgent assign" \
  backend/src/main/java/com/lld/zomato/service/DeliveryAssignmentService.java

# Which path does production code actually call?
grep -n "assignAgent(orderId)\|\.assign(" backend/src/main/java/com/lld/zomato/service/ZomatoService.java

# Does the fix's own regression suite cover that path? (it didn't, before this RCA)
grep -n "assignAgent(" backend/src/test/java/com/lld/zomato/ZomatoConcurrencyTest.java
```

### 5. Step-by-Step Resolution
1. Fixed the lambda capture in `ZomatoServiceTest` by not reusing the reassigned `order` variable
   inside the later lambda, restoring compilability so the suite could run at all.
2. Removed the unused one-argument `ZomatoService` constructor, leaving the two-argument
   `(ZomatoRepository, DeliveryAssignmentService)` constructor as the sole public constructor so
   Spring's implicit single-constructor autowiring applies with no ambiguity.
3. Added a per-*order* `ReentrantLock` (`orderLockFor`), taken **before** the per-agent lock in
   both `assignAgent()` and `assign()`, with lock ordering fixed as order-then-agent everywhere so
   the two lock types can never deadlock. Re-verified inside the order lock that the order can
   still transition to `OUT_FOR_DELIVERY` (`claimableOrder`), closing the same-order/different-agent
   race at its actual granularity.
4. Also fixed a related but separate bug found in the same pass: `DeliveryFeeStrategyFactory` had
   been sharing one static, mutable `SurgeDeliveryFeeStrategy` instance across all callers, letting
   any order's surge multiplier bleed into every other order's pricing in the same process.
5. Replaced three of the seven fabricated frontend fallbacks in `ZomatoPage.jsx` (fake OTP `1234`,
   fake agent name `Ramesh Kumar`) with honest placeholders, and explicitly logged the remaining
   four (lines ~1172, 1231, 1232, 1667) as not yet done rather than leaving them undocumented.
6. **This RCA's own contribution — closed the test-coverage gap the commit had flagged:** added
   `fiveOrdersRacingForOneAgentViaAssignAgent_onlyOneWins`,
   `disjointAssignAgentCallsAllSucceedWithDistinctAgents`, and
   `repeatedAssignAgentRaceNeverProducesTwoWinners` (300 rounds) to `ZomatoConcurrencyTest`, all
   calling `assignAgent(orderId)` — the path production and the sim engine actually use — instead
   of the already-covered `assign(orderId, agentId)`.
7. Finished the remaining fallback cleanup: `newOrder.deliveryOtp` and `realOrder?.deliveryOtp` no
   longer fall back to `'1234'` (both `placeOrder` and `simOrder` always populate `deliveryOtp`
   before returning the order, so the fallback could never legitimately fire). The two
   `deliveryAgentName || 'Ramesh Kumar'` fallbacks in `handleStep5Ready`, however, turned out to
   guard a value that genuinely *can* be absent — `markReadyForPickup`/`simReady` swallow
   `NoAgentAvailableException` internally and return the order unchanged when no agent is free,
   exactly mirroring the already-honest `updated.status === 'OUT_FOR_DELIVERY'` branch used
   elsewhere in the same file for the non-sim restaurant flow (`handleMarkReady`). Rather than
   inventing a new fake name, that call site was changed to branch on `updated.status` the same
   way, showing a genuine "no agent available yet" message instead of a fabricated assignment.
8. Verified the new tests actually detect the defect they claim to: commented out the
   `lock.lock()`/`lock.unlock()` pair inside `assignAgent`'s candidate loop, reran only the three
   new tests, and watched `repeatedAssignAgentRaceNeverProducesTwoWinners` fail —
   `Round 119 produced 2 winners instead of 1 via assignAgent ==> expected: <1> but was: <2>` —
   while the two single-shot tests happened to pass by luck in that run (the unguarded window is
   nanoseconds wide, same lesson as RCA-006 step 7). Restored the lock, confirmed via `git diff`
   that `DeliveryAssignmentService.java` was byte-identical to the committed version, and reran the
   full suite green.

### 6. Preventative Measures
1. **Compile before you commit "WIP."** `mvn -o -q compile` (or at minimum `test-compile`) is fast
   and would have caught the lambda-capture failure before it reached the branch at all; a branch
   that has never compiled cannot have run any of its 203 tests, which is a much larger blast
   radius than the one module being touched.
2. **One public constructor per `@Service`, or an explicit `@Autowired`.** Because `LldApplication`
   shares one `ApplicationContext` across all 30 modules, an ambiguous bean in any single module
   fails every module's context-dependent test, not just its own — `DomainExceptionContractTest`,
   `GlobalExceptionHandlerTest` and `ErrorContractIntegrationTest` exist precisely to catch
   cross-module fallout like this, and did.
3. **Lock at the granularity of the invariant you're protecting, not the resource that happens to
   be nearby.** "One agent serves one order" needed a lock on the *order* as much as the *agent* —
   protecting only the agent looked sufficient because the common case (two orders racing one
   agent) worked, but the actual bug was the mirror-image case (one order racing across two
   agents). `DeliveryAssignmentService`'s class javadoc now states the order-then-agent lock
   ordering explicitly so a future change never reverses it and reintroduces deadlock risk.
4. **A regression test must cover the code path production actually calls, not a sibling with the
   same name.** `assign(orderId, agentId)` and `assignAgent(orderId)` look almost interchangeable
   from the outside, but only `assignAgent` is reachable from `markReadyForPickup` and `simReady`.
   `ZomatoConcurrencyTest` now exercises both, and the pattern established in RCA-006 — assert an
   invariant, never a timing, and repeat the narrow-window case ~300 times with fresh state per
   round — was reused rather than re-derived, catching a race that a single run could easily miss
   (as it did for the two single-shot `assignAgent` tests in the verification run above).
5. **Never trust a concurrency test until you have watched it fail.** Every new test added here was
   verified against a deliberately broken implementation before being trusted against the fixed
   one, and the broken implementation was restored to a byte-identical `git diff` afterward so the
   experiment left no trace in the shipped code.
6. **A `|| 'fake value'` fallback is not automatically dishonest — check what the field actually
   guarantees before deciding.** Two of the four remaining fallbacks (`deliveryOtp`) were removable
   outright because the backend always populates that field before returning the order. The other
   two (`deliveryAgentName`) were not — the backend explicitly supports a "ready, but no agent yet"
   state — so the fix there was conditional rendering that tells the truth in both states, matching
   the pattern the same file already used for the equivalent non-sim flow, rather than another
   fabricated placeholder.

## RCA-008: Duplicate Spring Bean Name Across Modules Crashing the Whole ApplicationContext

**Severity:** High
**Date:** 2026-08-24
**Status:** Resolved
**Affected:** `com.lld.carrental` (new module), and transitively every module in the JAR — the
whole `ApplicationContext` fails to start, so this is not scoped to car-rental at all.

### 1. Overview & Severity
While building the car-rental module's tiered-pricing Strategy + Factory pair, a class named
`PricingStrategyFactory` was added under `com.lld.carrental.strategy`. `parkinglot` already has
an unrelated, differently-shaped class with the exact same simple name under
`com.lld.parkinglot.strategy`. Spring's default component-scan bean naming is the simple class
name decapitalized, not the fully-qualified name, so both classes registered as the bean id
`pricingStrategyFactory`. `ApplicationContext` startup — and therefore `mvn test` for every
module, not just car-rental — failed immediately. High severity because a single new file with
an innocuous name silently took down the entire portfolio's test suite and would have failed CI
across all 30 backend modules, not just the one being changed.

### 2. Symptoms & Error Logs
`mvn test -Dtest='com.lld.config.*Test'` (a suite that has nothing to do with car-rental) failed
with a Spring context-loading error on `ErrorContractIntegrationTest`, which is `@SpringBootTest`
and therefore boots the real `LldApplication`:

```
Caused by: org.springframework.beans.factory.BeanDefinitionStoreException: Failed to parse
configuration class [com.lld.LldApplication]
...
Caused by: org.springframework.context.annotation.ConflictingBeanDefinitionException:
Annotation-specified bean name 'pricingStrategyFactory' for bean class
[com.lld.parkinglot.strategy.PricingStrategyFactory] conflicts with existing, non-compatible
bean definition of same name and class [com.lld.carrental.strategy.PricingStrategyFactory]
```

The car-rental module itself compiled cleanly (`mvn -o -q compile` succeeded) — the failure only
surfaced at Spring context load, i.e. any test that does not boot a full `ApplicationContext`
(plain `new CarRentalService(...)` unit tests) would never have caught it.

### 3. Root Cause
Spring's `@Component`/`@Service`/`@Repository` component scan registers a bean under
`Introspector.decapitalize(simpleClassName)` when no explicit name is given —
`com.lld.parkinglot.strategy.PricingStrategyFactory` and `com.lld.carrental.strategy.
PricingStrategyFactory` both decapitalize to `pricingStrategyFactory`, and `scanBasePackages =
"com.lld"` in `LldApplication` scans both packages into the same registry. Two different classes
claiming the same bean id is a hard `ConflictingBeanDefinitionException` at context-refresh time,
not a silent shadow — but because it only fires when the *whole* context assembles, a test that
constructs the service by hand (as most of this repo's unit tests do) never exercises it.

### 4. Diagnostic Commands
```bash
# Find every other module's class with the same simple name before naming a new one
find backend/src/main/java/com/lld -name "PricingStrategyFactory.java"

# Confirm the collision precisely from the stack trace
mvn -o -q test -Dtest='com.lld.config.*Test' 2>&1 | grep -A2 "ConflictingBeanDefinitionException"
```

### 5. Step-by-Step Resolution
1. Ran the cross-cutting `com.lld.config.*Test` suite (which boots the real `ApplicationContext`
   via `ErrorContractIntegrationTest`) after adding the new module, per this repo's habit of
   running suites broader than just the new module's own tests.
2. Read the `ConflictingBeanDefinitionException` message, which names both fully-qualified
   classes and the colliding bean id directly — no further investigation needed.
3. Grepped every module for the same simple class name (`PricingStrategyFactory`,
   `PricingStrategy`, `PaymentProcessor`, `Payment`) to check for other latent collisions.
   `PricingStrategy` (an interface, not a bean) and `Payment` (plain model classes, not beans)
   collide by name but never register — no conflict. `PaymentProcessor` already had this exact
   problem solved in `uber` via an explicit qualifier (`@Component("uberPaymentProcessor")`),
   which `com.lld.carrental.payment.PaymentProcessor` had already copied
   (`@Component("carRentalPaymentProcessor")`) — so only `PricingStrategyFactory` needed a fix.
4. Gave `com.lld.carrental.strategy.PricingStrategyFactory` an explicit bean name,
   `@Component("carRentalPricingStrategyFactory")`, with a comment naming the colliding class —
   same fix shape as the existing `uber` precedent, no class rename needed.
5. Verified: `mvn -o -q test -Dtest='com.lld.config.*Test'` passed (`ErrorContractIntegrationTest`
   now boots the full context cleanly), then the full `mvn test` run stayed at the pre-existing
   pass count plus car-rental's new tests, with zero failures elsewhere.

### 6. Preventative Measures
- Any module adding a `@Component`/`@Service`/`@Repository` class should grep
  `backend/src/main/java/com/lld/*/**/ClassName.java` for the exact simple name across *all*
  modules before assuming it is unique — component scan is portfolio-wide (`scanBasePackages =
  "com.lld"`), so a name only needs to collide with any other module, not just siblings.
  `AGENTS.md`'s Car Rental section now calls this out explicitly.
- Prefer an explicit `@Component("<module>SomeName")` qualifier for any class whose simple name
  is a generic, likely-to-be-reused noun (`PricingStrategyFactory`, `PaymentProcessor`,
  `Validator`, `Notifier`) rather than relying on package uniqueness, which Spring's default bean
  naming does not honour.
- `ErrorContractIntegrationTest` (`@SpringBootTest`) is already the guard that catches this class
  of bug — it is the one cross-cutting test in the suite that boots the real, fully-scanned
  `ApplicationContext` rather than constructing a service by hand, and it is exactly what caught
  this. No module-specific test could have: the collision is inherently a cross-module property.
## RCA-009: A One-Time Bonus Strategy Re-Firing on Every Subsequent Vote

**Severity:** Medium
**Date:** 2026-08-24
**Status:** Resolved
**Affected:** `com.lld.stackoverflow.strategy.AcceptedAnswerReputationStrategy` (deleted),
`com.lld.stackoverflow.service.StackOverflowService.voteAnswer` (original, pre-rewrite)

### 1. Overview & Severity
`AcceptedAnswerReputationStrategy` modeled the one-time "answer got accepted" reputation bonus as
a per-vote `ReputationStrategy`, so the bonus was re-applied on *every* subsequent vote cast on an
already-accepted answer — including downvotes, which should have cost the author reputation
instead of gaining it. Medium severity: it never crashed or corrupted storage, but it silently
inflated reputation totals, which are the module's core scoring mechanism and are shown to users
directly. Caught while writing `VotingServiceTest` for the rewrite, before this behaviour ever
shipped to the live module's frontend.

### 2. Symptoms & Error Logs
No exception, no failing endpoint — the bug is arithmetic, not a crash, so nothing in the logs
flagged it. Working through the original `voteAnswer` by hand for an accepted answer exposes it:

```java
// backend/src/main/java/com/lld/stackoverflow/service/StackOverflowService.java @ 01d0828
ReputationStrategy strategy;
int bonus = 0;
if (a.isAccepted()) {
    strategy = new AcceptedAnswerReputationStrategy();
    bonus = strategy.calculateReputationChange(voteType);      // always 25, regardless of voteType
} else {
    strategy = new AnswerReputationStrategy();
}
int delta = strategy.calculateReputationChange(voteType) + bonus;   // 25 + 25 = 50 on an UPVOTE
```

```java
// AcceptedAnswerReputationStrategy.java @ 01d0828
public int calculateReputationChange(VoteType voteType) {
    return 25;   // ignores voteType entirely
}
```

For an accepted answer: an **upvote** awarded `25 (strategy) + 25 (bonus) = 50` reputation instead
of the intended one-time `+25`; a **downvote** — which should cost the author reputation — also
awarded a flat `+25`, because `calculateReputationChange` never inspected `voteType`. Voting on an
accepted answer ten times awarded 250–500 reputation for one answer, with no upper bound.

### 3. Root Cause
The strategy interface's contract is "reputation delta for one vote," a per-event calculation
meant to be invoked once per vote cast. The accepted-answer bonus is not a per-vote quantity — it
is a one-time state transition (`accepted: false -> true`) that should fire exactly once,
independent of how many votes the answer receives afterward. Wrapping that one-time event in the
same `ReputationStrategy` interface as the per-vote strategies collapsed two different kinds of
event into one call site, and the call site (`voteAnswer`) had no way to distinguish "this vote
is happening" from "this answer just became accepted." The bonus was recomputed and re-added on
every vote instead of on every acceptance.

### 4. Diagnostic Commands
```bash
# A "strategy" invoked from inside a vote handler that ignores its own vote-type parameter
# is the tell — the accepted-answer bonus has no business varying per UPVOTE/DOWNVOTE call.
grep -n "calculateReputationChange" backend/src/main/java/com/lld/stackoverflow/strategy/AcceptedAnswerReputationStrategy.java

# Confirm it fires on every vote, not just the acceptance itself
grep -n "isAccepted()" backend/src/main/java/com/lld/stackoverflow/service/StackOverflowService.java

# After the rewrite: prove the bonus now fires exactly once
mvn -o test -Dtest='VotingServiceTest#reacceptingSameAnswerDoesNotDoubleAward'
mvn -o test -Dtest='VotingServiceTest#votingOnAcceptedAnswerUsesNormalStrategy'
```

### 5. Step-by-Step Resolution
1. Deleted `AcceptedAnswerReputationStrategy` entirely — a one-time event has no business
   implementing a per-vote interface.
2. Kept the accepted-answer bonus as a plain constant, `VotingService.ACCEPTED_ANSWER_BONUS = 15`
   (retuned from the original 25 to sit between the question and answer upvote values), applied
   exactly once inside `acceptAnswer`, only on the transition from not-accepted to accepted —
   re-accepting the same answer, or accepting after it is already the accepted one, is a no-op.
3. Left voting on an accepted answer to go through the ordinary `AnswerReputationStrategy` — an
   upvote on an accepted answer now correctly awards `+10`, not `+25` and not `+50`, and a
   downvote correctly costs `-2` instead of awarding a flat bonus.
4. Wrote `VotingServiceTest#reacceptingSameAnswerDoesNotDoubleAward` (accept the same answer
   twice, assert the bonus landed once) and `#votingOnAcceptedAnswerUsesNormalStrategy` (accept,
   then upvote, assert the delta is exactly the normal `+10` and not `+15`, `+25` or `+50`) as the
   regression guard, then ran the full `VotingServiceTest` suite green (19/19).
5. Documented the distinction directly on `ReputationStrategy`'s javadoc — "the accepted-answer
   bonus is deliberately **not** part of this interface" — so a future strategy addition does not
   repeat the mistake of folding a one-time event into a per-vote calculation.

### 6. Preventative Measures
1. `VotingServiceTest#reacceptingSameAnswerDoesNotDoubleAward` and
   `#votingOnAcceptedAnswerUsesNormalStrategy` fail immediately if the bonus is ever folded back
   into a per-vote strategy or re-fires on a repeat accept.
2. `ReputationStrategy`'s javadoc states the rule directly at the extension point most likely to
   reintroduce it: anyone adding a new strategy reads why the bonus is not one.
3. `AGENTS.md`'s Stack Overflow section calls out the distinction between per-vote strategies and
   the one-time bonus constant, so an `/audit-lld` pass on this module has the fact in scope
   without re-deriving it from the code.
---

## RCA-010: Fresh Git Worktrees Start With Zero Installed Frontend Packages

**Severity:** Low
**Date:** 2026-08-24
**Status:** Resolved
**Affected:** `frontend/` in any `git worktree add`-created checkout (e.g.
`.claude/worktrees/agent-af4c7738782df187c`) — build/test tooling only, no application code.

### 1. Overview & Severity
Building the `concert-ticket` module in an isolated worktree, the first `npx vitest run` failed
before a single test file loaded. The error pointed at `vite.config.js` itself, which looked like a
config regression rather than what it actually was: the worktree simply had no `node_modules`
directory at all. Severity is Low — this costs a few minutes of misdirected debugging per fresh
worktree and self-resolves with one `npm install`, it is not a code defect and never reaches a
shipped build — but it is worth recording because the error message actively misleads toward the
wrong file.

### 2. Symptoms & Error Logs
```
$ npx vitest run
vite.config.js (1:492) [UNRESOLVED_IMPORT] Could not resolve 'vite' in vite.config.js
vite.config.js (2:18) [UNRESOLVED_IMPORT] Could not resolve '@vitejs/plugin-react' in vite.config.js
   import react from '@vitejs/plugin-react'
                      ─────────┬──────────
                                ╰──────────── Module not found, treating it as an external dependency

failed to load config from .../frontend/vite.config.js

⎯⎯⎯⎯⎯⎯⎯ Startup Error ⎯⎯⎯⎯⎯⎯⎯⎯
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'vite' imported from
  .../node_modules/.vite-temp/vite.config.js.timestamp-....mjs
```
Nothing here says "package not installed" — `ERR_MODULE_NOT_FOUND` against a `.vite-temp` shim and
two `[UNRESOLVED_IMPORT]` warnings on the two lines of `vite.config.js` read exactly like a broken
or version-mismatched config, not a missing `npm install`.

### 3. Root Cause
`node_modules` is gitignored, so it is not part of the tracked tree that `git worktree add`
materializes — a worktree only ever gets the files Git tracks. The main checkout at
`/mnt/c/Users/Hp/OneDrive/Desktop/lld-with-ui/frontend/node_modules` had packages installed from
earlier work, but that directory is local to *that* working tree; a second, sibling worktree
(`.claude/worktrees/agent-af4c7738782df187c`) is a fully independent checkout on disk and does not
share it — Git worktrees share the `.git` object database, never the ignored working-tree
directories. Every fresh worktree therefore starts with frontend tooling completely uninstalled
until `npm install` is run inside that specific worktree's `frontend/`.

### 4. Diagnostic Commands
```bash
# Confirm the failure is "nothing installed", not "something broken"
ls frontend/node_modules 2>&1                 # No such file or directory

# Confirm a sibling checkout does have it, proving this is per-worktree, not repo-wide
ls /mnt/c/Users/Hp/OneDrive/Desktop/lld-with-ui/frontend/node_modules | head -3
find .claude/worktrees -maxdepth 3 -iname node_modules -type d   # other worktrees, for comparison
```

### 5. Step-by-Step Resolution
1. Ran `npm install` inside this worktree's `frontend/` — added 106 packages in ~12s.
2. Reran `npx vitest run`: all 3 suites, 250 tests passed.
3. Reran `npm run build`: succeeded, entry chunk 260.62 kB (well under the 500 kB CI budget),
   `ConcertTicketPage` landed in its own 21.10 kB lazy chunk.
4. Verification: green `vitest` run plus a successful `vite build` prove the environment gap was
   the entire problem — no application or config code was touched to fix this.

### 6. Preventative Measures
- Documenting this here is itself the guard: the next agent hitting `ERR_MODULE_NOT_FOUND` /
  `[UNRESOLVED_IMPORT]` pointing at `vite.config.js` in a worktree now has a named incident to
  match against instead of re-diagnosing a "broken config" from scratch.
- No code or CI change is applicable — this is inherent to how `git worktree` and `.gitignore`
  interact, not a bug in this repository. The mitigation is procedural: run `npm install` (and,
  for the backend, let the first `mvn` invocation populate the local `~/.m2` cache) as the first
  step in any new worktree before trusting a red test run as a real regression.

---

## RCA-011: CricInfo's Per-Match Ball Lock Verified, and a Case-Only Filename Drift on the WSL Mount

**Severity:** Medium
**Date:** 2026-08-24
**Status:** Resolved
**Affected:** `com.lld.cricinfo.service.BallRecordingEngine`, `frontend/src/lld/cricinfo/CricInfoPage.jsx`

### 1. Overview & Severity
Two unrelated issues surfaced while building the CricInfo module's ball-by-ball Observer
pipeline. First, the per-match `ReentrantLock` in `BallRecordingEngine` — the lock that makes
"append this ball, then fold it into the live scorecard" atomic per match — needed to be
verified the way RCA-006 verifies Uber's per-driver lock: prove the concurrency test actually
fails without it, not just that it passes with it. Second, editing the pre-existing frontend
page on this repo's case-insensitive-but-case-preserving WSL mount silently renamed the
git-tracked `CricInfoPage.jsx` to `CricinfoPage.jsx` on disk, which would have built and tested
green locally while breaking on the case-sensitive Linux CI runner. Medium severity: the lock
gap would have shipped an invisible scoring-corruption bug, and the filename drift would have
failed CI with a confusing "module not found" rather than an obvious diff.

### 2. Symptoms & Error Logs
With the lock intentionally disabled and a 1ms sleep inserted between reading state and
appending the ball (to widen the race window), 100 concurrent single-run wides on one match
undercounted:

```
org.opentest4j.AssertionFailedError: lost or double-counted runs under concurrent recording
==> expected: <101> but was: <92>
```

Separately, after rewriting `CricInfoPage.jsx` in place, `git status` reported it as merely
**modified** (not renamed), and `ls -la` showed the on-disk entry as `CricinfoPage.jsx`
(lowercase `i`) while `git ls-files` still reported `CricInfoPage.jsx` — a silent divergence
between the git index and the physical directory entry that only a case-sensitive filesystem
would ever surface as an error.

### 3. Root Cause
**Lock:** none — this was a planned verification, not a discovered bug. `BallRecordingEngine`
already held a per-match `ReentrantLock` (looked up by `matchId`, `computeIfAbsent`-created) around
numbering the ball, appending it to `Innings.balls`, and synchronously publishing to every
`BallEventObserver`. Removing it exposed the same shape of race as RCA-006: `ScorecardProjectionObserver`
does a plain, unsynchronized `innings.setTotalRuns(innings.getTotalRuns() + ball.totalRuns())`
read-modify-write, and `innings.getBalls()` is a plain (non-thread-safe) `ArrayList`. Twenty
threads racing that line lose updates exactly like two threads racing `driver.setStatus(...)`
in RCA-006.

**Filename:** the repo lives on a Windows drive mounted into WSL (`/mnt/c/...`), which is
case-insensitive for path *lookups* but case-preserving for the *stored* directory entry. The
`Write` tool call used the path `.../cricinfo/CricinfoPage.jsx` (lowercase `i`) to edit a file
git had committed as `CricInfoPage.jsx`. The filesystem resolved the lookup to the same physical
file (case-insensitive), but the act of writing through the differently-cased path renamed the
stored directory entry to match the write path's casing — git's index was never told, because
from git's point of view the tracked path's *content* changed, not its name.

### 4. Diagnostic Commands
```bash
# Prove the lock is load-bearing: disable it, confirm a real failure, restore, confirm no diff
sed -n '48,133p' backend/src/main/java/com/lld/cricinfo/service/BallRecordingEngine.java
mvn -o test -Dtest='CricinfoConcurrencyTest#concurrentBalls_sameMatch_noLostOrDoubleCountedRuns'
git diff backend/src/main/java/com/lld/cricinfo/service/BallRecordingEngine.java   # must be empty after restore

# Detect a case-only filename drift on a case-insensitive mount
git ls-files | grep -i cricinfo          # what git thinks is tracked
ls -la frontend/src/lld/cricinfo/         # what's actually on disk
git status --short                       # a same-content, different-case file shows as "M", not "R"
```

### 5. Step-by-Step Resolution
1. **Lock verification**: commented out `lock.lock()`/`lock.unlock()` in `BallRecordingEngine.recordBall`
   and added a 1ms `Thread.sleep` between building the `Ball` and appending it, to reliably widen
   the unguarded window (mirroring RCA-006's lesson that the delay must sit *inside* the real gap,
   not before it). Ran the concurrency test — captured the corrupted total above (92 instead of 101).
   Restored the file from the last commit, confirmed `git diff` was byte-identical, and reran the
   full `CricinfoConcurrencyTest` class green.
2. **Filename drift**: force-corrected the on-disk casing with a two-step rename through a
   temporary name (`mv CricinfoPage.jsx CricInfoPage_tmp.jsx && mv CricInfoPage_tmp.jsx CricInfoPage.jsx`)
   — a single `mv CricinfoPage.jsx CricInfoPage.jsx` is a no-op on a case-insensitive filesystem
   and does not change the stored casing. Re-ran `npx vitest run` to confirm `routing.test.js`'s
   "every page file is reachable through some route" check (which globs the filesystem) matched
   the git-tracked name again.

### 6. Preventative Measures
1. `CricinfoConcurrencyTest#concurrentBalls_sameMatch_noLostOrDoubleCountedRuns` and
   `#disjointMatches_scoreIndependentlyUnderConcurrency` deliberately race **wides** rather than
   legal deliveries for the shared-match case — a wide never completes an over, so every racing
   thread can omit striker/bowler identity fields and hit the exact same code path, keeping the
   test itself simple enough that a failure can only mean the lock is missing, not a test bug.
2. When editing a pre-existing file on this repo (which several agents build on this same WSL
   mount concurrently), check `git ls-files | grep -i <name>` for the tracked casing before
   writing, not just `ls`, since `ls` after the edit will confirm whatever was just written rather
   than reveal the drift.
3. `routing.test.js`'s on-disk-glob-vs-registered-routes check is exactly the kind of guard that
   catches this class of drift before it reaches CI — it failed locally the moment the rename
   happened, which is what surfaced this incident in the first place.

## RCA-012: An Observer Registered in a Notifier Was Also Invoked Directly, Double-Firing Every Alert

**Severity:** Medium
**Date:** 2026-08-24
**Status:** Resolved
**Affected:** `com.lld.inventory.service.InventoryService.emitAlert` (fixed), every caller of `doUpdateStock`/`reorder`/`simReorder`

### 1. Overview & Severity
`InAppStockAlertObserver` was registered as one of `StockAlertNotifier`'s observers (constructor
injection for the live instance, explicit registration in `resetSandbox()` for the sim sandbox)
— but `InventoryService.emitAlert` also held a direct reference to it (`targetFeed`) and called
`targetFeed.onStockAlert(alert)` a second time, right after `targetNotifier.publish(alert)` had
already fanned the same alert out to every registered observer, `InAppStockAlertObserver`
included. Every stock alert was therefore appended to the in-app feed's deque twice. Medium
severity: no exception, no incorrect stock arithmetic — the bug is purely in the alert feed, which
`GET /api/inventory/alerts` and the frontend's alerts panel both read directly, so every low-stock,
out-of-stock, restock and reorder notification a user saw was duplicated. Caught while writing
`InventoryServiceTest`'s crossing-detection assertions, before this module had ever shipped a test
that actually counted the alerts it produced.

### 2. Symptoms & Error Logs
No exception — the bug is a count mismatch, not a crash:

```text
InventoryServiceTest.crossingBelowReorderLevel_firesLowStockOnce:125
  expected: <1> but was: <2>

InventoryServiceTest.alreadyBelowLevel_doesNotRefire:137
  LOW_STOCK must fire on the crossing only, not every sale below it ==> expected: <1> but was: <2>
```

A single `updateStock(id, 6, "OUTBOUND", "sale")` call that should cross a product below its
reorder level exactly once was producing two identical `LOW_STOCK` entries in
`inAppObserver.recentAlerts()`.

### 3. Root Cause
```java
// InventoryService.emitAlert @ pre-fix
targetNotifier.publish(alert);   // fans out to every registered observer
targetFeed.onStockAlert(alert);  // the queryable in-app feed
```
`targetNotifier` was constructed as `new StockAlertNotifier(List.of(inAppObserver, new
LoggingStockAlertObserver()))` — so `inAppObserver` was already one of the observers `publish()`
iterates. The second line was meant to look like "also update the queryable feed," but the
queryable feed *was* `targetFeed`/`inAppObserver`, the exact same object the fan-out had just
notified. `StockAlertNotifier.publish()` swallows any observer's `RuntimeException` (so a broken
observer can't break the others), which is why this produced a silent duplicate rather than any
kind of failure — there was nothing to throw.

### 4. Diagnostic Commands
```bash
# An observer both registered in a notifier's list AND held as a separate direct reference
# by the same caller is the tell — check whether the direct reference is itself one of the
# constructor-injected observers.
grep -n "new StockAlertNotifier(List.of(" backend/src/main/java/com/lld/inventory/service/InventoryService.java

# Confirm emitAlert calls the same observer twice
grep -n "targetNotifier.publish\|targetFeed.onStockAlert" backend/src/main/java/com/lld/inventory/service/InventoryService.java

# After the fix: prove each alert now fires exactly once
mvn -o test -Dtest='InventoryServiceTest#crossingBelowReorderLevel_firesLowStockOnce'
mvn -o test -Dtest='InventoryServiceTest#alreadyBelowLevel_doesNotRefire'
```

### 5. Step-by-Step Resolution
1. Removed the redundant `targetFeed.onStockAlert(alert)` call from `emitAlert` — `publish()`
   already reaches every registered observer, `InAppStockAlertObserver` included.
2. Removed the now-unused `targetFeed`/`InAppStockAlertObserver` parameter from `emitAlert` and
   from `doUpdateStock` (which only ever used it to forward into `emitAlert`), and updated all six
   call sites (`updateStock`, `transferStock`, `reorder`, `simSell`, `simRestock`, `simTransfer`,
   `simReorder`, `simRace`'s per-buyer call) to drop the argument — a genuinely-unused parameter
   left in place would have been the next person's excuse to reintroduce the direct call.
3. Documented the invariant directly on `emitAlert`'s javadoc: the in-app feed is *reached through*
   the notifier's observer list, not called separately, so a future alert sink must register with
   `StockAlertNotifier` rather than be invoked ad hoc from inside `emitAlert`.
4. Reran the full `InventoryServiceTest` suite: both previously-failing crossing-detection tests
   now pass, and the fix required no change to the tests themselves — they were correct; the
   production code was not.

### 6. Preventative Measures
1. `InventoryServiceTest#crossingBelowReorderLevel_firesLowStockOnce` and
   `#alreadyBelowLevel_doesNotRefire` assert the exact alert count for the module's three crossing
   transitions (`LOW_STOCK`, `OUT_OF_STOCK`, `RESTOCKED`) — a regression here fails immediately
   rather than silently doubling every alert again.
2. `emitAlert`'s javadoc states the rule at the exact line most likely to reintroduce it: the
   in-app feed is one of the notifier's observers, not a second delivery path.
3. General lesson for this repo's Observer-pattern modules (CricInfo, Inventory, Traffic Signal):
   whenever a caller holds both a `Notifier`/`Publisher` reference and a direct reference to one
   of its own registered observers, check whether that direct reference is being invoked *outside*
   the publish/fan-out call — that duplication is easy to introduce by accident and, because
   `publish()` conventionally swallows observer exceptions, produces no error of any kind.

## RCA-013: H2OBonder's Barrier Action Mutated a Plain ArrayList While a Synchronized Reader Provided No Real Mutual Exclusion

**Severity:** Medium (caught in code review before any test ran against it — never reached a
committed or shipped state)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.concurrency.h2o.model.H2OBonder` (`bond()`, `currentOutputLength()`)

### 1. Overview & Severity
While designing `H2OBonder` — the `Semaphore`-bounded `CyclicBarrier(3)` primitive for the new
`h2o` concurrency module — the first draft had `bond()` (the barrier's action, which appends the
`"H"`, `"O"`, `"H"` tokens for one molecule to a plain `java.util.ArrayList<String> output`) as a
plain, unsynchronized `private void` method, while `currentOutputLength()` — called from
`hydrogen()`/`oxygen()` on every attempt/acquire/departure, including by threads belonging to a
*different, later* trio than the one currently inside `bond()` — was `synchronized`. A lock held on
only one side of a shared mutable field is not mutual exclusion: `currentOutputLength()`'s
`synchronized` gave a false sense of safety while `output.add(...)` inside `bond()` could still run
concurrently, unguarded, with a `synchronized` `output.size()` read from another thread. This is a
textbook Java Memory Model visibility hazard (no happens-before edge between the writer and the
reader) on top of `ArrayList` being explicitly documented as not thread-safe. Rated Medium rather
than High because it was caught by inspection while writing the class — before `H2OBonderTest` or
`H2OServiceTest` ever ran, so it never shipped, never had a chance to produce the flaky
CI-only-sometimes failure this category of bug is notorious for.

### 2. Symptoms & Error Logs
None observed directly — this was caught by re-reading the class immediately after writing it,
specifically by asking "which threads can call `bond()`'s writes and `currentOutputLength()`'s read
concurrently, and do they share a monitor?" JMM visibility races of this shape are the ones that are
hardest to catch from symptoms: an `ArrayList` growing its backing array while another thread reads
a stale `size` rarely throws (there is no bounds check tying the two together the way a torn
`ConcurrentModificationException` would), so a short-lived test run can pass every time by luck
while the production code remains genuinely racy. That gap between "no observed symptom" and
"actually correct" is exactly why the fix here is a code-level guarantee (same monitor on both
sides), not a test that happened to stay green.

### 3. Root Cause
```java
// H2OBonder, first draft
private void bond() {                       // NOT synchronized
    output.add("H");
    output.add("O");
    output.add("H");
    ...
}

private synchronized int currentOutputLength() {  // synchronized, but against nothing
    return output.size();
}
```
`bond()` runs on whichever thread completes a barrier trip (per `CyclicBarrier`'s contract, once
per trip, before any of that trip's 3 threads are released) — but a *different* trio's threads
(the next generation's H/O threads, already past their own `acquire()`, calling
`hydrogen()`/`oxygen()` → `recorder.record(...)` → `currentOutputLength()`) can run fully
concurrently with that `bond()` call, because permit availability for the next trio and the
in-progress `bond()` call are not otherwise ordered against each other. Synchronizing only the
reader means the reader always acquires the object's monitor, but the writer never does — so the
two can interleave their memory effects with no visibility guarantee whatsoever, the same class of
bug as reading a plain (non-`volatile`, non-synchronized) field from one thread while writing it
from another.

### 4. Diagnostic Commands
```bash
# The tell: one accessor of a shared mutable field is synchronized and the other is not.
grep -n "synchronized" backend/src/main/java/com/lld/concurrency/h2o/model/H2OBonder.java

# Confirm which threads can reach each accessor concurrently — bond() is the CyclicBarrier
# action; currentOutputLength() is called from hydrogen()/oxygen(), which run on every H/O
# thread including ones belonging to a not-yet-formed later trio.
grep -n "currentOutputLength\|barrier.await\|CyclicBarrier(3" backend/src/main/java/com/lld/concurrency/h2o/model/H2OBonder.java
```

### 5. Step-by-Step Resolution
1. Added `synchronized` to `bond()` as well, so it shares the exact same monitor
   (`this`) as `currentOutputLength()` — the two are now genuinely mutually exclusive, and the
   `output.add(...)` writes happen-before any subsequent `currentOutputLength()` read observes
   them.
2. Documented the invariant directly on `bond()`'s javadoc: it is synchronized on the same monitor
   as `currentOutputLength()` specifically so a concurrent trace read from a future trio's thread
   can never observe a torn (partially-appended) output list.
3. Verified the reasoning by temporarily reverting `bond()` to unsynchronized and re-reading the
   happens-before chain: with the revert, nothing in the JLS guarantees a thread calling
   `currentOutputLength()` ever observes `bond()`'s writes promptly or completely — confirming the
   fix is required by the memory model itself, not merely defensive.
4. `H2OBonderTest`'s 50-iteration stress race (20 molecules — 40 H + 20 O threads — per iteration,
   shuffled start order) and `H2OServiceTest`'s 25-iteration stress run both exercise exactly the
   concurrent-access pattern the fix protects, asserting the full sliding-window "never 3 of the
   same atom adjacent" invariant on every run.

### 6. Preventative Measures
1. `bond()`'s javadoc states the rule at the exact line most likely to regress it: synchronized on
   the same monitor as `currentOutputLength()`, and why.
2. General lesson for every module in this repo using a shared mutable collection guarded by
   `synchronized`/a lock: grep every accessor of that field and confirm *all* of them — not just
   the ones that "look like reads" — take the same monitor. A `CyclicBarrier`/`Semaphore` action
   callback is easy to mentally file as "runs alone" because the barrier itself is thread-safe;
   that thread-safety does not extend to plain fields the callback happens to touch.
3. When a synchronization bug is JMM-visibility-shaped rather than crash-shaped, do not wait for a
   test to turn red as the signal it's fixed — a short-lived JVM run frequently will not reproduce
   a visibility hazard at all. Prefer the code-level argument ("do all accessors share a monitor?")
   as primary evidence, with the stress tests as corroboration, not proof.

## RCA-014: Snake and Ladders createGame Had No Player Count Validation and Crashed With an Unhandled 500 Past 4 Players

**Severity:** Medium (a real unhandled-500 path, but only reachable by a caller deliberately or
accidentally sending 5+ player names; no legitimate 2-4 player flow ever hit it)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.snakeladders.service.SnakeLaddersService#createGame`,
`com.lld.snakeladders.model.Game` constructor

### 1. Overview & Severity
While building out the snakeladders module's first-ever test suite (it shipped with zero tests
across its entire history), writing a boundary test for `createGame` — "what happens with 5
players?" — turned up a genuine, previously-undetected defect: the service never validated player
count against anything. `Game`'s constructor assigns each player a token color from a fixed
4-entry `COLORS` list (`List.of("#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4")`) via
`colors.subList(0, playerNames.size())`. With 5 player names, `subList(0, 5)` on a 4-element list
throws `IndexOutOfBoundsException` — an exception this repo's `GlobalExceptionHandler` does not
special-case, so it fell through to Spring's default error resolver as a bare `500` with the
message stripped, exactly the failure mode `GlobalExceptionHandler`'s javadoc was written to
prevent for every *other* module already migrated to typed exceptions.

### 2. Symptoms & Error Logs
No user-facing bug report exists for this one — it was caught by a new test, not in production
use, because the frontend's setup form only ever offers 2-4 player slots. The failure this closes
would have looked like:
```
POST /api/snakeladders/games  { "players": ["A","B","C","D","E"] }
→ HTTP 500 Internal Server Error
  { "timestamp": "...", "status": 500, "error": "Internal Server Error", "path": "/api/snakeladders/games" }
```
with the actual cause (`IndexOutOfBoundsException: toIndex = 5` from `List.subList`) never
reaching the response body at all.

### 3. Root Cause
```java
// SnakeLaddersService, before this fix
public Game createGame(List<String> playerNames) {
    List<String> colors = List.of("#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4");
    String id = repository.generateId();
    Game game = new Game(id, playerNames, colors.subList(0, playerNames.size()), // <- no bound check
            DEFAULT_SNAKES, DEFAULT_LADDERS);
    ...
}
```
Nothing between the controller and `List.subList` ever asked "is `playerNames.size()` a number
this module can actually support?" A count of 0 or 1 is a different, quieter failure (a game with
no meaningful turn order, or `Game`'s constructor happily building a 1-player "game" that can
never finish sensibly) that also went unchecked. Both are the same missing-validation root cause:
the method trusted its input completely.

### 4. Diagnostic Commands
```bash
# Reproduce directly against the service, no HTTP layer needed:
cd backend && mvn -o -q test -Dtest='com.lld.snakeladders.SnakeLaddersServiceTest#createGameRejectsTooManyPlayers'

# Confirm GlobalExceptionHandler has no IndexOutOfBoundsException handler — this is *why* the
# failure surfaced as a bare 500 instead of a typed 4xx:
grep -n "@ExceptionHandler" backend/src/main/java/com/lld/config/GlobalExceptionHandler.java
```

### 5. Step-by-Step Resolution
1. Added `SnakeLaddersService#validatePlayerCount`, called at the top of `createGame`, enforcing
   `2 <= playerNames.size() <= 4` (2 is the minimum for a meaningful turn order; 4 is the ceiling
   the token-color palette actually supports).
2. Added a new typed exception, `InvalidPlayerCountException` (`@ResponseStatus(400)`), extending
   the module's new abstract `SnakeLaddersException` base — so an invalid count now returns a
   clean `400` with a real message instead of an opaque `500`.
3. Added `SnakeLaddersServiceTest#createGameRejectsTooFewPlayers` and
   `#createGameRejectsTooManyPlayers`, covering 0, 1, and 5 players, plus
   `#createGameAcceptsValidPlayerCounts` covering exactly 2, 3, and 4 — the full boundary.

### 6. Preventative Measures
1. `validatePlayerCount`'s exception message states the supported range explicitly (`"needs
   between 2 and 4 players, got: N"`), so the *next* time someone reads this code they see the
   constraint enforced at the boundary rather than having to infer it from `COLORS.size()`.
2. General lesson reinforced by this module's zero-test history: any collection indexed by
   caller-supplied size (`subList`, `get(n)`, array indexing) needs its bound validated at the
   entry point BEFORE that indexing operation runs, not discovered by whichever exception the JDK
   happens to throw. `GlobalExceptionHandler` deliberately does not catch every `RuntimeException`
   (see its own javadoc) specifically so that gaps like this one stay visible as bare 500s in
   testing, rather than being silently smoothed over into a misleadingly generic 400.
3. A module with zero tests has zero evidence its input handling is correct — this bug existed,
   unnoticed, for the module's entire history before this PR's first test suite found it on the
   first boundary case anyone thought to write.

## RCA-015: Minesweeper's Mine Placement Loop Could Spin Forever on an Unvalidated Mine Count

**Severity:** High (an unbounded CPU-spinning hang on the request-handling thread from a single
malformed request — the most severe class of bug in this batch, since it is a live availability
issue, not merely a wrong-status-code issue)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.minesweeper.service.MinesweeperService#placeMines` (pre-refactor),
now `com.lld.minesweeper.strategy.RandomMinePlacer#place`

### 1. Overview & Severity
Minesweeper, like snakeladders, shipped with zero tests across its entire history. Writing the
first board-config validation test — "what happens if `mines >= rows * cols`?" — surfaced a
genuine hang, not just a wrong status code. The original mine-placement loop was:
```java
while (placed < game.getTotalMines()) {
    int r = random.nextInt(rows);
    int c = random.nextInt(cols);
    if (!board[r][c].isMine()) {
        board[r][c].setMine(true);
        placed++;
    }
}
```
If `totalMines >= rows * cols`, this loop can place at most `rows * cols` mines — every cell
becomes a mine — after which `placed` permanently equals `rows * cols < totalMines`, and every
subsequent iteration picks an already-mined cell, does nothing, and loops again. The condition
`placed < totalMines` can never become false. This is not a slow operation; it is an infinite
loop that pins one CPU core at 100% forever, on the thread handling that one HTTP request, for a
single `POST /api/minesweeper/games` with a bad `mines` value.

### 2. Symptoms & Error Logs
No production incident — caught by a boundary test before this code ever shipped. Manually, the
symptom would have been: a `POST` request that simply never returns, no exception, no log line,
no timeout (Spring Boot's embedded Tomcat has no default read/write timeout that would abort a
handler thread stuck in a pure CPU loop with no I/O), and the JVM slowly losing worker threads to
this loop under repeated bad requests until the whole server stops responding to anyone.

### 3. Root Cause
The method trusted `totalMines` completely — there was no relationship enforced between
`totalMines` and `rows * cols` before the placement loop ran. A `while (condition-that-depends-
on-random-search-space)` loop is only safe when the search space is provably large enough that
the condition can be satisfied; nothing here proved that.

### 4. Diagnostic Commands
```bash
# Reproduce and prove termination under a hard timeout (this is exactly what the regression
# test below does — without the fix, this test itself would hang past its @Timeout and fail):
cd backend && mvn -o -q test -Dtest='com.lld.minesweeper.MinesweeperServiceTest#rejectsMineCountAtOrAboveCellCount'

# The loop shape that hangs — note no upper bound relating totalMines to rows*cols anywhere
# above it in the original service:
git show HEAD~1:backend/src/main/java/com/lld/minesweeper/service/MinesweeperService.java | sed -n '/private void placeMines/,/^    }/p'
```

### 5. Step-by-Step Resolution
1. Added `MinesweeperService#validateBoardConfig`, called at the top of `createGame`, enforcing
   `rows > 0`, `cols > 0`, `mines >= 0`, and — the one that actually closes this bug —
   `mines < rows * cols`, so at least one non-mine cell is always mathematically guaranteed to
   exist before mine placement ever begins.
2. Added `InvalidBoardConfigException` (`@ResponseStatus(400)`) so a rejected config is a clean,
   typed `400` instead of the request thread hanging with no response at all.
3. While in the area, extracted mine placement into an injectable `MinePlacer` strategy
   (`RandomMinePlacer`) specifically so a test could exercise the placement loop's boundary
   directly and deterministically (see RCA context in the module's design doc) rather than relying
   on random timing to occasionally reproduce a hang.
4. Added `MinesweeperServiceTest#rejectsMineCountAtOrAboveCellCount`, wrapped in a JUnit
   `@Timeout(value = 2, unit = SECONDS)` specifically so that if this validation were ever removed
   or weakened in the future, the test suite would hang and fail loudly (a timeout) rather than
   silently pass on a request that happened to return an error for an unrelated reason.

### 6. Preventative Measures
1. `InvalidBoardConfigException`'s message spells out *why* the bound exists ("so at least one
   cell — the first click — can always be safe"), tying the validation to the first-click-safe
   policy it also protects, not just to the hang.
2. General lesson: any `while (condition)` loop whose condition depends on a randomized search
   over a finite space needs the space's sufficiency proven *before* the loop starts, with a test
   that pins the exact boundary (here: `mines == rows*cols`, one past the last valid value) under
   a hard timeout — a plain `assertThrows` alone would not have caught a regression that turned
   this back into a hang, since a hung test and a slow-but-eventually-passing test look identical
   without an explicit timeout.
3. Same root lesson as RCA-014: a module with zero tests has zero evidence its input handling is
   correct. Two of this module's four typed exceptions (`InvalidBoardConfigException` here,
   `InvalidCellException` in RCA-016) exist because writing the *first* tests for previously
   untested code is exactly when input-validation gaps like this one get found.

## RCA-016: Minesweeper's Reveal and Flag Endpoints Skipped Bounds Checking and Threw an Unhandled 500

**Severity:** Medium (a real unhandled-500 path on a straightforward out-of-range request; no
data corruption or availability impact, unlike RCA-015)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.minesweeper.service.MinesweeperService#revealCell`,
`#flagCell` (pre-refactor)

### 1. Overview & Severity
Found alongside RCA-015 while writing this module's first-ever bounds tests. Neither `revealCell`
nor `flagCell` validated `row`/`col` against the board's actual dimensions before indexing into
it:
```java
// before this fix
Cell cell = game.getBoard()[row][col]; // row/col are raw caller input, unchecked
```
A `row` or `col` outside `[0, rows)` / `[0, cols)` — including a negative value, or a value at or
past the configured board size — threw a bare `ArrayIndexOutOfBoundsException`. Like RCA-014,
this exception type is not one `GlobalExceptionHandler` special-cases, so it surfaced as an
unhandled `500` with the message stripped, not the typed `4xx` every other reference module in
this repo returns for bad input.

### 2. Symptoms & Error Logs
No production incident — caught by a new boundary test. The failure this closes:
```
POST /api/minesweeper/games/1/reveal  { "row": -1, "col": 0 }
→ HTTP 500 Internal Server Error
  (actual cause: ArrayIndexOutOfBoundsException: Index -1 out of bounds for length 9 — never
   reaches the response body)
```

### 3. Root Cause
Both methods went straight from "look up the game" to "index the board" with no validation step
in between — the same missing-boundary-check shape as RCA-014 and RCA-015, in a third location in
the same module. All three exist because the module had never had a test written against it that
tried an invalid input; every one of its methods was written and merged against only the
happy-path frontend, which never sends an out-of-range coordinate because the UI only ever emits
clicks from within the rendered grid.

### 4. Diagnostic Commands
```bash
cd backend && mvn -o -q test -Dtest='com.lld.minesweeper.MinesweeperServiceTest#outOfBoundsCellThrows'

# Confirm the pre-fix code path: both reveal and flag indexed the board with no guard.
git show HEAD~1:backend/src/main/java/com/lld/minesweeper/service/MinesweeperService.java | grep -n "game.getBoard()\[row\]\[col\]"
```

### 5. Step-by-Step Resolution
1. Added `MinesweeperService#requireInBounds(game, row, col)`, called at the top of both
   `revealCell`'s and `flagCell`'s (shared) `applyReveal`/`applyFlag` implementations, before any
   board access.
2. Added `InvalidCellException` (`@ResponseStatus(400)`), extending the module's new abstract
   `MinesweeperException` base.
3. Added `MinesweeperServiceTest#outOfBoundsCellThrows`, covering a negative row, a row at exactly
   the board's row count (the classic off-by-one), a column past the board's column count, and a
   wildly out-of-range value on both reveal and flag.

### 6. Preventative Measures
1. Both `revealCell` and `flagCell` now funnel through the same `requireInBounds` check — a
   single choke point rather than two independent (and, as this incident showed, independently
   incomplete) validation sites.
2. General lesson, the same one as RCA-014 and RCA-015: this repo's `GlobalExceptionHandler` is
   deliberately narrow (`DomainException`, `IllegalArgumentException`/`IllegalStateException`,
   `NoSuchElementException` only — see its own javadoc) specifically so that an uncaught exception
   type surfaces as a loud, ugly `500` in testing rather than being silently absorbed into a
   generic `400` that would have hidden the fact that no validation existed at all. Three
   findings in one module in one afternoon of writing its first tests is a strong signal to check
   every other array/list index derived from raw request input across the rest of the portfolio,
   not just this module.
3. Reinforces the standing repo-wide rule this PR's task description called out explicitly: a
   module with zero test coverage has zero verified correctness, no matter how long it has been
   running without a reported incident — reported incidents require someone to have tried the
   input that breaks it.

## RCA-017: Digital Wallet's Repository Returned Wallets in Unspecified ConcurrentHashMap Iteration Order

**Severity:** Medium (silent nondeterminism, not a crash — but it left the order of `GET
/api/wallet` and the new `/sim/*` snapshot unspecified across calls and JVM runs, and specifically
undermined the new isolated simulation engine's assumption that the first two wallets in that list
are consistently the same two actors)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.digitalwallet.repository.WalletRepository#getAllWallets` (before fix)

### 1. Overview & Severity
While building the digitalwallet module's 8-step interactive simulation tab, the frontend
(`frontend/src/lld/digitalwallet/DigitalWalletPage.jsx`) needed two stable "actors" to walk
through credit/debit/transfer/race steps against, and picked them positionally off the `/sim/*`
snapshot's wallet list: `wallets[0]` and `wallets[1]`. That snapshot's wallet list came straight
from `WalletRepository#getAllWallets`, which returned `new ArrayList<>(wallets.values())` over a
`ConcurrentHashMap<Long, Wallet>`. `ConcurrentHashMap` makes no ordering guarantee whatsoever —
unlike `LinkedHashMap`, its iteration order is a function of each key's hash bucket placement, not
insertion order, and is not required to stay stable across a resize or across JVM runs. Severity
is Medium rather than High because nothing crashed and no data was corrupted — the three seeded
wallets (small `Long` keys 1, 2, 3) happen to hash into ascending bucket order in the current JDK,
so this had been silently "working" by implementation accident the entire time the module only had
a plain CRUD API with no code that depended on positional order.

### 2. Symptoms & Error Logs
None observed in this repo — no test or manual run had ever exercised list order before this PR,
because nothing previously depended on it. The failure mode this would produce, had the accidental
ordering ever flipped (e.g. after enough wallet creation/deletion churn changed the map's bucket
layout, or under a different JDK's `ConcurrentHashMap` hash spread), is entirely silent: the sim
walkthrough would keep working with no exception and no wrong-looking output — it would simply
walk "Bob" through the steps the UI narrates as "Alice", and `GET /api/wallet` would list wallets
in a different order on one server restart than another, with nothing in a response body signaling
that anything had changed.

### 3. Root Cause
`WalletRepository`'s backing store is a `ConcurrentHashMap<Long, Wallet>`, chosen (correctly) for
thread-safe concurrent access, not for ordering. Its `values()` view — and therefore anything built
from it, like the original `getAllWallets()` — carries no ordering contract at all. The repository
seeds wallets 1/2/3 as Alice/Bob/Charlie in the constructor, so it was easy to assume — wrongly —
that "seeded first" meant "returned first"; that assumption is true only as an accident of how the
JDK's current `ConcurrentHashMap` happens to place small, densely-packed `Long` keys into buckets,
not as anything the collection promises.

### 4. Diagnostic Commands
```bash
# The collection's own contract — ConcurrentHashMap.values()'s javadoc makes no ordering
# guarantee (contrast with LinkedHashMap, which explicitly documents insertion order):
grep -n "class WalletRepository" -A5 backend/src/main/java/com/lld/digitalwallet/repository/WalletRepository.java

# Where the assumption was introduced — the new sim frontend reading the snapshot positionally:
grep -n "walletA\|walletB\|wallets\[0\]\|wallets\[1\]" frontend/src/lld/digitalwallet/DigitalWalletPage.jsx

# The repository method that had no ordering guarantee before the fix:
git show HEAD~1:backend/src/main/java/com/lld/digitalwallet/repository/WalletRepository.java \
  | sed -n '/public List<Wallet> getAllWallets/,/^    }/p'
```

### 5. Step-by-Step Resolution
1. Changed `WalletRepository#getAllWallets` to explicitly sort the copied list by id —
   `all.sort(Comparator.comparingLong(Wallet::getId))` — before returning it, so both the live
   `GET /api/wallet` endpoint and the `/sim/*` snapshot now return wallets in a deterministic,
   documented order (ascending wallet id) instead of whatever order the map's buckets happen to
   iterate in.
2. Documented the guarantee directly on the method (`// Sorted by id — the frontend (and several
   tests) rely on a stable, deterministic wallet order.`), so the ordering is now a stated contract
   rather than an accident a future change could quietly break again.
3. Verified via `WalletRepositoryTest#seedsDemoData`, which asserts `findWalletById(1L)` is Alice
   with the exact seeded balance, and via the sim engine's own `WalletServiceTest#simResetSeedsSandbox`
   and the `WalletConcurrencyTest` suite, all of which now depend on (and would fail under) a stable
   ordering rather than merely tolerating one.

### 6. Preventative Measures
1. Never rely on `HashMap`/`ConcurrentHashMap` iteration order implicitly, even when it appears
   stable in ad-hoc testing — sort explicitly at the read boundary whenever a caller (API consumer,
   frontend, another test) needs a stable order, so the collection's internal choice (made for
   thread-safety) and the API's implied contract (ordering) cannot silently diverge again.
2. This class of bug is specifically easy to miss because small maps often "accidentally" iterate
   in insertion order for a given JDK and key distribution, so it will not reproduce under casual
   manual testing or even most automated tests unless the test explicitly asserts on order — the
   real guard is recognizing the collection's actual contract during review, not empirical testing.
3. `WalletRepositoryTest` and `WalletServiceTest`'s sandbox-seeding assertions now pin the exact
   ascending-id order as a regression guard, and the digitalwallet sim frontend's `wallets[0]`/
   `wallets[1]` usage is exactly the kind of positional dependency that would silently break again
   if this ordering guarantee were ever removed.

## RCA-018: Traffic Signal's Production Ticker Flooded Stdout Indefinitely at Default Log Level

**Severity:** Medium (no data corruption, but an unbounded, un-silenceable log flood on every run
of the backend — degrades local dev experience and would fill disk/log-aggregation quotas in any
longer-lived deployment)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `com.lld.trafficsignal.observer.LoggingSignalObserver`

### 1. Overview & Severity
Reported directly by the user, who was seeing a continuous stream of
`[trafficsignal] intersection=... light=... (...) X -> Y` lines in their terminal with no way to
stop it short of killing the backend process.

### 2. Symptoms & Error Logs
```
[trafficsignal] intersection=2 light=0 (North) YELLOW -> RED
[trafficsignal] intersection=2 light=1 (South) RED -> GREEN
[trafficsignal] intersection=1 light=1 (South) YELLOW -> RED
...(repeats indefinitely, several lines per second, for as long as the process runs)
```

### 3. Root Cause
Two independently-reasonable pieces of design combined into a bug neither one is individually
guilty of:
- `TrafficSignalService` wires every real intersection (the eagerly-created main one, plus every
  intersection `TrafficSignalInitializer`/`createIntersection` adds) to a
  `ScheduledExecutorSignalTicker` that fires every second **for the lifetime of the process** —
  correct behavior for a live traffic signal demo.
- `LoggingSignalObserver`, registered on every such intersection's notifier, wrote every phase
  change straight to `System.out.printf` — "demonstrates a sink with no in-memory state," per its
  own docstring, which is true but says nothing about volume.

Two intersections seeded at boot (`Broadway & 5th Ave` plus the service's own eager one), four
lights each, ticking every second, transitioning through GREEN→YELLOW→RED→GREEN forever,
each transition printed unconditionally to stdout: the flood is not a malfunction, it is the
intended Observer behavior running at its intended cadence with no volume control on its sink.

### 4. Diagnostic Commands
```bash
# Confirm the ticker never stops once started
grep -n "scheduleAtFixedRate" backend/src/main/java/com/lld/trafficsignal/clock/ScheduledExecutorSignalTicker.java

# Confirm the sink had no log level / throttling
grep -n "System.out" backend/src/main/java/com/lld/trafficsignal/observer/LoggingSignalObserver.java

# Confirm two intersections are seeded at boot (the two IDs seen flooding)
grep -n "createIntersection\|new TrafficSignalService" backend/src/main/java/com/lld/trafficsignal/config/TrafficSignalInitializer.java backend/src/main/java/com/lld/trafficsignal/service/TrafficSignalService.java
```

### 5. Step-by-Step Resolution
1. Replaced `System.out.printf` in `LoggingSignalObserver` with an SLF4J `Logger` call at
   `DEBUG` level — Spring Boot's default logging configuration is `INFO`, so the observer now
   demonstrates the Observer pattern exactly as before (`logging.level.com.lld.trafficsignal=DEBUG`
   makes every transition visible again) without emitting anything at default settings.
2. Verified `backend/src/test/java/com/lld/trafficsignal/**` has no test asserting on captured
   `System.out`/`ByteArrayOutputStream` output, so the change carries no test-behavior risk.
3. Ran `mvn test -Dtest='com.lld.trafficsignal.**'` — green.

### 6. Preventative Measures
1. General rule for this repo going forward: any `Logger`/print statement wired to a component
   that runs on an unbounded, always-on scheduler (a production ticker, not a request handler)
   defaults to `DEBUG` or lower, never `INFO`+, unless the emission is genuinely rare (state
   transitions that happen a handful of times per session, not every tick).
2. `System.out`/`System.err` should not appear in `backend/src/main/java/**` at all — an SLF4J
   `Logger` is free to route to any level or sink and is the only idiomatic choice in a Spring
   Boot service; this was the one remaining `System.out` call introduced during the trafficsignal
   build-out and is now gone.
3. This module's `/sim/*` engine already isolates the interactive demo's event log from the real
   intersections precisely so demo activity can't corrupt production state — this incident is the
   mirror-image lesson: the real intersections' own observability needs the same volume discipline
   the sim path already has.

## RCA-019: Editing a Source File While Its Background `mvn compile` Was Still Running Produced Stale `.class` Files

**Severity:** Low (self-diagnosed and self-resolved during development; never reached a merged
build or a shipped test)
**Date:** 2026-08-25
**Status:** Resolved
**Affected:** `backend/` build process in this specific shared, multi-agent WSL environment —
tooling/workflow only, no application code.

### 1. Overview & Severity
While building out the auction module, a plain `mvn -o -q compile` was kicked off in the
background because this environment was unusually slow — several other agent sessions were
compiling their own worktrees on the same shared host at the same time, and a single `compile`
took over ten minutes of wall-clock time instead of the usual well-under-a-minute. While that
compile was still in flight, `AuctionInitializer.java` was edited to add a fourth seeded auction
(`seedAuctions` went from 3 items to 4). After the background compile reported success and the new
`AuctionRepositoryTest`/`AuctionServiceTest` suites were run, two assertions failed with
`expected: <4> but was: <3>` — even though `cat`-ing the source file on disk clearly showed four
`repo.saveAuction(...)` calls. Severity is Low because it cost a few minutes of confusion and
resolved itself with one full rebuild, but it is worth recording because the mismatch between "the
source file plainly says 4" and "the test says 3" looks exactly like a real logic bug, not a stale
build artifact.

### 2. Symptoms & Error Logs
```
[ERROR] AuctionRepositoryTest.initializerSeedsAuctionsAcrossLifecycleStates:152
        expected: <4> but was: <3>
[ERROR] AuctionServiceTest.simReset_freshSandbox:330
        expected: <4> but was: <3>
```
`grep -n "itemName(" AuctionInitializer.java` at the same moment showed all four items ("Vintage
Guitar", "Antique Pocket Watch", "Rare Stamp Collection", "Antique Clock") present in the file —
the disk content and the test failure directly contradicted each other.

### 3. Root Cause
A bare `mvn compile` (no `clean`) determines which sources need recompiling and reads their
content at the moment its compile goal actually executes for that file — not at the moment the
`mvn` command was invoked. On a fast machine that window is milliseconds, so an edit made "during"
the build is, in practice, always either fully before or fully after it. Here the build legitimately
took 10+ minutes end to end (slow cross-drive WSL I/O plus CPU contention from multiple concurrent
`mvn`/`java` processes launched by other parallel agent worktrees on the same host — confirmed via
`ps aux` showing 3-4 simultaneous `org.codehaus.plexus.classworlds.launcher.Launcher` processes),
which made that window wide enough for a mid-flight edit to land in an indeterminate spot relative
to javac's read of that specific file: the resulting `target/classes/.../AuctionInitializer.class`
reflected the pre-edit, 3-auction version even though the `.java` source on disk already had the
post-edit, 4-auction version.

### 4. Diagnostic Commands
```bash
# The smoking gun: source says 4, but the failure says 3 — check what's actually on disk right now.
grep -c "repo.saveAuction" backend/src/main/java/com/lld/auction/config/AuctionInitializer.java

# Force a clean, unambiguous rebuild and compare.
cd backend && mvn -o -q clean compile
mvn -o -q test -Dtest='com.lld.auction.*Test'
```

### 5. Step-by-Step Resolution
1. Confirmed the source file already had the intended 4-auction seed (`grep` above) — ruled out
   "the edit never saved."
2. Ran `mvn -o -q clean compile` (not a bare `compile`) to force every `.class` file to be
   regenerated from the current source tree rather than trusting the incremental up-to-date check.
3. Re-ran `mvn -o -q test -Dtest='com.lld.auction.*Test'` — both previously-failing assertions
   passed with no code change to the test or the initializer.
4. Ran the full backend suite afterward to confirm nothing else was affected by the same staleness.

### 6. Preventative Measures
1. Treat a source file as off-limits for edits while a background `mvn compile`/`mvn test` for
   that same module tree is still running — wait for the completion notification first, then edit,
   then (re)compile.
2. If an edit during an in-flight background build is unavoidable, always follow up with
   `mvn clean compile` (not a bare `compile`) before trusting the next test run's result — `clean`
   removes the ambiguity of "did javac see the old or the new content" entirely.
3. In an environment already known to be slow or shared with other concurrent agent sessions (see
   RCA-010 for the sibling worktree/`node_modules` version of this class of gotcha), prefer
   running one full `mvn -o -q compile` (or `test`) to completion, in the foreground or awaited via
   its background-task notification, before making further source edits — rather than treating a
   long-running build as a safe window for parallel work on the same files.

## RCA-020: Ludo's Home-Entry Roll Could Overshoot the Final Cell and Wrap the Token Around the Board Again

**Severity:** Medium (silently violates a core rule of the game — "exact count to finish" — for
every game that reaches the endgame; never crashes, so it shipped invisibly until this module's
first-ever tests exercised the endgame path)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.ludo.service.LudoService#moveToken` (now `#moveOnTrack`)

### 1. Overview & Severity
While building out ludo's first-ever test suite (it shipped with zero tests across its entire
history, the same starting state minesweeper and snakeladders had before RCA-014/015/016),
writing the "a token needs the exact roll to enter home" test turned up a genuine defect: the
service never checked whether a roll would carry a token past its home cell before applying it.
`newPos = (token.getPosition() + dice) % Game.TRACK_SIZE` computes a valid track cell for *any*
dice value 1-6, including one that lands past the token's own home cell and wraps it around into
another lap. Ludo's "exact count" rule — well known to anyone who has played the board game — was
simply never enforced; the only outcome the old code recognized as "finished" was landing *exactly*
on the home cell (`checkFinished`'s `token.getPosition() == endPos` check), so an overshoot did not
crash or corrupt state, it just silently returned the token to circling the main track indefinitely,
which is a real, observable rule violation a player would notice immediately.

### 2. Symptoms & Error Logs
No production bug report — caught by the first test written against the endgame path. The failure
this closes would have looked like:
```
// Player 0's home cell is 51. Token sits at 47 (4 cells from home). Roll a 6.
POST /api/ludo/games/{id}/move  { "playerIndex": 0, "tokenIndex": 0 }
// old behaviour: newPos = (47 + 6) % 52 = 1 — the token is silently moved PAST its own home
// cell and back out onto the main track, instead of the roll being rejected.
```

### 3. Root Cause
```java
// LudoService#moveToken, before this fix (else branch — token already on the track)
int newPos = (token.getPosition() + dice) % Game.TRACK_SIZE;
... // own-token block check, capture, position set
checkFinished(token, playerIndex, game); // only recognizes an EXACT landing on endPos
```
Nothing between reading the dice value and computing `newPos` ever asked "does this roll carry the
token further than the distance remaining to home?" The modulo arithmetic that correctly wraps a
mid-track move around the 52-cell loop does exactly the wrong thing once a token is close enough
to home that a full 1-6 roll could carry it past that cell — it just keeps wrapping, indistinguishable
in the code from a completely ordinary mid-board move.

### 4. Diagnostic Commands
```bash
# Reproduce directly against the service, no HTTP layer needed:
cd backend && mvn -o -q test -Dtest='com.lld.ludo.LudoServiceTest#moveToken_overshootHomeRejected'

# Confirm the fixed exact-count boundary is also covered the other direction:
mvn -o -q test -Dtest='com.lld.ludo.LudoServiceTest#moveToken_exactRollFinishesToken'
```

### 5. Step-by-Step Resolution
1. Added `LudoService#stepsToHome(Token, playerIndex)`, computing the exact number of cells
   remaining to that color's home cell via `(endPosition - position + TRACK_SIZE) % TRACK_SIZE`.
2. `moveOnTrack` now compares the roll against `stepsToHome` **before** computing `newPos`: a roll
   greater than the steps remaining throws `InvalidMoveException` and leaves the token completely
   unmoved (the chosen contract for an illegal move throughout this module — see also RCA-022); a
   roll exactly equal to the steps remaining transitions the token to `FINISHED` via the new
   `TokenState` machine; anything smaller is an ordinary advance.
3. `LudoService#hasAnyLegalMove` (the roll-time "does this player have any legal move" check) was
   updated to use the same `stepsToHome` boundary, so a roll that would only overshoot every
   on-track token is correctly treated as "no legal move" and the turn auto-passes, rather than
   leaving the player stuck holding an unusable roll (see RCA-022 for the related bug in that same
   check).
4. Added `LudoServiceTest#moveToken_overshootHomeRejected` (asserts the exact rejection and that
   the token's position is provably unchanged) and `#moveToken_exactRollFinishesToken` (asserts the
   boundary case lands and finishes) to pin both sides of the boundary permanently.

### 6. Preventative Measures
1. `moveOnTrack`'s exception message states both the exact distance remaining and the value
   rolled ("needs exactly N to reach home — rolled M"), so a future reader sees the invariant
   enforced explicitly rather than having to re-derive it from modulo arithmetic.
2. General lesson reinforced by this module's zero-test history (the same lesson RCA-014 drew for
   snakeladders): a "wrap around a fixed-size loop" computation is only correct for cells that are
   genuininely mid-loop — any position within striking distance of a designated exit/finish needs
   its own explicit boundary check before the wraparound formula is allowed to run, or the two
   cases become silently indistinguishable in the code.

## RCA-021: Ludo's createGame Indexed a Fixed 4-Slot Player Array Without Validating Its Length

**Severity:** Medium (a real unhandled-500 path reachable by any caller sending anything other
than exactly 4 player names; the frontend's setup form always sends exactly 4, so this never fired
in the shipped UI, but the endpoint accepted the malformed input silently until it blew up)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.ludo.model.Game` constructor (now `Game.newGame`), `com.lld.ludo.service.LudoService#createGame`

### 1. Overview & Severity
The same boundary question that found RCA-014 in snakeladders — "what happens if the caller sends
the wrong number of player names?" — turned up an identical defect here. The original `Game`
constructor looped `for (int i = 0; i < 4; i++)` and read `playerNames[i]` directly, with nothing
upstream ever checking `playerNames.length` first. A request with fewer than 4 names threw a bare
`ArrayIndexOutOfBoundsException`; this repo's `GlobalExceptionHandler` has no handler for that
exception type (by design — see its own javadoc), so it fell through to Spring's default resolver
as an opaque `500` with the real cause never reaching the response body, exactly the failure mode
RCA-014 already documented for the same bug shape in a sibling module.

### 2. Symptoms & Error Logs
No user-facing report — the frontend's setup form only ever submits exactly 4 names. Direct API
use would have looked like:
```
POST /api/ludo/games  { "players": ["Alice", "Bob"] }
→ HTTP 500 Internal Server Error
  (real cause: ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2, never surfaced)
```

### 3. Root Cause
```java
// Game(long id, String[] playerNames), before this fix
for (int i = 0; i < 4; i++) {
    players.add(new Player(i, playerNames[i], colors[i])); // <- no length check on playerNames
    ...
}
```
Identical shape to RCA-014: a loop bound (`4`, the fixed size of `COLORS`/`START_POSITIONS`/
`SAFE_SPOTS`) was trusted to also be a safe bound for a completely different, caller-supplied
collection, with nothing checking that the two were actually the same size.

### 4. Diagnostic Commands
```bash
cd backend && mvn -o -q test -Dtest='com.lld.ludo.LudoServiceTest#createGame_rejectsWrongPlayerCount'
grep -n "@ExceptionHandler" backend/src/main/java/com/lld/config/GlobalExceptionHandler.java
```

### 5. Step-by-Step Resolution
1. Added `LudoService#validatePlayerCount`, called at the top of `createGame`, enforcing
   `playerNames.size() == 4` (Ludo's board geometry — 4 fixed colored seats — is compile-time, not
   variable the way Snake & Ladders' 2-4 range is, so the valid range here is a single value, not a
   window) and that no name is null/blank.
2. Added a new typed exception, `InvalidPlayerCountException` (`@ResponseStatus(400)`), extending
   the module's new abstract `LudoException` base — an invalid player list now returns a clean
   `400` with a real message instead of an opaque `500`.
3. Added `LudoServiceTest#createGame_rejectsWrongPlayerCount` (0, 3, 5 names, and `null`) and
   `#createGame_rejectsBlankNames`, covering the boundary this bug lived at.

### 6. Preventative Measures
1. Same lesson RCA-014 already drew, reinforced by a second, independent instance of it in a
   different module: any collection indexed by a caller-supplied size needs its bound validated at
   the entry point before the indexing operation runs, not discovered by whichever exception the
   JDK happens to throw.
2. Moving the player-list assembly out of a raw constructor and into a validated static factory
   (`Game.newGame`, called only after `validatePlayerCount` has already run) makes it structurally
   impossible to construct a `Game` from an unvalidated player list anywhere else in the module —
   the old bare constructor had no such guard rail and could be called directly from any future
   call site.

## RCA-022: Ludo's Skip-Turn Check Under-Reported Blocked Moves, and a Pending Roll Could Be Silently Re-Rolled

**Severity:** Medium (two related roll/move-contract gaps found while writing the state-machine
tests: one could stall a player's turn with a roll that looked legal but had no actually-playable
move and no auto-pass; the other let a caller discard an unfavorable roll and try again for free,
undermining the "roll a 6 to leave home" / exact-count rules the rest of the module enforces)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.ludo.service.LudoService#rollDice` (now `#doRoll`/`#hasAnyLegalMove`)

### 1. Overview & Severity
Two defects surfaced together while pinning down `rollDice`'s exact contract for the new test
suite:

1. **`hasAnyMove` under-checked home exits.** On a roll of 6, the original check
   (`tokens.stream().anyMatch(Token::isHome)`) reported a legal move existed the moment *any* token
   was HOME — without checking whether that token's start square was actually free. If the start
   square was blocked by the player's own token (a real, reachable board state), `rollDice` would
   never auto-pass the turn, yet every subsequent `moveToken` call for that HOME token would be
   rejected by the very same block check `moveToken` itself enforced. A player could roll
   correctly, be told a move was available, and have no way to actually make one.
2. **No guard against re-rolling a pending, unspent roll.** `rollDice` unconditionally overwrote
   `diceValue` on every call, with nothing checking whether the previous roll had already been
   spent on a move. A caller could roll, dislike the result, and simply call roll again — and
   again — discarding every unfavorable value until a good one appeared, which defeats the "need a
   6 to leave home" and exact-count rules by letting a player route around them by re-rolling
   instead of moving.

### 2. Symptoms & Error Logs
Both were caught by the new suite, not in production:
```
// (1) Player 0 has one token ACTIVE sitting exactly on its own start square (a legal, reachable
// state — e.g. it re-entered there after being captured elsewhere and moving back around), and
// every other token HOME. Roll a 6:
POST /api/ludo/games/{id}/roll   -> 200, diceValue: 6   (looked playable)
POST /api/ludo/games/{id}/move   { playerIndex: 0, tokenIndex: <a HOME token> }
   -> 400 "Start square is blocked by your own token"   (but rollDice never offered to pass the turn)

// (2) Any game, any state:
POST /api/ludo/games/{id}/roll   -> 200, diceValue: 2
POST /api/ludo/games/{id}/roll   -> 200, diceValue: 6   (the 2 was simply discarded, no move required)
```

### 3. Root Cause
Both gaps share one root cause: `rollDice`'s two responsibilities — "is there anything legal to do
with this roll" and "has the previous roll already been resolved" — were each partially
implemented. `hasAnyMove` re-derived home-exit legality with a shortcut (`anyMatch(Token::isHome)`)
instead of calling the same block-check `moveToken` used, so the two could disagree. And nothing
in `rollDice` ever read `diceValue` before overwriting it, because the original design assumed
(without enforcing) that a client would always call `moveToken` between rolls.

### 4. Diagnostic Commands
```bash
cd backend && mvn -o -q test -Dtest='com.lld.ludo.LudoServiceTest#rollDice_autoPassesWhenNoLegalMove'
mvn -o -q test -Dtest='com.lld.ludo.LudoServiceTest#rollDice_alreadyRolledRejected'
```

### 5. Step-by-Step Resolution
1. Rewrote `hasAnyLegalMove` to call the exact same `isBlockedByOwnToken`/`stepsToHome` helpers
   `moveOutOfHome`/`moveOnTrack` use, so "rollDice says a move exists" and "moveToken accepts that
   move" can never disagree again.
2. Added a guard at the top of `doRoll`: if `game.getDiceValue() != 0` (a previous roll is still
   unspent), the call throws `InvalidMoveException` instead of overwriting it — a pending roll must
   now be resolved with `moveToken` before another roll is accepted.
3. Added `LudoServiceTest#rollDice_autoPassesWhenNoLegalMove` and `#rollDice_alreadyRolledRejected`
   to pin both fixes, plus `LudoConcurrencyTest`'s per-game-lock races to prove the roll/move
   check-and-write stays atomic under concurrent access.

### 6. Preventative Measures
1. `doRoll` and `doMove` now share one documented contract, stated on `LudoService`'s class
   javadoc: a game alternates strictly between "no pending roll" and "pending roll," and each
   method enforces its own half of that invariant rather than trusting the caller's call order.
2. General lesson: when two code paths (a "can I do X" check and the code that actually does X)
   independently re-derive the same legality rule, they will eventually drift — as `hasAnyMove` and
   `moveToken`'s block check already had. Extracting the shared predicate once removes the
   possibility structurally instead of relying on the two staying manually in sync.

## RCA-023: A Duplicate `@Component` Simple Class Name Between Ludo and Snake & Ladders Broke the Entire Spring Context at Test Time

**Severity:** High (not confined to ludo — it failed `ApplicationContext` startup for the whole
`com.lld` component scan, taking down every `@SpringBootTest`-based suite in the repo, including
unrelated modules' `ErrorContractIntegrationTest`)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.ludo.dice.RandomDiceRoller`, `com.lld.snakeladders.dice.RandomDiceRoller`,
every `@SpringBootTest` in the repo (via `com.lld.config.ErrorContractIntegrationTest`)

### 1. Overview & Severity
Adding ludo's injectable-dice pair (`DiceRoller` / `RandomDiceRoller` / `FixedDiceRoller`), modeled
directly on `com.lld.snakeladders.dice`'s existing classes of the same name, reproduced the exact
same simple class name — `RandomDiceRoller` — as a second, unrelated `@Component`. Spring's
component scan derives a bean name from the *simple* class name when none is given explicitly
(`randomDiceRoller` for both), and two different classes registering the same bean name is a hard
`ConflictingBeanDefinitionException` that aborts the whole `ApplicationContext`. Because
`LldApplication` scans all of `com.lld` in one pass, this was not a ludo-local failure: every test
in the module that boots the full Spring context (`ErrorContractIntegrationTest`, which exists
purely to prove routing/error-handling wiring for airline/library/stockbroker) failed with 5
`IllegalStateException`s, none of which mentioned ludo anywhere in their own stack trace — the real
cause was three frames down, in a nested `ConflictingBeanDefinitionException`.

### 2. Symptoms & Error Logs
```
[ERROR] ErrorContractIntegrationTest.frameworkErrorsAreUntouched -- Time elapsed: 0.003 s <<< ERROR!
java.lang.IllegalStateException: Failed to load ApplicationContext for [...]
Caused by: org.springframework.beans.factory.BeanDefinitionStoreException: Failed to parse
configuration class [com.lld.LldApplication]
Caused by: org.springframework.context.annotation.ConflictingBeanDefinitionException:
Annotation-specified bean name 'randomDiceRoller' for bean class
[com.lld.snakeladders.dice.RandomDiceRoller] conflicts with existing, non-compatible bean
definition of same name and class [com.lld.ludo.dice.RandomDiceRoller]
```
The other 4 `ErrorContractIntegrationTest` cases failed identically via JUnit/Spring's "context
failure threshold exceeded" short-circuit once the first attempt had already failed — a single
root cause fanned out into 5 reported test errors, none obviously pointing at ludo.

### 3. Root Cause
Both `snakeladders.dice.RandomDiceRoller` and the new `ludo.dice.RandomDiceRoller` are annotated
`@Component` with no explicit bean name. Spring's default naming strategy
(`AnnotationBeanNameGenerator`) uses the decapitalized simple class name, ignoring the package —
so two classes in different packages with the same simple name collide the instant both are on the
classpath of one component scan. `LldApplication`'s `@SpringBootApplication(scanBasePackages =
"com.lld")` scans every module in a single application context, so any two modules that copy the
same "reference module" naming convention (`RandomDiceRoller`, mirrored intentionally from
snakeladders per this module's own design brief) are one collision away from breaking the whole
build's context-loading tests, not just their own.

### 4. Diagnostic Commands
```bash
# Reproduce and see the real cause 3 frames down:
cd backend && mvn -o -q test -Dtest='com.lld.config.ErrorContractIntegrationTest' 2>&1 | grep -A2 ConflictingBeanDefinitionException

# Find every other simple-class-name collision across modules before it bites the same way:
find backend/src/main/java -name '*.java' -exec basename {} \; | sort | uniq -d
```

### 5. Step-by-Step Resolution
1. Gave `com.lld.ludo.dice.RandomDiceRoller` an explicit bean name,
   `@Component("ludoRandomDiceRoller")`, so its registered name no longer collides with
   snakeladders' `randomDiceRoller`. `FixedDiceRoller` was never at risk — it is not a `@Component`
   in either module, only ever constructed directly.
2. Re-ran the full suite (`mvn -o -q test`) to confirm `ErrorContractIntegrationTest` and every
   other `@SpringBootTest` loaded cleanly again, alongside ludo's own new suites.
3. Documented the collision risk directly in `RandomDiceRoller`'s javadoc so the next module that
   copies this same "RandomXRoller/FixedXRoller" naming convention from a sibling module knows to
   qualify its bean name up front instead of discovering the collision at test time.

### 6. Preventative Measures
1. `find backend/src/main/java -name '*.java' -exec basename {} \; | sort | uniq -d` (the
   diagnostic above) is a cheap pre-merge check for this exact class of collision — run it whenever
   a new module deliberately mirrors a sibling module's class names (a common, encouraged pattern
   in this repo's "match the reference module's shape" convention).
2. General lesson: `@SpringBootApplication(scanBasePackages = "com.lld")` scanning every module
   into one context means bean-name uniqueness is a whole-repo constraint, not a per-module one —
   any two modules are free to reuse each other's class *names* (Java's package system already
   disambiguates the types themselves) but not their default *bean* names. An explicit
   `@Component("...")` value is required the moment a class name is intentionally copied from
   another module, not just when a real naming clash is suspected.
3. This is also why a single hard failure in one area can present as failures in a completely
   unrelated test class (`ErrorContractIntegrationTest` covers airline/library/stockbroker, not
   ludo) — when a `@SpringBootTest`-based suite fails with `Failed to load ApplicationContext`,
   read the full `Caused by:` chain before assuming the failing test class's own domain is at
   fault.

## RCA-024: Airline's `confirmSeats` Could Release an Already-Booked Seat Back to AVAILABLE When a Client Skipped the Hold Step

**Severity:** High (a confirmed passenger's seat could be silently freed and double-sold — the
exact race the module's `SeatLockManager` exists to prevent)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.airline.service.SeatLockManager#confirmSeats`, `com.lld.airline.service.AirlineService#bookFlight`

### 1. Overview & Severity
Auditing the airline module's concurrency layer against `movieticket`/`concertticket`'s
`SeatLockManager` idiom (per this build-out's own reference pattern) surfaced a genuine
overbooking hazard in `confirmSeats`, the method `bookFlight` calls to turn a HELD seat into a
BOOKED one. The re-validation branch treated "not currently HELD by this caller" as a single
undifferentiated case — which also covers a seat that is already `BOOKED` by a *different*
passenger, not just a stale/expired hold. In that branch it unconditionally reset the seat back to
`AVAILABLE` before throwing. A client that called the booking endpoint directly against an
already-confirmed seat (skipping the hold step, whether by a buggy retry, a malicious direct POST,
or simply racing with someone else's just-completed booking) would silently release that other
passenger's confirmed seat back into the pool — the airline analogue of losing someone's paid seat
assignment.

### 2. Symptoms & Error Logs
No test in the pre-audit suite exercised this path — `AirlineServiceTest` only ever booked seats it
had itself held first, so the bug was latent rather than observed in CI. It was found by writing
`testOverbookingRejectedWhenSeatAlreadyBooked` (a second passenger calling `bookFlight` on seat `5A`
immediately after the first passenger's booking confirmed, without holding first):
```
expected: <com.lld.airline.exception.SeatNotAvailableException>
 but was: <com.lld.airline.exception.HoldExpiredException>
org.opentest4j.AssertionFailedError
	at AirlineServiceTest.testOverbookingRejectedWhenSeatAlreadyBooked(AirlineServiceTest.java)
```
and a follow-up assertion — `flight.getSeat("5A").getStatus()` — showed the seat had flipped back
to `AVAILABLE` after the second (rejected) call, even though the first passenger's booking was
still `CONFIRMED`.

### 3. Root Cause
```java
// SeatLockManager#confirmSeats, before the fix
if (seat.getStatus() != SeatStatus.HELD || !userId.equals(seat.getHeldByUserId()) || now > seat.getHoldExpiresAt()) {
    seat.setStatus(SeatStatus.AVAILABLE);   // <-- runs even when status == BOOKED
    seat.setHeldByUserId(null);
    seat.setHoldExpiresAt(0L);
    throw new HoldExpiredException(...);
}
```
The condition's three clauses were meant to catch "hold expired" / "held by someone else" /
"never held at all," but `status == BOOKED` also satisfies `status != HELD`, so it fell into the
same branch as a genuinely stale hold and was reset identically. The method held the correct
per-seat lock the whole time (this was never a missing-lock race), so the bug was a pure logic
error inside the critical section, not a concurrency gap — the lock protected the wrong invariant.

### 4. Diagnostic Commands
```bash
# Reproduce directly against the service layer:
cd backend && mvn -o -q test -Dtest='AirlineServiceTest#testOverbookingRejectedWhenSeatAlreadyBooked'

# Find every other "reset on any non-HELD status" pattern in the sibling seat-lock managers,
# in case the same shortcut was copied elsewhere:
grep -rn "SeatStatus.AVAILABLE);$" backend/src/main/java/com/lld/*/service/SeatLockManager.java
```

### 5. Step-by-Step Resolution
1. Added an explicit `status == BOOKED` guard *before* the reset branch, throwing
   `SeatNotAvailableException` (the correct "someone else already has this" signal — matching how
   `holdSeats` reports the same situation) and returning immediately, so a booked seat is never
   touched.
2. Narrowed the reset-to-`AVAILABLE` side effect in the remaining branch to only fire when
   `status == HELD` (i.e. a genuinely stale hold), so a seat that was never held by anyone
   (`status == AVAILABLE`, which should not reach `confirmSeats` at all but is now handled safely
   regardless) is not mutated either.
3. Rewrote `testOverbookingRejectedWhenSeatAlreadyBooked` to assert both the new exception type and
   that seat `5A` remains `BOOKED` after the rejected second call, then re-ran the full airline
   suite (`mvn -o -q test -Dtest='com.lld.airline.**'`) to confirm the existing hold-expiry test
   (`testHoldExpiryAtCommit`, which legitimately depends on the stale-hold reset still firing) kept
   passing.

### 6. Preventative Measures
1. `movieticket.service.SeatLockManager#confirmSeats` was checked for the same shortcut — it does
   not have it, because it validates `status != HELD` and a separate stale-hold branch rather than
   folding three unrelated conditions into one reset. Airline's `SeatLockManager` predates that
   module's audit and had drifted from the safer shape; it now matches it.
2. General lesson for any seat/resource state machine in this repo: when a re-validation check
   ORs together multiple distinct failure reasons ("expired," "held by someone else," "never
   held," "already finalized by someone else"), each reason needs its own branch if the recovery
   action differs — collapsing them into one `if` with one shared side effect silently applies the
   wrong side effect to at least one of the cases. A confirmed/terminal state should never be
   mutated by a code path whose job is only to clean up a still-pending one.
3. This is exactly the kind of gap a "confirm it does what it claims" audit test catches and a
   happy-path-only test suite cannot — `AirlineConcurrencyTest`'s contested-seat races only ever
   raced `holdSeats` against `holdSeats`; the missing case was a `bookFlight` call landing on a seat
   someone else had *already finished* booking. Any module with a hold→confirm two-phase seat flow
   should carry an explicit "confirm rejects an already-booked seat without mutating it" test
   alongside its hold-collision tests, not just infer the guarantee from the lock.

## RCA-025: Deepening Airline's Strategy Layer Reintroduced Both of RCA-023's Failure Modes at Once — a Bean-Name Collision and an Unresolvable Multi-Constructor Bean

**Severity:** High (broke `ApplicationContext` startup for the whole `com.lld` component scan —
identical blast radius to RCA-023 — plus, independently, would have broken it again even after
the first fix)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.airline.strategy.PricingStrategyFactory`, `com.lld.airline.service.AirlineService`,
every `@SpringBootTest` in the repo (via `com.lld.config.ErrorContractIntegrationTest`)

### 1. Overview & Severity
Adding `PricingStrategyFactory` and `RefundPolicyFactory` to give airline's pricing/refund
Strategy pattern a real `EnumMap`-resolved factory (matching `inventory.strategy.ReorderStrategyFactory`,
the exact template this build-out has been copying module to module) reproduced RCA-023's bean-name
collision the very next day: `com.lld.airline.strategy.PricingStrategyFactory` and
`com.lld.carrental.strategy.PricingStrategyFactory` and `com.lld.parkinglot.strategy.PricingStrategyFactory`
all share the same simple class name, and `carrental`'s copy had *already* been given an explicit
`@Component("carRentalPricingStrategyFactory")` name — evidence this exact class of bug had already
bitten this repo for this exact class name before RCA-023 was even written, and the lesson didn't
propagate to the new copy. Fixing that collision then uncovered a second, unrelated wiring bug in
the same class: giving `AirlineService` a second constructor (for repository-isolated tests) with
neither constructor annotated `@Autowired` left Spring unable to pick one, so it fell back to
looking for a no-arg constructor that doesn't exist.

### 2. Symptoms & Error Logs
Both bugs surfaced as the same downstream symptom — every `@SpringBootTest`-based suite in the
repo failing `Failed to load ApplicationContext`, not just an airline-local failure:
```
[ERROR] ErrorContractIntegrationTest.frameworkErrorsAreUntouched -- Time elapsed: 0.003 s <<< ERROR!
java.lang.IllegalStateException: Failed to load ApplicationContext for [...]
```
Bug 1 (`mvn test` run #1), several frames down:
```
Caused by: org.springframework.context.annotation.ConflictingBeanDefinitionException:
Annotation-specified bean name 'pricingStrategyFactory' for bean class
[com.lld.parkinglot.strategy.PricingStrategyFactory] conflicts with existing, non-compatible bean
definition of same name and class [com.lld.airline.strategy.PricingStrategyFactory]
```
Bug 2 (`mvn test` run #2, *after* fixing bug 1 — the exact same test class failed again with a
completely different root cause underneath the identical outer symptom):
```
Caused by: org.springframework.beans.factory.UnsatisfiedDependencyException: Error creating bean
with name 'airlineController': ... Error creating bean with name 'airlineService': Failed to
instantiate [com.lld.airline.service.AirlineService]: No default constructor found
Caused by: java.lang.NoSuchMethodException: com.lld.airline.service.AirlineService.<init>()
```
A same-session `AirlineConcurrencyTest` run also failed alongside the first bug, but for a third,
independent reason (wrong seat numbers in the new test — out-of-range rows on the seeded aircraft
layout); it is called out here only because it landed in the same `mvn test` output and could have
been mistaken for a consequence of either Spring bug. It wasn't — fixing it required no service or
config change, only correcting the test's seat numbers to the seeded 3–15 row range.

### 3. Root Cause
Bug 1: identical to RCA-023 — Spring's default bean-name generator uses the decapitalized simple
class name regardless of package, so `PricingStrategyFactory` in `airline`, `carrental` and
`parkinglot` all default to bean name `pricingStrategyFactory` unless given an explicit
`@Component("...")` value. `carrental` had already worked around this; `parkinglot` and the new
`airline` copy had not, so the *first* two `PricingStrategyFactory` beans to register (in package
scan order) silently won and the third threw `ConflictingBeanDefinitionException`.

Bug 2: `AirlineService` was given a second, 4-argument constructor purely so unit tests could
construct it without threading through a repository instance explicitly, alongside the original
5-argument constructor `AirlineService` now needs (`AirlineRepository` plus its four collaborators).
Spring's constructor-autowiring resolution requires either exactly one constructor, or one
explicitly marked `@Autowired`, when a class has no no-arg constructor. With two unannotated
constructors present, Spring could not deterministically choose and fell back to
`getDeclaredConstructor()` with no arguments — which doesn't exist on this class — rather than
picking the larger, fully-satisfiable constructor.

### 4. Diagnostic Commands
```bash
# Reproduce and see the real cause several frames down, for either bug:
cd backend && mvn -o -q test -Dtest='com.lld.config.ErrorContractIntegrationTest' 2>&1 | grep -A2 "Caused by"

# Find every other simple-class-name collision across modules before it bites the same way
# (the same check RCA-023 recommended — it would have caught this one too, a day later):
find backend/src/main/java -name '*.java' -exec basename {} \; | sort | uniq -d

# Find any other @Component/@Service/@Repository class with more than one constructor and no
# @Autowired annotation on any of them — the shape that produced bug 2:
grep -rL "@Autowired" $(grep -rl "public [A-Za-z]*(" backend/src/main/java/com/lld/*/service/*.java) 2>/dev/null
```

### 5. Step-by-Step Resolution
1. Gave both new factories explicit bean names — `@Component("airlinePricingStrategyFactory")` and
   `@Component("airlineRefundPolicyFactory")` — following `carrental`'s existing precedent for this
   exact class name, and documented the collision risk in both classes' javadoc so the next module
   that copies the `ReorderStrategyFactory` template doesn't repeat it a third time.
2. Re-ran `mvn test`; `ConflictingBeanDefinitionException` was gone, but `ErrorContractIntegrationTest`
   failed again with a different `Caused by:` chain — read that chain fully rather than assuming the
   first fix was sufficient (the same lesson RCA-023 §3 already called out).
3. Added `@Autowired` to the 5-argument `AirlineService` constructor (the one with an
   `AirlineRepository` parameter — the one Spring should actually use in production) and documented
   in its javadoc why the 4-argument convenience constructor exists and why it must stay
   unannotated.
4. Fixed the unrelated `AirlineConcurrencyTest` seat-number bug found in the same run (seats named
   `20A`–`23B` don't exist — the seeded 737 layout only has rows 1–15) by moving every contested/
   disjoint seat in that test into the valid row range.
5. Re-ran the full suite (`mvn -o -q test`) to confirm `ErrorContractIntegrationTest` and every
   airline suite passed together, with zero unrelated regressions.

### 6. Preventative Measures
1. Run `find backend/src/main/java -name '*.java' -exec basename {} \; | sort | uniq -d` as a
   pre-merge check on *every* PR that copies a class name from a sibling module's "reference
   pattern" (Strategy+Factory, SeatLockManager, PaymentProcessor, etc.) — this is the second time
   in two days this repo's own copy-the-reference-module convention has produced this exact bug
   class, and it will keep recurring as more modules copy `ReorderStrategyFactory`'s shape unless
   this becomes a standing habit, not a one-off fix.
2. Any `@Component`/`@Service`/`@Repository` class with more than one constructor needs an explicit
   `@Autowired` on the one Spring should use, full stop — even when every constructor's parameters
   are individually satisfiable as beans, Spring will not guess. A convenience constructor added
   for tests is exactly the situation that introduces this without anyone intending to add "a
   second constructor" as a deliberate design change.
3. When a test run reports multiple, unrelated-looking failures together, don't fix one and declare
   victory — diagnose each independently. Here, three genuinely separate bugs (a bean collision, an
   ambiguous constructor, and a bad seat number in a brand-new test) all surfaced in the same `mvn
   test` invocation; fixing only the first would have left CI red twice more in a row, each time
   looking like a fresh, mysterious failure instead of the next item on an already-visible list.

## RCA-026: Elevator's Two-Phase Dispatch Queued a Placeholder Stop That Was Never the Rider's Real Destination

**Severity:** Medium (every real elevator trip made one spurious extra stop, and a rider's request
could never be correctly marked `COMPLETED` at the floor they actually asked for)
**Date:** 2026-08-26
**Status:** Resolved
**Affected:** `com.lld.elevator.service.ElevatorControllerService#handleExternalRequest`,
`#assignRequestToElevator`, `#completeMatchingRequests`

### 1. Overview & Severity
Raising the elevator module to the reference bar meant reading `ElevatorControllerService` closely
enough to add a guarded state machine around every `setState` call — which required understanding
exactly which floors each state transition was reacting to. That reading surfaced a genuine
correctness bug in the existing, pre-upgrade dispatch flow: `handleExternalRequest(sourceFloor,
direction)` built its `Request` with a **placeholder** destination floor (`sourceFloor +/- 1`,
whichever direction the caller pressed) rather than the rider's real destination, and
`assignRequestToElevator` queued that placeholder as an actual elevator stop. The real destination
was only added afterward via a separate `handleInternalRequest` call — meaning every dispatched car
ended up with three queued stops (source, placeholder, real destination) instead of two, making one
extra, unrequested stop on every single trip. Because `completeMatchingRequests` compared an
elevator's arrival floor against `request.getDestinationFloor()` — which held that same placeholder,
never the real destination — a request could also never be marked `COMPLETED` at the floor the rider
actually got off on.

### 2. Symptoms & Error Logs
No exception or crash — this was a silent behavioral defect, not a failure. It would only surface as:
- An elevator visibly stopping at an unrequested floor one step past every pickup, in the live
  building visualizer.
- `GET /api/elevator/requests` showing a `Request`'s `destinationFloor` field that never matched
  what the caller actually asked the `/request` endpoint for.
- No test previously exercised end-to-end trip completion against the real requested floor —
  `ElevatorConcurrencyTest`'s only assertion was capacity-never-exceeded, which this bug happens
  not to violate, so the existing suite passed straight through it.

### 3. Root Cause
```java
// before — sourceFloor +/- 1 is NOT the rider's real destination:
Request request = new Request(sourceFloor, sourceFloor + (direction == Direction.UP ? 1 : -1));
...
elevator.addStop(request.getSourceFloor());
elevator.addStop(request.getDestinationFloor());   // queues the placeholder as a real stop
```
The design split dispatch into two calls — `handleExternalRequest(sourceFloor, direction)`
("call button pressed") followed by a separate `handleInternalRequest(elevatorId, toFloor)`
("floor button pressed once inside") — modeling a real elevator's two physical buttons. But the
caller (`ElevatorService#requestElevator(fromFloor, toFloor)`) already knows *both* floors up front
(the frontend's `/request` call always supplies both), so the first phase had no real destination to
put in the `Request` and synthesized one just to satisfy the constructor — never intending it to be
a real queued stop, but `assignRequestToElevator` queued it anyway.

### 4. Diagnostic Commands
```bash
# Watch the actual stops queued for a single dispatched request:
cd backend && mvn -o -q test -Dtest='ElevatorControllerServiceTest#tripCompletesAtTheRealRequestedDestinationNotABogusPlaceholder'

# Before the fix, this would show 3 stops (source, sourceFloor+/-1, realDestination) instead of 2 —
# inspect Elevator#getPendingFloors() right after assignment in a debugger or an ad-hoc print.
```

### 5. Step-by-Step Resolution
1. Changed `handleExternalRequest`'s signature to `(sourceFloor, destinationFloor)` — the real
   destination, not a direction — deriving `Direction` from the two floors instead of taking it as
   a separate parameter. `Request.of(sourceFloor, destinationFloor)` now always carries the rider's
   actual destination from the moment the request is created.
2. `assignRequestToElevator` now queues `request.getSourceFloor()` and `request.getDestinationFloor()`
   in one step — both real floors, no placeholder — so `completeMatchingRequests` correctly matches
   a request's completion against the floor the rider actually asked for.
3. `ElevatorService#requestElevator(fromFloor, toFloor)` simplified to a single
   `controller.handleExternalRequest(fromFloor, toFloor)` call, removing the now-unnecessary
   follow-up `handleInternalRequest` call it previously made to add the real destination after the
   fact. `handleInternalRequest` itself is unchanged and still exercised independently — it remains
   the correct path for a rider already on board pressing a different floor than what was announced
   downstairs.
4. Found and fixed the same-shaped edge case in the sim engine's `simRequest`, which had an
   equivalent same-floor-assignment gap (a car assigned a call at the floor it was already parked on
   never removed that floor from its own pending-stop set — a stale entry that would sit unused in
   the set forever). Added `elevator.removeStop(target)` to both the real and sim same-floor branches
   of assignment, matching what `stepSimulation` already does when a car arrives at a stop mid-transit.
5. Added `ElevatorControllerServiceTest#requestElevatorAssignsBothSourceAndDestinationStopsUpFront`
   and `#tripCompletesAtTheRealRequestedDestinationNotABogusPlaceholder`, which fail against the
   pre-fix code (the former by finding a bogus queued floor between source and destination, the
   latter by timing out waiting for `COMPLETED` at the real destination) and pass against the fix.

### 6. Preventative Measures
1. Whenever a service splits one logical operation into two calls "because a real-world device has
   two buttons," check whether the *caller* actually has both pieces of information available at
   the first call site — if it does (as here), the split adds a placeholder-data risk with no
   corresponding benefit, and the two calls should collapse into one.
2. A synthesized/placeholder value that is only meant to satisfy a constructor's required field
   should never be capable of flowing into a code path that treats it as real domain data (here: an
   actual elevator stop) — either make the field genuinely optional, or don't construct the object
   until the real value is known, as the fix now does.
3. `ElevatorConcurrencyTest`'s original assertion set (capacity-never-exceeded) is a real, useful
   invariant but does not on its own prove *correctness* of dispatch, only *safety*. Any module with
   a fixed-point "did the operation complete against the right target" check available (here:
   stepping the simulation to completion and asserting `COMPLETED` lands at the real requested
   floor) should have at least one test that asserts it end-to-end, not just the safety invariant.

## RCA-027: Parking Lot's `payAndExit` Had an Unguarded Check-Then-Act That Let a Ticket Be Paid Twice

**Severity:** Medium (a double-tap on the exit kiosk, or a retried request after a slow response,
could charge a vehicle twice and attempt to release its spot twice)
**Date:** 2026-08-28
**Status:** Resolved
**Affected:** `com.lld.parkinglot.service.ParkingLotService#payAndExit`,
`com.lld.parkinglot.repository.ParkingLotRepository`

### 1. Overview & Severity
Raising the parking-lot module to the reference bar meant adding a concurrency test for the classic
"two vehicles assigned the same spot" race first — and finding that race was already closed:
`occupySpot` held one `ReentrantLock` across the entire search-then-claim, so two threads calling
`entry()` concurrently for the last spot of a type already resolved to exactly one winner. Writing
the equivalent test for the exit side (`payAndExit`) surfaced a real, still-open check-then-act race:
the service read `ticket.getExitTime() == null` / `ticket.getPaymentStatus() != PAID` and, with no
lock between the read and the writes, then called `ticket.setExitTime(...)`, computed a price, and
called `repository.releaseSpot(...)`. Two threads racing `payAndExit` for the same ticket number
could both pass the check before either had written anything, both compute a charge, both mark the
ticket PAID, and both call `releaseSpot` on the same spot — the vehicle billed twice, and a second,
unrelated vehicle assignable to that spot before the first one had physically left.

### 2. Symptoms & Error Logs
No exception under single-threaded use — the bug is invisible without genuine concurrent load. Under
contention it would show as:
- Two successful `200 OK` responses to `POST /api/parking/exit/pay` for the same `ticketNumber`,
  each returning a receipt (the API contract implies exactly one payment per ticket).
- `ticket.getAmount()` and `ticket.getPaymentMethod()` reflecting whichever thread's write happened
  to land last, with no record that a second payment was ever attempted.
- `releaseSpot(spotId)` called twice for one exit — harmless in isolation since `setOccupied(false)`
  is idempotent, but paired with a concurrent `entry()` for the same spot type, a second vehicle
  could be assigned that spot while the first was still physically parked in it.

### 3. Root Cause
```java
// before — ParkingLotService#payAndExit, no lock between the check and the writes:
Ticket ticket = repository.getTicket(ticketNumber);
if (ticket == null) throw new IllegalArgumentException("Invalid ticket: " + ticketNumber);
if (ticket.getPaymentStatus() == Ticket.PaymentStatus.PAID || ticket.getExitTime() != null) {
    throw new IllegalStateException("Ticket already used for exit");
}
ticket.setExitTime(LocalDateTime.now());               // WRITE — no lock held
double amount = pricingStrategy.calculatePrice(ticket);
ticket.setAmount(amount);
ticket.setPaymentStatus(Ticket.PaymentStatus.PAID);     // WRITE — no lock held
repository.updateTicket(ticket);
repository.releaseSpot(ticket.getSpotId());
```
`ParkingLotRepository` already had a `ticketLock`, but it only guarded `generateTicketNumber()` — a
completely different operation. The read-check-write sequence above ran with no lock at all, so
nothing prevented two threads from interleaving between the `if` and the `ticket.setPaymentStatus`
calls. This is the same bug shape as the elevator/ludo/inventory concurrency fixes made earlier in
this build-out session: a service-layer check followed by an unguarded write, rather than the check
and the write being one atomic operation under a single lock acquisition.

### 4. Diagnostic Commands
```bash
# Prove exactly one of N concurrent exits for the same ticket succeeds:
cd backend && mvn -o -q test -Dtest='ParkingLotConcurrencyTest#concurrentPayAndExit_forTheSameTicket_exactlyOneThreadWins'

# Before the fix, this would show successes > 1 and rejections < threadCount - 1 —
# both counted via AtomicInteger from CountDownLatch-released threads, not sleeps.
```

### 5. Step-by-Step Resolution
1. Added `ParkingLotRepository#completeExit(ticketNumber, exitTime, pricingStrategy, paymentMethod)`,
   which acquires `ticketLock`, re-reads the ticket, re-checks not-found / already-exited *inside*
   the lock, and only then mutates `exitTime`/`amount`/`paymentStatus`/`paymentMethod` — the check
   and the write are now one atomic operation, the same pattern `occupySpot` already used for spot
   allocation.
2. Pricing is computed **inside** the lock too, using the strategy passed in by the service — not
   before acquiring it — so there is no window between "compute the charge" and "mark PAID" for a
   second thread to interleave into.
3. `ParkingLotService#payAndExit` now delegates the whole check-then-pay sequence to
   `completeExit` and only calls `releaseSpot` after it returns successfully — a thread that loses
   the race throws before ever reaching `releaseSpot`, so a spot is never released twice for one exit.
4. The ad-hoc `IllegalArgumentException`/`IllegalStateException` throws this touched were replaced
   with the new typed `TicketNotFoundException` (404) / `TicketAlreadyExitedException` (409) as part
   of the same pass, so a losing thread now gets a status code that actually distinguishes "no such
   ticket" from "already paid" instead of a flat 400 either way.
5. Added `ParkingLotConcurrencyTest#concurrentPayAndExit_forTheSameTicket_exactlyOneThreadWins` (10
   `CountDownLatch`-released threads, run 5x via `@RepeatedTest`, asserting exactly one success,
   `threadCount - 1` `TicketAlreadyExitedException` rejections, and the spot released exactly once)
   alongside the pre-existing-but-now-formalized spot-allocation race test
   (`concurrentEntry_forTheLastSpot_exactlyOneVehicleWins`), which passes both before and after this
   fix — confirming that race really was already closed and this change didn't need to touch it.

### 6. Preventative Measures
1. A `ReentrantLock` field sitting next to a method name that sounds related (`ticketLock` next to
   ticket-mutating code) is not evidence that method is actually guarded by it — grep for
   `.lock()`/`.unlock()` call sites specifically, don't infer locking discipline from field placement.
2. Any check-then-act on shared mutable state (`if (record.isEligible()) { record.mutate(); }`)
   needs the check re-performed *inside* the same lock acquisition as the write, not just a lock
   somewhere nearby — the two halves must be one atomic operation, matching the fix already applied
   to `occupySpot`'s search-then-claim.
3. When a module's "obviously correct" locking (spot allocation, here) sits next to an "obviously
   parallel" but actually-unguarded operation (ticket exit), write the concurrency test for *both*
   before assuming either is safe — the working one confirms the pattern, the broken one won't show
   up without a `CountDownLatch`-forced race, never from reading the code alone.

## RCA-028: Pub/Sub's Subscriber Message History Was Keyed by Id Alone, Leaking One Topic's Messages Into Another's Lookup

**Severity:** Medium (silent data isolation bug, not a crash — `getSubscriberMessages` never threw
or logged anything wrong; it just quietly returned the wrong topic's message history for any
subscriber id that happened to be active on more than one topic, and a completely unrelated
`PubSubException` never had a chance to fire against a 5xx status because nothing had ever
exercised the module's second-worst exception mapping either)
**Date:** 2026-08-28
**Status:** Resolved
**Affected:** `com.lld.pubsub.service.PubSubService#getSubscriberMessages` and its backing
`activeSubscribers` map (before fix); `com.lld.pubsub.exception.DispatchFailedException` (before fix)

### 1. Overview & Severity
Auditing the pubsub module against the 17-criteria bar (it had never had an explicit `/audit-lld`
pass — it was on HANDOFF.md's "unverified" list) surfaced two related but distinct problems while
reading `PubSubService` line by line, not from any failing test — the module's only test file never
exercised either path:

1. `PubSubService#getSubscriberMessages(String topicName, String subscriberId)` accepted a
   `topicName` parameter and never used it to validate anything. The subscriber lookup went
   straight to `activeSubscribers.get(subscriberId)` — a `Map<String, Subscriber>` keyed by
   subscriber id **alone**. If the same subscriber id was ever active on two different topics (the
   API allows exactly this — nothing stopped `subscribe("topic-a", "sub-1", ...)` followed by
   `subscribe("topic-b", "sub-1", ...)`), the second `subscribe()` call's `activeSubscribers.put(...)`
   silently overwrote the first topic's entry. Calling `getSubscriberMessages("topic-a", "sub-1")`
   after that would return **topic-b's** message history under topic-a's name, with no error,
   because the `topicName` argument was accepted but never checked against anything.
2. `activeSubscribers` was a bare `HashMap`, not a `ConcurrentHashMap` — mutated from
   `subscribe`/`unsubscribe`, both callable concurrently from different HTTP request threads, with
   no lock of its own. This had not yet produced a visible corruption or a `ConcurrentModificationException`
   in the wild, but was a real, live thread-safety bug independent of the id-collision issue above.
3. Separately, `DispatchFailedException` (one of the module's three original typed exceptions) was
   annotated `@ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)` — a 5xx status on a
   `DomainException` subclass, which `config.DomainExceptionContractTest#noneMapToServerError` exists
   specifically to catch. It had never fired that guard because nothing in the codebase ever threw
   `DispatchFailedException` — it was dead code, declared but unreachable, so the 5xx mapping had
   been sitting live and unguarded (`DomainExceptionContractTest` only scans exceptions that exist,
   it cannot fail on one no code path throws) since the exception was first added.

### 2. Symptoms & Error Logs
None recorded — no test, manual QA pass, or production-shaped run had ever subscribed the same id
to two different topics, so the overwrite and the resulting cross-topic leak had never been
observed. This is exactly why it survived: `getSubscriberMessages` returns `200 OK` with a
plausible-looking `List<Message>` body in both the correct and the leaked case — there is no
distinguishing error shape to grep for after the fact.

### 3. Root Cause
`activeSubscribers` was designed as a simple "remember the `Subscriber` object I just constructed
so I can read its `receivedMessages` list later" cache, and was keyed the same way the earlier,
simpler version of the module modeled subscription — as if a subscriber id were globally unique
across the whole broker, not scoped to the topic it subscribed to. The public API (`subscribe`
takes both a `topicName` and a `subscriberId`) always allowed the same id on multiple topics; the
internal cache's key shape just never caught up to that.

### 4. Diagnostic Commands
```bash
# The lookup that never used its own topicName parameter (before fix):
git show origin/main:backend/src/main/java/com/lld/pubsub/service/PubSubService.java \
  | sed -n '/public List<Message> getSubscriberMessages/,/^    }/p'

# The id-only cache backing it, and that it was a plain HashMap:
git show origin/main:backend/src/main/java/com/lld/pubsub/service/PubSubService.java \
  | grep -n "activeSubscribers"

# The dead-code, mismapped exception:
git show origin/main:backend/src/main/java/com/lld/pubsub/exception/DispatchFailedException.java
grep -rn "new DispatchFailedException" backend/src/main/java  # zero hits before this fix
```

### 5. Step-by-Step Resolution
1. Replaced the id-only `HashMap` with `PubSubRepository` (already present in the module but never
   wired into the service at all — a second, separate finding) keyed by a composite
   `topicName + "::" + subscriberId`, backed by `ConcurrentHashMap`. The same subscriber id on two
   different topics now gets two independently tracked entries.
2. `getSubscriberMessages` now validates via `Topic#hasSubscriber(subscriberId)` before doing any
   lookup, throwing the new `SubscriberNotFoundException` (404) if that id isn't actually registered
   on `topicName` — closing the "any topic name works as long as the id exists somewhere" hole
   entirely, rather than just fixing the storage key.
3. Gave the real service and the isolated `/sim/*` sandbox each their own separate
   `PubSubRepository` instance, mirroring the existing separate-`Broker` isolation, so the fix could
   not reintroduce a live/sim data leak while fixing the cross-topic one.
4. Recast `DispatchFailedException` from `INTERNAL_SERVER_ERROR` to `GONE` (410) and gave it a real,
   provokable call site: `SubscriberWorker#enqueueOrThrow` now throws it when a worker has already
   stopped, reachable through a new strict `Broker#publishToSubscriber` point-to-point send path.
5. Verified via `PubSubServiceTest#subscribe_sameIdOnTwoDifferentTopics_isAllowed_andHistoryIsKeptSeparate`
   (asserts each topic's history stays distinct) and
   `#getSubscriberMessages_subscriberOfADifferentTopic_throwsSubscriberNotFoundException` (asserts
   the previously-silent leak now 404s instead), plus `PubSubRepositoryTest#sameSubscriberId_onTwoDifferentTopics_trackedIndependently`
   and `config.DomainExceptionContractTest#noneMapToServerError` (now passes with
   `DispatchFailedException` actually reachable, not just correctly annotated).

### 6. Preventative Measures
1. A repository or cache key must be as specific as the operations that read it — `getSubscriberMessages`
   took a `topicName` argument that implied topic-scoped storage; the cache underneath it should have
   been reviewed for the same scope the moment the method signature was written, not years later
   during an unrelated audit.
2. An unused `@Repository` bean sitting beside a service that duplicates its job by hand (here: a
   local `HashMap` doing what `PubSubRepository` was built to do) is itself a signal worth
   investigating — the duplication is exactly where the two were free to drift, and did.
3. A typed exception with a correct-looking class name and an incorrect `@ResponseStatus` is
   strictly worse than an untyped one: `DomainExceptionContractTest` can only catch a bad status on
   an exception that some code path actually throws. A newly added exception that nothing throws
   yet should be treated as a paper trail promising future work, not evidence the case is handled —
   audit for "declared but unreachable" exceptions the same way you'd audit for dead code, because
   that is exactly what they are.

## RCA-029: ATM's Session-State Check and Transition Ran Outside the Account Lock, Producing an Intermittent Spurious `InvalidSessionStateException` Under Concurrent Withdrawals

**Severity:** Medium (no data corruption — the account balance itself was always correctly
protected by the per-account lock — but a genuine, non-deterministic race that could make a
legitimate concurrent withdrawal fail with a misleading "not authenticated" error, and that a
`@RepeatedTest` concurrency suite could pass or fail by luck depending on scheduling)
**Date:** 2026-08-29
**Status:** Resolved
**Affected:** `com.lld.atm.service.AtmService#withdraw`, `#deposit`, `#getBalance`

### 1. Overview & Severity
Found while doing final verification on the `atm` module's 17-criteria upgrade, after the
build-out agent had already written `AtmConcurrencyTest` and moved on to unrelated polish. Running
the full backend suite twice in the same session produced two different outcomes for the identical
test class: one full run reported it green, the very next full run reported 4–5 errors in it, all
with the same message. Re-running just `AtmConcurrencyTest` in isolation reproduced the failure
deterministically enough to investigate (2 of 3 isolated runs failed), then — after the fix below —
5 consecutive isolated runs all passed clean. That inconsistency (not "always fails," not "always
passes," but "fails often enough to matter and passes often enough to slip through CI by luck") is
the signature of a genuine data race, not a flaky test needing a longer timeout.

### 2. Symptoms & Error Logs
```
com.lld.atm.service.AtmConcurrencyTest.tenConcurrentWithdrawalsOnSameAccount_exactlyOneSucceedsNoOverdraw
  -- ERROR!
java.util.concurrent.ExecutionException: org.opentest4j.AssertionFailedError:
  Unexpected exception racing withdraw(): com.lld.atm.exception.InvalidSessionStateException:
  This operation requires an authenticated session. Current state: DISPENSING
```
Ten threads call `withdraw()` on the same already-authenticated account; several of them see the
terminal's session state as `DISPENSING` — a state some OTHER thread's in-flight withdrawal put it
in — and are rejected outright, instead of either succeeding or failing with the intended
`InsufficientBalanceException`.

### 3. Root Cause
`AtmService` models one physical terminal's session as a handful of plain instance fields
(`currentState`, `activeCard`, `activeAccount`), with a dedicated `sessionLock` that the terminal's
front-facing lifecycle methods (`insertCard`/`authenticate`/`ejectCard`) correctly acquire around
every read and write via `transitionTo()`. `withdraw()` and `deposit()`, however, called
`requireAuthenticatedSessionFor(accountNumber)` — an **unsynchronized read** of `currentState` and
`activeAccount` — and `setState(ATMState.TRANSACTION_IN_PROGRESS)` — an **unsynchronized write** to
`currentState`, by design (its own javadoc explains why it must skip the `transitionTo` table
check) — both **before** acquiring `Account#getLock()`. Only the later `DISPENSING`/back-to-
`AUTHENTICATED` transitions happened while holding that account lock.

That left a window: Thread A takes the account lock and sets the shared `currentState` to
`DISPENSING` mid-transaction; Thread B, not yet blocked on the account lock (or targeting a
different code path that reads state first), reads `currentState` in that exact window, sees
`DISPENSING` — not in `requireAuthenticatedSessionFor`'s allowed set of
`{AUTHENTICATED, TRANSACTION_IN_PROGRESS}` — and throws, even though the session genuinely is still
authenticated; it just happens to be mid-transaction on a *different* thread's call.

### 4. Diagnostic Commands
```bash
# Reproduce: run the concurrency suite in isolation, repeatedly — a single run can pass by luck.
cd backend && for i in 1 2 3; do mvn -q -o test -Dtest='com.lld.atm.service.AtmConcurrencyTest'; echo "run $i exit: $?"; done

# Confirm the unsynchronized read/write shape before the fix:
grep -n "requireAuthenticatedSessionFor\|setState(ATMState.TRANSACTION_IN_PROGRESS)\|acc.getLock().lock()" \
  backend/src/main/java/com/lld/atm/service/AtmService.java
```

### 5. Step-by-Step Resolution
1. Moved the `requireAuthenticatedSessionFor(accountNumber)` call and the initial
   `setState(ATMState.TRANSACTION_IN_PROGRESS)` transition to run **inside** `acc.getLock()`'s
   critical section in both `withdraw()` and `deposit()`, immediately after acquiring the lock —
   not before it.
2. Applied the same fix to `getBalance()`, a narrower but real instance of the identical shape (a
   read-only balance query racing a concurrent withdrawal's `DISPENSING` window could spuriously
   reject a legitimately-authenticated caller).
3. Re-ran `AtmConcurrencyTest` in isolation 5 consecutive times post-fix — all green — then the full
   backend suite once more to confirm no other test depends on the old ordering.

### 6. Preventative Measures
1. General rule this module now demonstrates directly: when a method both (a) checks/mutates
   session-scoped state shared across concurrent callers and (b) acquires a narrower per-entity
   lock for the actual mutation, the session check must happen **inside** the narrower lock, not
   before it — "acquire the lock, then check" is the only order safe from concurrent interleaving,
   even when the check feels like it "obviously" belongs first as a fast-fail guard.
2. A concurrency test that passes on one run is not evidence of correctness by itself — this bug
   was found precisely because the *same* test class gave two different verdicts across two
   back-to-back full-suite runs. Any concurrency-proving test in this repo should be treated with
   the same suspicion this repo's own `AtmConcurrencyTest` earned: re-run it several times in
   isolation, not just once, before trusting a green result — especially right after writing it or
   changing the code it exercises.
3. This exact bug shape (a lock guards the *mutation* but not the *precondition check* that gates
   entry to it) is worth grepping for across other modules that combine a session/state check with
   a per-entity lock — it will not show up as a compile error or even a single-run test failure,
   only as an intermittent one.

## RCA-030: A 45-Module Sequence-Diagram Commit Was Pushed Directly to `main`, Bypassing PR Review, and Several of Its Diagrams Described Code That Doesn't Exist

**Severity:** Medium (no runtime impact — this is documentation content, not application code, and
`designDataCoverage.test.js` still passed because it only checks structural registration, never
content accuracy — but this repo's sequence diagrams exist specifically to show *how the real code
actually behaves*; fabricated ones actively mislead a reader instead of just being incomplete)
**Date:** 2026-08-29
**Status:** Partially resolved — the modules verified in this pass are fixed; a full audit of the
remaining sequence diagrams from the same commit has not been done (see Preventative Measures)
**Affected:** `frontend/src/data/sequences/{atm,library,shoppingcart,hotel,cricinfo,course-registration,music-streaming,car-rental,blocking-queue,stackoverflow}.js`; the commit itself touched 32 sequence files across the whole portfolio

### 1. Overview & Severity
A commit titled `feat(sequences): complete 45-module sequence diagram coverage across entire
portfolio` landed on `main` as commit `2f1d52e` with **no branch, no PR, and no CI run** —
confirmed via `git log --format="%P"` showing it as a single-parent commit directly on `main`, and
`gh pr list --search "sequences"` returning no matching PR. That alone is a process violation of
this repo's own `CLAUDE.md` ("Never commit to `main`."). The bigger problem surfaced when this
session's own `atm` work — done independently, in an isolated worktree, grounded directly in the
real `AtmService` source — was rebased onto this commit and its `frontend/src/data/sequences/atm.js`
came into direct conflict with the one the bulk commit had generated: the bulk commit's version
described a "Chain of Responsibility" cash-dispenser architecture (`TwoThousandHandler`,
`FiveHundredHandler`, `OneHundredHandler`, a `CashVault` class) that **never existed at any point in
this module's history** — the real pattern is Strategy + Factory
(`DenominationDispenseStrategyFactory`), and neither `CashVault` nor any per-denomination handler
class exists anywhere in `com.lld.atm`.

### 2. Symptoms & Error Logs
No test failure — this is the core danger. `mvn test`, `npx vitest run`, and
`designDataCoverage.test.js`'s 291 structural checks (every id resolves, no duplicate barrel keys,
no diagram edge pointing at an undeclared class) all passed against the fabricated content, because
none of them read the Java source and compare it to the diagram's prose/class names. The only way
this surfaced was a human-directed spot-check request ("go through all the sequence diagrams and
verify them if they are correct") followed by manually cross-referencing each diagram's referenced
class names against `find backend/src/main/java -name "<ClassName>.java"`.

### 3. Root Cause
Two independent failures compounded:
1. **Process**: pushing directly to `main` skipped the one mechanism (PR review, even automated)
   that could have caught this before it became "the truth on `main`" for every subsequent branch
   to rebase onto.
2. **Content generation**: sequence diagrams for this session's actively-verified modules (pubsub,
   parking, ludo, taskmanagement, auction, digitalwallet, socialnetwork, airline, elevator) were all
   written by an agent that had just spent an entire task reading and hardening that module's real
   source — grounded by construction. This bulk commit instead generated 32 diagrams in one pass for
   modules the same session hadn't just been reading, and the failure rate tracked that: a spot
   check across 22 of the 32 touched modules found **3 severely fabricated** (invented an entire
   architecture that doesn't exist: `atm`'s Chain of Responsibility, `library`'s reservation queue +
   `FineCalculationStrategy`, `shoppingcart`'s `DiscountStrategy`/`DiscountStrategyFactory`) and
   **7 with smaller but real naming errors** (`hotel`'s invented `SeasonalTariffStrategy`,
   `cricinfo`'s `CricInfoService` casing + fabricated `ScorecardNotifier`, `course-registration`'s
   `CourseRepository` shorthand, `music-streaming`'s `MusicRepository` shorthand, `car-rental`'s
   `CarUnavailableException`, `stackoverflow`'s `UserRepository`, `blocking-queue`'s
   `ConcurrencyRunService`) — a **~45% inaccuracy rate** in the sample checked. The other 11 sampled
   modules (`movieticket`, `chess`, `concert-ticket`, `inventory`, `linkedin`, `restaurant`,
   `vendingmachine`, `coffee`, `logging-framework`, `lru-cache`, `minesweeper`, `snakeladders`,
   `stock-brokerage`, `tictactoe`, `traffic-signal`) checked out clean, so this was not a uniform
   failure — it tracked specifically with whichever modules had NOT just had their real service code
   read in the same working session.

### 4. Diagnostic Commands
```bash
# Confirm a commit is a direct push, not a squash-merged PR: single parent, no matching PR.
git log -1 <sha> --format="%H %P"
gh pr list --state merged --search "<keyword from the commit title>"

# Batch-check a sequence file's referenced class names against the real codebase — the fast,
# scalable way to catch fabrication without fully reading each diagram:
grep -oE "\b[A-Z][a-zA-Z]{3,}(Service|Strategy|Factory|Repository|Exception|Controller|Observer|Notifier|Handler|Manager)\b" \
  frontend/src/data/sequences/<module>.js | sort -u
# then, for each name found:
find backend/src/main/java -name "<ClassName>.java"   # empty result = likely fabricated
```

### 5. Step-by-Step Resolution
1. Ran the batch class-name-existence check above across a 22-module sample of the 32 files the
   bulk commit touched.
2. For `atm`: no separate fix needed — this session's own from-scratch, code-grounded
   `sequences/atm.js` (written in an isolated worktree, from `AtmConcurrencyTest`) simply won the
   merge conflict when rebased onto `main`.
3. For `library` and `shoppingcart` (the two other severely fabricated files): read the real service
   methods (`LibraryService#borrowBook`/`#returnBook`, `ShoppingCartService#placeOrder`) end to end
   and rewrote both diagrams from scratch around the *actual* locking/exception/pattern shape —
   `library`'s real two-lock (member-then-book) last-copy-contention race and
   `StandardFineStrategy`'s real ₹5/day math; `shoppingcart`'s real ascending-product-ID lock
   ordering (the same idiom `digitalwallet` uses) plus its idempotency-key retry cache, neither of
   which the fabricated version mentioned at all despite being the module's actual interesting
   concurrency story.
4. For the 7 smaller-inaccuracy files: mechanical name corrections only (e.g.
   `CricInfoService`→`CricinfoService`, `ScorecardNotifier`→`MatchPublisher`,
   `CarUnavailableException`→`VehicleNotAvailableException`) — the surrounding flow structure in
   those was already accurate.
5. Ran `npx vitest run` (304/304) and `npm run build` (entry chunk unchanged) after every edit.

### 6. Preventative Measures
1. **Never push directly to `main`, including for "just documentation" changes** — the branch/PR/CI
   path is what would have caught this, even without a human reviewer, simply by forcing someone
   (or some future rebase) to look at the diff before it became load-bearing truth for every other
   branch. This applies exactly as much to `frontend/src/data/**` content files as to backend code.
2. A sequence diagram's own file-header comment claiming "Grounded directly in `X`, `Y`, `Z`" is not
   evidence that it is — the fabricated `atm.js` and `library.js` both opened with exactly that
   phrasing. Trust the class-name-existence grep, not the comment.
3. **The remaining ~10 of the 32 modules this bulk commit touched have not been individually
   verified** (only sampled — `bloom-filter`, `concurrent-hashmap`, `fizz-buzz`, `foo-bar`, `h2o`,
   `merge-sort`, `zero-even-odd`, `ttl-cache` were skipped because they referenced no class-name-like
   identifiers to check mechanically, and a few others may not have been sampled at all). Run the
   diagnostic-command batch check above across the full list before trusting them, or re-generate
   each one the same way this session's per-module upgrade passes did: written by whoever most
   recently read that module's real service code, not in a single detached bulk pass.
4. Generating any content (diagrams, design docs, API examples) about a module's real patterns is
   exactly as fabrication-prone as generating code, and deserves the same grounding discipline: read
   the actual class before naming it, and prefer generic textbook-shaped naming ("a Notifier", "a
   Repository") as an honest placeholder over a specific invented class name that reads as real.

## RCA-031: Stock Brokerage's `OrderExecutionException` Was Dead Code, and Wiring It Up for Self-Trade Prevention Would Have Leaked the Order's Fund/Share Reservation on Every Rejection

**Severity:** Medium (no live-code impact yet — `OrderExecutionException` was never thrown before
this pass, so no user-facing bug existed on `main`; but the reservation-leak this RCA describes
would have shipped as a real, permanent-money-stuck bug in the very same commit that added the
feature meant to fix a different gap, had it not been caught before merge)
**Date:** 2026-08-29
**Status:** Resolved
**Affected:** `com.lld.stockbroker.strategy.OrderExecutionStrategy#guardSelfTrade` (new),
`com.lld.stockbroker.service.StockBrokerService#placeOrder`, `#simPlaceOrder`

### 1. Overview & Severity
Auditing `stock-brokerage` against the repo's 17-criteria bar (it had never had a recorded
`/audit-lld` pass) found six concrete subclasses of `StockBrokerException`, one of which —
`OrderExecutionException`, `@ResponseStatus(UNPROCESSABLE_ENTITY)` — was never constructed
anywhere in the codebase. `DomainExceptionContractTest`/`GlobalExceptionHandlerTest` only check
that every *declared* exception maps to a non-5xx status; neither test (nor any other guard-rail
suite) can detect that a declared exception is never actually thrown, so this had shipped silently
since the module was first built. The fix — real, provokable self-trade prevention (a top-of-book
check rejecting an order that would match the placing account's own resting counter-order) — is
what surfaced the second, more serious issue below while still in the same working session, before
any commit landed.

### 2. Symptoms & Error Logs
No test failure triggered this — it was caught by manually tracing what happens to
`StockBrokerService#placeOrder`'s pre-check reservation (step 1: `account.reserveFunds(...)` for a
BUY, or `account.getPortfolio().reserveShares(...)` for a SELL) if the strategy's `execute()` call
in step 3 throws *after* that reservation has already succeeded. Before this pass, nothing in
`OrderExecutionStrategy#execute()` could ever throw past that point — the method only returned a
(possibly empty) `List<Trade>`. Adding `guardSelfTrade()` as the first statement inside `execute()`
made that assumption false: an `OrderExecutionException` now legitimately fires *after* the caller
has already committed the reservation, and the original `placeOrder`/`simPlaceOrder` code had no
`catch` block that would ever release it.

### 3. Root Cause
`placeOrder`'s reservation step and its matching-under-lock step were written as two sequential,
un-linked blocks:
```java
if (side == OrderSide.BUY) {
    account.reserveFunds(requiredFunds);          // (1) commits the reservation
} else {
    account.getPortfolio().reserveShares(sym, quantity);
}
...
lock.lock();
try {
    strategy.execute(order, book, accounts, stock); // (2) previously could not throw past here
} finally {
    lock.unlock();
}
```
The only exceptions either statement was ever documented (or observed) to throw were
`InsufficientFundsException`/`InsufficientStockException` from step (1) itself — thrown *before*
any reservation is committed, so there was never anything to release. Once step (2) gained a real
failure mode of its own, that reservation became orphaned on every rejection: `reservedBalance`
(or a `Holding`'s `reservedQuantity`) would be permanently incremented with no corresponding
release, silently shrinking the account's `getAvailableBalance()`/`getAvailableQuantity()` forever
— indistinguishable from real money/shares that had simply vanished, for every self-trade attempt
a user made. `simPlaceOrder` had the identical shape one level down (its own `try`/`catch
(Exception e)` around the whole order lifecycle logs `ORDER_FAILED` but never released anything
either).

### 4. Diagnostic Commands
```bash
# Confirm OrderExecutionException was never thrown before this pass (only declared):
grep -rn "new OrderExecutionException" backend/src/main/java/com/lld/stockbroker/

# Trace every path that can call Account#reserveFunds / Portfolio#reserveShares without a
# corresponding release*/settle* on every exit, including exceptional ones:
grep -n "reserveFunds\|reserveShares\|releaseReservedFunds\|releaseReservedShares" \
  backend/src/main/java/com/lld/stockbroker/service/StockBrokerService.java
```

### 5. Step-by-Step Resolution
1. Implemented `guardSelfTrade(order, book)` as a `default` method on `OrderExecutionStrategy`
   (shared by both `MarketExecutionStrategy`/`LimitExecutionStrategy`, called as the first
   statement in each `execute()`), throwing `OrderExecutionException` when the best available
   counter-price on the opposite side of the book belongs to the placing account.
2. Wrapped the matching call in both `placeOrder` and `simPlaceOrder` in a `catch
   (OrderExecutionException ex)` block that releases exactly the reservation step (1) committed
   (`releaseReservedFunds(requiredFunds)` for a BUY, `releaseReservedShares(sym, quantity)` for a
   SELL) and sets the order's status to `REJECTED` before rethrowing (`placeOrder`) or letting the
   outer catch log it (`simPlaceOrder`) — mirroring the release logic `cancelOrder` already used
   for an unexecuted remainder.
3. Added `StockBrokerServiceTest#testSelfTradePreventionReleasesReservation`, which places a
   self-crossing order and asserts the account's `getAvailableBalance()` is back to its pre-attempt
   value after the exception — this is the regression test that would have caught the leak had it
   shipped.

### 6. Preventative Measures
1. **A method that has never thrown past a given point is not guaranteed to keep that property**
   — every future strategy/matching change in this file must re-audit whether the reservation
   release still covers every new exceptional exit, not just the ones that existed when the
   original reserve/release pairing was written.
2. Whenever a "reserve, then do the risky thing, then settle" shape gains a new failure mode
   between reserve and settle, grep for every `reserve*` call in the surrounding service and
   confirm each has a `release*`/`settle*` on **every** exit path, exceptional included — the same
   discipline this repo's other modules apply to lock acquisition (`try`/`finally` unlock) applies
   equally to reservation accounting, and the failure mode (a silently shrinking available balance)
   is just as hard to notice in production as a stuck lock is.
3. A declared-but-never-thrown exception in this codebase is not necessarily harmless dead code to
   simply delete — it can be a genuine missing feature (self-trade prevention, here) whose real
   implementation surfaces its own new correctness requirements. Treat `grep -rn "new
   <ExceptionName>"` returning nothing as a prompt to ask "should this be thrown, and if so, what
   does wiring it up actually require upstream?" before assuming the fix is to remove the class.

## RCA-032: Shopping Cart's `UpdateQuantityCommand#undo()` Could Not Restore a Line Item After Its Quantity Was Dropped to Zero

**Severity:** Medium (Undo silently no-oped instead of restoring the cart, in exactly the case a
shopper is most likely to trigger — dropping a quantity to 0 and immediately regretting it)
**Date:** 2026-08-29
**Status:** Resolved
**Affected:** `com.lld.shoppingcart.command.UpdateQuantityCommand`, `com.lld.shoppingcart.service.ShoppingCartService#updateCartQuantity`

### 1. Overview & Severity
Auditing the shopping-cart module's Command pattern against the reference bar (per this session's
task to verify `undoLastCartCommand()` "actually reverses the last command's effect correctly,
including for `UpdateQuantityCommand`") surfaced a real correctness bug rather than confirming the
existing behavior. `UpdateQuantityCommand` originally captured only the previous **quantity** as a
bare `int`. `Cart#updateQuantity(productId, quantity)` treats `quantity <= 0` as a removal — it
calls `items.remove(productId)`. When a shopper dropped a line item's quantity to 0 (removing it)
and then hit Undo, `undo()` replayed `cart.updateQuantity(productId, oldQuantity)` — but
`Cart#updateQuantity`'s `quantity > 0` branch only ever mutates an **already-present** map entry
(`if (item != null) { item.setQuantity(quantity); }`); it has no way to reconstruct a removed
entry from a bare `productId` + `quantity`, since it never learns the product's name or price. The
undo silently no-oped: no exception, no error, the item just stayed gone.

### 2. Symptoms & Error Logs
No test in the pre-audit suite (`ShoppingCartServiceTest`, the module's only test file at the time)
exercised an update-to-zero-then-undo sequence — every existing undo test only ever undid an
`AddItemCommand`. The bug was found by hand-tracing `UpdateQuantityCommand`/`Cart#updateQuantity`
while writing new command unit tests, then confirmed with a failing test:
```
updateQuantityCommand_undoAfterQuantityDroppedToZeroRestoresOriginalLineItem():
  expected: not <null>
  but was:  <null>
    at CartCommandTest.updateQuantityCommand_undoAfterQuantityDroppedToZeroRestoresOriginalLineItem
```

### 3. Root Cause
```java
// UpdateQuantityCommand, before the fix
public class UpdateQuantityCommand implements CartCommand {
    private final int oldQuantity;   // <-- only the number, not the item itself
    ...
    @Override
    public void undo() {
        cart.updateQuantity(productId, oldQuantity);   // no-ops if execute() removed the entry
    }
}
```
```java
// Cart#updateQuantity -- unchanged, and correct for its own contract
public void updateQuantity(String productId, int quantity) {
    if (quantity <= 0) {
        items.remove(productId);
    } else {
        CartItem item = items.get(productId);
        if (item != null) {           // <-- silently does nothing if the entry is already gone
            item.setQuantity(quantity);
        }
    }
}
```
`Cart#updateQuantity` is correct for what it promises (update an existing item, or remove one) —
the bug was entirely in `UpdateQuantityCommand` discarding information (the full previous line
item) it needed to reverse its own effect, and in
`ShoppingCartService#updateCartQuantity` only ever having fetched an `int` from the `CartItem` it
already held a reference to.

### 4. Diagnostic Commands
```bash
# Reproduce directly against the command, no service/HTTP layer needed:
cd backend && mvn -o -q test -Dtest='com.lld.shoppingcart.command.CartCommandTest#updateQuantityCommand_undoAfterQuantityDroppedToZeroRestoresOriginalLineItem'

# Confirm Cart#updateQuantity's own contract (never mutates a missing entry) is intentional,
# not itself a bug, before "fixing" the wrong class:
grep -n "quantity <= 0" backend/src/main/java/com/lld/shoppingcart/model/Cart.java
```

### 5. Step-by-Step Resolution
1. Changed `UpdateQuantityCommand`'s constructor to take a `CartItem previousSnapshot` (the full
   line item as it was immediately before this command's `execute()`, or `null` if the product
   wasn't in the cart at all) instead of a bare `int oldQuantity`.
2. Rewrote `undo()`: if the line item is still present (the common case — `execute()` only changed
   its quantity), restore the quantity in place via `cart.updateQuantity`. If the entry is missing
   (execute() dropped it to 0), reinsert a fresh `CartItem` built from `previousSnapshot` directly
   into `cart.getItems()`, since `Cart#updateQuantity` cannot do that resurrection itself.
3. Updated `ShoppingCartService#updateCartQuantity` to snapshot the full `CartItem` (not just its
   quantity) before constructing the command, mirroring the object it already held a reference to.
4. Added `CartCommandTest`, exercising all three commands directly (bypassing the service), with
   explicit cases for: a normal quantity restore, restore after dropping to 0, and undo when the
   product was never in the cart at all (`previousSnapshot == null`).
5. Re-ran the full shopping-cart suite (`mvn -o -q test -Dtest='com.lld.shoppingcart.**'`) to
   confirm the existing `ShoppingCartServiceTest` (which only exercised the non-zero-drop path)
   still passed unchanged.

### 6. Preventative Measures
1. A Command whose `undo()` needs to reconstruct state that its paired mutator method
   (`Cart#updateQuantity`) cannot itself resurrect must capture that state at construction time —
   capturing only the minimum data needed for the *forward* operation (a bare `int` quantity) is
   not enough data to guarantee the *reverse* one, even when the forward operation looks
   symmetric. `AddItemCommand`/`RemoveItemCommand` were already correct on this point (they hold a
   `Product`/`CartItem` reference, not just an id or count) — `UpdateQuantityCommand` was the one
   command that took a shortcut.
2. This is exactly the kind of gap a "confirm each command really reverses its effect" audit test
   catches and a happy-path-only suite cannot: the pre-audit suite's only undo test undid an
   `AddItemCommand`, so `UpdateQuantityCommand#undo()` had never actually been exercised at all,
   let alone its edge case. Any `CartCommand`-style Undo implementation in this repo should carry a
   direct unit test per command (not just one integration-style "undo works" test through the
   service) covering both its normal path and whatever edge case makes its forward operation
   destructive (here: quantity dropping to/through zero).

## RCA-033: Shopping Cart's Idempotency-Key Cache Had an Unguarded Check-Then-Act That Let Concurrent Retries Double-Charge

**Severity:** High (the entire point of an idempotency key is "never double-charge on retry," and
under real concurrency it could — stock was decremented twice and payment was charged twice for
what the client believed was a single logical order)
**Date:** 2026-08-29
**Status:** Resolved
**Affected:** `com.lld.shoppingcart.service.ShoppingCartService#placeOrder`

### 1. Overview & Severity
While writing the concurrency test this session's audit explicitly asked for ("test the
idempotency-key path... does not decrement stock or charge payment a second time"), a second,
stronger test was added beyond the literal sequential-retry case: many threads calling
`placeOrder` concurrently with the SAME idempotency key, simulating a client that fires a retry
before the first request's response has come back (the actual scenario an idempotency key exists
to protect against — RCA-032's own sequence diagram narrative describes exactly this: "the
client's HTTP call times out and retries with the SAME key"). That test failed on the very first
run, proving the cache was not safe under the concurrency it was designed for.

### 2. Symptoms & Error Logs
`ShoppingCartConcurrencyTest#concurrentRetriesWithSameIdempotencyKeyStillChargeExactlyOnce` (12
threads, one `CountDownLatch`-released, all calling `placeOrder` with the identical idempotency key
against the same 1-item cart):
```
org.opentest4j.AssertionFailedError: Every concurrent retry must resolve to the SAME cached order
 ==> expected: <Order(orderId=ORD-100, ... totalAmount=10.0, paymentTransactionId=TX-1, ...)>
     but was:  <Order(orderId=ORD-101, ... totalAmount=0.0, paymentTransactionId=TX-2, ...)>
```
Two distinct orders were created from a single logical checkout: `paymentTransactionId=TX-1` and
`TX-2` prove the payment strategy was invoked twice, and `ORD-101`'s `totalAmount=0.0` (rather than
the cart's real 10.0) shows the second thread's checkout raced `cart.clear()` from the first and
computed its total against an already-emptied cart.

### 3. Root Cause
```java
// placeOrder(), before the fix
public Order placeOrder(String userId, PaymentMethod paymentMethod, String idempotencyKey) {
    if (idempotencyKey != null && !idempotencyKey.trim().isEmpty()) {
        Order cached = idempotencyCache.get(idempotencyKey);   // CHECK
        if (cached != null) {
            return cached;
        }
    }
    // ... lock products, validate stock, decrement stock, charge payment ...
    idempotencyCache.put(idempotencyKey, order);                // ACT (much later)
    return order;
}
```
The cache read and the cache write were two independent, unsynchronized `ConcurrentHashMap`
operations separated by the entire checkout body (product locking, stock decrement, payment). Two
threads racing with the same key could both read `null` from the cache before either had written
to it, so both proceeded to do the full checkout independently — the per-product `ReentrantLock`
correctly serialized their stock decrements against EACH OTHER (no negative stock, no lost
update), but it does nothing to prevent the checkout from running *twice*. The last writer's
`Order` silently overwrote the first's in `idempotencyCache`, so the client's original response and
the cache's eventual content could even disagree about which `Order` "the" idempotent result was.
This was a classic check-then-act race on a shared cache, structurally the same shape as RCA-027's
(parking lot's `payAndExit` double-pay bug) and RCA-024's — a re-validation gap this repo has now
hit three times in three different modules, always in the "read a cache/status, act on it much
later" shape.

### 4. Diagnostic Commands
```bash
# Reproduce directly:
cd backend && mvn -o -q test -Dtest='com.lld.shoppingcart.ShoppingCartConcurrencyTest#concurrentRetriesWithSameIdempotencyKeyStillChargeExactlyOnce'

# Find the same "read a cache, act on it later, write the cache" shape elsewhere in this repo:
grep -rn "idempotencyCache.get\|idempotencyCache.put" backend/src/main/java/com/lld/*/service/*.java
```

### 5. Step-by-Step Resolution
1. Added `idempotencyKeyLocks: ConcurrentHashMap<String, Object>`, lazily populated via
   `computeIfAbsent` — one monitor object per idempotency key, never shared across keys, so
   requests under different keys (the overwhelming common case: most checkouts don't collide on a
   key at all) still run fully concurrently.
2. Wrapped the entire "check cache -> do the checkout -> populate cache" sequence in
   `synchronized (keyLock)` when a key is present, moving the cache write to immediately follow the
   checkout inside the same critical section rather than as a late side effect deep inside the
   (now-extracted) checkout body.
3. Extracted the actual checkout logic (product locking, stock validation/decrement, payment, order
   creation) into a private `doPlaceOrder(userId, paymentMethod)` with no idempotency awareness at
   all, called once for the no-key path (unchanged, fully concurrent as before — this is what the
   opposite-insertion-order deadlock-freedom test exercises) and once from inside the key-lock's
   critical section for the with-key path.
4. While in the same method, also fixed a related smell noticed alongside the race: `totalAmount`
   was computed via a fresh `cart.getTotalAmount()` read positioned *after* the stock decrement but
   *before* `cart.clear()` — itself vulnerable to reading a concurrently-mutated live `Cart` object
   (exactly what produced the `totalAmount=0.0` in the failure above). Changed it to sum the
   already-built `orderItems` snapshot instead, which cannot be affected by what any other thread
   does to the shared `Cart` afterward.
5. Re-ran `concurrentRetriesWithSameIdempotencyKeyStillChargeExactlyOnce` (now passing: exactly one
   `paymentCalls` invocation and exactly one stock decrement across 12 racing threads), then the
   full `com.lld.shoppingcart.**` suite to confirm the opposite-order deadlock-freedom test and
   every other existing test still passed unchanged.

### 6. Preventative Measures
1. An idempotency cache is only as strong as the atomicity of its check-then-act sequence — a
   `ConcurrentHashMap` being individually thread-safe per operation says nothing about two
   operations against it separated by arbitrary work in between. The correct primitive is a
   per-key lock (or `computeIfAbsent`-with-a-supplier-that-does-the-work, if the work can safely
   run inside the map's own internal lock — it can't here, since `doPlaceOrder` itself acquires
   other locks and calls out to a payment strategy, and doing that inside
   `ConcurrentHashMap#computeIfAbsent`'s callback risks the same nested-locking hazards
   `WalletRepository`'s known constraint against calling back into the map from inside
   `compute`/`computeIfAbsent` already documents elsewhere in this repo).
2. This is the third time this repo has hit a check-then-act race with the same shape (read
   status/cache → act → write status/cache, with real work in between): RCA-024 (airline seat
   status), RCA-027 (parking lot payment status), now this. Any method in this codebase that reads
   a piece of mutable state, decides whether to proceed based on it, and only writes the "I already
   did this" marker at the very end needs either (a) the read-decide-write to happen under one lock
   held the whole time, or (b) an atomic map primitive (`computeIfAbsent`,
   `compute`) that makes the decision and the write indivisible — never a plain `get()` followed by
   a `put()` arbitrarily far down the method.
3. A concurrency test that only exercises *sequential* retries (call, then call again) cannot catch
   this class of bug — it always passes, because there is no window for two calls to race the same
   check. Any idempotency-key or "retry-safe" claim in this repo's design docs should be backed by
   a genuinely concurrent test (multiple threads, `CountDownLatch`-released, same key), not just a
   sequential one, exactly as `ShoppingCartConcurrencyTest` now does.

## RCA-034: The Remaining 10 Never-Sampled Sequence Diagrams From RCA-030 Were Also Fabricated, Plus Two Files Marked "Clean" in That Original Spot-Check Weren't

**Severity:** Medium (same class as RCA-030/RCA-031 — documentation content, not application code,
so no runtime impact, but actively misleading to a reader trying to learn the real design)
**Date:** 2026-08-30
**Status:** Resolved for the 12 files below; the rest of the 45-module sequence set is now fully
sampled across RCA-030 + RCA-031 + this entry
**Affected:** `frontend/src/data/sequences/{bloom-filter,concurrent-hashmap,merge-sort,ttl-cache,fizz-buzz,foo-bar,h2o,zero-even-odd,cricinfo,logging-framework}.js`

### 1. Overview & Severity
RCA-030's own Preventative Measures section named 8 files as never sampled at all (`bloom-filter`,
`concurrent-hashmap`, `fizz-buzz`, `foo-bar`, `h2o`, `merge-sort`, `zero-even-odd`, `ttl-cache`) and
flagged "a few others" as possibly unsampled too. Running the diagnostic grep across every one of
the 45 sequence files (not just the previously-skipped 8) turned up two more that RCA-030's original
22-module spot-check had marked clean but weren't: `cricinfo` (invented a `MatchEngine` class; the
real one is `BallRecordingEngine`) and `logging-framework` (invented a `LogLevelFilter` chain-of-
responsibility step; the real chain is `LogHandlerChainBuilder` routing to per-level handlers, and
the real threshold filter is a plain inline comparison in `Logger#log`, not a chain step at all).

All 8 previously-unsampled files turned out fabricated too, but in a way RCA-030's grep pattern was
structurally blind to: they don't reference fictitious class *names* (there's no invented
`XyzService` to catch), they invent a fictitious *architecture* — a live, free-form `put()`/`get()`
demo instead of the real design, which for every primitive in `com.lld.concurrency` is a single
`POST /api/concurrency/<name>/run` that scripts a fixed scenario against real threads and returns a
complete timestamped trace (`RunRequest` → `{Name}Service#run` → `RunResult` with `orderedTrace[]`).
`concurrent-hashmap.js` was the worst of the 8: it showed two threads doing a bare `put()` on
different stripes, when the real `ConcurrentHashMapService#run` scripts two entirely different
phases (concurrent `merge()`-increment conservation, then a `CountDownLatch`-released
`computeIfAbsent()` race) that the two-thread-put diagram didn't depict at all.

### 2. Symptoms & Error Logs
None — same as RCA-030, `designDataCoverage.test.js` only checks structural registration
(id resolves, no duplicate barrel keys, no edge to an undeclared class), never content accuracy
against the Java source, so all 304 frontend tests passed against every fabricated file the whole
time.

### 3. Root Cause
1. RCA-030's diagnostic grep (`\b[A-Z][a-zA-Z]{3,}(Service|Strategy|...)\b` → existence-check each
   match) only catches a *wrong class name*. It has no way to catch a *right-shaped but wrong
   architecture* — a diagram that never names a fictitious class because it never engages with the
   real endpoint/service contract at all, just invents a plausible-looking simpler demo. This is the
   same blind-spot family as RCA-031 (embedded `\n` defeating the regex), but a different flavor:
   here the regex ran fine and found nothing to flag, because there was nothing regex-shaped to find.
2. `cricinfo` and `logging-framework` being wrongly marked "clean" in RCA-030's original spot-check
   confirms that pass was a human/agent skim, not the diagnostic grep run to completion against
   every one of the 22 "checked" files — a name like `MatchEngine` (vs. the real
   `BallRecordingEngine`) or `LogLevelFilter` (vs. the real `LogHandlerChainBuilder`) is exactly what
   the grep is built to catch and would have caught immediately if actually run against these files.

### 4. Diagnostic Commands
```bash
# The RCA-030 grep, run against literally every sequence file this time, not a sample —
# tr -d '\n' first (RCA-031's fix) so embedded newlines in participant labels can't hide a name:
for f in frontend/src/data/sequences/*.js; do
  mod=$(basename "$f" .js)
  classes=$(tr -d '\n' < "$f" | grep -oE '[A-Z][a-zA-Z]{3,}(Service|Strategy|Factory|Repository|Exception|Controller|Observer|Notifier|Handler|Manager|Engine|Processor|Command|Filter|Recorder)' | sort -u)
  missing=""
  while IFS= read -r c; do
    [ -z "$c" ] && continue
    find backend/src/main/java -name "${c}.java" | grep -q . || missing="$missing $c"
  done <<< "$classes"
  [ -n "$missing" ] && echo "=== $mod === MISSING:$missing"
done
# NOTE: this shell's `for x in $multiline_var` does NOT word-split on newlines the way bash does —
# it is zsh, and unquoted expansion doesn't split on $IFS by default. Use `while IFS= read -r`
# reading from a `<<<` heredoc/process-substitution instead, or the loop silently treats the whole
# multi-line variable as one item and never iterates.
```

### 5. Step-by-Step Resolution
1. Ran the grep above against all 45 files (not a sample). It flagged real candidates for 3 files
   (`cricinfo`→`MatchEngine`, `bloom-filter`→`HashEngine`, `logging-framework`→`LogLevelFilter`) after
   filtering out JDK-builtin false positives (`BlockingQueue`, `ArrayBlockingQueue`,
   `ScheduledExecutorService`) and test-method-name false positives (`fansOutToBothObservers` matching
   `...ToBothObserver`, `FineCalculationStrategy`/`DiscountStrategy` appearing only inside this
   session's own explanatory code comments from RCA-030, not the actual diagram content).
2. For those 3 plus the 7 other never-sampled primitives with no name-shaped hook for the grep to
   catch (`concurrent-hashmap`, `merge-sort`, `ttl-cache`, `fizz-buzz`, `foo-bar`, `h2o`,
   `zero-even-odd`), read the real `{Name}Service#run` / primitive model class end to end for each
   and rewrote the diagram from scratch around the actual mechanism: e.g. `h2o.js` was missing an
   entire layer — the real `H2OBonder` throttles with TWO semaphores (`hydrogenSemaphore`: 2 permits,
   `oxygenSemaphore`: 1 permit) in front of the `CyclicBarrier(3)`, which the old diagram didn't
   depict at all; `fizz-buzz.js` claimed Semaphore-based coordination through an invented
   "Coordinator" class, when the real `FizzBuzzPrinter` is one shared `ReentrantLock`+`Condition`
   with four threads awaiting on mutually-exclusive predicates.
3. Ran `npx vitest run` (304/304 passing) and `npm run build` (entry chunk 260.85 kB, unchanged)
   after every file.

### 6. Preventative Measures
1. A class-name-existence grep is necessary but not sufficient for verifying generated documentation
   content — it catches "wrong noun," not "wrong architecture." The only real check for the latter is
   reading the actual service/primitive source for that module before trusting (or writing) a
   diagram about it, exactly as RCA-030's own measure #4 already said — this entry is evidence that
   measure needs to be followed for the *whole* module set, not just the ones a grep flags.
2. All 45 sequence-diagram files have now been individually read against real source at least once
   across RCA-030 + RCA-031 + this entry — there is no more "unsampled" tier left. Any *future* sequence
   diagram added to this repo should be written by whoever most recently read that module's real
   service code (as this session's own per-module upgrade passes already did), never generated in a
   detached bulk pass.
3. This session's shell is zsh, not bash, and unquoted `for x in $multilineVar` does not word-split
   the way it would under bash — this silently produced an empty-seeming diagnostic result the first
   time the RCA-030 grep command above was rerun in this session, until switched to a `while IFS=
   read -r` loop. Anyone reusing RCA-030's diagnostic command in this repo's shell should use the
   `while read` form, not the bash-style `for` loop, or double-check the loop is actually iterating.

## RCA-035: Movie Ticket's `cancelBooking` Had an Unguarded Check-Then-Act, and Its Exception Hierarchy Never Extended `DomainException`

**Severity:** Medium (the exception-contract gap meant every domain failure in this module used a
hand-rolled, inconsistent error body instead of the shared one; the concurrency gap could let a
show's `availableSeats` count drift above its real capacity)
**Date:** 2026-08-30
**Status:** Resolved
**Affected:** `com.lld.movieticket.service.MovieTicketService#cancelBooking`,
`com.lld.movieticket.exception.*`

### 1. Overview & Severity
Auditing `movieticket` against the 17-criteria reference bar (HANDOFF.md's "unverified" list) found
two real defects hiding behind a structurally solid-looking module: a genuine check-then-act
concurrency race in `cancelBooking`, and an exception hierarchy that had never actually been wired
into the shared error contract despite looking like it had one.

### 2. Symptoms & Error Logs
Neither defect produced a visible symptom under this module's own pre-existing tests — the single
`MovieTicketServiceTest` never called `cancelBooking` concurrently, and none of its tests went
through the HTTP layer, so a bare 500 from an unmapped exception was never observed. Both were found
by reading the code against the reference bar's checklist, then confirmed by a new failing test:
```
MovieTicketConcurrencyTest#concurrentCancelOfTheSameBookingOnlyOneSucceeds (pre-fix)
org.opentest4j.AssertionFailedError: exactly one of N concurrent cancels on the same booking should succeed
 ==> expected: <1> but was: <4>
```
4 of 10 racing threads all passed the "not already cancelled" check before any of them wrote
`CANCELLED` back, so 4 threads each added the booking's seat count to `Show#availableSeats`.

### 3. Root Cause
**Concurrency:** `cancelBooking` read `booking.getBookingStatus()`, branched on it, then wrote
`CANCELLED` and incremented `show.availableSeats` — a classic read-decide-write sequence with no
lock around it. `SeatLockManager#cancelBookedSeats` (called at the end of the method) does correctly
take a per-seat lock for the seat-status flip, but that only protects the seats, not the booking's
own status field or the show's counter — two concurrent cancel calls could both pass the status
check before either wrote back, exactly the same TOCTOU shape as RCA-032/033 (shopping cart) and
RCA-024 (airline), just discovered in a fourth module.

**Exception contract:** `MovieTicketException extends RuntimeException` directly (not
`com.lld.config.DomainException`), carried its own hand-rolled `errorCode` string field, and none of
its five concrete subclasses had `@ResponseStatus`. Nothing crashed in practice only because
`MovieTicketController` had its own five local `@ExceptionHandler` methods, each hand-building a
`Map.of("error", e.getErrorCode(), "message", e.getMessage())` body — exactly the per-module,
inconsistent-shape pattern `GlobalExceptionHandler`/`DomainException`/`ErrorResponse` were built to
eliminate (see that class's own javadoc: "airline / library / linkedin / stockbroker threw 27 domain
exceptions that all extended RuntimeException with no status mapping... every one surfaced as a bare
HTTP 500"). This module had simply never been migrated onto that shared contract, so it carried
forward the pre-refactor pattern without anyone noticing, since its local handlers happened to work.

A third defect surfaced only once the first two were fixed and the full suite was run: the new
`com.lld.movieticket.strategy.PricingStrategyFactory` collided on Spring's default bean name with
the pre-existing `com.lld.parkinglot.strategy.PricingStrategyFactory` — the exact same
`ConflictingBeanDefinitionException` shape as RCA-023 (ludo vs. snakeladders) and RCA-025 (airline
vs. parkinglot/carrental), now a fourth occurrence of the identical class-name collision:
```
Caused by: org.springframework.context.annotation.ConflictingBeanDefinitionException: Annotation-specified
bean name 'pricingStrategyFactory' for bean class [com.lld.parkinglot.strategy.PricingStrategyFactory]
conflicts with existing, non-compatible bean definition of same name and class
[com.lld.movieticket.strategy.PricingStrategyFactory]
```

### 4. Diagnostic Commands
```bash
# Reproduce the race directly:
cd backend && mvn -o -q test -Dtest='com.lld.movieticket.MovieTicketConcurrencyTest#concurrentCancelOfTheSameBookingOnlyOneSucceeds'

# Find a domain exception hierarchy that never extends DomainException (invisible to
# DomainExceptionContractTest's classpath scan, so a missing @ResponseStatus goes undetected):
grep -rLn "extends DomainException\|extends [A-Za-z]*Exception" backend/src/main/java/com/lld/*/exception/*.java | xargs grep -l "extends RuntimeException"

# RCA-023's own recommended check, still worth rerunning before adding a new @Component/@Service/
# @Repository class with a generic name like "PricingStrategyFactory" or "PaymentProcessor":
find backend/src/main/java -name '*.java' -exec basename {} \; | sort | uniq -d
```

### 5. Step-by-Step Resolution
1. Added `bookingLocks: ConcurrentHashMap<Long, ReentrantLock>` to `MovieTicketService`, lazily
   populated via `computeIfAbsent` (one lock per booking id, never shared across bookings). Wrapped
   `cancelBooking`'s entire read-check-write-write sequence in that lock.
2. Changed `MovieTicketException` to `extends com.lld.config.DomainException` and made it `abstract`
   (never thrown directly), following `tictactoe.exception.TicTacToeException`'s shape — this keeps
   it out of `DomainExceptionContractTest`'s `BASES` allowlist entirely, since an abstract base never
   needs its own status. Dropped the now-redundant `errorCode` field: `ErrorResponse.code` already
   derives the same information from `getClass().getSimpleName()`.
3. Added `@ResponseStatus` to all five concrete subclasses, matching the exact statuses the removed
   controller handlers already used (so no observable behavior changed): `SeatNotAvailableException`
   409, `HoldExpiredException` 410, `BookingFailedException` 422, `CancellationFailedException` 400,
   `InvalidShowException` 404 — coincidentally identical to `airline`'s analogous exceptions, which
   made a good cross-check.
4. Deleted `MovieTicketController`'s five local `@ExceptionHandler` methods plus its
   `IllegalArgumentException` handler; `GlobalExceptionHandler`'s existing `DomainException` and
   `IllegalArgumentException` handlers now cover all of it. The frontend's error display is a strict
   improvement as a side effect: `apiFetch`'s `body.error || body.message` used to surface the raw
   machine code (e.g. `"SEAT_UNAVAILABLE"`) as the on-screen message; it now surfaces the actual
   human-readable message, since nothing in `MovieTicketPage.jsx` branched on the old code strings.
5. Added the five new mappings to `GlobalExceptionHandlerTest`'s parameterized `domainExceptions()`
   list and `MovieTicketConcurrencyTest#concurrentCancelOfTheSameBookingOnlyOneSucceeds`, then reran
   the full `com.lld.movieticket.**` suite plus `com.lld.config.**` to confirm both.
6. Gave the new factory an explicit bean name — `@Component("movieTicketPricingStrategyFactory")`
   — following `carrental`/`airline`'s existing precedent for this exact class name, and documented
   the collision risk in its javadoc. Ran RCA-023's `find ... basename ... uniq -d` check across the
   whole `backend/src/main/java` tree afterward: several other simple-name duplicates exist
   (`PaymentProcessor`, `SeatLockManager` among them), but only one of each currently has an
   unqualified `@Component` (`concertticket`'s) — no *active* second collision today, just the same
   latent fragility RCA-023/025 already flagged, left as-is since fixing a module nothing asked about
   is out of scope for this pass.
7. Re-ran the full `mvn -o -q test` suite (1606+ tests) to confirm `ErrorContractIntegrationTest` and
   every other module's suite passed together, with zero unrelated regressions.

### 6. Preventative Measures
1. Same lesson as RCA-032/033: any check-then-act on a shared mutable field (a status enum, a
   counter) needs either a lock held across the whole read-decide-write, or an atomic map primitive
   — never a plain read followed by a write with real work in between. Four modules have now hit
   this exact shape; it is worth grepping for "read a `getXxxStatus()`, branch, write it back much
   later" across the remaining unaudited modules before assuming it's fixed everywhere.
2. A module whose exception hierarchy extends bare `RuntimeException` instead of `DomainException`
   is invisible to `DomainExceptionContractTest`'s classpath scan — the guard-rail that exists
   specifically to catch a forgotten `@ResponseStatus` cannot catch a hierarchy it never sees in the
   first place. A working local `@ExceptionHandler` in the controller can mask this gap indefinitely,
   since the module never actually 500s — it just silently duplicates the shared contract instead of
   using it. Worth a one-time repo-wide check: `grep -rLn "extends DomainException" backend/src/main/java/com/lld/*/exception/*Exception.java`
   against every module's base exception file, not just the ones already known to be on the
   contract.
3. This is the fourth time a generically-named Strategy/Factory/Manager class has collided on
   Spring's default bean name across modules (RCA-023, RCA-025, now this). `ReorderStrategyFactory`-
   shaped classes keep getting copied into new modules under the same generic name without a glance
   at whether that exact name already exists elsewhere in `com.lld.*` — any new `@Component`/
   `@Service`/`@Repository` class should default to an explicit, module-prefixed bean name rather
   than relying on the decapitalized-simple-name default, especially for common LLD vocabulary
   (`PaymentProcessor`, `PricingStrategyFactory`, `SeatLockManager`, `Notifier`...) that many modules
   independently reinvent.

## RCA-036: LinkedIn's Class Diagram and Design Details Described an Entirely Different, Fictional Module

**Severity:** High (not a wrong detail within the right architecture, like every prior sequence-
diagram fabrication — the whole documented domain was invented; a learner reading it would come
away believing this module implements a social-media feed, which it does not)
**Date:** 2026-08-30
**Status:** Resolved
**Affected:** `frontend/src/data/diagrams/linkedin.js`, `frontend/src/data/design/linkedin.js`

### 1. Overview & Severity
While updating linkedin's design docs to reflect the repository-extraction/DI/Lombok pass this
session was already making (mirroring movieticket's RCA-035 and library's structural pass), the
class diagram and most of the design-details file turned out to describe a completely different
application: a `Post`/`Comment`/`FeedService`/`NotificationService`/`FeedRankingStrategy` social
feed clone. `com.lld.linkedin` has no feed, no post, no comment, no like/share anywhere in it — the
real module is a professional-network domain (`User`/`Profile`/`Connection`/`Message`/
`JobPosting`) with canonical pair-locked connection requests, 1st-degree-gated direct messaging,
and weighted user/job search ranking. This is qualitatively worse than RCA-030/031/034's sequence-
diagram fabrications, which invented a wrong class name or endpoint shape *within* the correct
domain — this invented the domain itself.

### 2. Symptoms & Error Logs
No test failure — `designDataCoverage.test.js` only checks structural integrity (no duplicate
barrel keys, every relationship edge points at a class declared in the same file, every referenced
module id resolves), not whether the content is *true*. A structurally self-consistent but entirely
fictional file passes that suite every time, exactly like RCA-030's original sequence-diagram
fabrications did. Found only by a human-shaped check: reading the class diagram side-by-side with
the real `com.lld.linkedin.service.LinkedInService` while writing an accurate update to it.
```
// diagrams/linkedin.js (before) — classes that do not exist anywhere in the codebase:
{ name: 'Post', fields: ['- author: User', '- content: String', '- likes: int', ...] }
{ name: 'FeedService', methods: ['+ generateFeed(user): List<Post>', ...] }
// design/linkedin.js (before) — patterns for classes that do not exist:
{ name: 'Factory', explanation: 'PostFactory creates different post types (TextPost, ImagePost, VideoPost, ArticlePost)...' }
{ name: 'Singleton', explanation: 'FeedService, NotificationService, and ConnectionService are singletons...' }
```
```bash
$ grep -rn "class Post\|class FeedService\|class Comment" backend/src/main/java/com/lld/linkedin/
# no output — none of these classes exist
```

### 3. Root Cause
Unknown provenance — unlike RCA-030 (a single bulk, un-reviewed commit that fabricated all 45
sequence diagrams at once, traceable to one bad process), these two files show no similar single
smoking gun in isolation. The most telling clue is that `design/linkedin.js`'s `tldr`, `tradeoffs`,
and `solid` sections (further down the same file) were **already accurate** — they correctly
described canonical pair locking, the weighted search strategies, and `CopyOnWriteArrayList`
observer lists, all of which are real. Only `requirements`/`entities`/`designPatterns`/
`principles`/`oopConcepts`/`extensibility` were fictional. This split strongly suggests the file was
assembled from two different sources at two different times — one pass genuinely grounded in the
real service, another pass (perhaps an earlier draft written before the real module existed, or a
generic "professional network" template never reconciled against the actual code) supplying the
entity/pattern sections — and the two were never cross-checked against each other before being
merged into one file. The class diagram's complete disconnection from reality suggests it was
generated independently from (and never checked against) either the real code or even this file's
own accurate sections.

### 4. Diagnostic Commands
```bash
# Confirm which class names in a diagram file actually exist in the module's real source:
grep -oP "name: '\K[^']+" frontend/src/data/diagrams/linkedin.js | while read -r cls; do
  grep -rq "class $cls\b\|interface $cls\b\|enum $cls\b" backend/src/main/java/com/lld/linkedin/ \
    || echo "NOT FOUND IN REAL SOURCE: $cls"
done

# A designPatterns/entities section can be internally consistent (passes structural tests) while
# describing nothing real — always read it side-by-side with the actual service class, the same
# discipline RCA-030's Preventative Measures already recommends for sequence diagrams.
```

### 5. Step-by-Step Resolution
1. Read every real class in `com.lld.linkedin` (`LinkedInService`, the new `LinkedInRepository`,
   `User`, `Profile`, `Connection`, `Message`, `JobPosting`, `Skill`, `Experience`, `Education`,
   `Notification`, both `NotificationObserver` implementations, both search-ranking strategy
   families) before writing a single line of the replacement.
2. Rewrote `diagrams/linkedin.js` from scratch: every class, field, method, and relationship now
   names something that actually exists in the real source, following this repo's no-exception/
   no-sim-plumbing class-diagram convention (CLAUDE.md).
3. Rewrote `design/linkedin.js`'s `requirements`, `entities`, `designPatterns`, `principles`,
   `oopConcepts`, and `extensibility` sections to match; left `tldr`, `tradeoffs`, and `solid` as-is
   since they were already accurate.
4. Cross-checked the sequence diagram (`data/sequences/linkedin.js`) separately — it was already
   correctly grounded in `sendConnectionRequest`'s canonical pair locking (confirmed by RCA-030's
   own sweep), so only the two files above needed a rewrite.
5. Ran the frontend suite (`npx vitest run`, 304/304) and `npm run build` (entry chunk unchanged at
   260.85 kB) to confirm the rewritten files are structurally valid — `designDataCoverage.test.js`
   cannot and does not verify truthfulness, only structure, so this step proves the files parse and
   register correctly, not that they're accurate; that assurance comes only from step 1.

### 6. Preventative Measures
1. `designDataCoverage.test.js` (and every other automated guard-rail in this repo) checks
   structural integrity, never truthfulness. A completely fictional but internally-consistent file
   passes every existing test. The only defense against this class of fabrication is a human (or
   agent) actually reading the real source before writing or trusting design documentation — the
   same lesson RCA-030's Preventative Measures already stated for sequence diagrams, now confirmed
   to apply equally to class diagrams and design-details files.
2. A file that is *partially* accurate (like `design/linkedin.js`'s tldr/tradeoffs/solid sections
   here) is not evidence the rest of the file is trustworthy — sections can come from different
   sources merged without cross-checking. Verify each section against real source independently
   rather than treating one accurate section as a signal the whole file is safe.
3. Given RCA-030 already fabricated content at the sequence-diagram layer across all 45 modules,
   and this incident shows the class-diagram/design-details layer was not immune either, any module
   not yet explicitly re-verified in this session's audit passes (grep each class diagram's class
   names against real source, the diagnostic command above) should be treated as unverified, not
   assumed clean, until someone actually does that check.

## RCA-037: Five Pages Were Hardcoded to the Dark Theme, and a Naive Hex→Token Bulk-Conversion Would Have Broken Both an Illustration and a Real-Content Page

### 1. Overview & Severity
**Severity: Medium.** `airline`, `library`, `linkedin`, `movieticket`, and `coffeemachine` had their
entire interactive UI hand-authored with the pre-theming era's dark-mode palette hardcoded directly
into inline `style={{ background: '#1e293b', color: '#f8fafc', ... }}` objects, so switching the site
to light theme via `ThemeToggle` left these five pages rendering the exact same dark cards, borders,
and text regardless of the user's chosen theme — the opposite of every other module, which reads
`var(--bg-secondary)` etc. from `theme.css`. Not a crash or data-loss bug, but a real, user-visible
inconsistency the user asked to have "done properly" rather than patched narrowly.

### 2. Symptoms & Error Logs
No exception, no test failure — `designDataCoverage.test.js` and `routing.test.js` don't inspect
inline style literals, so this shipped invisibly for as long as the five pages existed. Visually:
toggling to light theme anywhere else in the portfolio changes card/border/text colors; these five
pages stayed dark. No log output; found by a manual visual/grep sweep across every `lld/*/​*Page.jsx`
for known dark-theme hex literals (`#1e293b`, `#0f172a`, `#334155`, `#94a3b8`, `#64748b`,
`#f8fafc`/`#f9fafb`) that theme.css's tokens already had adaptive equivalents for.

### 3. Root Cause
These five pages were written before (or without adopting) the `theme.css` token system that the
rest of the portfolio uses — likely copy-pasted from an earlier single-theme design pass and never
retrofitted when theming was introduced elsewhere. Two second-order traps surfaced while fixing it:

- **Illustration content is not page chrome.** `vendingmachine`'s `MachineHardwareTab`/`SimulationTab`
  literally illustrate a physical vending-machine cabinet, LCD display, and coin/bill dispensers —
  the same hex values that mean "dark card background" elsewhere here mean "the plastic housing of a
  machine" and must stay fixed regardless of site theme. A first pass wrongly bulk-converted the
  entire file before the mistake was caught (the code's own `PHYSICAL VENDING MACHINE CABINET`
  comment was the tell) and required a full `git checkout --` revert. `coffeemachine` had the same
  trap in miniature: three individual literals (a "Whipped Cream Layer" swatch, an "Assembled Order
  Description" panel nested inside a still-hardcoded-dark hardware container, and an "Ingredient
  Hoppers Grid" label in the same container) were caught mid-sed and reverted one at a time.
- **A single hex value maps to two different, non-interchangeable roles.** `#334155` was used both
  as a `border:` line (safe to map to `var(--border-primary)`) *and* as a solid `background:` fill on
  buttons, avatars, and badges paired with `color: '#fff'`. `--border-primary` resolves to a *light*
  gray (`#d0d7de`) in light theme — so every button/avatar/badge converted this way silently became
  white text on a near-white background in light mode, an accessibility regression the exact-string
  grep used for the border conversion did not surface for background usages, and a follow-up
  ternary-background sweep (`background: cond ? 'x' : 'var(--border-primary)'`) caught two more
  instances (a LinkedIn "2nd Degree" badge, a LinkedIn chat bubble) plus one more of the same shape
  using `var(--text-muted)` as a background fill on Movie Ticket's held-seat tile — none of these
  three used the literal string `background: 'var(--border-primary)'` the first grep searched for,
  since the token appeared only inside a ternary expression.

### 4. Diagnostic Commands
```bash
# Find dark-theme literals with adaptive-token equivalents already defined in theme.css
grep -n "#1e293b\|#0f172a\|#334155\|#94a3b8\|#64748b\|#f8fafc\|#f9fafb" frontend/src/lld/<module>/<Module>Page.jsx

# Before converting anything, rule out illustration/physical-device content:
grep -n "374151\|4338ca\|312e81\|6b7280\|1f2937\|030712\|0b1120\|020617\|451a03\|4b5563\|1e1b4b\|111827" \
  frontend/src/lld/<module>/<Module>Page.jsx   # a hit means manual per-line review, not bulk sed

# After converting, find every var(--border-primary)/var(--text-muted) used as a FILL, not a border —
# both the flat-string and ternary shapes:
grep -n "background:.*var(--\(border-primary\|text-muted\))" frontend/src/lld/<module>/<Module>Page.jsx \
  | grep -v "border:"

# Sanity-check nothing was nested inside a permanently-dark rgba() overlay (those don't react to theme):
grep -n "rgba(0,0,0\|rgba(255,255,255" frontend/src/lld/<module>/<Module>Page.jsx
```

### 5. Step-by-Step Resolution
1. Converted `airline`, `library`, `linkedin`, `movieticket` in full: stripped `var(--token, #hex)`
   fallbacks down to `var(--token)`; bulk-`sed`'d the six dark-literal hex values to their `theme.css`
   token equivalents; fixed the resulting "white input text on now-light card" regression with a sed
   scoped to lines already containing `var(--bg-...)`.
2. Converted exactly one legitimate `coffeemachine` literal (JSON event-details text, confirmed its
   container was already theme-reactive) and reverted three false positives caught mid-pass (Whipped
   Cream Layer swatch, Assembled Order Description text, Ingredient Hoppers Grid label — all three
   nested inside hardcoded-dark hardware-panel containers, correctly still dark-only).
3. Fully reverted `vendingmachine` via `git checkout --` after recognizing its entire hardware tab is
   a deliberate physical-device illustration, confirmed by an empty `git diff` afterward.
4. Grepped all four bulk-converted files for `background: 'var(--border-primary)'` used as a flat
   button/avatar/badge fill (11 hits across the four files) and reverted every one paired with
   `color: '#fff'` back to the original literal `#334155`; separately verified the two paired with a
   non-white color (`#a78bfa` fixed badge text on library, `var(--text-secondary)` on a LinkedIn job
   badge) — the first was already correct (fixed dark bg + fixed light text, matching the pre-existing
   design), the second needed its text color pinned to a fixed `#cbd5e1` since `--text-secondary`
   renders as *dark* text in light theme against this badge's now-always-dark `#334155` background.
5. Ran a second, broader grep for the same misuse in *ternary* form (`cond ? 'x' : 'var(--border-
   primary)'`), which the first grep's exact-string match couldn't see, and found three more:
   LinkedIn's "2nd Degree" connection badge, LinkedIn's received-message chat bubble, and Movie
   Ticket's held-by-someone-else seat tile (this last one used `var(--text-muted)` as a background
   fill, not `--border-primary`) — reverted all three to their original fixed hex values.
6. Re-ran `npx vitest run` (304/304 passed) and `npm run build` (entry chunk 260.77 kB, unchanged
   from before this pass) to confirm no regression.

### 6. Preventative Measures
1. A bulk hex→token sed keyed on the literal string is blind to the same token appearing inside a
   ternary or template-literal expression. After any bulk conversion, always run a second pass
   grepping for the token itself (`var(--border-primary)`, etc.) rather than the original hex, to
   catch every place it landed — including ones the first pass's string-matching missed.
2. A CSS custom property's *name* documents its intended role (`--border-primary` implies "borders"),
   and reusing it for an unrelated role (a solid background fill) produces contrast bugs invisible in
   whichever theme happened to be active while eyeballing the diff — always check both themes'
   resolved values (see the token table in this repo's session context / `theme.css`) before trusting
   a token substitution, not just one.
3. Before converting any color in a page with a physical/illustrative UI section (vending machines,
   coffee machines, hardware panels), grep for the richer illustration-only palette this repo uses for
   such content (see Diagnostic Commands) — its presence is a strong signal that colors in that
   section carry representational meaning and must stay theme-invariant, not adaptive.

## RCA-038: Restaurant's and Traffic Signal's Class Diagrams/Design Details Described Fictional Domains, and Two Source Comments Cited the Wrong RCA Number for a Real Fix

### 1. Overview & Severity
**Severity: Medium.** Continuing the class-diagram/design-details fabrication audit RCA-036 started
for LinkedIn, a scripted class-existence sweep across all 45 modules' `diagrams/*.js` files (grep
every `name: '...'` against the module's real backend source) flagged six modules; three were script
false positives (a `record` declaration the grep pattern didn't match, and a nested enum
legitimately flattened into its own diagram box), but two were real: **restaurant**'s diagram and
design-details described a fictional `Menu`/`Table`/`Reservation`/`Chef`/`Waiter` system with a
Singleton `RestaurantService`, and **traffic-signal**'s described a fictional
`TrafficController`/`Road`/`TrafficSignal` system with an enum-only `SignalState` and Observer
marked `used: false` even though Observer is real and fully wired. Separately, while reading
`com.lld.trafficsignal`'s real source to write its replacement, two source-code javadoc comments
were found citing `(RCA-017)` for a thread-pool-leak fix that RCA-017's actual entry in this file
has nothing to do with (it documents an unrelated Digital Wallet ordering bug) — a documentation
citation error unrelated to the fabrication audit but discovered by it.

### 2. Symptoms & Error Logs
No test failure for either finding — `designDataCoverage.test.js` checks structure, not truthfulness,
exactly as RCA-036 already established. The class-existence sweep's raw output:
```
=== restaurant -> restaurant : MISSING: Chef Menu Restaurant Waiter
=== traffic-signal -> trafficsignal : MISSING: SignalController Timer
```
(`hotel`, `social-network`, `snakeladders`, `uber` also flagged initially; `snakeladders`/`uber` were
script false positives — the grep pattern didn't match `record` declarations — and `social-network`'s
`FriendRequestStatus` is a legitimate flattening of `FriendRequest`'s real nested `enum Status` into
its own diagram box, matching the same values. `hotel`'s `BookingStatus` — four values, no methods —
turned out to be a stale pre-refactor name for the real `ReservationStatus`, which now has six values
and a declared transition table; `hotel` is deferred to a follow-up pass since fixing it properly
means documenting hotel's real `TariffStrategy`/`CancellationRefundStrategy` layers that the current
diagram doesn't mention at all, a larger job than this pass's scope.)

The RCA-017 citation mismatch had no symptom either — it is two doc comments, never executed, never
tested — found only by manually reading the file the citation was in.

### 3. Root Cause
Same root cause as RCA-036: **restaurant** and **traffic-signal**'s diagram/design-details content
was written independently of (and never checked against) the real `com.lld.restaurant`/
`com.lld.trafficsignal` source. Concretely:
- **restaurant**: the real module has no `Menu` aggregate (menu items are a flat
  `ConcurrentMap<String, MenuItem>` keyed by id, each tagged with a `MenuCategory` enum), no
  `Reservation` feature at all, and no per-item kitchen tracking (`KitchenService` transitions a
  whole `Order` through `OrderStatus`, not individual `OrderItem`s). The one accurate part of the old
  design file was its `Strategy` pattern entry for `BillingStrategy`/`BillingStrategyFactory.forTime()`
  — which is real — the same "partially accurate file" trap RCA-036's Preventative Measures warned
  about.
- **traffic-signal**: the real module has no `Road` concept (a `TrafficLight` sits directly on an
  `Intersection`) and models phase transitions with real `SignalState` classes
  (`RedState`/`YellowState`/`GreenState`, each a singleton whose `next()` supplies the one legal
  successor) rather than an enum with a `nextState()` method. The old design file's `Observer` entry
  was marked `used: false` with speculative language ("could act as observers") despite
  `SignalChangeNotifier`/`SignalObserver`/`InAppSignalObserver`/`LoggingSignalObserver` being real,
  fully-wired classes that fire on every phase change — the opposite kind of error from a fabricated
  positive: a real, working feature was described as hypothetical.
- **RCA-017 citation**: `Intersection.java` and `ScheduledExecutorSignalTicker.java` both javadoc a
  real historical bug (an unshut-down `ScheduledExecutorService` spawned per intersection and per
  emergency-override call) and cite `(RCA-017)` for it. This repo's actual RCA-017 entry is titled
  "Digital Wallet's Repository Returned Wallets in Unspecified ConcurrentHashMap Iteration Order" —
  an unrelated module and an unrelated bug class. The thread-pool-leak fix itself is real and already
  shipped (the current `ScheduledExecutorSignalTicker` is a single shared, explicitly-`shutdown()`'d
  instance, not a per-call throwaway) — only the RCA number attached to it in the comments was wrong,
  most plausibly a copy-paste of a nearby number at the time the comment was written, never caught
  because nothing executes or tests a javadoc citation.

### 4. Diagnostic Commands
```bash
# The class-existence sweep this RCA's findings came from (also see RCA-036 §4):
for diagfile in frontend/src/data/diagrams/*.js; do
  # ... map diagram filename -> backend package, then for each `name: '...'`:
  grep -rq "class $cls\b\|interface $cls\b\|enum $cls\b\|record $cls\b\|record $cls(" \
    "backend/src/main/java/com/lld/$pkg/" || echo "NOT FOUND: $cls"
done
# Note the pattern MUST include `record $cls\b` — Java records (Snake, Ladder, FareEstimate, etc.)
# don't match a `class|interface|enum` grep and produce false positives otherwise.

# Confirm an RCA citation in a source comment actually refers to what the comment claims:
grep -n "RCA-017" backend/src/main/java/com/lld/trafficsignal/**/*.java   # find the citing comments
grep -n "^## RCA-017" RCA.md                                              # read what that number is actually about
```

### 5. Step-by-Step Resolution
1. Read every real class in `com.lld.restaurant` (`RestaurantService`, `RestaurantRepository`,
   `TableAllocationService`, `KitchenService`, all nine model/enum classes, the `BillingStrategy`
   family) before writing a replacement; rewrote `diagrams/restaurant.js` and `design/restaurant.js`
   from scratch, keeping only the already-accurate `BillingStrategy` Strategy-pattern description.
2. Read every real class in `com.lld.trafficsignal` (`TrafficSignalService`, `TrafficRepository`,
   `Intersection`, `TrafficLight`, the `SignalState` hierarchy, `SignalTicker` and its two
   implementations, the `SignalObserver`/`SignalChangeNotifier` pair) before writing a replacement;
   rewrote `diagrams/traffic-signal.js` and `design/traffic-signal.js` from scratch.
3. While reading `Intersection.java`'s javadoc, noticed the `(RCA-017)` citation and checked it
   against this file — confirmed the mismatch, then corrected both source citations
   (`Intersection.java`, `ScheduledExecutorSignalTicker.java`) to `(RCA-038)`, this entry, so the
   citation now resolves to an entry that actually describes the leak.
4. Deferred `hotel`'s `BookingStatus`→`ReservationStatus` staleness to a follow-up pass — fixing it
   properly means also documenting hotel's `TariffStrategy`/`CancellationRefundStrategy` layers the
   current diagram omits entirely, which is a larger job than a one-enum rename.
5. Ran the frontend suite (`npx vitest run`) and `npm run build` to confirm both rewritten pairs of
   files are structurally valid — as RCA-036 notes, this proves the files parse and register
   correctly, not that they're accurate; that assurance comes only from step 1/2's source reading.

### 6. Preventative Measures
1. Same as RCA-036 #1–#3: `designDataCoverage.test.js` checks structure, not truthfulness; a
   class-existence-only sweep (this RCA's diagnostic) is cheap and mechanical but still requires a
   `record $cls\b` alternation or it false-positives on every Java record in the codebase — checked
   here, worth keeping in mind for any future re-run of the sweep on the remaining ~41 modules.
2. A design file being *marked* `used: false` for a pattern is not proof the pattern is actually
   absent from the real code — traffic-signal's Observer entry shows the fabrication failure mode can
   run in either direction (claiming a fake pattern is used, or claiming a real one is not). Verify
   negative claims against source with the same rigor as positive ones.
3. An RCA citation embedded in a source comment is never checked by any test or build step — it can
   silently point at the wrong entry (or, if a number is ever reused, at someone else's incident)
   indefinitely. There is no cheap automated guard against this today; the only defense demonstrated
   here is a human (or agent) actually cross-referencing a cited number against this file while
   reading the surrounding code for an unrelated reason.

## RCA-039: Hotel's Class Diagram and Design Details Documented a Pre-Refactor Version of the Module

### 1. Overview & Severity
**Severity: Low-Medium.** The class-existence sweep from RCA-038 flagged `hotel`'s diagram
(`BookingStatus` — 4 values, no such class in `com.lld.hotel`) as the last unresolved item from that
pass, deferred pending a closer look. Reading the real source confirmed it: `hotel`'s diagram and
design-details predate a real refactor and describe a `RoomStatus` with `BOOKED`/`OCCUPIED` as
room-wide flags, a 4-value `BookingStatus`, and a single lock field directly on
`HotelService`/`HotelRepository` — none of which exist anymore — while omitting the real
`RoomBookingService`, `TariffStrategy` family, and `CancellationRefundStrategy` family entirely. The
old design file's own "Dynamic Pricing" extensibility idea proposed adding a `PricingStrategy`
interface — which, by the time this was read, had already shipped as `TariffStrategy`.

### 2. Symptoms & Error Logs
No test failure — same as RCA-036/RCA-038, `designDataCoverage.test.js` checks structure, not
truthfulness. The class-existence sweep's only hit for this module:
```
=== hotel -> hotel : MISSING: BookingStatus
```
`Booking`, `Hotel`, `Room`, `RoomType` all did resolve to real classes, which is why this one read as
a narrower "stale enum name" issue rather than the wholesale fictional-domain fabrication RCA-036/038
found elsewhere — the true gap only became visible on reading the full real source, not from the
sweep alone.

### 3. Root Cause
The diagram/design content was written against an earlier version of `com.lld.hotel` and never
updated when the module was refactored to add per-date-range availability, `RoomBookingService`, and
the two Strategy families. `ReservationStatus`'s own javadoc documents the motivating bug directly:
*"The previous model had four statuses (CONFIRMED/CHECKED_IN/CHECKED_OUT/CANCELLED) with each
service method deciding for itself which source states it would accept — e.g. cancel() rejected
CHECKED_OUT and CANCELLED by name but silently allowed cancelling a CHECKED_IN guest out of a room
they were standing in."* The diagram/design files kept describing that earlier model verbatim
(including the exact four old status names) after the real enum grew to six values with a declared
transition table, and `RoomStatus` dropped `BOOKED`/`OCCUPIED` entirely once availability became a
per-date-range check via `Booking.overlaps()` rather than a room-wide flag.

Separately, `HotelService`'s own javadoc notes *"the interactive simulation sandbox (/sim/*), the
8-step frontend walkthrough ... are not yet wired up"* — unlike `restaurant`/`traffic-signal`/most of
the reference-bar modules, `hotel` has no `/sim/*` engine at all yet. That is a module-maturity gap
(CLAUDE.md's "module maturity is uneven"), not a fabrication, and is out of scope for this pass; it
would need the `/simulation` skill's full treatment, not a diagram/design correction.

### 4. Diagnostic Commands
```bash
# Same class-existence sweep as RCA-036/038 (see those entries' §4)
grep -oP "name: '\K[^']+" frontend/src/data/diagrams/hotel.js | while read -r cls; do
  grep -rq "class $cls\b\|interface $cls\b\|enum $cls\b\|record $cls\b" backend/src/main/java/com/lld/hotel/ \
    || echo "NOT FOUND: $cls"
done

# A name that DOES resolve (Booking, Room) is not proof its fields/enum values are current —
# diff the enum's real values against what the diagram lists:
grep -A8 "enum ReservationStatus" backend/src/main/java/com/lld/hotel/model/ReservationStatus.java
grep -A8 "name: 'BookingStatus'" frontend/src/data/diagrams/hotel.js   # (the stale name, pre-fix)
```

### 5. Step-by-Step Resolution
1. Read every real class in `com.lld.hotel` (`HotelService`, `RoomBookingService`,
   `HotelRepository`, `Hotel`/`Room`/`Booking` and their enums, both Strategy families) before
   writing a replacement.
2. Rewrote `diagrams/hotel.js` and `design/hotel.js` from scratch: `RoomStatus` now shows only
   `AVAILABLE`/`MAINTENANCE`; `ReservationStatus` (not `BookingStatus`) shows all six real values;
   `RoomBookingService`, `TariffStrategy`/`StandardTariffStrategy`/`WeekendTariffStrategy`/
   `TariffStrategyFactory`, and `CancellationRefundStrategy`/`FullRefundStrategy`/
   `PartialRefundStrategy`/`NoRefundStrategy`/`CancellationRefundStrategyFactory`/`RefundResult` are
   now all documented; the "Dynamic Pricing" extensibility idea was replaced since the pricing
   strategy it proposed already exists.
3. While rewriting, found and fixed one real inaccuracy in the already-existing
   `sequences/hotel.js`: it showed `TariffStrategyFactory` resolving by `room.getType()` via a
   `getTariffStrategy(...)` call; the real method is `resolve(checkIn, checkOut)`, keyed on whether
   the stay touches a Friday/Saturday night, not on room type. Corrected both the method name and
   the resolution basis shown in the sequence steps.
4. Left `hotel`'s missing `/sim/*` engine and simulation tab untouched — a real gap, but a
   module-maturity one for a future `/upgrade-lld` or `/simulation` pass, not a documentation
   fabrication this pass's diagnostic (or scope) covers.
5. Ran the frontend suite (`npx vitest run`, 304/304) and `npm run build` (entry chunk unchanged at
   260.77 kB) to confirm the rewritten files are structurally valid.

### 6. Preventative Measures
1. A class name resolving to a real class (as `Booking`/`Room`/`Hotel` did here) is not proof the
   *rest* of that class's diagram entry — its fields, its enum values, its associated Strategy
   layers — is current. The class-existence sweep is a floor, not a ceiling; a module that clears it
   can still describe a stale pre-refactor version of itself, as this one did.
2. When a refactor's own javadoc explicitly narrates "the previous model had N statuses and this bug
   class" (as `ReservationStatus`'s does here), that comment is a direct, load-bearing signal that
   any design documentation predating the refactor needs re-verification — it is effectively the
   author already having written the diff summary for whoever checks the diagrams next.
3. An "extensibility" section proposing a pattern to add in the future is itself a signal worth
   checking against real source before trusting the rest of the file — if the proposed pattern
   already exists (as `TariffStrategy` did here), the design content is provably stale, not just
   possibly so.

## RCA-040: Chess Was a Fully Standalone Page With an Unscoped `body` Override, the Same Architectural Bug Issue #53 Fixed for Snake & Ladders and Minesweeper

### 1. Overview & Severity
**Severity: Low.** `ChessPage.jsx` rendered its own document shell — a `<style>` tag injecting a
global `* { margin: 0 }` reset and an unscoped `body { background: #1a1a2e; color: #e0e0e0 }` rule,
its own `<header>`/back-link/`<nav>` tab bar, and manually mounted `ClassDiagram`/`SequenceDiagram`/
`DesignDetails` for the diagram/sequence/design tabs — instead of the shared `LldPage` shell every
other module uses. This is architecturally identical to the bug issue #53 fixed for Snake & Ladders
and Minesweeper this session: an unscoped `body` rule stays in effect for as long as the component
is mounted, painting the whole document (not just this page's content) regardless of which theme —
light or dark — the site is set to, and a component-owned tab bar duplicates `LldPage`'s
breadcrumb/header/tabs instead of composing with it.

### 2. Symptoms & Error Logs
No test failure — `routing.test.js` only checks that every route has a file and every file is
routed, not which shell a page renders inside; `designDataCoverage.test.js` only checks the
diagram/design *data*, not which component renders it. Visually: navigating to `/chess` painted the
whole browser tab (not just the page content) with `#1a1a2e` regardless of the site's light/dark
theme setting, and the page had its own narrower fixed-width layout and tab styling instead of the
site-wide 1200px `LldPage` shell.

### 3. Root Cause
Same root cause as issue #53: this page predates (or was never migrated to) the `LldPage` shell
convention documented in `CLAUDE.md` ("`LldPage` is the shared shell... a page that also renders
`<ClassDiagram>` for those tabs is writing dead code"). It manually re-implemented the header, back
link, tab bar, and diagram/sequence/design tab rendering that `LldPage` already provides, and its
`<style>` block reset `body` globally rather than scoping every rule to the component's own markup.

### 4. Diagnostic Commands
```bash
# Find any lld page still injecting an unscoped body/*-selector rule instead of using LldPage:
grep -rl "^body\s*{" frontend/src/lld/*/*Page.jsx
grep -rL "LldPage" frontend/src/lld/*/*Page.jsx | xargs grep -l "ClassDiagram\|SequenceDiagram\|DesignDetails"
```

### 5. Step-by-Step Resolution
1. Migrated `ChessPage.jsx` to the `LldPage` shell, following the exact pattern already applied to
   `SnakeLaddersPage.jsx`/`MinesweeperPage.jsx` this session: `tabs={[{ id: 'game', label: '🎮 Game'
   }, 'simulation', 'diagram', 'sequence', 'design']}`, with `<style>` now scoped to only the
   component-specific classes (`.setup`, `.chess-board`, `.game-status`, `.scene`, `.popup`, etc.) —
   the `*`/`body`/`.app`/`header`/`nav`/`main` page-chrome rules were removed entirely since
   `LldPage`'s own shell and `LldPage.css` already supply the equivalent card/header/tab-bar look.
2. Left every component-specific hardcoded color as-is — this is a structural shell migration, not
   a theme-adaptive-color pass (that is a separate, already-partially-completed effort tracked
   elsewhere in this session's work); mixing the two would make the diff harder to review for either
   concern.
3. Ran the frontend suite (`npx vitest run`, 304/304) and `npm run build` (entry chunk unchanged at
   260.77 kB) to confirm the migration didn't break anything structurally.

### 6. Preventative Measures
1. Same preventative measure as issue #53: a repo-wide grep for `^body\s*{` inside `frontend/src/
   lld/**/*Page.jsx` finds any remaining standalone pages before a user has to notice the wrong
   background color live. This is the second and (per that grep) now the last such module found this
   session — worth an occasional sweep after future `/new-lld` additions, since a copy-pasted
   pre-`LldPage`-era page is an easy way for this pattern to resurface.

## RCA-041: Auditing the Remaining 15 Theme-Color-Flagged Modules Found Only One Real Instance — the Rest Were Illustrations, Semantic Status Colors, or Already-Correct Fallback Syntax

### 1. Overview & Severity
**Severity: Low.** RCA-037's color-conversion pass covered 5 modules (airline, library, linkedin,
movieticket, coffeemachine); a prior broader audit had also flagged 15 more modules as unaudited for
the same "hardcoded regardless of theme" issue: hotel, stackoverflow, splitwise, parking,
shoppingcart, lru-cache, ludo, uber, zomato, traffic-signal, logging-framework, auction,
digitalwallet, elevator, h2o. Auditing all 15 against the same dark-literal hex set found only
**one** real fix needed (zomato's Telemetry HUD block, described below) — every other hit was either
a deliberate illustration (uber's night-time city map, lru-cache's memory-rack visualization,
zomato's own delivery-scene SVG), a semantic status/severity color that must stay fixed regardless
of theme (logging-framework's TRACE/DEBUG/INFO/WARN/ERROR/FATAL color map), text sitting on an
already-fixed-dark `rgba(...)` overlay (splitwise's simulation card, parking's glassmorphism HUD), or
9 of the 15 modules (hotel, stackoverflow, shoppingcart, ludo, auction, digitalwallet, elevator, h2o,
traffic-signal) having zero hits on the dark-literal hex set at all — they were already built
theme-adaptive from the start.

### 2. Symptoms & Error Logs
No visible bug for 14 of the 15 modules — the flagged hex hits were either not page chrome at all, or
(for zomato) were already resolving correctly at runtime since a defined CSS variable always wins
over its own fallback. The only symptom that existed was latent, not observed: `var(--token, #hex)`
syntax with a redundant fallback is harmless while the token stays defined in `theme.css`, but the
repo-wide convention established in RCA-037 (`var(token, #hex)` → `var(token)`) exists so no page
carries a fallback that silently masks a future accidental token removal.

### 3. Root Cause
The original broader grep that flagged these 15 modules matched on hex-literal *presence*, not on
whether that literal was acting as always-dark page chrome — the same distinction RCA-037 had to
learn the hard way for coffeemachine/vendingmachine. Applied more carefully here:
- **uber**'s `.uber-flow-scene`/`.uber-road` (`#0f172a`/`#1e293b`/`#334155`/`#64748b`) is an "Enhanced
  City Map Graphic Scene" — a night-sky gradient and asphalt-colored road illustration, confirmed by
  its own comment.
- **lru-cache**'s `.sim-container`/`.sim-slot`/`.sim-packet` (`#0b1329`/`#1e293b`/`#334155`/
  `#94a3b8`/`#64748b`) is a "Server Memory Slots Grid" / "MEMORY RACK SLOTS" hardware visualization,
  confirmed by its own UI labels.
- **zomato**'s SVG "2D Graphic City Scene" (`#0f172a`/`#1e293b`/`#94a3b8`/`#64748b`/`#334155` used as
  SVG `fill`/`stroke` attributes) is a "Night Sky & Background" delivery-route illustration.
- **logging-framework**'s `LEVEL_COLORS.DEBUG: '#64748b'` is one entry in a
  TRACE/DEBUG/INFO/WARN/ERROR/FATAL severity color map — the same category as a status badge color,
  which RCA-037 already established should stay fixed regardless of theme.
- **splitwise**'s `.sw-sim-card` and **parking**'s glassmorphism HUD both set their own container
  background to a fixed `rgba(30,41,59,0.9)` / `rgba(15,23,42,0.85)` overlay — RCA-037's second
  safety check (never convert text nested inside an already-fixed-dark `rgba(...)` container) applies
  directly; the `#94a3b8`/`#64748b` text inside them is correctly legible against that fixed
  background in both themes.
- **zomato**'s Telemetry HUD block (`Order ID`/`Order Status`/`Assigned Agent`/etc. tiles) was the one
  real, if minor, finding: every value was already `var(--bg-card, #1e293b)` / `var(--border-primary,
  #334155)` / `var(--text-muted, #94a3b8)` — correct and already theme-adaptive at runtime, just
  carrying the same redundant hex fallback RCA-037 established stripping elsewhere in the portfolio.

### 4. Diagnostic Commands
```bash
# Same dark-literal sweep as RCA-037, now run across the remaining 15 flagged modules:
grep -c "#1e293b\|#0f172a\|#334155\|#94a3b8\|#64748b\|#f8fafc\|#f9fafb" frontend/src/lld/<module>/<Module>Page.jsx

# For any module with hits, before touching anything: is this inside a genuine illustration
# (a UI label like "MEMORY RACK SLOTS" or "City Map Graphic Scene" nearby is the tell), a semantic
# status/severity color map, or text nested inside an already rgba(...)-fixed-dark container?
# Only a `var(--token, #hex)` occurrence with none of the above is a real fallback-stripping case.
```

### 5. Step-by-Step Resolution
1. Ran the dark-literal grep across all 15 modules; 9 had zero hits (already fully theme-adaptive).
2. Individually read the surrounding context for every hit in the remaining 6 modules (splitwise,
   parking, lru-cache, uber, zomato, logging-framework) before touching anything, per the illustration
   /semantic-color/fixed-overlay checks established in RCA-037.
3. Stripped the redundant `, #hex` fallback from zomato's Telemetry HUD block only — the sole real
   finding; left the other 5 modules (and the rest of zomato, including its own SVG scene)
   byte-for-byte unchanged.
4. Ran the frontend suite (`npx vitest run`, 304/304) and `npm run build` (entry chunk unchanged at
   260.77 kB) to confirm no regression.

### 6. Preventative Measures
1. Same as RCA-037 #3: before converting any hex literal, check for a UI label or code comment naming
   what it renders ("MEMORY RACK SLOTS", "Enhanced City Map Graphic Scene", "Night Sky & Background")
   — this repo's simulation tabs regularly illustrate a physical scene, and the label is usually
   present precisely because the author wanted the metaphor legible.
2. A module having zero hits on a known dark-literal set is not the same claim as "this module has no
   theme bugs" — it only means this module isn't hardcoded to *this specific* palette. It is,
   however, reasonably strong evidence for a module built after the theming convention existed, which
   was true for all 9 zero-hit modules here.
3. Auditing a flagged list before touching any of it can shrink the real scope dramatically — of 15
   modules originally flagged, only one needed an actual change, and that change was a one-line-per-
   occurrence cosmetic cleanup, not a contrast bug. Don't assume a flagged list's size predicts the
   size of the fix.

## RCA-042: Four Modules' Design-Details Entities Had No `fields`/`methods`, So Their Entities Tab Rendered an Empty Accordion on Expand

### 1. Overview & Severity
**Severity: Medium.** User-reported: expanding an entity on Snake & Ladders' Design Details →
Entities tab showed no attributes or methods. `EntitiesTab.jsx` renders an entity's `fields`
(`{name, type, description}`) and `methods` (`{name, returns, description}`) arrays; an entity
object carrying only `{name, description}` has nothing to render once expanded — the exact same
root cause already fixed for `tictactoe.js` earlier this session, but never swept across the rest
of the portfolio. A file-by-file scan of every `design/*.js` found three more modules with the same
gap: **lru-cache** (all 8 entities had no `fields`/`methods` at all), **inventory** (3 of 7:
`StockAlertObserver`, `ReorderStrategy`, `StockAlert`), and **social-network** (1 of 7:
`FeedObserver`).

### 2. Symptoms & Error Logs
No test failure — `designDataCoverage.test.js` checks that every module id resolves to *some*
design data and that there are no duplicate barrel keys; it does not inspect whether an individual
entity object carries `fields`/`methods`. Visually: clicking any affected entity to expand it shows
an empty section where the attributes/methods table should be. Reported by the user directly for
Snake & Ladders; the sweep below found the same shape elsewhere before anyone else hit it.

### 3. Root Cause
Same as the earlier `tictactoe.js` fix: these entities were written with only a `name` and a prose
`description`, never filled in with the structured `fields`/`methods` arrays `EntitiesTab.jsx`
actually renders. `lru-cache.js` was the worst case — literally every one of its 8 entities lacked
both arrays, meaning the entire Entities tab for that module rendered empty regardless of which
entity a visitor expanded. This is a different failure mode from RCA-002/RCA-036/RCA-038's
duplicate-key or fabricated-content bugs: the prose descriptions here are accurate, just structurally
incomplete for what the UI component expects.

### 4. Diagnostic Commands
```bash
# A string-literal-aware scan of every design/*.js file's `entities` array, flagging any entity
# object with neither a `fields` nor a `methods` key (naive regex/bracket-counting breaks on type
# strings like 'int[]' or 'Move[]' that contain literal [ ] characters inside a string literal —
# this script masks bracket/brace characters found inside quotes/comments to a neutral char first,
# preserving string length so positions still map 1:1 onto the real file for extraction):
node /tmp/scan_entities3.mjs   # see this RCA's step 5 for the script's approach if recreating it

# Cross-check any real finding against a KNOWN, already-fixed module before assuming it's a bug —
# an entity summarizing an exception hierarchy or a whole strategy family in prose only (no fields/
# methods) is an established, intentional convention here (see TicTacToeException hierarchy,
# LruCacheException hierarchy, SnakeLaddersException hierarchy — none of these are "one class").
```

### 5. Step-by-Step Resolution
1. Wrote a string-literal-aware Node script scanning every `design/*.js` file's `entities` array
   (naive regex/bracket-counting misfires on type strings containing literal `[`/`]`, e.g. `'int[]'`
   — the script masks bracket characters found inside quotes to a neutral character first while
   preserving string length, so the masked positions still map 1:1 onto the real file).
2. First pass flagged `car-rental.js`/`course-registration.js` with many false positives — traced to
   the script matching the wrong `entities:` occurrence or breaking on escaped quotes; fixed the
   masking to also handle backslash-escaped characters inside strings, which eliminated all of them.
3. Confirmed the four genuine findings (`snakeladders.js` — the user's original report — plus
   `lru-cache.js`, `inventory.js`, `social-network.js`) by reading each affected class's real backend
   source (`Game`/`Player`/`DiceRoller`/`GameRepository`/`GameState` for snakeladders;
   `LruCache`/`Node`/`EvictionPolicy` and its three implementations/`LruCacheService` for lru-cache;
   `StockAlertObserver`/`ReorderStrategy`/`StockAlert` for inventory; `FeedObserver` for
   social-network) before writing any `fields`/`methods` content.
4. Also added two entities `snakeladders.js`'s array was missing entirely — `SnakeLaddersService`
   and `GameRepository` — since `tictactoe.js`'s already-fixed entities array includes its
   equivalent service/repository pair and the same completeness bar should apply here.
5. Left every `*Exception hierarchy` summary entity (in `tictactoe.js`, `lru-cache.js`,
   `snakeladders.js`) without `fields`/`methods`, matching the convention `tictactoe.js`'s earlier
   fix already established: an entity describing a whole exception family in prose, not one class,
   correctly has nothing structured to render.
6. Ran the frontend suite (`npx vitest run`, 304/304) and `npm run build` (entry chunk unchanged at
   260.77 kB) to confirm the added content is structurally valid.

### 6. Preventative Measures
1. `designDataCoverage.test.js` verifies an id resolves to design data and that there are no
   duplicate barrel keys — it does not, and structurally cannot easily, verify that every entity
   object carries the `fields`/`methods` shape `EntitiesTab.jsx` needs to render something on
   expand. A schema-level test (every `entities[]` item either has both `fields` and `methods` keys,
   or is an allowlisted prose-only summary type) would have caught all three of these before a user
   did.
2. This is the second time in one session a `tictactoe.js`-shaped fix (RCA established the pattern,
   then found the same gap elsewhere only because a user or a follow-up sweep asked) was needed —
   once a repo establishes a required shape for one module via a real bug fix, sweep the same shape
   requirement across every other module immediately rather than waiting for another individual
   report per module.

## RCA-043: Hotel's "Simulation" Tab Mutated Real Production Data, and Its Controller Silently Coerced Every Domain Failure to HTTP 400

### 1. Overview & Severity
**Severity: Medium-High.** Closing the module-maturity gap RCA-039 flagged (hotel had no
`/sim/*` engine, unlike every other reference-bar module) surfaced two real, independent bugs while
building it: (1) hotel's existing frontend "Simulation" tab was never actually isolated — it called
the real `bookRoom`/`checkInBooking`/`checkOutBooking` production endpoints directly, so every
visitor who clicked through the demo genuinely booked, checked in, and checked out Room R3 against
live hotel data; (2) `HotelController` wrapped every endpoint in a `try/catch (Exception e)` that
unconditionally returned `ResponseEntity.badRequest()` (HTTP 400), completely bypassing the
already-correct `HotelException` hierarchy's per-exception `@ResponseStatus` values and the shared
`GlobalExceptionHandler` — so a 404-worthy `RoomNotFoundException` or a 409-worthy
`RoomUnavailableException` both silently came back as 400.

### 2. Symptoms & Error Logs
No test caught either bug: no existing test asserted an HTTP status code for any hotel endpoint
(`HotelServiceTest`/`HotelConcurrencyTest` both call `HotelService` directly, never through
`HotelController`), and `HotelPage.jsx`'s "Simulation" tab visually looked identical whether it was
touching real or sandboxed data — the only tell was `HotelService`'s own javadoc: *"the interactive
simulation sandbox (/sim/*)... are not yet wired up"*, and reading `AnimatedFlow`'s `doBook`/
`doCheckIn`/`doCheckOut` handlers to see they called the plain (non-`sim`-prefixed) `api.js`
functions.

### 3. Root Cause
- **Fake simulation isolation**: hotel never had a `/sim/*` engine to begin with, so whoever built
  the frontend "Simulation" tab wired its guided walkthrough to the only endpoints that existed —
  the real ones. This is the exact isolation guarantee CLAUDE.md's "Modules with an interactive UI
  simulation expose an isolated `/sim/*` endpoint set backed by a separate sandbox instance"
  convention exists to prevent, just never implemented for this module.
- **Controller-level exception coercion**: `HotelController` was written before (or without
  adopting) this repo's shared exception contract — every method individually caught `Exception`
  and hand-built an `ErrorResponse.of(e)` at a hardcoded 400, rather than letting the exception
  propagate to `GlobalExceptionHandler`, which already reads each exception's `@ResponseStatus` via
  `AnnotationUtils`. The concrete exceptions were already correctly annotated
  (`RoomNotFoundException`/`HotelNotFoundException`/`BookingNotFoundException` → 404,
  `RoomUnavailableException`/`InvalidReservationTransitionException` → 409,
  `InvalidDateRangeException` → 400) and `HotelException` was already in
  `DomainExceptionContractTest`'s allowlist — the annotations were simply never given the chance to
  take effect.

### 4. Diagnostic Commands
```bash
# Find a module's simulation UI calling non-sim-prefixed (i.e. real/production) API functions:
grep -n "await book\|await checkIn\|await checkOut\|await cancel" frontend/src/lld/<module>/<Module>Page.jsx
# — a match inside a component named AnimatedFlow/SimulationTab/*Sim* is the tell.

# Find a controller whose own try/catch defeats an otherwise-correct exception hierarchy:
grep -n "catch (Exception" backend/src/main/java/com/lld/<module>/controller/*.java
# then cross-check: are the module's own exceptions already correctly @ResponseStatus-annotated?
grep -n "@ResponseStatus" backend/src/main/java/com/lld/<module>/exception/*.java
```

### 5. Step-by-Step Resolution
1. Added `com.lld.hotel.model.SimEvent` (majority-convention shape, matching 23 other modules).
2. Added a sim sandbox to `HotelService`: a second `HotelRepository` instance and a second
   `RoomBookingService` instance constructed against fresh `TariffStrategyFactory`/
   `CancellationRefundStrategyFactory` instances (reusing the real classes, not a parallel copy of
   their locking/pricing/refund logic) — the same shape as restaurant's
   `simTableAllocationService`/`simKitchenService`. Added `simReset`/`simState`/`simBook`/
   `simCheckIn`/`simCheckOut`/`simCancel`/`simEvents`, plus `simRace`, which runs N threads racing to
   book the same room for the same date range via a `CountDownLatch`-released `ExecutorService`,
   proving `RoomBookingService`'s per-room lock lets exactly one win rather than asserting it in
   prose (mirrors restaurant's `simRace`).
3. Added `/api/hotel/sim/*` endpoints to `HotelController`, and, while rewriting that file anyway,
   removed every `try/catch (Exception e)` block — every endpoint now lets a thrown
   `HotelException` subtype propagate to `GlobalExceptionHandler`, which maps it to its real
   `@ResponseStatus`.
4. Migrated `HotelPage.jsx` to the shared `LldPage` shell (it was a fully standalone page — own
   header/back-link/nav, manually mounted `ClassDiagram`/`SequenceDiagram`/`DesignDetails` — the
   same bug shape issue #53 and RCA-040 already fixed for other modules) and replaced `AnimatedFlow`
   with a `SimulationTab` driving the new isolated `/sim/*` endpoints via an 8-step guided
   walkthrough: reset → book a weekend-inclusive stay (exercising `WeekendTariffStrategy`) → a
   5-guest concurrency race on a second room → check-in → check-out → book a second, non-weekend
   stay (exercising `StandardTariffStrategy`) → cancel it (exercising `CancellationRefundStrategy`)
   → final snapshot.
5. Added `HotelSimTest` (7 cases) covering `simReset`/`simBook`/the check-in/check-out lifecycle/
   `simCancel`'s refund resolution/`simRace`'s exactly-one-winner guarantee/its guest-count
   clamping. Ran the full `com.lld.hotel.**` suite (19/19 passing, including the pre-existing
   `HotelServiceTest`/`HotelConcurrencyTest`), `npx vitest run` (304/304), and `npm run build`
   (entry chunk unchanged at 260.78 kB).

### 6. Preventative Measures
1. A module's own doc comment stating a feature "is not yet wired up" is a direct, load-bearing
   signal — the same lesson RCA-039 drew from `ReservationStatus`'s refactor-narrating javadoc, now
   confirmed for a missing-feature comment too. Grep every module's service/controller for "not yet"
   or "NOTE:" comments periodically; they tend to describe exactly the gap that needs closing next.
2. A frontend "Simulation" tab calling the same `api.js` functions the live UI calls (rather than
   `sim`-prefixed ones) is invisible by inspection of the running app — it looks and behaves
   identically to a real isolated demo until someone reads the handler code or the data it mutates.
   The diagnostic grep above (non-sim-prefixed calls inside a component named `*Flow`/`*Sim*`) is
   cheap enough to run across every module that claims to have a simulation tab.
3. A controller's own `try/catch (Exception e)` returning a fixed status code silently defeats an
   otherwise fully correct exception hierarchy — `DomainExceptionContractTest`/
   `GlobalExceptionHandlerTest` verify the mapping table itself is correct, but neither test
   exercises real controllers end-to-end for every module, so a controller that never lets an
   exception reach the handler passes both suites while still returning the wrong status code on
   every request. `ErrorContractIntegrationTest`'s MockMvc-based approach is the right template to
   extend per-module if this class of bug needs a systematic guard rather than a per-report fix.

## RCA-044: A Systematic 45-Module Content-Accuracy Sweep Found Five More Modules Whose Design Docs Described an Architecture That Doesn't Exist

### 1. Overview & Severity
**Severity: Medium-High.** Every prior fabrication fix this cycle (RCA-036, -038, -039, -040) was
found opportunistically — while working on something else in that specific module. This time the
same class-name-existence technique that closed out RCA-030/031/034 for sequence diagrams was
generalized into a repeatable script and run against all 45 modules' `diagrams/{module}.js` +
`design/{module}.js` at once, rather than waiting for the next accidental discovery. It found five
more real defects, two of them (**cricinfo**, **music-streaming**) as severe as the original
restaurant/traffic-signal fabrications: entire invented service layers (`MatchService`/
`ScoringService`/`CommentaryService`; `StreamingService`/`RecommendationEngine`/`DownloadManager`)
that contradict those same modules' own — already-accurate — class diagrams, plus behavior
(`addBall()`, `likeSong()`, `shuffle()`, `activate()`) invented directly on plain Lombok models
that carry zero methods in the real source. **concert-ticket** and its own class diagram had the
identical bug (a `BookingService` that doesn't exist, methods invented on `Event`/`Seat`/`Booking`)
independently of cricinfo/music-streaming — three separate authors/passes apparently reached for
the same "put the logic on the model, not the service" generic-LLD-template shape without checking
this repo's actual convention. **coffee** and **social-network** were narrower: one invented
`CoffeeRepository`/DI class in an otherwise-accurate file, and one misnamed a real nested enum.

### 2. Symptoms & Error Logs
No test failure, no user report — `designDataCoverage.test.js` passed the whole time, because it
only proves every id resolves to *some* data and every diagram edge points at a *declared* class;
it has no way to know whether that class or its fields/methods are real. The only way to see the
defect was to read the module's actual `.java` source side by side with its design data — exactly
what the systematic sweep automated.

### 3. Root Cause
- **The check that would have caught this never ran at portfolio scale.** RCA-030/031/034 built
  and used a class-name-existence technique for sequence diagrams across all 45 files; RCA-036/038/
  039/040 applied the equivalent idea to class diagrams/design details, but only for the specific
  module a person happened to already be reading. Nothing had ever run the same check against
  `diagrams/*.js` + `design/*.js` for all 45 modules in one pass.
- **A naive first pass under-catches by design.** Checking only the declared `classes[].name` /
  `entities[].name` arrays against real filenames caught the concert-ticket/cricinfo/music-streaming
  entity lists, but missed fabricated names hiding inside free-text `patterns`/`principles`/
  `oopConcepts`/`extensibility` prose (e.g. cricinfo's `ScoringService` was only ever mentioned in a
  sentence, never given its own `entities[]` row) and, independently, missed **method-level**
  fabrication entirely — concert-ticket's and cricinfo's own class *diagrams* passed the name check
  because `Event`/`Seat`/`Booking`/`Match`/`Innings`/`Ball` are real class names; the fabrication was
  in what methods got attributed to them, not whether the names existed.
- **Cross-module comparisons are legitimate and look identical to a real bug on a naive prose scan.**
  Sentences like *"same idiom as uber's `DriverAssignmentService`"* or *"could add a
  `SeasonalTariffStrategy`"* (an explicit, marked hypothetical in an Extensibility section) name a
  class that is real elsewhere, or deliberately doesn't exist yet — a role-suffix-name scan has to
  cross-check against the *entire* backend's type registry and treat clearly-hypothetical language
  (`could`, `would`, `add a`) differently from an assertion, or it drowns the five real defects in
  ~30 false positives.

### 4. Diagnostic Commands
```bash
# Pass 1 — every entities[]/classes[] name in every module, checked (incl. nested types found by
# scanning file contents, not just filenames) against that module's own real .java source:
node audit.mjs   # see RCA.md history / session transcript for the full script

# Pass 2 — every architectural-role-suffixed identifier (...Service, ...Engine, ...Strategy, etc.)
# anywhere in the file TEXT (catches fabrications hiding in prose, not just entities[]), checked
# against a GLOBAL registry of every real type name across all 45 modules (so a legitimate
# cross-module comparison isn't flagged), with JDK/Spring types and "could add"/"would let"
# hypothetical language excluded:
node audit2.mjs

# Any survivor from both passes needs a manual read: grep the flagged name across
# frontend/src/data/{diagrams,design}/<module>.js for context, then read the real backend
# service/model files it's supposed to describe.
```

### 5. Step-by-Step Resolution
1. **concert-ticket** — full rewrite of both `diagrams/concert-ticket.js` and
   `design/concert-ticket.js` from real source. Replaced the invented `BookingService` (with
   `eventRepo`/`bookingRepo`/`seatLock`/`paymentGateway` fields and a fabricated `ETicket` return
   type) with the real `ConcertTicketService` + `SeatLockManager` + `PaymentProcessor` +
   `CancellationPolicyFactory` split, and stripped invented methods
   (`Event.bookSeats()`/`Seat.book()`/`Booking.confirm()`/`User.bookEvent()`) off models that are
   plain `@Data` POJOs with zero methods in the real source.
2. **cricinfo** — full rewrite of `design/cricinfo.js` only (its `diagrams/cricinfo.js` was already
   accurate and needed no change). Replaced the invented `MatchService`/`ScoringService`/
   `CommentaryService` 3-service split with the real single-facade + Observer architecture
   (`CricinfoService` → `BallRecordingEngine` → `MatchPublisher` → `ScorecardProjectionObserver`/
   `PlayerCareerStatsObserver`/`CommentaryObserver`/`BallEventAuditObserver`), and corrected that
   `Innings`/`Ball`/`Player` carry no methods at all (batting/bowling-average math lives on
   `CareerStats`, not `Player`).
3. **music-streaming** — targeted rewrite of the `entities[]` sections of both files (their
   `designPatterns` sections were already accurate and left untouched) plus the handful of
   `principles`/`oopConcepts`/`extensibility` lines that named `RecommendationStrategy`/
   `SubscriptionPlan-as-interface`, which don't exist. Replaced `StreamingService`/
   `RecommendationEngine`/`DownloadManager`/`SubscriptionManager` with the real
   `MusicStreamingService`/`RecommendationService`/`SubscriptionStrategy` family, and corrected
   every model (`User`/`Song`/`Playlist`/`Subscription`) to its real id-referencing, zero-method
   shape (e.g. `Song.artistId`/`albumId`, not embedded `Artist`/`Album` objects). Added a
   `MusicStreamingService` facade node to the class diagram, which had never shown it at all.
4. **coffee** — targeted fix. Replaced a fabricated `CoffeeRepository` (asserted real,
   constructor-injected, with `getBeverages()`/`getMachine()`/`addOrder()`) — the module has no
   repository package; state lives directly on the `CoffeeMachine` model, constructed with `new`
   inside `CoffeeMachineService` — with the two patterns the module actually centers on and had
   never listed: Decorator (`CoffeeComponent`/`CoffeeDecorator`) and Factory (`CoffeeFactory`).
5. **social-network** — one-line fix. `diagrams/social-network.js` declared a standalone
   `FriendRequestStatus` enum class; the real type is `FriendRequest`'s private nested `Status`
   enum. Renamed to match, following the same bare-name + `stereotype: 'private nested ...'`
   convention `ttl-cache`'s `CacheEntry` already uses for a private nested class.
6. Verified with both audit scripts (all five modules clean; remaining flags are the same
   already-triaged nested-type false positives: `CacheEntry`, `PaymentStatus`,
   `StockMovementType`, `FareEstimate`, `SortTask`, plus each fixed file's own historical fix-note
   comment naming the old fabricated term) and `npx vitest run` (304/304, including
   `designDataCoverage.test.js`'s 291 cases — no dangling diagram edges, no duplicate barrel keys).

### 6. Preventative Measures
1. **The two-pass audit script is now the reusable tool for this class of bug** — run it after any
   future bulk content pass, not just when a report or accidental read surfaces one instance. Pass 1
   (structured `entities[]`/`classes[]` names, nested types included) and Pass 2 (role-suffixed
   identifiers in prose, checked against a *global* cross-module type registry, hypothetical
   language excluded) are complementary — each catches defects the other misses, as concert-ticket's
   fabricated `Booking`-model *methods* (invisible to a class-name check, since `Booking` is a real
   class name) versus cricinfo's `ScoringService` (invisible to a structured check, since it only
   ever appeared in prose) demonstrate.
2. **A module's class diagram and its design details are two independently-written documents that
   can silently diverge** — cricinfo's and concert-ticket's diagrams described (in cricinfo's case,
   correctly) a different architecture than their own design-details prose, and nothing ever
   cross-checked the two against each other. Whoever authors design-details prose for a module
   should read that module's own `diagrams/{module}.js` first, not just the Java source — it is
   often already correct and is the faster ground truth to check against.
3. A file can be **mostly accurate with one fabricated class stitched in** (coffee's real
   Decorator/Factory/State entities plus one invented `CoffeeRepository`) just as easily as it can
   be wholesale fabricated (cricinfo, music-streaming, concert-ticket) — "most of this module's
   design doc checks out" is not evidence the rest does; the automated sweep has to check every
   entity, not stop once the first few resolve correctly.

### Addendum (same day) — a third audit pass caught 2 more, in a reference module
Preventative measure #3 above was tested immediately: a third pass was added to the audit script,
checking whether every method attributed to an entity/class in `diagrams/*.js` + `design/*.js`
actually appears anywhere in that module's real `.java` source — not just whether the class name
exists, which is what let concert-ticket's/cricinfo's fabricated model methods slip past pass 1.
Run across all 45 modules, it flagged exactly two real findings, both in **splitwise** — one of the
three official reference modules everything else is told to match:
- `design/splitwise.js` called `SplitwiseService`'s balance-lookup method `getUserBalances(userId)`;
  the real method is `getBalances(userId)`.
- `Group` (a plain `@Data` model) was documented with an `addMember(user)` method that doesn't
  exist — group membership is added through `SplitwiseService.addMemberToGroup(groupId, userId)`,
  which the design doc never mentioned at all. Fixed both, and added the missing method to
  `SplitwiseService`'s own entry rather than just deleting the wrong one.

Confirms preventative measure #3: even the reference module used as the standard for every other
module's "did you actually check the source" review had gone unchecked itself. The method-level
pass is now the standing third stage of this audit, alongside the two from the main entry above.

## RCA-045: The `usePolling` Adoption Gap Was Closed by Auditing Which of the 21 Missing Modules Actually Have Shared Live State, Not by Adding It to All 21

### 1. Overview & Severity
**Severity: Low (documentation/completeness gap, not a defect).** A 30 Aug audit found only
13/45 pages used the shared `usePolling` hook and scoped the gap out of "full completion" as a
separate future pass; a 31 Aug follow-up found the number had drifted to 24/45 incidentally (a
side effect of PR #58's `fetch()` → `apiFetch` cleanup, not a dedicated pass). This entry is that
dedicated pass. Rather than mechanically adding `usePolling` to the remaining 21 pages, each was
checked for whether it actually has state another (simulated) actor can mutate while the page sits
open — the same "does this pattern claim have real supporting evidence" discipline RCA-044 applied
to design docs. 6 of the 21 did; the other 15 legitimately don't, and adding polling to them would
have been dead weight, not progress.

### 2. Symptoms & Error Logs
None — this was never a bug. The symptom was purely a documentation/completeness gap: a module
whose booking/feed/catalog state can change from another user's action had no way to reflect that
change without a manual page reload, unlike its sibling modules (`movieticket`, `parking`,
`concert-ticket`, etc.) that already poll.

### 3. Root Cause
`usePolling` adoption had only ever grown as an incidental side effect of other work (new modules
being built with it from the start, or an unrelated cleanup pass happening to touch a page that
already needed it) — no pass had ever gone through the specific list of pages missing it and asked,
module by module, "does this one actually need it." Without that check, the two obvious wrong moves
are equally available: leaving a real gap unclosed (an airline seat map that never reflects another
customer's hold) or mechanically wrapping every remaining page in a 5-second poll regardless of
whether it has any shared state to observe (a concurrency primitive's one-shot trace replay, a
single-browser two-player board game, an ATM session against the user's own account).

### 4. Diagnostic Commands
```bash
# Which pages already use the hook:
grep -rl "usePolling" frontend/src/lld/*/*Page.jsx | wc -l   # was 24

# For each page WITHOUT it, is there a GET endpoint returning state another actor could have
# just mutated (seat/room/spot availability, a feed, pending requests, stock levels) — as
# opposed to a page whose only state changes are triggered by the current user's own request/
# response cycle?
grep -L "usePolling" frontend/src/lld/*/*Page.jsx
```

### 5. Step-by-Step Resolution
Categorized the 21 pages missing `usePolling`:

- **6 genuine gaps, closed:**
  - `airline` — seat map polls every 4s (mirrors `movieticket`/`concert-ticket`); deliberately
    doesn't touch `selectedSeats` on each poll tick, so a background refresh can't clear what the
    current user has mid-selected.
  - `hotel` — the selected hotel's room grid polls every 5s.
  - `linkedin` — pending connection requests/notifications/connections poll every 5s; an open
    conversation polls every 3s like a live chat.
  - `library` — book availability polls every 6s, **skipped while a search filter is active** (the
    same `books` state array holds both the full catalog and search results — polling through a
    search would have silently reverted it to the unfiltered catalog every few seconds); the
    selected member's notifications poll every 6s.
  - `shoppingcart` — the catalog polls every 6s (stock, not the user's own cart, is the shared
    state here).
  - `social-network` — the timeline feed and the friends/pending-requests view both poll every 5s.
- **15 correctly left alone, N/A:**
  - The 9 concurrency primitives (`blocking-queue`, `bloom-filter`, `concurrent-hashmap`,
    `fizz-buzz`, `foo-bar`, `h2o`, `merge-sort`, `ttl-cache`, `zero-even-odd`) — each is a
    synchronous `POST /run` returning a complete trace immediately; there is no ongoing server-side
    state between requests to poll.
  - The 5 board/puzzle games (`chess`, `ludo`, `minesweeper`, `snakeladders`, `tictactoe`) —
    single-browser session, every state change is triggered by the current user's own move; no
    other actor mutates shared state this browser needs to observe passively.
  - `atm` — a single session against the current user's own account; nothing else mutates it while
    the page is open (the concurrent-withdrawal race lives entirely in the isolated `/sim/*` tab,
    which already drives its own step-by-step UI, not a background poll).

Every added `usePolling` call follows the existing convention exactly: a plain closure (not
threading the hook's `AbortSignal` through to `apiFetch`, since no existing call site does either),
`.then(setState).catch(() => {})` with no error surfaced to the banner (a poll failing silently is
correct — the page already loaded once via its normal `useEffect`), and a `deps` array scoped to
whatever selection the poll target depends on. Verified with `npx vitest run` (304/304, unchanged —
this is pure additive frontend wiring, no new component logic under test) and `npm run build`
(entry chunk 260.79 kB, unchanged, still under the 500 kB gate).

Updated `AGENTS.md`: fixed two now-stale claims ("the page has no polling loop, so `usePolling`
doesn't apply here") in the `linkedin` and `library` sections that were accurate when written
(RCA-037, 30 Aug) but no longer are, plus added one-line notes to `airline`/`hotel`/`shoppingcart`/
`social-network`'s Frontend sections.

### 6. Preventative Measures
1. **A "should X apply to every module" gap is closed by auditing each candidate, not by
   mechanically applying X everywhere.** 6 real fixes plus 15 correctly-excluded modules is a
   complete, defensible answer; blanket-adding polling to concurrency primitives and local games
   would have been strictly worse than leaving the gap open, since it adds runtime cost and false
   affordance (a refresh cadence implying live shared state that doesn't exist) for zero benefit.
2. **A naive "wrap the existing fetch in `usePolling`" refactor can silently break a page that
   reuses one state variable for two purposes.** `library`'s `books` state holds both the full
   catalog and search results from the same setter; a poll with no guard would have fought the
   user's own search every few seconds. Any future polling addition should check whether the
   state it's about to refresh is exclusively owned by the "background" data path before wiring a
   poll to it.
3. `AGENTS.md`'s per-module notes are precise enough to describe the absence of a capability
   ("the page has no polling loop, so `usePolling` doesn't apply here") — which is good, specific
   documentation right up until the capability is added and the note becomes silently wrong. A
   grep for the phrase "doesn't apply" or "not yet" across `AGENTS.md` (the same technique RCA-043's
   preventative measure #1 recommended for source comments) is worth running whenever a
   previously-scoped-out capability gets added to a module, to catch exactly this class of drift.

## RCA-046: A Fourth Audit Pass (Field-Level) Found 4 More Modules With Fabricated Fields, and Its Own First Draft Produced 379 False Positives From Three Regex Gaps

### 1. Overview & Severity
**Severity: Low-Medium.** RCA-044/045 closed the two gaps an earlier status check had flagged as
open (systematic content-accuracy audit, `usePolling` adoption); this entry is the deeper follow-up
that same status check named as the next lowest-confidence area: "field/method-type-level accuracy
beyond what's been checked." RCA-044's three passes verify that a *name* (class, prose-mentioned
role, method) exists in the real source; none of them checks whether a *field* attributed to a real
class is itself real. A fourth pass closing that gap found genuine fabrications in 4 modules —
**atm** (a field describing a resolved strategy instance where the real code holds a factory and
resolves fresh per call), **uber** (three rate constants invented on `UberService` that actually
live on the `VehicleType` enum, entirely undocumented as an entity), **logging-framework** (one
field misnamed), plus two prose-shorthand ambiguities in **cricinfo**/**ttl-cache** tightened for
precision. It also produced 379 raw flags across 37 modules on its first run, of which all but the
4 real ones and 2 minor prose fixes were the script's own bugs, not the content's.

### 2. Symptoms & Error Logs
None — same as RCA-044/045, this was never a runtime defect. The tell was purely
`grep -c EventType\|RunResult\|TraceEvent` returning near-universal false positives across every
concurrency-primitive module on the first run, which is what triggered debugging the script itself
rather than trusting its output.

### 3. Root Cause
Three independent gaps in the pass-4 field-extraction script, each large enough on its own to make
the raw output unusable without a fix:
1. **Java `record` components aren't field declarations.** `public record TraceEvent(long sequence,
   String threadName, ...)` declares its fields in the type header, not as `private Type name;`
   statements in the body — the regex built for pass 1's class-existence check (and reused
   unmodified for field extraction) never looks there. Every concurrency primitive's `TraceEvent`/
   `RunResult`/`RunRequest`/`PutSpec`/`GetSpec` records are real classes built this way, so this one
   gap alone produced roughly 150 of the 379 flags.
2. **Javadoc comments between enum constants break naive comma-splitting.** `enum EventType {
   /** doc */ NUMBER_ATTEMPT, /** doc */ NUMBER_PRINTED }` — splitting the captured `{...}` body on
   `,` and taking each token's first whitespace-separated word grabs `/**` (part of the previous
   constant's trailing comment) instead of the next constant's real name, whenever a constant has a
   javadoc comment before it. Comments were never stripped before parsing.
3. **`"implements X"` / `"extends X"` entries in a `fields[]` array document inheritance, not a data
   field** — e.g. `'implements TariffStrategy'` on a concrete strategy class. The first draft
   stripped the `implements `/`extends ` prefix and then treated the remaining interface name as a
   field to verify, which of course fails (it's a class name pass 1 already checked, not a field).
   This alone produced ~40 flags across every module using the `implements X` field-array
   convention (hotel, splitwise, movieticket, parking, restaurant, shoppingcart, stockbroker,
   traffic-signal, linkedin, pubsub).

After fixing all three (strip comments before parsing; parse record-header components as fields;
skip `implements`/`extends` entries entirely rather than mis-parse them), the raw flag count dropped
from 379 across 37 modules to 36 across 13 — the actually-worth-triaging set.

### 4. Diagnostic Commands
```bash
# Field-level check: does every field on entities[]/classes[] exist in the module's real source
# (as a declared field, a record component, or an enum constant)?
node audit4.mjs   # see session transcript / RCA history for the full script

# The three bugs that inflated the first run's output, in isolation:
grep -n "record\s" backend/src/main/java/com/lld/**/model/*.java   # gap 1: record components
grep -n "/\*\*" backend/src/main/java/com/lld/**/model/*.java      # gap 2: javadoc'd enum constants
grep -n "'implements \|'extends " frontend/src/data/{diagrams,design}/*.js   # gap 3: inheritance-as-field
```

### 5. Step-by-Step Resolution
1. **atm** — `CashDispenser`'s documented `dispenseStrategy: DenominationDispenseStrategy` field
   (implying one pre-resolved strategy held on the instance) replaced with the real
   `strategyFactory: DenominationDispenseStrategyFactory` (resolved fresh per `dispenseCash(amount,
   mode)` call via `strategyFactory.forMode(mode)`) plus the previously-undocumented `defaultMode:
   DispenseMode` field.
2. **uber** — removed three fabricated constants (`RATE_GO`/`RATE_XL`/`RATE_PREMIUM`) from
   `UberService`'s fields; the real per-km rates (12.0/18.0/25.0) live on the `VehicleType` enum's
   constructor arguments, resolved via `getPerKmRate()` — added `VehicleType` as its own design
   entity (it existed in the class diagram already, just not in design details prose) and corrected
   `estimate()`'s description to name the real source.
3. **logging-framework** — `FileAppender.maxBytes` → `maxBytesPerFile`, its real field name.
4. **cricinfo/ttl-cache** — two prose-shorthand field-name entries tightened from ambiguous
   contractions (`strikerName/Runs/Balls, bowlerName/Figures`; `MIN/MAX_SWEEP_INTERVAL_MILLIS`) to
   their unambiguous real names, since the shorthand form doesn't textually contain any single real
   field name.
5. Everything else across the remaining 25 flags (bloom-filter, chess, inventory, minesweeper,
   shoppingcart, stackoverflow, task-management, tictactoe, ttl-cache's `CacheEntry`) was manually
   confirmed real and left unchanged: package-private `static final` constants/fields (no visibility
   modifier — a fourth script gap identified but not worth fixing, since every instance was already
   individually verified by hand), 2D-array fields (`Type[][] name` — the field regex's optional
   `(?:\[\])?` only matches a single bracket pair), and one intentional documentation pattern
   (`shoppingcart`'s `CartCommand` entity uses its `fields[]` array to summarize each of its three
   implementations' `undo()` behavior rather than list data fields — unconventional but not
   inaccurate).
6. Verified with `npx vitest run` (304/304) and `npm run build` (entry chunk 260.79 kB, unchanged,
   under the 500 kB gate).

### 6. Preventative Measures
1. **A verification script's own bugs can outnumber the real findings by two orders of magnitude**
   — 379 raw flags, 4 real ones. The fix was the same discipline RCA-044 itself argued for: never
   trust a scan's raw output as a verdict, triage every flag against the actual source before
   acting on it. Here that triage revealed the script needed fixing, not the content — a useful
   reminder that a high flag count is a signal to debug the *tool* first, not to start editing
   content to match it.
2. **A regex built for one purpose (class-name existence) silently under-serves a related but
   different purpose (field existence)** when reused unmodified — `record` components, javadoc'd
   enum bodies, and `implements`/`extends` field-array entries are all edge cases pass 1 never had
   to handle (it only checked type *names*, never their internals). Each new audit layer needs its
   own edge-case pass over a representative sample before trusting it across all 45 modules, not
   just a copy-paste of the previous pass's extraction logic.
3. The now-4-pass audit script (name existence → prose role-suffix → method existence → field
   existence) is the complete reusable toolkit for this class of documentation-accuracy issue;
   future content edits to `diagrams/*.js`/`design/*.js` should be spot-checked against it, not just
   `designDataCoverage.test.js` (which only proves ids resolve and diagram edges aren't dangling —
   it has no opinion on whether the described fields/methods/classes are real).

## RCA-047: A Static UI/UX Pass (No Browser Available) Found 15 Instances of Mouse-Only Interaction and 2 Dead Click Handlers Across 12 Modules

### 1. Overview & Severity
**Severity: Low-Medium (accessibility/polish, not a functional defect).** The one quality gate this
session's status checks had never audited — "does the actual page UI hold up, not just the backend
and docs" — was the last one requested. No screenshot/browser-automation tool is available in this
environment, so this was scoped as a static source audit: things a screenshot isn't needed to catch
(keyboard accessibility, dead/misleading interaction affordances, swallowed user-action errors),
explicitly excluding visual judgment (spacing, color harmony, layout) that genuinely needs a
rendered page. Found 15 mouse-only clickable elements with no keyboard path across 12 modules, and
2 elements that were visually styled as clickable but did nothing when clicked.

### 2. Symptoms & Error Logs
None — same as this session's other audit passes, this predates any bug report. The tell for the
keyboard-access gap is structural: a `<div onClick={...}>` with no `role`, `tabIndex`, or
`onKeyDown` is invisible to Tab navigation and screen readers, but renders and behaves identically
to a real button for a mouse user — nothing about it looks broken.

### 3. Root Cause
- **Clickable `<div>`s instead of `<button>`s for card-style selection UI.** Ten modules'
  "pick one of these cards" pattern (auction/car-rental/digitalwallet/hotel/lru-cache/
  social-network/splitwise ×2/stackoverflow/uber ×2) used a bare `<div onClick={...}>` for a
  grid of selectable cards — a `<button>` wrapping the same content would have gotten focusability,
  keyboard activation and the correct accessibility role for free, but the div-with-onClick pattern
  (chosen for layout/styling flexibility, matching every sibling card in the same grid) doesn't.
  Same root shape for chess's and minesweeper's board-cell grids.
- **Copy-paste inconsistency on a decorative element.** Every module's step-progress-dot indicator
  (chess/hotel/parking/etc.) renders a plain, non-interactive `<div>` — except `splitwise`'s, which
  carried a stray `onClick={() => {}}` no other module's copy of the same component has. A no-op
  handler on an element with `cursor: pointer` styling makes it *look* interactive when it never
  was — worse than not having the handler at all, since it invites a click that does nothing.
- **A shared component's `onClick` prop was always wired up, even where the caller had nothing for
  it to do.** `task-management`'s `TaskCard` unconditionally attached
  `onClick={() => onClick(task)}` and unconditionally carried `cursor: pointer` styling. Its real
  use (the live board) always passes a working handler; its second use (the simulation tab's
  read-only board preview) passed `onClick={() => {}}` just to satisfy the prop — so simulation-tab
  cards looked exactly as clickable as real ones (same hover-lift, same pointer cursor) while doing
  nothing on click, right next to a real board where clicking opens a detail view.

### 4. Diagnostic Commands
```bash
# Mouse-only clickable divs — no role, so no keyboard path and no accessibility-tree exposure:
grep -rn "<div[^>]*onClick" frontend/src/lld/*/*.jsx | grep -v "role="

# A no-op handler on an interactive-looking element — grep for the shape, then read each hit's
# surrounding component to see if it's genuinely meant to do nothing (rare) or a stale copy/paste:
grep -rn "onClick={() => {}}" frontend/src/lld/*/*.jsx

# Whether a user-initiated action's failure ever reaches the user (vs. a background poll/initial
# load, which should legitimately fail silently) — read each match's surrounding function, don't
# judge from the grep line alone:
grep -rnE "\.catch\(\s*\(\s*[a-zA-Z_]*\s*\)\s*=>\s*\{\s*\}\s*\)|catch\s*\(?[a-zA-Z_]*\)?\s*\{\s*\}" frontend/src/lld/*/*.jsx
```

### 5. Step-by-Step Resolution
1. **11 clickable selection cards** (`auction`, `car-rental`, `digitalwallet`, `hotel`,
   `lru-cache`, `social-network`, `splitwise` ×2, `stackoverflow`, `uber` ×2) — added `role="button"`,
   `tabIndex={0}`, and an `onKeyDown` firing the identical handler on Enter/Space; added
   `aria-pressed` on the three that track a "selected" boolean.
2. **2 board-cell grids** (`chess`, `minesweeper`) — same treatment, gated on chess's existing
   `interactive` flag so a non-interactive board (e.g. mid-simulation) doesn't falsely announce
   itself as focusable; added `aria-label`s describing each cell's state; minesweeper's right-click
   flag action got a keyboard fallback (`f`/`F` while a cell is focused), reusing the exact
   `handleFlag(e, row, col)` handler the context-menu path already calls (verified it only calls
   `e.preventDefault()` on the event, so passing a `KeyboardEvent` instead of a `MouseEvent` is
   safe).
3. **`splitwise`'s dead step-dot handler** — removed `onClick={() => {}}`, matching every other
   module's identical (and genuinely non-interactive) step-dot component.
4. **`task-management`'s `TaskCard`** — `onClick` is now optional; the click affordance (cursor,
   hover-lift) only applies via a new `.tm-card-clickable` class when a real handler is passed. The
   simulation tab's read-only board preview now renders `<TaskCard ... />` with no `onClick` prop at
   all instead of a no-op — cards there correctly look inert rather than falsely clickable.
5. **`task-management`'s Add Task modal** — had click-outside-to-close but no Escape-key support
   (the standard second half of that pattern). Added a `keydown` listener scoped to when the modal
   is open.
6. Everything else checked came back clean, not just unexamined: zero `console.log` leftovers, zero
   raw `<img>` tags (so no missing-`alt` class of bug exists at all), and every `.catch(() => {})` /
   empty-catch instance found across the whole `frontend/src/lld` tree was read in context and
   confirmed to be either (a) a background poll or initial page-load fetch — correct to fail
   silently, since a poll surfacing an error banner every few seconds would be worse UX than the
   status quo — or (b) already surfaced to the user upstream (`task-management`'s `runAction`
   `toast.error()`s before rethrowing; the outer `.catch(() => {})` on its callers just silences
   the resulting unhandled-rejection warning after the user has already seen the toast) —
   `movieticket`'s one `catch (ignored) {}` is a scripted simulation step where the rejection is the
   deliberately-narrated demo outcome, not a swallowed real error.
7. Verified with `npx vitest run` (304/304) and `npm run build` (entry chunk 260.79 kB, unchanged,
   under the 500 kB gate) after every edit.

### 6. Preventative Measures
1. **A `<div>` styled and behaving like a button needs the same three things every time**: `role`,
   `tabIndex`, and an `onKeyDown` mirroring the `onClick`. The grep in section 4
   (`onClick` without a same-line `role=`) is cheap enough to run on any future module's page before
   it's considered finished, rather than relying on remembering the convention per-file.
2. **A shared component should never carry a click affordance (cursor, hover states) that isn't
   backed by a real handler.** `TaskCard`'s bug — and `splitwise`'s step-dot bug — are the same
   shape: an interactive-looking element with nothing behind it. Prefer making the prop optional and
   gating both the handler *and* the styling on its presence, the way `TaskCard` now does, over
   passing a no-op just to satisfy a required prop.
3. **This was a source-only audit, not a visual one** — no browser/screenshot tool is available in
   this environment, so spacing, color harmony, responsive layout, and anything else that requires
   actually seeing the rendered page was explicitly out of scope and remains unverified. If a visual
   UI/UX pass is ever wanted, it needs either a screenshot-capable tool added to the environment, or
   a human doing the actual look-and-feel review with this RCA's findings as the starting checklist.

## RCA-048: 13 of 45 README "Project Details" Sections Were Never Written, and 3 Table Links (Including 2 Pre-Existing Ones) Pointed at the Wrong Anchor

### 1. Overview & Severity
**Severity: Low (documentation completeness, not a defect in the product itself).** A user question —
"why do some LLD questions have links in the README and others don't" — surfaced that the
"Projects Overview" table's per-row link isn't cosmetic: it points at a `### N. Name` deep-dive
section (Key Features + API Endpoints) further down the README, and 13 of the 45 modules never had
that section written at all, so there was nothing to link to. A 14th case (Chess) had the opposite
problem — the section existed but the table row was plain text, never wired to it. Verifying every
link's anchor against its actual heading (not just "is there a link") turned up 2 more,
**pre-existing**, silently broken links unrelated to the missing-section problem.

### 2. Symptoms & Error Logs
None runtime — a broken or absent Markdown anchor link doesn't error, it just does nothing (GitHub
scrolls to the top of the page, or nowhere, depending on renderer). The only way to see the defect
was to check, for all 45 table rows, that a real matching `###` heading exists and that the link's
`#anchor` text is byte-identical to what that heading actually slugifies to.

### 3. Root Cause
- **The README's per-module deep-dive section was authored progressively, not backfilled.** As
  modules were raised to the reference bar over many sessions, most got a `### N. Name` write-up
  added to the README at the same time. 13 didn't: `Hotel Management` (12), `Logging Framework`
  (22), `Traffic Signal` (23), `Restaurant Management` (30), and all 9 concurrency primitives
  (37–45) — every one of them fully real and reference-bar-verified as of this session's earlier
  RCA-044/045/046 passes, just never written up in this specific document.
- **Chess's link was dropped independently of the missing-section problem** — its section
  (`### 16. Chess`) exists and is complete; the table row simply was never turned into a link when
  the row was added, unlike its neighbors.
- **Two more table links (`Elevator`, `Movie Ticket Booking`) were already broken before this
  session touched the file** — each links to a *shortened* anchor (`#9-elevator`,
  `#11-movie-ticket-booking`) that drops the qualifying suffix (` System`, ` (BookMyShow)`) the real
  heading actually has (`### 9. Elevator System`, `### 11. Movie Ticket Booking (BookMyShow)`).
  Both were only found by mechanically slugifying every heading and diffing it against every link's
  anchor text — eyeballing the table (both look like reasonable trimmed labels) doesn't surface it.

### 4. Diagnostic Commands
```bash
# Every table row's link target vs. every section heading's real GitHub-slugified anchor, checked
# programmatically rather than by eye (GitHub's slugger: lowercase, strip everything but word
# chars/hyphens/spaces, spaces -> hyphens, NO collapsing of repeated hyphens):
python3 - <<'PY'
import re
text = open("README.md", encoding="utf-8").read()
def slugify(h):
    s = re.sub(r'[^\w\- ]+', '', h.lower())
    return s.replace(' ', '-')
headings = {m.group(1): slugify(f"{m.group(1)}. {m.group(2)}")
            for m in re.finditer(r'^### (\d+)\. (.+)$', text, re.M)}
for num, label, anchor in re.findall(r'\|\s*(\d+)\s*\|\s*\[([^\]]+)\]\(#([^)]+)\)', text):
    real = headings.get(num)
    if real != anchor:
        print(f"row {num} ({label}): links to #{anchor}, real anchor is #{real}")
PY

# Every table row with no link at all, and every N with no matching section:
grep -oE '^\| [0-9]+ \| [^\[|]' README.md            # unlinked rows (plain text, no `[`)
comm -3 <(seq 1 45) <(grep -oE '^### [0-9]+' README.md | grep -oE '[0-9]+' | sort -n)  # missing sections
```

### 5. Step-by-Step Resolution
1. Wrote the 13 missing `### N. Name` sections (Key Features + API Endpoints, matching every
   existing entry's exact format), grounded in real source for each:
   - `Hotel Management`, `Logging Framework` — condensed from their existing, already-verified
     `AGENTS.md` sections.
   - `Traffic Signal`, `Restaurant Management` — grounded in their `frontend/src/data/design/*.js`
     files (rewritten from real source and independently audited earlier this session).
   - All 9 concurrency primitives — grounded directly in their real synchronization-primitive
     fields (verified by `grep`, e.g. confirming `FooBarPrinter`'s two `Semaphore` fields,
     `H2OBonder`'s `Semaphore`s + 3-party `CyclicBarrier`, `StripedHashMap`'s per-segment
     `ReentrantLock[]`) and each controller's real single `POST /api/concurrency/{name}/run`
     endpoint (confirmed via `grep @PostMapping` — every one of the 9 has exactly one real HTTP
     endpoint, matching their "synchronous trace-returning run" architecture established in
     RCA-045).
2. Inserted each in numeric position among the existing sections (Hotel between 11/13, Logging
   Framework + Traffic Signal between 21/24, Restaurant Management between 29/31, the 9 primitives
   appended after 36 — continuing the file's existing "appended later, out of strict order" pattern
   already used for sections 15/16/17/20/26).
3. Linked all 13 new sections' table rows, plus Chess's pre-existing section, plus fixed the 2
   silently-broken pre-existing links (`Elevator` → `#9-elevator-system`, `Movie Ticket Booking` →
   `#11-movie-ticket-booking-bookmyshow`).
4. Verified programmatically (not by eye) that all 45 table rows now link to a real, byte-identical
   anchor, all 45 `### N.` sections exist exactly once each numbered 1–45 with no duplicates or
   gaps, and re-ran `npx vitest run` (304/304 — expected no change, since this is a Markdown-only
   edit with no code path touching it).

### 6. Preventative Measures
1. **A documentation "table of links" is a real cross-reference, not decoration — verify it the
   same way code cross-references get verified.** The same discipline RCA-044's audit scripts
   applied to `diagrams/*.js`/`design/*.js` (does the referenced thing actually exist, byte for
   byte) applies here: eyeballing "does this row have a `[...]`" would have caught the 13 missing
   sections and Chess, but would never have caught the 2 pre-existing broken anchors, which look
   completely normal without slugifying both sides and diffing.
2. **A README's per-module section list should be added in the same commit that raises that module
   to the bar**, not treated as separate documentation debt — 13 modules going fully real without a
   corresponding README write-up is exactly the kind of gap that compounds silently until a user
   notices the table looks inconsistent.
## RCA-049: Every Traffic Signal Endpoint Returned HTTP 500 — `Intersection` Exposed a Bean-Property-Less Field to Jackson, and No Test in the Suite Serializes a Response Body

### 1. Overview & Severity
**Severity: High (every production `traffic-signal` endpoint was unusable — a live-demo-breaking
defect, though scoped to one module).** Loading the module's "App" tab surfaced a generic
`⚠ Internal Server Error` banner with a Retry button that only ever retried into the same failure.
`GET /api/traffic/status` — and, by the same code path, every other endpoint that returns an
`Intersection` (`/intersections`, `/intersections/{id}`, the emergency/resume/manual-transition
endpoints, and the `/sim/*` snapshot) — threw during Jackson serialization of the response body,
after the handler method itself had already run successfully. `mvn test`'s full 1657-test green
suite gave no signal that this module was broken, because nothing in it exercises an HTTP response
body through real JSON serialization.

### 2. Symptoms & Error Logs
Curling the running backend directly (the frontend only ever saw the generic `Internal Server
Error` reason phrase, not the real cause — see Preventative Measures):
```
$ curl -s http://localhost:59190/api/traffic/status
{"timestamp":"2026-09-01T20:01:21.176+00:00","status":500,"error":"Internal Server Error",
 "message":"Type definition error: [simple type, class com.lld.trafficsignal.observer.SignalChangeNotifier]",
 "path":"/api/traffic/status"}
```
This is Jackson's `InvalidDefinitionException` — "no serializer found ... and no properties
discovered to create BeanSerializer" — thrown *after* `TrafficController.getStatus()` returned
normally, when Spring MVC tries to write the `Intersection` object to the response body.

### 3. Root Cause
`Intersection.getNotifier()` is a public getter returning `SignalChangeNotifier` — internal
Observer-pattern wiring used only so `Intersection.tick()`/`manualTransition()`/
`requestEmergencyOverride()` can publish phase-change events to `TrafficSignalService`'s observer
list. `SignalChangeNotifier` itself has exactly one field (`observers`, a `CopyOnWriteArrayList`,
private, no getter) and one method that looks like a getter but isn't named like one
(`observerCount()`, not `getObserverCount()`). Jackson's default bean introspection finds *zero*
serializable properties on it and refuses to guess — by design, since silently emitting `{}` for
an object with real (if inaccessible) state is its own kind of misleading.

Because `getNotifier()` was a plain public getter with no `@JsonIgnore`, every `Intersection`
serialized in a response body — which is every non-void `traffic-signal` endpoint — carried this
field into Jackson's reach and failed. The getter exists purely for `TrafficSignalService` to wire
`registerObserver()` on the sim sandbox's fresh notifier after `simReset()`; it was never meant to
leave the service layer, but nothing marked that boundary.

**Why the test suite didn't catch it — the actual gap:** every `trafficsignal` test
(`IntersectionTest`, `TrafficSignalServiceTest`, `TrafficSignalConcurrencyTest`,
`TrafficRepositoryTest`, `SignalStateTest`, `SignalTickerTest`) calls service/domain methods
directly in-process and asserts on the returned Java objects — none of them go through Spring MVC
or Jackson at all, so a getter that is perfectly valid Java and perfectly reachable in a unit test
is invisible to them. The one place in the whole backend that does exercise a real HTTP round trip,
`ErrorContractIntegrationTest` (`@SpringBootTest` + `MockMvc`), only asserts the *error* path
(a handful of 404s, for airline/stockbroker/library) — never a 200 OK happy-path body, for any
module, traffic-signal included. Checking across all 45 modules: **zero** `*ControllerTest.java`
files exist, and MockMvc is used nowhere else in the suite. The project's mandated "four test
flavours" (service, strategy, repository, concurrency — see `/lld-tests`) simply has no fifth
flavour that would round-trip a response body through the same Jackson `ObjectMapper` Spring uses
in production. This isn't unique to traffic-signal: any module whose domain object exposes a
bean-property-less nested field the same way has the identical blind spot today.

### 4. Diagnostic Commands
```bash
# Reproduce directly against a running backend (bypasses the frontend's misleading banner text):
curl -s http://localhost:59190/api/traffic/status | python3 -m json.tool

# Confirm no controller test exists anywhere in the suite:
find backend/src/test -iname "*ControllerTest.java"        # -> (nothing)
grep -rl "MockMvc" backend/src/test/java                   # -> only ErrorContractIntegrationTest

# Confirm every trafficsignal test stays in-process, never touching Jackson/MVC:
grep -n "MockMvc\|ObjectMapper\|@SpringBootTest" backend/src/test/java/com/lld/trafficsignal/*.java
                                                             # -> no matches
```

### 5. Step-by-Step Resolution
1. Reproduced the 500 with a direct `curl` against the already-running backend (the user's browser
   only showed the generic reason phrase), which surfaced Jackson's real exception message —
   `Type definition error: [simple type, class ... SignalChangeNotifier]` — immediately naming the
   offending getter.
2. Confirmed `getNotifier()` is called only from `TrafficSignalService` (constructor wiring and
   `simReset()`), never from any test or controller code that needs it serialized — safe to hide
   from Jackson without touching any caller.
3. Annotated `Intersection.getNotifier()` with `@JsonIgnore` (`com.fasterxml.jackson.annotation`,
   already on the classpath via `spring-boot-starter-web`) and documented on the getter why: the
   notifier is wiring, not domain state, and has no Jackson-visible properties in the first place.
4. Recompiled (`mvn -o -q compile`) and re-ran the module's existing suite — passes unchanged,
   since none of it touches serialization; the real regression check is the `curl` round trip
   above, which now returns the intersection's actual `lights`/`activeIndex`/`emergencyActive`
   state instead of a stack trace.

### 6. Preventative Measures
1. **A green `mvn test` proves the domain logic works; it says nothing about whether the response
   body can be serialized.** Any module whose only tests are service/repository/domain-object unit
   tests has this exact blind spot for its entire public API surface. The fix here is local
   (one `@JsonIgnore`), but the gap is structural — worth a fifth test flavour (a thin
   `@SpringBootTest @AutoConfigureMockMvc` happy-path smoke test per module, asserting `status()
   .isOk()` plus a couple of `jsonPath` checks on the real production endpoints) rather than
   trusting `ErrorContractIntegrationTest`'s hand-picked error-path coverage to generalize.
2. **A getter that exists only for same-package/same-layer wiring should say so.** `getNotifier()`
   had no doc comment distinguishing "internal plumbing" from "domain state safe to expose" — the
   two look identical in Java. `@JsonIgnore` plus a javadoc note (added here) makes that boundary
   explicit at the declaration site instead of relying on every future caller to notice.
3. **The frontend's own error banner hid the actionable message.** `apiFetch` reads
   `body.error || body.message`; for an exception the `GlobalExceptionHandler` doesn't catch (this
   one wasn't a `DomainException`), Spring's default `/error` handler always populates `error` with
   the generic HTTP reason phrase ("Internal Server Error") and puts the real detail in `message` —
   so the banner showed the least useful of the two fields. `curl`-ing the endpoint directly, not
   the browser banner, is what actually diagnosed this; a broad `RuntimeException` handler is
   explicitly avoided per `CLAUDE.md` (it would swallow Spring's own request-parsing exceptions),
   so the fix is diagnostic habit, not a code change: for an unlabeled "Internal Server Error" with
   no other clue, `curl` the endpoint directly before trusting the UI's own error text.
### Addendum (same day) — the same investigation surfaced a second, unrelated bug in the same endpoint
Once `/api/traffic/status` was serializing again, a follow-up question ("what is the Cycle button
in the App tab expected to do?") turned up a second, independent defect one layer up in the same
`POST /api/traffic/transition` endpoint the Cycle button calls.

**Symptom:** the button is labeled "Cycle" (App tab) / "🔄 Next Signal Phase Cycle" (Simulation
tab — same backend call), and the endpoint's own doc comment claimed it "forces the main
intersection's overdue phase to advance immediately." The actual implementation just called
`Intersection.tick()` — a single one-simulated-second decrement, which only flips the light's
phase if that happens to be its last remaining second. With GREEN/RED holding for 8s and YELLOW
for its own fixed duration, the overwhelming majority of clicks produced no visible change
whatsoever, directly contradicting both the button's label and the endpoint's documented intent.

**Root cause:** `tick()` is the correct primitive for the *automatic* one-second production clock
(`ScheduledExecutorSignalTicker` already calls it every real second in the background) but was
reused, unchanged, for the *manual, on-demand* "skip to the next phase" control — two genuinely
different operations (advance by one second vs. force-complete the current phase) sharing one
method because nothing else existed yet.

**Fix:** added `Intersection.forceAdvancePhase()` — same locking discipline as `tick()`, same
emergency-override no-op guard, but calls the existing private `advance()` transition logic
directly instead of going through the countdown check. `TrafficController.transition()` now calls
this instead of `tick()`; `tick()` itself is untouched and still drives the real background clock.
Covered by two new `IntersectionTest` cases (immediate two-step GREEN→YELLOW→RED+next-GREEN
advance in two calls regardless of starting countdown; no-op during an emergency override) and a
new `TrafficControllerIntegrationTest` case asserting a single `POST /transition` changes the
active light's serialized phase.

**Preventative measure:** a method's name and its actual behavior drifting apart is easy to miss
when the method still "type-checks" — `tick()` was a perfectly reasonable name for the background
clock's use, and nothing forced a second look when it got reused for a differently-labeled,
differently-intended UI control. When a demo/manual control and an automatic background process
end up calling the identical method, that is itself worth a second look at whether they actually
want the same semantics.
### Addendum 2 (same day) — executing on this entry's own Preventative Measures found two more live instances, one of each kind
RCA-049's Preventative Measures #1 and #3 above were both acted on immediately rather than left as
advice:

**#1, checked directly:** grepped every module for a domain object exposing an internal
locking/wiring primitive via a public getter — the exact shape that broke traffic-signal. Found two
more, live:
- `Elevator.getLock()` (`ReentrantLock`) — not `@JsonIgnore`'d, and `GET /api/elevator/elevators`
  returns `List<Elevator>` directly, so every response leaked the lock's raw concurrency state
  (`locked`, `fair`, `queueLength`, `heldByCurrentThread`) into the JSON body.
- `Member.getLock()` (library) — same: not `@JsonIgnore`'d, 3 endpoints return `Member` directly.
- Notably, `Account` (atm), `Product` (shoppingcart), and `Account` (stockbroker) already
  `@JsonIgnore` their own lock getters — so this exact fix was already known and applied in three
  modules and simply missed in these two. `VendingMachine`/`CoffeeMachine` also have un-ignored
  lock getters but are never returned by any controller today, so they're dormant risk, not active
  leaks — left alone.
- Unlike `SignalChangeNotifier` (zero bean-visible properties, so Jackson threw),
  `ReentrantLock` has real bean-style getters (`isLocked()`, `isFair()`, `getQueueLength()`, etc.),
  so this variant doesn't 500 — it silently leaks internal concurrency state to every client
  instead. Fixed both with `@JsonIgnore`, each covered by a new
  `{Elevator,Library}ControllerIntegrationTest` asserting the `lock` field is absent from the
  response — the first controller-level test either module has ever had.

**#3, applied:** `apiFetch` (`frontend/src/utils/api.js`) read `body.error || body.message`. For
`GlobalExceptionHandler`'s `ErrorResponse` shape (`DomainException` etc.), `error` *is* the real,
specific reason and there is no `message` field, so this was correct there. But for any exception
nothing catches, Spring's default `/error` handler always fills `error` with the generic HTTP
reason phrase and puts the actual detail in `message` — exactly what happened here (RCA-049's main
entry: the browser only ever showed "Internal Server Error", never the real Jackson exception).
Flipped the precedence to `body.message || body.error`: `ErrorResponse` bodies have no `message`
field, so they fall through to `error` exactly as before; unhandled-exception bodies now surface
the actually-useful field. Verified against every hand-built `Map.of(...)` error/success body in
the backend (coffeemachine, vendingmachine, concertticket, movieticket, etc.) — none of them
regress under the new precedence, since none mix both keys in a way the old order depended on.

Confirms the pattern from the main entry's Preventative Measures: acting on "here's what else is
probably wrong" immediately, rather than filing it as a someday-list item, is what turned two of
three predicted gaps into actually-fixed code the same day.
## RCA-050: `backend/Dockerfile` Still Declared `EXPOSE 9190` After the Default Port Moved to 59190 — the Docker Path Was Never Actually Exercised to Catch It

### 1. Overview & Severity
**Severity: Low (metadata drift, not a live break).** The port-migration work (#71) moved the
backend's default port from `9190` to `59190` and updated `application.properties`,
`OpenApiConfig`, `vite.config.js`, `docker-compose.yml`, `nginx.conf`, `start.sh`, six frontend
error banners, and every doc reference — eight distinct file categories, all caught by an explicit
grep sweep at the time. `backend/Dockerfile`'s `EXPOSE 9190` line was not one of them; it was
never grepped because the sweep's file-extension filter (`--include="*.properties" --include="*.yml"
--include="*.js" ... --include="*.conf" --include="*.sh"`) has no entry for a file literally named
`Dockerfile`, which has no extension at all.

### 2. Symptoms & Error Logs
None observable through normal use. `EXPOSE` is Docker image metadata — it does not bind a port or
affect `docker-compose.yml`'s explicit `"${BACKEND_PORT:-59190}:59190"` mapping, which works
regardless of what the image declares. The only visible consequences are `docker inspect`, showing
port `9190/tcp` as exposed when the process inside actually listens on `59190`, and `docker run -P`
(Docker's "auto-publish every exposed port to a random host port" convenience flag) publishing the
wrong container port, mapping traffic to a port nothing is listening on.

### 3. Root Cause
The original port-migration sweep (#71) found every place a port number was hardcoded via:
```bash
grep -rln "9190" --include="*.properties" --include="*.yml" --include="*.yaml" --include="*.js" \
  --include="*.jsx" --include="*.json" --include="*.md" --include="*.sh" .
```
`Dockerfile` (both `backend/Dockerfile` and `frontend/Dockerfile`) matches none of those
`--include` patterns, since it's an extensionless filename, not a `*.something` pattern. The sweep
was thorough for every file type it was told to look at and silently blind to the one file type it
wasn't. `frontend/Dockerfile` happened to be unaffected only because it never hardcoded a port
number in the first place (`EXPOSE 80`, the nginx container's fixed internal port, deliberately
never changes per `docker-compose.yml`'s own documented design). `backend/Dockerfile`, which does
hardcode the backend's port, was not so lucky.

Compounding this: nothing in CI or local verification ever builds or runs the Docker images.
`ci.yml` runs `mvn test` and `npx vitest run` + `npm run build` directly on the host — never
`docker build` or `docker compose up`. So even after the miss, nothing would have caught it; the
Docker path is simply never exercised by anything in this repository's automation.

### 4. Diagnostic Commands
```bash
# The original sweep's blind spot, reproduced: Dockerfile matches no --include pattern used
grep -rln "9190" --include="*.properties" --include="*.yml" --include="*.js" --include="*.sh" .
# -> does not list backend/Dockerfile even though it contains "9190"

# The actual stale line:
grep -n "EXPOSE" backend/Dockerfile frontend/Dockerfile
# -> backend/Dockerfile:20:EXPOSE 9190        (stale)
# -> frontend/Dockerfile:16:EXPOSE 80         (correct — never changes by design)

# Confirms Docker itself isn't reachable from this WSL shell to verify a build directly:
docker version
# -> "The command 'docker' could not be found in this WSL 2 distro. ... activate the WSL
#     integration in Docker Desktop settings." (a one-time host machine setting, not a repo fix)
```

### 5. Step-by-Step Resolution
1. While reviewing "what else is unverified" after the RCA-049 line of fixes, re-examined
   `docker-compose.yml`, both `Dockerfile`s, and `nginx.conf` by eye (the same files touched by
   #71) rather than re-trusting the earlier grep's completeness.
2. Found `backend/Dockerfile:20` still reading `EXPOSE 9190` against every other file's `59190`.
3. Confirmed via a final grep pass across all four Docker-related files that this was the only
   remaining stale reference — `nginx.conf`'s two `proxy_pass` lines and `docker-compose.yml`'s two
   port mappings already correctly say `59190`/`53000`.
4. Fixed to `EXPOSE 59190`. Attempted to verify with an actual `docker build`, but Docker is not
   reachable from this WSL distro (`docker version` fails — WSL integration isn't enabled in Docker
   Desktop's settings, a host-machine configuration outside this repo's control). Verification is
   therefore static (byte-for-byte matching every other file's declared port) rather than a real
   build — flagged explicitly rather than claimed as tested.

### 6. Preventative Measures
1. **A file-extension `--include` filter is only as complete as its list of extensions — files with
   no extension at all (`Dockerfile`, `Makefile`, `Jenkinsfile`, `Procfile`) silently fall outside
   every pattern unless explicitly named.** A "find every place X is hardcoded" sweep should either
   grep every tracked file (`git grep`, `grep -r` with no `--include` filter at all, then exclude
   known-noisy paths like `node_modules`/`target`) or explicitly enumerate extensionless
   config-shaped filenames alongside the extension list. Filtering by extension is convenient but
   is exactly the kind of "was thorough for what it checked, blind to what it didn't think to
   check" gap that keeps recurring across this file's own history (RCA-046's regex gaps,
   RCA-048's un-slugified anchor comparison).
2. **The Docker deployment path has zero automated verification anywhere in this repository** —
   not in CI, not in any test, not in this session. `docker-compose.yml` and both `Dockerfile`s
   have been edited multiple times (#71, this entry) purely by static review of file contents,
   never confirmed against an actual `docker build`/`docker compose up`. This is a standing,
   undocumented gap: if Docker is ever made reachable in an environment doing this kind of review,
   an actual build-and-smoke-test pass over the compose stack would be worth doing at least once,
   rather than continuing to trust "the files look internally consistent" as a proxy for "this
   deploys."
## RCA-051: The New Uber `/sim/*` Engine Threw `NullPointerException` Instead of a Domain 404 When a Step Was Called Out of Order

### 1. Overview & Severity
**Severity: Low (caught before merge by the module's own test suite, never reached a real user).**
While building the isolated `/api/uber/sim/*` simulation engine (the fix for the audit finding that
Uber's Simulation tab was a frontend-only fake animation with no backend behind it), every
mutating sim endpoint (`simRace`, `simVerifyOtp`, `simArrive`, `simComplete`) looked up the current
sim ride the same way the rest of the codebase does: `simRepository.getRide(simRideId)`, followed
by `if (ride == null) throw new RideNotFoundException(...)`. That null check never ran — calling
any of these four endpoints before `simRequest` (which is what actually assigns `simRideId`)
produced a raw `NullPointerException` and a generic 500, not the intended domain 404.

### 2. Symptoms & Error Logs
`UberSimEngineTest.actingBeforeRequestThrowsDomainException` and
`UberControllerIntegrationTest.actingOutOfOrderIsADomainError` both failed on first run:
```
org.opentest4j.AssertionFailedError: Unexpected exception type thrown, expected:
<com.lld.uber.exception.RideNotFoundException> but was: <java.lang.NullPointerException>
	at com.lld.uber.UberSimEngineTest.actingBeforeRequestThrowsDomainException(UberSimEngineTest.java:197)
Caused by: java.lang.NullPointerException: Cannot invoke "Object.hashCode()" because "key" is null
	at java.util.concurrent.ConcurrentHashMap.get(ConcurrentHashMap.java:936)
	at com.lld.uber.repository.UberRepository.getRide(UberRepository.java:84)
	at com.lld.uber.service.UberService.simRace(UberService.java:356)
```
The MockMvc integration test showed the same failure as a raw `500` with a `jakarta.servlet.
ServletException` wrapper instead of the `404` + `ErrorResponse` body every other domain error in
this codebase produces.

### 3. Root Cause
`java.util.concurrent.ConcurrentHashMap` — unlike `HashMap` — throws `NullPointerException` from
`get(null)` rather than returning `null`, because `ConcurrentHashMap` disallows null keys entirely
and treats a null argument as a programming error, not a valid "not found" query. `UberRepository`
is backed by a `ConcurrentHashMap<String, Ride>`. Before `simRequest` runs, the sim engine's
`simRideId` field is `null` (set in `simReset()`). Every downstream sim method called
`simRepository.getRide(simRideId)` unconditionally, which for a `null` id call site actually
executes `map.get(null)` — the NPE fires *inside* the repository call, before the calling method
ever reaches its own `if (ride == null)` guard. The guard was correct for the case "the id exists in
memory but maps to no ride"; it did not protect against "the id itself doesn't exist yet."

### 4. Diagnostic Commands
```bash
# Reproduce directly against the service, no HTTP layer needed:
mvn -o test -Dtest='com.lld.uber.UberSimEngineTest#actingBeforeRequestThrowsDomainException'
# -> AssertionFailedError: expected RideNotFoundException but was NullPointerException

# Confirm ConcurrentHashMap's null-key behavior in isolation (not this repo's bug, but the
# standard-library contract that made the existing null-check pattern insufficient here):
jshell -q <<'EOF'
var m = new java.util.concurrent.ConcurrentHashMap<String, String>();
System.out.println(m.get(null));
EOF
# -> throws NullPointerException, confirming get(null) never returns null, it throws
```

### 5. Step-by-Step Resolution
1. Wrote `UberSimEngineTest` and `UberControllerIntegrationTest` to cover the sim engine's happy
   path and its "acted out of order" path, per this repo's standing rule that a new module (or in
   this case a new endpoint family) ships with real test coverage of its error paths, not just its
   success paths.
2. `mvn test` surfaced the NPE immediately — the tests did their job before any PR was opened.
3. Root-caused to `ConcurrentHashMap.get(null)`'s throw-not-return-null contract, traced through
   `UberRepository.getRide` → four sim methods that all shared the same unguarded call shape.
4. Added a single `requireSimRide()` helper in `UberService` that checks `simRideId != null` *before*
   calling into the repository, then checks the returned `Ride` for null, throwing
   `RideNotFoundException` from either branch — replacing four duplicated, individually-buggy
   inline checks with one correct one.
5. Re-ran the full `com.lld.uber.*Test` suite to confirm both tests now pass and nothing else
   regressed.

### 6. Preventative Measures
1. **A `ConcurrentHashMap`-backed repository's `get(id)` is not a safe method to call with a
   possibly-null id, ever — `get(null)` throws instead of returning `null`.** Any lookup keyed by a
   value that might not be set yet (a "current active X" id field, not a value from a validated
   path variable) must be null-checked *before* the map call, not after. `LldPage`/`Repository`
   `get*` methods across other modules take request-derived ids that Spring has already guaranteed
   non-null via `@PathVariable`; the sim engine's `simRideId` was different in kind — an
   internally-tracked "have we requested a ride yet" flag — and that difference is exactly what
   made the usual pattern unsafe here.
2. **Writing the "acted out of order" test case before opening the PR is what caught this** — it
   would have been a real, if minor, regression in the shipped module otherwise (a generic 500
   instead of the documented 404 contract every other domain error follows). New `/sim/*` endpoint
   families should get this same "call step N before step N-1" test as a standing checklist item,
   the same way `ErrorContractIntegrationTest`-style coverage is standing for controllers generally.
## RCA-052: Two Different Drivers Could Both Be Assigned the Same Ride — `DriverAssignmentService`'s Per-Driver Lock Never Covered the "Two Drivers, One Ride" Race, and the One Test That Exercised It Ran Only Once

### 1. Overview & Severity
**Severity: Medium (a real, live production race — caught by CI before merge, not by design).**
`DriverAssignmentService.assign()` serializes on a lock keyed by `driverId` alone. When two
*different* drivers try to accept the *same* ride at the same instant, they acquire two
*different* locks, so the check `if (ride.getDriverId() != null) throw ...` — the guard against a
ride being double-assigned — was never actually mutually exclusive across that scenario. This is a
live, reachable bug in `PUT /api/uber/rides/{id}/accept` and `/assign`, not something confined to
the new `/sim/*` engine built alongside this fix — it would have let two drivers both end up
`ON_TRIP` on the same ride in production, with the ride's `driverId` field non-deterministically
landing on whichever write happened to occur last.

### 2. Symptoms & Error Logs
`UberConcurrencyTest.oneRideManyDrivers_bindsToOneDriver` already raced 10 different drivers for
one ride — but ran only once per `mvn test` invocation, and usually passed anyway, because the
unguarded window (a read of `ride.getDriverId()` and a later write to it) is only nanoseconds wide.
A new test written for the `/sim/*` engine's own race step happened to loop the same scenario 25
times and caught it on CI (a differently-timed environment than the local machine) on the 25th
attempt:
```
[ERROR] UberSimEngineTest.raceAlwaysHasExactlyOneWinner:106 round 24 ==> expected: <true> but was: <false>
```
i.e. the "loser" driver's outcome was not a rejection — both drivers had been accepted.

### 3. Root Cause
```java
// DriverAssignmentService.assign(), before the fix
ReentrantLock lock = lockFor(driverId);   // keyed by driverId ONLY
lock.lock();
try {
    ...
    if (ride.getDriverId() != null) throw new DriverUnavailableException(...);  // check
    ride.setDriverId(current.getId());                                          // act
    ...
} finally { lock.unlock(); }
```
`lockFor(driverId)` returns a distinct `ReentrantLock` per driver id. Thread A (assigning
`driver-1`) and Thread B (assigning `driver-2`) to the *same* `Ride` object acquire two
independent locks and can both be inside their critical section at once. Both read
`ride.getDriverId() == null`, both pass the check, and both then write `ride.setDriverId(...)` —
a genuine unguarded write-write race on the shared `Ride`, on top of a torn read of the ride's
overall state (`driverName`, `vehicleNumber`, `status` fields end up mixed between the two
drivers' data depending on interleaving). The lock design correctly closed "one driver, two
riders" (both callers share the same driver lock in that case) but never considered "one ride, two
drivers" (both callers hold *different* locks in that case) as a distinct hazard needing its own
guard.

### 4. Diagnostic Commands
```bash
# Reproduce directly, deterministically, by repeating the race rather than running it once:
mvn -o test -Dtest='com.lld.uber.UberConcurrencyTest#repeatedTwoDriverRaceForOneRideNeverProducesTwoWinners'
# -> fails before the fix (usually within a few dozen of 300 rounds), passes after

# Confirm the single-shot version of the same scenario was already in the suite and already
# insufficient to catch this on its own:
mvn -o test -Dtest='com.lld.uber.UberConcurrencyTest#oneRideManyDrivers_bindsToOneDriver'
# -> passes most of the time even on the buggy code, by luck — not a reliable regression guard
```

### 5. Step-by-Step Resolution
1. Built the isolated `/api/uber/sim/*` engine's `simRace` step to demonstrate exactly the
   "two drivers, one ride" scenario as the module's headline concurrency example, and wrote
   `UberSimEngineTest.raceAlwaysHasExactlyOneWinner` to loop it 25 times (the same "a single run
   can pass by luck" reasoning `UberConcurrencyTest.repeatedRaceNeverProducesTwoWinners` already
   documents for the driver-lock scenario).
2. CI failed on round 24 — passed locally on the first few local runs, underscoring that this
   class of race needs repetition to surface reliably, and that a slower/differently-scheduled CI
   runner is exactly the kind of environment that will eventually hit it.
3. Traced the failure to `DriverAssignmentService.assign()`'s driver-only lock keying, confirmed
   by inspection that `oneRideManyDrivers_bindsToOneDriver` races the identical shape of scenario
   (many different drivers, one ride) but only once, and had therefore never caught this.
4. Added a second lock map keyed by ride id (`rideLockFor(rideId)`), acquired *before* the driver
   lock in a fixed order (ride lock, then driver lock), so the "is this ride already taken" check
   is now mutually exclusive regardless of which two drivers are contending for it, while the
   original per-driver guarantee (one driver cannot be double-booked across two rides) is
   preserved unchanged.
5. Added `UberConcurrencyTest.repeatedTwoDriverRaceForOneRideNeverProducesTwoWinners` (300 rounds,
   mirroring the existing repeated-race test's structure) as a permanent regression guard — a
   single-shot test for a nanosecond-wide race is not a reliable guard on its own.
6. Re-ran the full backend suite (`mvn test`, 1836 tests) and the isolated Uber suite multiple
   times to build confidence the fix holds under repetition, not just once.

### 6. Preventative Measures
1. **A lock keyed by one side of a two-party interaction only serializes contention on *that*
   side.** `DriverAssignmentService` needed to reason about two distinct hazards — "one driver,
   many riders" and "one ride, many drivers" — and a lock keyed by driver id alone only ever
   protected the first. Any assignment/matching service pairing two independently-identified
   entities (driver↔ride, seat↔passenger, table↔party) should ask explicitly which *pairs* of
   concurrent callers can collide, not just which callers share an id.
2. **A race-condition test that runs its contended scenario exactly once is not a regression
   guard — it is a coin flip that happens to have been landing the right way.** This repo already
   knew this for one scenario (`repeatedRaceNeverProducesTwoWinners`'s own comment says as much)
   but had not applied the same rule to every race-shaped test in the same file;
   `oneRideManyDrivers_bindsToOneDriver` is the proof — it exercised the exact buggy path for as
   long as this module has existed and never once reported it. Any new race test should default to
   a repeated-rounds form unless there's a specific reason a single run is sufficient.
3. **When two locks may be held at once, the ordering has to be a documented, fixed rule, not an
   afterthought.** The original javadoc actually predicted this ("If a future change needs both a
   driver and a ride lock, acquire driver-then-ride consistently") — but the eventual fix uses
   ride-then-driver instead (chosen to keep the whole "is this ride taken" check under one lock
   acquired before any driver-specific state is touched); the lesson is to update that comment
   the moment a second lock is actually introduced, not to trust a lock-ordering plan written
   before the second lock existed.
## RCA-053: Notification Service Enqueued the Same Duplicate Notification Once Per Racing Caller, Even Though the Idempotency Key Correctly Deduplicated the Notification Itself

**Overview & Severity** — High. `NotificationService.send()` closes the classic check-then-act
race on an idempotency key with a per-key `ReentrantLock`, and correctly guarantees that N
concurrent callers sharing the same key all resolve to the same `Notification` object. But a
separate defect meant every one of those N callers could still push that *same* notification onto
the shared dispatch queue — so a duplicate request, even though correctly recognized as a
duplicate, could still cause the same notification to be delivered multiple times in production.

**Symptoms & Error Logs** — A new concurrency test (`NotificationIdempotencyConcurrencyTest
.repeatedConcurrentSendWithSameKeyNeverDoubleDispatches`, 12 threads racing `send()` with one
shared idempotency key, 200 repeated rounds) failed on round 0:
```
org.opentest4j.AssertionFailedError: round 0: exactly one notification may ever be enqueued
for this key ==> expected: <1> but was: <12>
```
The test's other assertion — that all 12 threads resolve to the same notification id — passed.
Only the enqueue count was wrong.

**Root Cause** — `send()` decided whether to enqueue based solely on the returned notification's
status:
```java
Notification n = createAndClaim(...);
if (n.getStatus() == NotificationStatus.PENDING) {
    pendingQueue.add(n);
}
```
`createAndClaim`'s per-key lock correctly ensures only the *first* caller creates a new
notification; every other caller's `index.get(key)` hit returns the same existing instance via
`repo.findById(existingId)`. But that returned instance is *also* still `PENDING` — it hasn't been
dispatched yet — so every one of the 11 duplicate callers passed the `status == PENDING` check
and called `pendingQueue.add(n)` too, all with a reference to the identical `Notification` object.
The idempotency lock closed the "create a second notification" race perfectly; it did nothing to
close the completely separate "enqueue this notification twice" race, because enqueue eligibility
was inferred from a field (`status`) that a duplicate-resolution path shares with the original.

**Diagnostic Commands**
```bash
mvn test -Dtest='com.lld.notification.NotificationIdempotencyConcurrencyTest#repeatedConcurrentSendWithSameKeyNeverDoubleDispatches'
```
Reading `createAndClaim`'s two exit paths side by side (the `existingId != null` early return vs.
the newly-created-and-saved path) made it clear both return a `PENDING` notification, so nothing
downstream could distinguish "I made this" from "I found this."

**Step-by-Step Resolution** — Added an explicit `AtomicBoolean isNewOut` output parameter to
`createAndClaim`, set to `true` only on the path that actually creates and persists a new
notification, `false` on the duplicate-resolution path. `send()` now gates the enqueue on
`isNew.get() && status == PENDING` instead of `status == PENDING` alone — only the caller that
actually created the notification may ever enqueue it. All other `createAndClaim` call sites (the
five `/sim/*` methods, which dispatch synchronously and never touch the shared queue) pass `null`
for the new parameter, since they don't need the distinction.

**Preventative Measures** — When a check-then-act lock correctly deduplicates *which record* two
racing callers agree on, that is a different guarantee from deduplicating *which caller gets to
act on it afterward* — a downstream decision based on the record's mutable state (here, `status`)
can still be made redundantly by every caller unless the "did I just create this" fact is threaded
through explicitly. Any method that both claims (dedup) and acts (enqueues/dispatches) in one call
needs to gate the "act" step on ownership of the claim, not merely on the claimed object's current
state — the object's state alone can't tell a creator apart from an observer.

## RCA-054: `NotificationChannelFactory` and `NotificationService` Each Declared Two Public Constructors With Neither Marked `@Autowired`, So Spring's ApplicationContext Failed to Start With "No Default Constructor Found"

**Overview & Severity** — High (blocks every integration test and the live app entirely).
`NotificationChannelFactory` and `NotificationService` are both `@Component`/`@Service` beans with
two constructors apiece — one for Spring's production wiring, one for tests and the `/sim/*`
sandbox to inject test doubles or a non-default worker count. Neither constructor on either class
was annotated `@Autowired`, and neither class had a genuine no-argument constructor, so Spring
could not determine which constructor to use for dependency injection.

**Symptoms & Error Logs**
```
org.springframework.beans.factory.BeanCreationException: Error creating bean with name
'notificationChannelFactory' ... Failed to instantiate
[com.lld.notification.channel.NotificationChannelFactory]: No default constructor found
Caused by: java.lang.NoSuchMethodException:
com.lld.notification.channel.NotificationChannelFactory.<init>()
```
Every `@SpringBootTest` in the module failed to load its `ApplicationContext` (`
NotificationControllerIntegrationTest`'s eight test methods all failed with the same underlying
cause, reported repeatedly as "ApplicationContext failure threshold (1) exceeded").

**Root Cause** — Spring's constructor-resolution algorithm requires an unambiguous choice: exactly
one constructor annotated `@Autowired`, or exactly one constructor total, or a genuine no-arg
constructor as a fallback. `NotificationChannelFactory` had a 4-arg constructor (the four channel
beans) and a `Map`-based constructor (for tests); `NotificationService` had a 3-arg and a 4-arg
constructor (the 3-arg delegating to the 4-arg with a default worker count). With none of those
annotated and no no-arg constructor on either class, Spring couldn't resolve either bean's
constructor — the "no default constructor found" message is misleading; the real problem is
ambiguity, not a missing bare constructor, but that's the exception Spring throws in this exact
shape of failure. (This differs from the module's four `NotificationChannel` implementations —
`EmailChannel`, `SmsChannel`, `PushChannel`, `WhatsAppChannel` — each of which *does* have a
genuine no-arg constructor alongside its test-only 2-arg one, so Spring's fallback rule resolved
those without needing `@Autowired` at all.)

**Diagnostic Commands**
```bash
mvn test -Dtest='com.lld.notification.NotificationControllerIntegrationTest' 2>&1 | grep -A5 'Caused by'
```
The nested `Caused by:` chain (`BeanCreationException` → `BeanInstantiationException` →
`NoSuchMethodException: <init>()`) names the exact bean and the exact (nonexistent) no-arg
constructor Spring went looking for — the fix is almost always "give it a no-arg constructor, or
tell it which constructor to use," and here the latter was correct since a real no-arg constructor
would have meant the production channel beans could never actually be wired in.

**Step-by-Step Resolution** — Added `@Autowired` to `NotificationChannelFactory`'s 4-arg
production constructor and to `NotificationService`'s 3-arg constructor (the one that delegates to
the 4-arg internally), leaving both classes' secondary constructors as plain, unannotated
constructors for direct (test/sim) instantiation only.

**Preventative Measures** — Any `@Component`/`@Service`/`@Repository` class with more than one
public constructor and no genuine no-arg constructor needs exactly one of them marked `@Autowired`
— this is easy to miss when the "test convenience" constructor is added after the "production"
one already works, since a single-constructor class needs no annotation at all and the bug only
surfaces once a second constructor appears. When adding a second constructor to an existing Spring
bean for test convenience, immediately check whether the class still resolves via
`@SpringBootTest` rather than assuming the original constructor still "wins."

## RCA-055: `ShoppingCartPage` Referenced `var(--accent-violet)` 14 Times, But That Custom Property Was Never Defined Anywhere — Rendering the Active Tab, "Add to Cart", "Proceed to Checkout" and Every Simulation Control as White Text on a Transparent Background

**Overview & Severity** — High (core interactive controls on a live module were invisible to
users; filed as [GitHub issue #87](https://github.com/prem-duvvapu/lld-with-ui/issues/87)).
`ShoppingCartPage.jsx` used `var(--accent-violet)` as its accent color for the active tab
background, the header title, category badges, cart totals, and — critically — the background of
every primary action button ("Add to Cart", "Proceed to Checkout", every seller-dashboard status
button, and the entire Concurrency Simulation tab's "Start Walkthrough" / "Next" control). None of
these ever rendered visibly broken in isolation; they just silently disappeared.

**Symptoms & Error Logs** — No console error, no failed request, no exception — this was a pure
CSS defect, so nothing in the network or JS console pointed at it. Reported symptoms (verbatim from
the filed issue): "no reset or next buttons are visible on concurrency simulation tab," and
"current tab is not visible. I think it is being shown in white colour." Both point at the same
underlying cause. A grep across the whole frontend confirms the property was module-local:
```bash
grep -rn -- "--accent-violet:" frontend/src/          # zero matches anywhere
grep -rl "accent-violet" frontend/src/lld/             # exactly one file: shoppingcart/ShoppingCartPage.jsx
grep -c "accent-violet" frontend/src/lld/shoppingcart/ShoppingCartPage.jsx   # 14
```

**Root Cause** — `var(--custom-property)` with no fallback and an undefined custom property does
not throw or warn; the browser treats the whole declaration as invalid and falls back to the
property's inherited/initial value. For `color` (inherited), that meant text silently took its
parent's color. For `background`/`background-color` (not inherited, initial value `transparent`),
every one of those "violet" buttons rendered with a fully transparent background. Combined with a
hardcoded `color: '#ffffff'` on the *active tab* button (`activeTab === tab.id ? '#ffffff' :
'var(--text-secondary)'`) and on every action button's label, the result was white text on a
transparent background sitting on the page's own `var(--bg-primary)` (near-white in light theme)
— functionally invisible, not merely low-contrast. `theme.css` defines a real, properly wired
token for this exact purpose (`--accent`, consumed correctly by every other module and by
`LldPage.css`'s own `.lld-page-nav button.active` rule) — `--accent-violet` was simply never
plumbed into it. Compounding this, `ShoppingCartPage` did not use the shared `LldPage` shell (see
`CLAUDE.md`'s explicit convention that a page rendering its own `<ClassDiagram>`/`<DesignDetails>`
duplicates dead code) — it hand-rolled its own header, tab bar and breadcrumb-less layout, which is
also why the page had no "← Home" link (issue #87 point 8) while every other module does.

**Diagnostic Commands**
```bash
# Confirm a var() token is genuinely undefined anywhere in the theme:
grep -rn -- "--<token>:" frontend/src/styles/theme.css
# Find every consumer of a suspect token across the module in question:
grep -n -- "--<token>" frontend/src/lld/<module>/*.jsx
```
Because this class of bug produces no error at any layer, the only reliable diagnostic is a
static grep proving the custom property has zero definitions against its N consumers — DevTools'
"Computed" panel on an affected element would also show the declaration crossed out as invalid,
but that requires already suspecting the specific element.

**Step-by-Step Resolution**
1. Replaced all 14 `var(--accent-violet)` references with the already-defined `var(--accent)`
   token (and `var(--danger)`/`var(--success)`/`var(--warning)`/`var(--info)` plus their `-bg`
   variants in place of several other hardcoded hex colors found in the same sweep, e.g.
   `rgba(239, 68, 68, 0.15)` for error banners), so the page now themes correctly in both light
   and dark mode instead of merely "not being invisible."
2. Migrated `ShoppingCartPage` onto the shared `LldPage` shell (matching `splitwise`'s
   function-children pattern), which fixed the missing "← Home" breadcrumb for free and replaced
   the hand-rolled tab bar with `LldPage.css`'s already-correct `.lld-page-nav button.active` rule
   — removing an entire duplicate-rendering class of bug rather than just this one instance of it.
   `LldPage`'s children-render-prop was extended to also pass `setTab` (`children(tab, setTab)`,
   backward compatible — every other caller ignores the second argument) so the Cart tab's
   checkout button can still jump to the Orders tab after a successful order, which the page's own
   local `activeTab` state used to do directly.
3. Added a dedicated "⟲ Reset Sandbox" button to the Concurrency Simulation tab, distinct from
   "Next" — previously the only way to reset was to click through to the end of the 8-step
   walkthrough and hit "Run Again," which read as "there is no reset button" exactly as reported.

**Preventative Measures** — A page-local `var(--some-token)` that isn't defined in `theme.css`
should be treated as a hard error, not a style choice: since nothing in the toolchain currently
flags an undefined CSS custom property, any new "accent" or brand color introduced by a page
should be checked with `grep -rn -- "--<name>:" frontend/src/styles/theme.css` before use, or
better, always reused from the existing token set. More generally: a module that renders its own
header/tabs instead of the shared `LldPage` shell doesn't just risk the "duplicate `<ClassDiagram>`
tab" dead-code smell `CLAUDE.md` already calls out — it also silently opts out of every fix already
proven correct in `LldPage.css` (active-tab styling, the home breadcrumb, consistent tab-nav
theming), so any pre-`LldPage` page found during future work should be migrated onto it rather than
patched in place.

## RCA-056: `ShoppingCartService#updateOrderStatus` Accepted Any Status Jump — Including Backward and Post-Terminal — Despite Every Design Doc Calling the Order Lifecycle "Guarded"

**Overview & Severity** — Medium (a real correctness gap, not user-visible unless deliberately
exercised — surfaced while investigating [GitHub issue #87](https://github.com/prem-duvvapu/lld-with-ui/issues/87)'s
question "what is expected to happen in seller dashboard? are those actions available?").
`updateOrderStatus(orderId, newStatus)` special-cased only `CANCELLED` (routing it through
`cancelOrder()`'s existing guard); every other target status was written straight to the order
with `order.setStatus(newStatus)` and no validation at all. A seller could mark a freshly `PLACED`
order `DELIVERED` in one click, or move a `DELIVERED` order back to `PROCESSING`.

**Symptoms & Error Logs** — None observable through the existing test suite:
`ShoppingCartServiceTest#testGuardedOrderStateTransitionsAndCancellation` is named as though it
proves the guard, but only ever exercises the legal forward path
(`PLACED → PROCESSING → SHIPPED`) plus the pre-existing cancel-after-SHIPPED rejection — it never
attempts an illegal jump, so it passed both before and after this fix and gave false confidence.
`frontend/src/data/design/shoppingcart.js` independently and explicitly documents "Guarded order
lifecycle (PLACED -> PROCESSING -> SHIPPED -> DELIVERED, or CANCELLED before SHIPPED)" — the
design doc and the code had silently diverged.

**Root Cause** — `OrderStatus` was a bare enum with no declared transition table (unlike
`RideStatus` in `com.lld.uber.model` or `TaskStatus`'s state classes, both of which declare legal
next-states once and enforce them through a single gate). `cancelOrder()` grew its own inline
guard early on (reject cancelling `SHIPPED`/`DELIVERED`/already-`CANCELLED`), which covered the one
path anyone had reason to test, but `updateOrderStatus()`'s non-cancel branch was added later
without an equivalent check — the same shape of gap `RCA-026`'s two-phase dispatch bug and several
other entries in this log describe: a guard added for one code path doesn't automatically cover a
sibling path added afterward.

**Diagnostic Commands**
```bash
mvn test -Dtest='com.lld.shoppingcart.ShoppingCartServiceTest#testUpdateOrderStatusRejectsBackwardAndTerminalTransitions'
```
Reading `updateOrderStatus` and `cancelOrder` side by side made the asymmetry obvious: one method
validates against `order.getStatus()`, the other never reads it before writing.

**Step-by-Step Resolution** — Gave `OrderStatus` the same declared-transition idiom used
elsewhere in the codebase: `isTerminal()` (`DELIVERED`/`CANCELLED`) and `canAdvanceTo(next)`
(rejects a terminal source, a `CANCELLED` target — that path stays owned by `cancelOrder()` — and
any target whose ordinal isn't strictly greater than the current status's, so skipping an
intermediate status forward, e.g. `PLACED → SHIPPED`, stays legal while any backward or same-status
move is rejected). `updateOrderStatus()` now throws `InvalidOrderStateException` (400, matching the
existing cancel-guard's exception type) on an illegal move; the isolated `/sim/*` engine's
`simUpdateOrderStatus` got the equivalent check, logging a `STATUS_UPDATE_REJECTED` sim event
instead of throwing, consistent with how it already handles a rejected `INSUFFICIENT_STOCK`
checkout. The frontend's Seller Dashboard now disables (rather than silently allowing) a button for
any status the current order can't legally move to, with a tooltip explaining why. Added
`testUpdateOrderStatusRejectsBackwardAndTerminalTransitions`, which the old code fails.

**Preventative Measures** — When one code path (`cancelOrder`) already validates transitions
against a status enum and a sibling path (`updateOrderStatus`) mutates the same field without the
same check, that asymmetry is the bug, even if no test currently exercises it — a test named
"testGuarded\*" that never actually attempts an illegal transition is worse than no test, since it
reads as coverage it isn't. Any module whose design doc claims a "guarded"/"state machine" lifecycle
should declare that lifecycle once (mirroring `RideStatus`'s `Map<Status, Set<Status>>` +
`canTransitionTo`/`allowedNext`/`isTerminal` idiom) and route every mutation of that field through
it, rather than letting each call site re-derive its own notion of which moves are legal.

## RCA-057: ATM Simulation Tab's Step Counter Never Advanced Past "View Seeded Accounts" — Every `doXxx()` Handler Passed Its *Own* Step Number as the Advance Hint Instead of the Next One

**Overview & Severity** — High (the entire 8-step interactive simulation was non-functional beyond
its first click; filed as [GitHub issue #89](https://github.com/prem-duvvapu/lld-with-ui/issues/89)
point 1: "I have only reset and exit sandbox options. I don't have option to move to next state.").
`SimulationTab`'s `step` state gates every control with strict equality (`{step === 2 && (...)}`),
so the numeric sequence produced by each action handler has to land exactly on 0, 1, 2, ..., 7 in
order — and it didn't.

**Symptoms & Error Logs** — No console error, no failed request. Clicking "▶ Reset Sandbox"
correctly showed the seeded-accounts panel, but nothing on screen let the user proceed to "Insert
Card" — the reported symptom. No test caught it because `AtmConcurrencyTest` and friends exercise
the `/api/atm/sim/*` endpoints directly; nothing in the suite drives the React step-gating logic
itself (this class of bug is invisible to a backend-only test run, same as RCA-055).

**Root Cause** — Two distinct bugs stacked on top of each other:
1. `SIM_STEPS[1]` ("View seeded accounts & cards") is a pure look-and-continue step with no
   backend action of its own — the accounts/cards panels render unconditionally once a snapshot
   exists, not gated by `step` at all. Nothing in the component ever called `setStep(2)` for it;
   there was no control to leave step 1 at all.
2. Every subsequent handler — `doInsertCard`, `doAuthenticate`, `doWithdraw`, `doRace` — called
   `applyResult(result, N)` with its **own** trigger step number (2, 3, 4, 5 respectively) instead
   of the step it should reveal *next* (3, 4, 5, 6). `applyResult`'s advance logic is
   `setStep(s => Math.max(s, advanceHint))` — since a handler can only fire while `step` already
   equals its own gating value, `Math.max(N, N)` is a guaranteed no-op. `doReset`'s hint (`1`, one
   past its own effectively-ungated step-0 intro screen) was the only one of the six calls that
   ever moved `step` to a genuinely new value, which is why "Reset Sandbox" alone appeared to
   work and everything after it looked dead. `doEject`'s hint (`6`, matching its own step) is the
   one exception that is *not* a bug: the UI deliberately also shows a separate "Review Telemetry
   →" button whenever `step === 6`, so ejecting is optional before finishing the walkthrough.

**Diagnostic Commands** — Static reasoning was the only way in, since this is pure React state
logic with no backend call to reproduce it against:
```bash
grep -n "applyResult(.*,\s*[0-9])" frontend/src/lld/atm/AtmPage.jsx
grep -n "step === [0-9]" frontend/src/lld/atm/AtmPage.jsx
```
Lining the two lists up side by side (which numeric hint each handler passes vs. which step number
each render branch gates on) makes the mismatch immediate: five of six hints exactly equal their
own branch's gate instead of the next one.

**Step-by-Step Resolution**
1. Added an explicit "Next: Insert Card →" button rendered only at `step === 1`, since that step
   has no backend action of its own to hang an auto-advance off of.
2. Corrected the four broken hints: `doInsertCard` now advances to `3` (not `2`), `doAuthenticate`
   to `4` (not `3`), `doWithdraw` to `5` (not `4`), `doRace` to `6` (not `5`). `doEject`'s `6` was
   left unchanged — confirmed intentional per the reasoning above, not part of this bug.
3. Also fixed, in the same investigation: the class diagram (`frontend/src/data/diagrams/atm.js`)
   was missing this module's headline pattern entirely — no `SessionState` interface, no
   `SessionStates` resolver, despite `AGENTS.md`/`README.md` calling out "State Pattern Session
   Machine: one `SessionState` class per `ATMState`" as the module's signature design. It also
   showed only one of the two `DenominationDispenseStrategy` implementations and omitted
   `DenominationDispenseStrategyFactory`/`DispenseMode` entirely. Added all of the above, mirroring
   the `ElevatorLifecycleState`/`ElevatorLifecycleStates` shape already used for the identical
   state-pattern-via-EnumMap idiom in `elevator.js`'s diagram.

**Preventative Measures** — A `step === N` gate chain with no test coverage over the client-side
state machine itself is a trap: every handler *looks* like it advances the walkthrough (it calls
`applyResult` with a plausible-looking number), and the bug only surfaces by actually clicking
through the UI or by systematically diffing "what number does this handler pass" against "what
number does the next control require" — reading either list alone doesn't reveal it. Any
multi-step wizard gated by strict step equality should either (a) have the "reveal next step" hint
be visibly `currentStep + 1` at each call site rather than a bare literal, so a mismatched literal
is obvious on inspection, or (b) get a lightweight frontend test that drives the whole step
sequence end-to-end and asserts each control becomes reachable — this module had neither. Separately:
a class diagram is easy to leave stale when a module's headline pattern (here, the state pattern)
was added or reshaped after the diagram was first written — `/audit-lld` or a manual diff against
the real `src/main/java` package for a module's stated "key features" is the only way to catch this
short of a user asking "is the class diagram correct?" directly.

## RCA-058: New `LockerService` Sim Race Demo Would Have Silently Faked Its Own Concurrency — `synchronized` on the Method Under Test, Plus a Racy Event-Log Scrape to Tally Results

**Overview & Severity** — Medium (caught during initial development of the new `locker` module,
before ever shipping — no user impact, but exactly the class of self-inflicted bug the
`lld-tests` skill's "a single-shot 2-thread race reliably passes on broken code" warning exists
for, this time one level up: a *demo* that would never have exercised real concurrency at all,
while still reporting a plausible-looking result). Flagged per `ROADMAP.md`'s own instruction to
log an RCA entry for any real bug found while building a new module, even one caught pre-ship.

**Symptoms & Error Logs** — None yet; this was caught by re-reading the draft `LockerService`
before writing its tests, not by a failing test. Had it shipped as written, the module's headline
`/sim/race` demo — 4 couriers racing for the bank's one SMALL locker — would have appeared to work
(some couriers "succeed," others "rejected") while never actually exercising the per-locker
`ReentrantLock` the module exists to demonstrate, because nothing would ever have run concurrently
inside it in the first place.

**Root Cause** — Two independent mistakes, both copied by pattern-matching against an existing
module's sim engine shape without checking whether that module's *reason* for the pattern applied
here:
1. `simDeposit(...)` was declared `public synchronized Map<String, Object> simDeposit(...)`,
   mirroring `ShoppingCartService#simAddToCart`'s `synchronized` methods. That precedent is correct
   for `shoppingcart`, whose sim tab is a *sequential* scripted walkthrough with nothing racing.
   Locker's sim tab is different: `simRace` exists specifically to fire N couriers at
   `simDeposit` concurrently to prove the per-locker lock, not a service-level lock, is what
   prevents a double-claim. A `synchronized` method-level lock on `simDeposit` would have forced
   every "concurrent" courier to queue one at a time before ever reaching `claimLocker`'s
   locker-level locking — the race the demo exists to show would have been impossible to lose even
   on genuinely broken locker-locking code, because there would never have been two threads inside
   `claimLocker` at once to race in the first place.
2. `simRace`'s per-thread success/failure tally read the *shared* `simEventLog`'s last entry
   (`events.get(events.size() - 1)`) immediately after each thread's own `simDeposit` call
   returned, assuming that entry described its own deposit. Under real concurrency this is itself
   a race: by the time thread A inspects "the last event," thread B may already have appended its
   own event after A's, so A could read B's outcome and mis-tally a winner as a loser or vice
   versa — a bug in the test harness's own bookkeeping, not in the code being demonstrated.

**Diagnostic Commands** — Caught by inspection rather than a failing run, but the way to *prove*
either mistake once suspected:
```bash
# (1) grep for synchronized on any method a repeated-round or N-thread race test calls directly —
# a method-level lock there defeats the point of firing real concurrent threads at it.
grep -n "synchronized" backend/src/main/java/com/lld/locker/service/LockerService.java

# (2) a per-thread tally that reads shared mutable state (a log, a counter) instead of using its
# OWN call's return value is a smell worth grepping for across sim/race engines generally.
```

**Step-by-Step Resolution**
1. Removed `synchronized` from `simDeposit`, and extracted its body into a private
   `trySimDeposit(...): Optional<Parcel>` that both the single-shot `simDeposit` endpoint and
   `simRace`'s per-thread racer call directly — leaving only each candidate `Locker`'s own
   `ReentrantLock` (inside `claimLocker`, already correct) to serialize the truly contested case.
2. Changed `simRace`'s per-thread tally to use `trySimDeposit`'s own return value
   (`Optional<Parcel>`, present on success) directly, instead of scraping the shared event log —
   each thread now only ever reads the outcome of its *own* call.
3. Backed both fixes with `LockerConcurrencyTest`, which exercises the equivalent live-path
   `claimLocker` logic with real `CountDownLatch`-released threads (300 rounds for the tight
   1-locker-vs-2-couriers case, plus an 8-couriers-vs-3-lockers single-round assertion) — the same
   code path `simRace` calls into, so a regression in either would fail the same suite.

**Preventative Measures** — When copying a sim-engine shape from an existing module (`initSimState`,
`simX` method naming, event logging), copy the *reasoning*, not just the syntax: ask whether the
new module's sim tab needs to demonstrate genuine concurrent contention (locker/shopping-cart/
inventory-style races) or is a sequential scripted walkthrough (most other modules) — a
`synchronized` method that is harmless (even correct) in the latter shape silently defeats the
former. Separately: any test or demo that tallies "did MY operation succeed" by inspecting shared
mutable state after the fact (a log's last entry, a global counter's current value) rather than
using that operation's own return value is racy by construction the moment more than one thread can
touch that shared state — prefer threading the outcome back through the call itself.

## RCA-059: New `com.lld.payment.strategy.PaymentProcessor` Collided With an Existing `com.lld.concertticket.service.PaymentProcessor` Bean Name, Failing the Entire Spring `ApplicationContext` for Every `@SpringBootTest` in the Repo

**Overview & Severity** — High (would have failed every `@SpringBootTest`-based integration test
across the *entire* portfolio, in *every* module, not just the new one — caught during initial
development of the `payment` module, before ever shipping). Logged per `ROADMAP.md`'s own
instruction to record a real bug found while building a new module, even one caught pre-ship.

**Symptoms & Error Logs** — Running the new module's own test package in isolation
(`mvn test -Dtest='com.lld.payment.**'`) passed cleanly (plain JUnit tests, no Spring context
involved). Running the *full* suite (`mvn test`, no `-Dtest` filter) failed dozens of unrelated
tests across unrelated modules — `MeetingSchedulerControllerIntegrationTest` among them — each
with `IllegalStateException: Failed to load ApplicationContext`:
```
Caused by: org.springframework.beans.factory.BeanDefinitionStoreException: Failed to parse
configuration class [com.lld.LldApplication]
Caused by: org.springframework.context.annotation.ConflictingBeanDefinitionException:
Annotation-specified bean name 'paymentProcessor' for bean class
[com.lld.payment.strategy.PaymentProcessor] conflicts with existing, non-compatible bean
definition of same name and class [com.lld.concertticket.service.PaymentProcessor]
```
The failure surfaced on a module that has nothing to do with either `payment` or `concertticket` —
a strong, generalizable signal: an `ApplicationContext` load failure appearing on an *unrelated*
module almost always means the context itself can't boot at all (a bean-definition conflict, a
missing `@Autowired`, etc.), not a bug in the module the failing test belongs to.

**Root Cause** — `@Component`/`@Service`/`@Repository` beans are registered under Spring's default
name — the class's simple name with a lowercased first letter — unless given an explicit
`@Component("someName")`. `com.lld.concertticket.service.PaymentProcessor` already existed and
registered as bean name `paymentProcessor`; the new `com.lld.payment.strategy.PaymentProcessor`
picked the identical default name. Spring's component scan is package-qualified for resolving
*which* classes to instantiate, but the bean *name* registry is flat across the whole
`ApplicationContext` — two unrelated classes in different packages choosing the same simple name
collide the instant both are on the classpath, and `LldApplication` boots all 45 module packages
into one shared context (per `CLAUDE.md`'s own architecture description), so any two modules can
silently collide on a common noun like "PaymentProcessor," "Repository," "Service," or
"Notifier" the moment both exist.

**Diagnostic Commands**
```bash
# Full suite, not a module-scoped -Dtest filter -- this class of bug is invisible otherwise,
# per ROADMAP.md's own gotcha #7 ("run the FULL backend suite before opening a PR").
mvn test 2>&1 | grep -n "Caused by"
# The ConflictingBeanDefinitionException names both colliding classes directly.
grep -rn "class PaymentProcessor" backend/src/main/java
```

**Step-by-Step Resolution** — Renamed the new class (file, references, and its own test file/class
name) from `PaymentProcessor` to `PaymentGatewayProcessor` throughout
`com.lld.payment.strategy`/`com.lld.payment.service`/`com.lld.payment` tests. Left
`com.lld.concertticket.service.PaymentProcessor` untouched — it was there first and nothing about
it is wrong; the new module's own class was the one with a real, available, more specific name.

**Preventative Measures** — Before naming a new module's Spring bean class something generic
("Processor," "Manager," "Handler," "Service," "Repository" combined with a common domain noun),
grep the *whole* backend tree for that exact class name, not just the new module's own package —
`grep -rn "class <Name>" backend/src/main/java` costs one command and catches this before it ever
reaches `mvn test`. This is a direct instance of `ROADMAP.md` gotcha #7's broader point ("run the
full backend suite before opening a PR, not just the new package") — module-scoped test runs are
structurally blind to this entire class of cross-module collision, since a single Spring
`ApplicationContext` shared by 45+ module packages is exactly the kind of shared global namespace
where two independently-developed modules can innocently choose the same default bean name.

## RCA-060: New `WebCrawlerService#simRace` Never Saved Its Ad-Hoc `CrawlJob` Into the Sim Repository — Every Live Dedup-Race Demo Fetched a Real Page That Then Vanished From the Sandbox Snapshot

**Overview & Severity** — Medium (self-contained to the new `webcrawler` module's `/sim/*`
sandbox; caught during initial development, before ever shipping, by writing the service test
for the simulation walkthrough rather than by any user-facing report). Logged per `ROADMAP.md`'s
own instruction to record a real bug found while building a new module, even one caught pre-ship.

**Symptoms & Error Logs** — `WebCrawlerServiceTest#simRaceOnASingleUrlFetchesItExactlyOnce`
asserted on `raceResult.fetched`/`raceResult.deduped` (both correct — the claim race itself was
never broken) but a follow-up assertion checking that the fetched page actually appeared in
`getSimSnapshots()`'s `"pages"` list failed: the list was empty even though exactly one worker had
just won the race and called `PageFetcher#fetch` successfully. `WebCrawlerRepository#savePage`
had genuinely been called and the page was sitting in the repository's internal `pages` map the
whole time — it just could never be found again.

**Root Cause** — `getSimSnapshots()` computes its `"pages"` list by iterating
`simRepository.getAllJobs()` and flat-mapping each job's `getPagesForJob(jobId)` — it never scans
`pages` directly. `simRace(url, workerCount)` builds its own ad-hoc `CrawlJob` (id `"SIM-RACE"`)
purely as a parameter to carry `maxPages`/`filterPolicy` into the shared `processUrl` method, and
the first draft never called `simRepository.saveJob(raceJob)` — only the winning worker's
`targetRepository.savePage(page)` call inside `processUrl` ever touched the repository. Because
`Page` is keyed internally by `jobId + "|" + url`, the save itself succeeded silently; the bug was
purely in *retrieval*, which is why running the race and reading back its own `raceResult` summary
(computed locally from `AtomicInteger` counters, never from the repository) looked completely
correct while the snapshot silently dropped the page.

**Diagnostic Commands**
```bash
# The service test that caught it -- run in isolation to reproduce quickly.
mvn -o test -Dtest='com.lld.webcrawler.WebCrawlerServiceTest#simEngineIsFullyIsolatedFromLiveState'
# Confirms the page really was saved, just unreachable via getAllJobs()-driven traversal.
grep -n "getSimSnapshots\|savePage\|saveJob" backend/src/main/java/com/lld/webcrawler/service/WebCrawlerService.java
```

**Step-by-Step Resolution** — Added `simRepository.saveJob(raceJob)` immediately after
`raceJob` is constructed in `simRace`, and a second `simRepository.saveJob(raceJob)` after the
race completes (updating `status` to `COMPLETED` and `pagesFetched` from the engine's live
counter), so the ad-hoc race job shows up in `getAllJobs()`/`getSimSnapshots()` exactly like a
job created through `simSeed`, and its fetched page becomes reachable through the same
job-id-driven traversal every other snapshot read relies on.

**Preventative Measures** — Any in-memory store whose read path is *derived* (here, "all pages"
is computed by walking jobs and looking up their pages, rather than by scanning `pages` directly)
has an implicit invariant that every write path must keep the derivation's root collection
populated too — a page saved under a `jobId` that was never itself saved as a job is orphaned
from every job-driven read, even though `get`-by-exact-key would still find it. When a facade
method builds a throwaway/ad-hoc parent object purely to satisfy another method's parameter list
(here, `raceJob` exists only to carry `maxPages`/`getId()` into `processUrl`), check explicitly
whether that object also needs to be persisted for the store's *other* read paths to see its
children — don't assume a child save is enough just because the immediate return value (the local
`raceResult` counters, in this case) looked correct.

## RCA-061: New `WorkflowService#triggerEscalation` Re-Checked Only the Instance's Status, Not the Specific Step It Was Armed Against — A "Losing" Escalation Silently Succeeded Against the Wrong Step Instead of Being Rejected

**Overview & Severity** — Medium (self-contained to the new `workflow` module's core
approve-vs-escalate race, this module's entire reason for existing; caught during initial
development, before ever shipping, by the very 300-round concurrency test the `new-lld` skill
requires). Logged per the same `ROADMAP.md` instruction RCA-060 was logged under: record a real
bug found while building a new module, even one caught pre-ship.

**Symptoms & Error Logs** — `WorkflowConcurrencyTest#approveAndEscalateRaceNeverBothTakeEffect`
asserted `successes.get() == 1` per round (exactly one of `approve()`/`triggerEscalation()` should
take effect on the raced step) but round 0 failed immediately:
```
org.opentest4j.AssertionFailedError: round 0: exactly one of approve/escalate must take effect,
never both, never neither ==> expected: <1> but was: <2>
```
Both racer threads reported success in the same round, on a two-step (Manager → Director)
instance where only one human/automatic decision should have been possible on the contested step.

**Root Cause** — `doTriggerEscalation(repository, id)` originally took only the workflow `id`, not
a step index. Its guard was `requirePending(instance, id)` — "is the *instance's overall status*
still non-terminal?" — followed by operating unconditionally on `instance.currentStep()`,
whatever that happened to be *at the moment the lock was acquired*. When `approve()` won the race
first, it correctly decided step 0 (Manager) and advanced `currentStepIndex` to 1, transitioning
the instance's status to `IN_REVIEW` — non-terminal. The escalator thread then acquired the lock
*after* that, saw `IN_REVIEW` (a legitimately non-terminal status) as "still pending," and
proceeded to escalate `instance.currentStep()` — but by then that was step 1 (Director), a
completely different, still-genuinely-pending step that the escalation was never actually armed
against. Both racers succeeded because they silently ended up acting on two *different* steps of
the same instance; the test's premise — that both were racing for the identical contested
decision — was violated by a service method with no way to express "no, specifically the step that
was pending when I was scheduled."

**Diagnostic Commands**
```bash
# The concurrency test that caught it -- run alone to reproduce quickly (it fails on round 0).
mvn -o test -Dtest='com.lld.workflow.WorkflowConcurrencyTest#approveAndEscalateRaceNeverBothTakeEffect'
# Confirms triggerEscalation had no step-scoping parameter before the fix.
grep -n "triggerEscalation\|doTriggerEscalation" backend/src/main/java/com/lld/workflow/service/WorkflowService.java
```

**Step-by-Step Resolution** — Changed `WorkflowService#triggerEscalation`'s signature from
`triggerEscalation(id)` to `triggerEscalation(id, stepIndex)`, threading `stepIndex` through to
`doTriggerEscalation`. Added a new guard, `requireStepStillCurrent(instance, stepIndex, id)`,
called immediately after `requirePending` and before touching the step at all: it throws
`InvalidStepTransitionException` if `instance.getCurrentStepIndex() != stepIndex`, i.e. if routing
has already moved past the step this particular escalation was scheduled against. Updated every
caller — the REST controller (`stepIndex` now required in the escalate request body), the `/sim/*`
race demo (captures `stepIndexAtRaceStart` from `instance.getCurrentStepIndex()` before spawning
either racer thread), and the test suite — to pass the step index explicitly. Re-ran the
concurrency test: 300/300 rounds green, with `approveWon`/`escalateWon` both nonzero (proving the
race is genuinely contested both ways, not just always won by whichever thread happens to start
first).

**Preventative Measures** — When two racing actions are described as contesting "the same X" (here,
"the same pending step"), the losing action's guard must re-validate its own claimed target's
*identity*, not just a coarser-grained status field that happens to still read as "pending" for an
unrelated reason. `requirePending`'s instance-level check was a legitimate guard for a different
question ("is this workflow done?") but was being reused to answer a question it was never
designed to answer ("is this *specific* step still the one I was scheduled against?"). Any method
whose caller implicitly commits to a target at schedule time (a timeout armed against a step, a
cancellation armed against a job, a retry armed against an attempt) needs that target's identity
threaded through as an explicit parameter and re-checked inside the same lock acquisition that
performs the mutation — never inferred from "whatever the current one happens to be" once the lock
is finally acquired.

## RCA-062: Blackjack's Table Actions Have an Unlocked Check-Then-Act Race

**Overview & Severity** — High, **Resolved 2026-09-09**. The 2026-09-08 portfolio audit found
that concurrent actions against one blackjack table could make decisions from the same stale
round status and then interleave mutations to the table's hands, status, and outcome. This was
separate from the shared shoe's lock-free correctness.

**Symptoms & Error Logs** — There is no deterministic production error log because the defect is
schedule-dependent and the current blackjack test suite does not race two actions against the same
table. Source inspection shows the same shape in all three action paths:

- `doDeal` reads `BETTING`, then transitions and draws four cards without a table lock.
- `doHit` reads `PLAYER_TURN`, then draws into the player hand and may settle the round without a
  table lock.
- `doStand` reads `PLAYER_TURN`, then advances the dealer, draws zero or more cards, and settles the
  round without a table lock.

A `hit` and `stand` that both observe `PLAYER_TURN` can therefore continue concurrently. Depending
on ordering, the hit can mutate the player hand while stand is calculating the dealer outcome, or
one transition can fail only after the other request has already changed part of the round. Two
concurrent deals can likewise both pass the initial `BETTING` check before either transition is
visible. `Shoe#draw()` still guarantees that no physical card is returned twice, but that narrower
guarantee does not make the multi-field table action atomic.

**Root Cause** — The module treated its shared shoe as the only concurrency boundary. The shoe's
atomic cursor correctly protects card allocation across independent tables, but a table action is
a larger transaction: validate the current round status, mutate one or both hands, perform one or
more state transitions, and possibly set the outcome. `Table#status` and `outcome` being `volatile`
provides visibility only; it does not make this check-then-act sequence indivisible. Neither
`BlackjackService` nor `BlackjackRepository` owns a per-table `ReentrantLock`, and
`Table#transitionTo` is not synchronized.

**Diagnostic Commands**
```bash
rg -n "doDeal|doHit|doStand|tableLocks|ReentrantLock" \
  backend/src/main/java/com/lld/blackjack backend/src/test/java/com/lld/blackjack
sed -n '1,180p' backend/src/main/java/com/lld/blackjack/service/BlackjackService.java
sed -n '1,120p' backend/src/main/java/com/lld/blackjack/model/Table.java
# Run from an explicit Linux-filesystem copy when the OneDrive mount stalls javac:
mvn -Dtest=BlackjackConcurrencyTest,BlackjackServiceTest test
mvn test
```

**Step-by-Step Resolution** —

1. Added a fair `ReentrantLock` per table id in `BlackjackService`, with independent lock maps for
   the live repository and isolated simulation repository. A simulation reset replaces only the
   simulation lock map, so sandbox lifecycle cannot leak into live coordination state.
2. Parameterized the shared `doDeal`/`doHit`/`doStand` paths with their matching lock map. Each
   method now acquires the table lock before reading `RoundStatus` and holds it through the final
   hand, status, and outcome mutation, releasing it in `finally` on success or rejection.
3. Kept `Shoe#draw()` lock-free. Different tables acquire different locks and still reach the one
   shared shoe concurrently; its `AtomicInteger#getAndIncrement` remains the card-identity
   boundary.
4. Added three controlled, latch-based regression cases to `BlackjackConcurrencyTest`: a paused
   deal makes a second deal wait and then reject from committed state; a paused hit makes stand
   wait before settling; and a second table completes its deal while the first remains paused,
   proving the fix did not introduce a module-wide lock.
5. Updated the module documentation, class diagram, and shared-shoe sequence to distinguish the
   aggregate lock from the shoe's atomic cursor instead of implying that no lock exists anywhere
   in the service.
6. Verified the focused suite (`15` tests) and the full backend suite (`2,257` tests), both with
   zero failures, errors, or skips. Frontend Vitest (`394` tests) and the production build also
   passed; the entry chunk remained `268.34 kB`, below the `500 kB` budget. Because Maven
   compilation stalls on the OneDrive-mounted path, the same backend source tree was copied to an
   explicit `/tmp/blackjack-validation.*` Linux directory for validation; no server was started.

**Preventative Measures** — Document concurrency invariants at the aggregate boundary, not only
at the lowest-level data structure. An atomic allocator protects allocation uniqueness; it does
not automatically protect the business transaction that consumes several allocations and mutates
related state. Every service operation with a read/validate/mutate sequence over an aggregate must
identify the lock that covers the whole sequence, and every advertised concurrency centerpiece
must have both same-aggregate contention tests and disjoint-aggregate progress tests.

## RCA-063: Splitwise's Raw `RuntimeException`s Bypass the Shared Domain Error Contract

**Overview & Severity** — High, **Resolved 2026-09-09**. The 2026-09-08 portfolio audit found that
Splitwise was presented as a reference module even though expected user and business-rule failures
could escape as generic HTTP 500 responses rather than the repository-wide typed 4xx contract.

**Symptoms & Error Logs** — `SplitwiseService` throws raw `RuntimeException` for missing users and
groups in live and simulation paths. `EqualSplitStrategy`, `PercentageSplitStrategy`, and
`ExactSplitStrategy` do the same for invalid split definitions and unresolved users. These
exceptions do not match any handler in `GlobalExceptionHandler`, which deliberately handles only
`DomainException`, `IllegalArgumentException`/`IllegalStateException`, and
`NoSuchElementException`. Consequently an expected domain rejection such as adding an expense for
an unknown user falls through to Spring's generic 500 path. The existing
`DomainExceptionContractTest` cannot flag the module because Splitwise declares no
`DomainException` subtype for the classpath scanner to find.

**Root Cause** — Splitwise was hardened for locking, strategies, simulation isolation, and event
logging without being migrated onto the shared exception architecture. The service and its
strategies encoded domain meaning only in free-form exception messages. This created two blind
spots: the global handler cannot choose a status from a concrete exception's `@ResponseStatus`,
and the contract scan sees no Splitwise exception hierarchy whose annotations it could validate.
The absence of local controller catches does not provide a fallback; it exposes the raw runtime
failure as a server error.

**Diagnostic Commands**
```bash
rg -n "throw new RuntimeException|throw new IllegalArgumentException" \
  backend/src/main/java/com/lld/splitwise
find backend/src/main/java/com/lld/splitwise -maxdepth 2 -type d | sort
sed -n '20,125p' backend/src/main/java/com/lld/config/GlobalExceptionHandler.java
mvn -f backend/pom.xml test -Dtest=com.lld.config.DomainExceptionContractTest
```

**Step-by-Step Resolution** —

1. Added abstract `SplitwiseException extends DomainException` plus
   `UserNotFoundException`/`GroupNotFoundException` (404),
   `InvalidExpenseException`/`InvalidSettlementException` (400), and
   `InvalidSplitException` (422). Every concrete type carries `@ResponseStatus` and is discovered
   by `DomainExceptionContractTest`.
2. Replaced every direct `RuntimeException` and generic unsupported-strategy throw in the service
   and all three split strategies. Missing resource reads now throw typed 404s instead of returning
   null or an empty missing-group result.
3. Added shared live/simulation validation for positive finite amounts, nonblank expense
   descriptions, group membership, self-settlement, unresolved users/groups, missing or mixed
   split types, invalid totals, negative/non-finite shares, duplicate participants, and split
   participants outside the group.
4. Removed the controller's manual null-to-empty-404 branches and mapped split-type parsing to
   `InvalidSplitException`; all domain failures now flow through `GlobalExceptionHandler` into the
   standard `ErrorResponse(error, code, status, timestamp)` body.
5. Expanded the strategy and service suites and added `SplitwiseControllerIntegrationTest`.
   MockMvc now pins live 404, invalid-split 422, invalid-settlement 400, and isolated `/sim/*` 404
   responses including stable codes and readable messages.
6. Verified the focused Splitwise/contract suite (`40` tests), the full backend suite (`2,267`
   tests), frontend Vitest (`394` tests), and the production build. All passed with zero failures,
   errors, or skips; the entry chunk remained `268.34 kB`, below the `500 kB` budget. Backend tests
   ran from the explicit Linux-filesystem validation copy because javac stalls on the OneDrive
   mount; no server was started.

**Preventative Measures** — Make the contract test assert that every backend module exposing REST
endpoints either owns a module exception base or explicitly documents why it has no domain
rejections. A scanner that validates only classes that already extend `DomainException` cannot
detect an entirely missing hierarchy. Upgrade checklists should grep services and strategies for
direct `RuntimeException` construction before a module is labeled reference quality.

## RCA-064: The Reference Logging Module Has No Typed Domain-Exception Boundary

**Overview & Severity** — Medium, **Resolved 2026-09-09** (found by the 2026-09-08 portfolio
audit). The logging module was labeled reference quality but had no `exception` package or
`DomainException` subclasses, so its public API could not express module-specific failures through
the shared error contract.

**Symptoms & Error Logs** — Invalid enum strings in `LoggingController` currently become generic
`IllegalArgumentException` responses, while unknown appender names in
`LoggingService#toggleAppender` and `getAppenderLogs` silently behave as success/empty output.
There is no `LoggingException` family carrying stable codes such as invalid log level, invalid
formatter, or appender not found. Unlike Splitwise, the enum parsing cases happen to be mapped to
HTTP 400 by the global handler's generic `IllegalArgumentException` branch; the defect is the loss
of typed module semantics and inconsistent behavior, not a claim that every logging failure is
currently a 500. `DomainExceptionContractTest` again remains green because there are no logging
domain exceptions for it to inspect.

**Root Cause** — The module's error behavior grew implicitly from Java enum parsing and sentinel
return values instead of being designed as part of the facade contract. The shared error handler
was able to make some malformed inputs look superficially acceptable as generic 400 responses,
masking the fact that the reference module has no stable exception taxonomy and that other invalid
operations are silently accepted.

**Diagnostic Commands**
```bash
find backend/src/main/java/com/lld/logging -maxdepth 2 -type d | sort
rg -n "valueOf|toggleAppender|getAppenderLogs|DomainException|RuntimeException" \
  backend/src/main/java/com/lld/logging backend/src/test/java/com/lld/logging
sed -n '1,170p' backend/src/main/java/com/lld/logging/controller/LoggingController.java
sed -n '1,180p' backend/src/main/java/com/lld/logging/service/LoggingService.java
```

**Step-by-Step Resolution**

1. Added abstract `LoggingException extends DomainException`, plus
   `InvalidLogLevelException`, `InvalidFormatterException`, and
   `InvalidLoggingRequestException` (400) and `AppenderNotFoundException` (404), each carrying
   `@ResponseStatus` for the shared handler.
2. Moved raw level and formatter parsing behind `LoggingService` overloads. The controller now
   passes transport strings to that boundary instead of exposing `Enum.valueOf` failures as its
   public error model.
3. Centralized appender resolution so both configured names (`ConsoleAppender`) and enum types
   (`CONSOLE`) work, while an unknown live toggle/read or simulation read returns the same typed
   404 instead of false success or an empty list.
4. Added request validation for blank logger names and non-positive burst counts, and applied the
   typed level parser to the simulation emission endpoint as well as live logging.
5. Added service regression coverage and six MockMvc cases pinning the standard `ErrorResponse`
   code/status behavior. The focused logging/contract suite passed `30` tests. The full backend
   suite passed `2,276` tests, frontend Vitest passed `394`, and the production build completed
   with the entry chunk at `268.34 kB`, below the `500 kB` budget. Backend validation ran from an
   explicit Linux-filesystem copy because javac stalls on the OneDrive mount; no server was
   started.

**Preventative Measures** — Reference-module scoring must verify failure behavior, not merely the
happy-path patterns and concurrency model. Generic framework exceptions and empty sentinel values
are not substitutes for a documented domain contract. Add a portfolio check that compares REST
modules against the set of module exception bases, with explicit exemptions reviewed rather than
silently inferred.

## RCA-065: Traffic Signal's Simulation Tab Bypasses Its Isolated Backend Engine

**Overview & Severity** — High, **Resolved 2026-09-09** (found by the 2026-09-08 portfolio audit).
The frontend labeled a tab as a simulation, but it read and mutated the live traffic intersection
while the backend's purpose-built `/sim/*` sandbox remained unused. Backend failures were also
replaced with hardcoded state, making the demo look healthy when the API was unavailable.

**Symptoms & Error Logs** — `AnimatedFlow` imports the same `getStatus`, `transition`, and
`emergency` wrappers used by the operational tab. Those wrappers call `/traffic/status`,
`/traffic/transition`, and `/traffic/emergency`, all live endpoints. The frontend API file exports
no wrapper for `/traffic/sim/reset`, `/sim/tick`, `/sim/emergency`, `/sim/resume`,
`/sim/manual-transition`, `/sim/events`, or `/sim/snapshot`, even though every endpoint exists in
`TrafficController`. When status polling fails, `AnimatedFlow#fetchStatus` catches the error and
installs a four-light mock object; transition and emergency errors are swallowed. A user can
therefore see an apparently functioning scene that is detached from backend state, while a
successful demo action modifies the real intersection.

**Root Cause** — The isolated backend engine and the frontend animation were developed as
independent improvements and never joined at their API boundary. The page reused legacy live API
helpers because their response shape was already convenient, and a temporary mock fallback was
left as permanent error handling. No integration or frontend test asserts that a simulation tab's
requests stay under its module's `/sim/*` prefix.

**Diagnostic Commands**
```bash
rg -n "getStatus|transition|emergency|/sim|Mock fallback|catch" \
  frontend/src/lld/traffic-signal
rg -n '@.*Mapping\("/sim' \
  backend/src/main/java/com/lld/trafficsignal/controller/TrafficController.java
rg -n "simReset|simTick|simEmergency|simResume|simManualTransition|getSimSnapshot" \
  backend/src/main/java/com/lld/trafficsignal
```

**Step-by-Step Resolution**

1. Added thin API wrappers for all existing sandbox endpoints: reset, tick, emergency, resume,
   manual transition, events, and snapshot. Every wrapper is rooted at `/traffic/sim/*`; the
   operational helpers remain on their original live endpoints.
2. Replaced `AnimatedFlow`'s live polling and live mutations with an eight-step walkthrough whose
   every action consumes the backend-returned sandbox snapshot: reset, GREEN countdown, YELLOW
   clearance/rotation, mid-phase tick, West emergency preemption, frozen override tick, resume,
   and return to ordinary rotation.
3. Removed invented fallback lights and swallowed mutation errors. A failed step now displays the
   transport/domain reason and stays current so the same action can be retried safely.
4. Rendered the sandbox's real `intersection`, command `events`, and observer `phaseChangeLog` as
   the animation state and telemetry HUD. The scene no longer manufactures light state locally.
5. Added `trafficSignalApi.test.js` to pin live URLs separately and assert every simulation helper
   stays under `/traffic/sim/*`. Added a backend full-walkthrough test that snapshots every live
   light state/timer plus aggregate state before the eight sandbox actions and proves nothing
   changes. Focused validation passed `19` backend and `2` frontend tests. The full backend suite
   passed `2,277` tests, frontend Vitest passed `396`, and the production build completed with the
   entry chunk at `268.34 kB`, below the `500 kB` budget. Backend validation ran from an explicit
   Linux-filesystem copy because javac stalls on the OneDrive mount; no server was started.

**Preventative Measures** — Treat endpoint namespace isolation as a testable contract. Every
interactive simulation should have an API-layer test forbidding live endpoint calls and a service
test comparing live state before and after the walkthrough. Mock fallbacks must be restricted to
explicit storybook/demo fixtures; production pages should expose transport failure rather than
silently substituting invented domain state.

## RCA-066: Three Modules Overstate or Lack the Design Patterns Used at Runtime

**Overview & Severity** — Medium, **Resolved** (2026-09-09; verified by the 2026-09-08 portfolio
audit, whose read-only pass changed neither code nor documentation). Movie Ticket advertised an
Observer whose
subscriber list was always empty, Zomato documentation claimed Observer and payment Strategy
implementations that were absent, and Tic Tac Toe had no GoF pattern despite the portfolio rubric
requiring one. These mismatches undermine the repository's purpose as an LLD reference.

**Symptoms & Error Logs** — This is a silent architecture/documentation defect rather than a
runtime exception:

- Movie Ticket constructs and invokes `SeatMapNotifier`, but no production implementation of
  `SeatAvailabilityObserver` exists and nothing calls `addObserver`. Every notification iterates
  an empty list while README/design/diagram content presents live seat-availability observation as
  implemented.
- Zomato writes `Notification` records directly through `ZomatoService#sendNotification`; there is
  no observer subject/subscriber contract. Its README summary says `Strategy (payment)`, but
  payment is modeled directly with `PaymentMethod`/`PaymentStatus` rather than interchangeable
  payment strategies.
  Zomato does have a real delivery-fee Strategy family, which does not make the payment-Strategy
  claim accurate.
- Tic Tac Toe has service, repository, model, and exception packages, but no pattern package or
  interchangeable State/Command/Strategy/Observer implementation. Its guarded status enum and
  undo history are useful design features, but neither alone is a GoF-pattern implementation.

**Root Cause** — Pattern names were accepted from intent, interface shape, or nearby behavior
without tracing a complete runtime path. A subject with no concrete subscriber was counted as
Observer; direct notification persistence was labeled Observer; payment enums and direct service
logic were labeled Strategy; and ordinary state/history structures were allowed to imply a named pattern.
Documentation review checked vocabulary rather than construction, registration, injection, and
invocation evidence.

**Diagnostic Commands**
```bash
rg -n "SeatAvailabilityObserver|SeatMapNotifier|addObserver" \
  backend/src/main/java/com/lld/movieticket README.md frontend/src/data/{design,diagrams}/movieticket.js
rg -n "Observer|Notification|PaymentProcessor|Payment.*Strategy|DeliveryFeeStrategy" \
  backend/src/main/java/com/lld/zomato README.md frontend/src/data/{design,diagrams}/zomato.js
find backend/src/main/java/com/lld/tictactoe -maxdepth 2 -type d | sort
rg -n "Pattern|Strategy|Observer|Command|State" \
  backend/src/main/java/com/lld/tictactoe frontend/src/data/{design,diagrams}/tictactoe.js README.md
```

**Step-by-Step Resolution** — **Resolved.** Each claim was traced to production construction,
wiring, invocation, and tests rather than being satisfied by terminology alone.

1. **Movie Ticket — resolved 2026-09-09.** Removed `SeatMapNotifier` and
   `SeatAvailabilityObserver`: the interface had zero implementations, the subject had zero
   registered subscribers, and every publish call was therefore a no-op. Removed the notifier
   constructor field and method parameters from `MovieTicketService`/`SeatLockManager`, then
   corrected README, design, diagram, and repository-context claims. The module continues to
   demonstrate its genuine pricing Strategy + Factory and seat Factory patterns. Validation:
   all 29 focused Movie Ticket tests, all 2,277 backend tests, all 396 frontend tests, and the
   production build passed; the entry chunk remained 268.34 kB.
2. **Zomato — resolved 2026-09-09.** Replaced the README's payment-Strategy/Observer labels with
   the production-wired delivery-fee Strategy + Factory. Updated repository context and frontend
   design/diagram data to show the three concrete fee policies, their selection boundaries, and
   the live/simulation call path. Payment and notification prose now accurately describes direct
   `PaymentMethod`/`PaymentStatus` modeling and persisted `Notification` records rather than
   nonexistent `PaymentProcessor` or Observer abstractions. Validation: all 14 focused delivery-fee
   tests, all 381 design-data checks, all 2,277 backend tests, all 396 frontend tests, and the
   production build passed; the entry chunk remained 268.34 kB.
3. **Tic Tac Toe — resolved 2026-09-09.** Added `GameCommand` with three production implementations:
   `PlaceMoveCommand` owns typed validation, execution, and exact LIFO reversal;
   `UndoMoveCommand` invokes that reversal; `ResetGameCommand` owns reset. `TicTacToeService`
   invokes them under the existing per-game lock and maintains separate live/simulation command
   histories, clearing history on reset. Five command-specific tests prove validation, all three
   implementations, polymorphic execution, exact undo, and LIFO enforcement; the existing service
   and concurrency tests prove production wiring. Validation: all 25 focused Tic Tac Toe tests,
   all 381 design-data checks, all 2,282 backend tests, all 396 frontend tests, and the production
   build passed; the entry chunk remained 268.34 kB.

**Preventative Measures** — A pattern claim must include four pieces of evidence: the abstraction,
at least two meaningful implementations where polymorphism is claimed, production wiring, and a
test proving runtime behavior. Content audits should trace every diagram edge and pattern bullet
to those artifacts. The portfolio rubric should score a missing pattern honestly instead of
rewarding decorative interfaces or pattern terminology.

## RCA-067: Digital Wallet Locked Every Balance Write but Read the Same Plain `double` Without the Lock

**Overview & Severity** — High, **Resolved** (2026-09-08). Digital Wallet correctly serialized
credits, debits, and transfers with per-wallet `ReentrantLock`s, but its read APIs bypassed those
locks. A completed write therefore had no Java Memory Model happens-before relationship with a
concurrent balance reader, and multi-wallet snapshots could observe only one side of a transfer.

**Symptoms & Error Logs** — There was no deterministic exception or log. The flaw was identified
by reviewing `GET /api/wallet/{walletId}/balance`: `WalletService#getBalance` retrieved a mutable
`Wallet` from `ConcurrentHashMap` and immediately read its plain `double balance`, while every
command wrote that field under a wallet lock. The same unsafe shape existed in `getWallet`,
`getAllWallets`, `WalletRepository#totalBalance`, sim snapshots, and the response assembly after a
command released its lock. On common 64-bit JVMs a single `double` read is normally physically
atomic, but that does not provide freshness or a happens-before edge; Java code still had a data
race. The map protected its own structure and reference publication, not later field mutations in
the stored object.

The aggregate case was more severe than a merely stale value. `TransferCommand` deliberately
updates the sender and recipient as two field assignments while holding both locks. An unlocked
`totalBalance`/wallet-list traversal could run between those assignments and temporarily report
that money had disappeared (or appeared for the reverse assignment order), even though the
transfer itself was correctly atomic to other writers.

**Root Cause** — The locking design was reviewed only from the mutation side. Its documentation
said balance was "only ever mutated" under a per-wallet lock, but did not state that every reader
of a non-volatile lock-guarded field must acquire the same lock. `ConcurrentHashMap` was
incorrectly allowed to imply safety for the mutable `Wallet` values it contained. Returning those
live objects introduced a second boundary error: even if the service had locked while returning a
wallet, Jackson would read it later, after the method released the lock, so serialization could
still race the next mutation.

**Diagnostic Commands**
```bash
rg -n "getBalance|getWallet|getAllWallets|totalBalance|setBalance|ReentrantLock" \
  backend/src/main/java/com/lld/digitalwallet backend/src/test/java/com/lld/digitalwallet
sed -n '1,150p' backend/src/main/java/com/lld/digitalwallet/service/WalletService.java
sed -n '1,120p' backend/src/main/java/com/lld/digitalwallet/model/Wallet.java
mvn test -Dtest=WalletServiceTest,WalletCommandTest,WalletRepositoryTest,WalletConcurrencyTest
```

**Step-by-Step Resolution** — Added shared read helpers in `WalletService`. A single balance or
wallet read acquires that id's writer lock; all-wallet and sim snapshots obtain every relevant lock
in ascending wallet-id order, copy every field into detached `Wallet` values, then unlock in
reverse. This matches `TransferCommand`'s canonical ordering, so snapshot reads cannot introduce a
deadlock and cannot linearize between the sender debit and recipient credit. `createWallet` now
publishes and copies the new wallet while holding its future mutation lock.

Removed `WalletRepository#getAllWallets` and `totalBalance`, because the repository does not own
the locks needed to implement either safely; it now exposes only sorted wallet ids for the
service's locked snapshot traversal. `CreditCommand`, `DebitCommand`, and `TransferCommand` capture
their resulting balance(s) while still inside the locked mutation and expose those captured values
to response/event assembly, eliminating the unlocked post-command rereads. `getSimSnapshot` is
also synchronized and returns detached locked snapshots.

Added two deterministic regression tests with a `PausingWallet`: one pauses a credit after its
field write but before it releases the wallet lock and proves `getBalance` cannot return; the other
pauses a transfer after the sender debit and proves `getAllWallets` cannot expose the half-transfer.
A service test also proves mutating a returned wallet/snapshot cannot alter repository state. The
four Digital Wallet test classes pass: 44 tests, zero failures.

**Preventative Measures** — Every field guarded by a lock must document both sides of the
protocol: all writes *and reads* use that lock. Thread-safe collections protect collection
operations, not arbitrary mutations of stored values. APIs must return immutable DTOs or detached
snapshots when serialization happens after a lock is released. Multi-aggregate reads must acquire
the same locks in the same global order as multi-aggregate writes, and concurrency suites should
pause a writer inside its critical section to prove readers cannot observe intermediate state.

## RCA-089: Seven Pages Bypassed the Shared Shell and Splitwise Crashed on Load Failure

**Overview & Severity** — Medium. Airline, coffee-machine, library, linkedin, ludo,
movie-ticket and vending-machine hand-rolled their own header, tab bar, theme toggle,
source links and design/diagram panels instead of using `LldPage`. They had no
`role="tablist"`/`aria-selected`/arrow-key tab semantics and forgot the open tab on return.
Three had no link back to the module library, and six rendered a second theme toggle beside
the global one. Separately, Splitwise blanked its page whenever the initial user load failed.

**Symptoms & Error Logs** — An intercepted Chromium run that answered every `/api` call with a
typed 503 recorded one page error, on Splitwise only:

```text
Minified React error #31 … args[]=[object Error]
(Objects are not valid as a React child)
```

A source scan found the seven routed `*Page.jsx` files with no `<LldPage>`, and zero
`role="tablist"`, `aria-selected` or `sessionStorage` usage in any of them.

**Root Cause** — The pages predate, or were written alongside, the shared shell. Earlier
migrations (pubsub, hotel, shoppingcart) were done one at a time, and nothing failed when a
page bypassed `LldPage`. In Splitwise, five `.catch(setError)` calls stored the `Error` instance
itself, which `{error}` then rendered as a React child. Three of its error renders were early
returns (`if (error) return <div…>`), which the RCA-088 banner contract did not match, so
they were also not live regions and offered no retry.

**Diagnostic Commands**
```bash
cd frontend/src
grep -L "LldPage" lld/*/*Page.jsx
grep -rn "catch(set" --include='*.jsx' .
grep -rnE "if \((error|err)\) return \(?\s*<div" --include='*.jsx' .
node browser-check.cjs <out> <routes>   # intercepted Chromium, /api answered with 503
```

**Step-by-Step Resolution**

1. Moved the seven pages onto `<LldPage module title icon tabs>` with a render prop, keeping
   their tab ids, labels, order and default tab. Built-in design/diagram/sequence panels now
   come from the shell. Removed the page-level `ThemeToggle`, `GithubSourceLinks`, back links
   and decorative "Module #N" text. Domain subtitles and user pickers now sit at the top of the
   page content.
2. Preserved programmatic tab changes (linkedin's "Message" button) through
   `children(tab, setTab)`. Airline, library and linkedin used to reset the simulation sandbox
   when the Simulation tab was clicked; a `ResetOnEnter` child now runs that reset once when the
   Simulation content mounts. Movie-ticket's history fetch moved into a `BookingHistoryTab`
   component that fetches on mount and on user change, the same triggers as before.
3. Lost by design: live count badges on airline, library and linkedin tabs, and the
   per-tab description lines on coffee and vending. The shared tab bar takes plain labels.
4. Splitwise now stores `err.message`. Its three early-return errors render a shared
   `LoadError` (`role="alert"` with a Retry button that reruns the load).
5. Guards: `accessibilityContracts.test.js` requires every routed page to contain
   `<LldPage`, and its banner pattern now also matches early returns.
   `loadFailureStates.test.jsx` proves Splitwise shows the alert and recovers on Retry.

**Preventative Measures** — A new page that bypasses the shell or renders an unlabelled error
now fails the default suite. Browser checks should include a run where every API call fails,
not only seeded success states. That run still shows 28 routes rendering no message on a typed
API failure; this is tracked in the completion matrix as the next batch.

## RCA-088: Outcome Banners Were Silent to Screen Readers and Status Colours Failed AA

**Overview & Severity** — Medium accessibility defect across 46 module pages and the shared
theme. Success, rejection and error banners rendered visually but were not live regions, so
screen-reader users received no feedback after an action or a failed request. Separately, the
light-theme status tokens failed WCAG AA (4.5:1) when used as text on their own tints, the
pattern most banners use: `--success` 2.95:1, `--danger` 4.14:1, `--warning` 2.86:1,
`--info` 3.61:1; dark `--danger` 4.35:1. Digital Wallet also swallowed wallet-list and
history load failures (`console.error`), leaving an unexplained empty state.

**Symptoms & Error Logs** — No runtime error. A static scan found 77 conditional banners of
the form `{error && <div …>}` with no `role`, and zero `role="status"`/`role="alert"` in the 35
pages without shared playback. Hardcoded banners in airline, library and linkedin used white on
`#10b981` (2.54:1) and white on `#ef4444` (3.76:1). The coffee-machine and vending-machine
errors used `#ef4444` on a 12% tint (3.22:1).

**Root Cause** — Each page hand-built its banners with inline markup, so no shared component
supplied live-region semantics. The status tokens were chosen as accent colours and were
later reused as body-text colours on tinted backgrounds without a contrast check. Nothing in CI
guarded either property.

**Diagnostic Commands**
```bash
cd frontend/src/lld
grep -n "{\(message\|error\|simError\|banner\|notice\) && " */*.jsx | grep -v role=
npx vitest run src/__tests__/accessibilityContracts.test.js
node browser-check.cjs <out-dir> digital-wallet,coupon,airline   # intercepted Chromium run
```

**Step-by-Step Resolution**

1. Added `role="alert"` to error banners and `role="status"` to success/outcome banners.
   Banners whose type varies at runtime choose the role from that type (`message.type`,
   `statusMsg.type`, `banner.kind`, `banner.bad`, `alert.status`). Rate Limiter and Thread
   Pool outcome banners are `status` because throttling and rejection are valid domain
   results, not failures. The persistent log lines in cricinfo, course-registration and
   restaurant became `role="status"` regions.
2. Darkened the light-theme status tokens without changing hue (`--success #127235`,
   `--danger #c21d1d`, `--warning #a14a07`, `--info #0369a1`), and lowered the dark
   `--danger-bg` alpha from 0.15 to 0.12. Every token now reaches at least 4.5:1 on its own
   tint over both `--bg-card` and `--bg-primary`. Brightening dark `--danger` instead would
   have pushed white-on-solid usage from 3.35:1 to 2.52:1 (caught by the intercepted Chromium
   run on Stock Brokerage), so the dark solid colour is unchanged. Light-theme white-on-solid
   rises to about 6:1.
3. Moved the airline, library and linkedin banners to tinted token backgrounds with
   `--text-primary` text and a coloured edge, as are Stock Brokerage's solid
   `.sb-banner` variants. The coffee and vending errors now use the danger tokens.
4. Digital Wallet now shows a load-failure alert ("Retrying automatically every 8 seconds")
   and reports history-load failures in its existing alert, instead of logging them.
5. Added `accessibilityContracts.test.js`. It fails on any conditional banner without a
   role (and requires the scan to keep matching more than 70 real banners). It also
   computes token contrast on tints for both themes.

**Preventative Measures** — Keep the contract test in the default suite. New banners need a
role. Dark-theme white text on solid status tokens is still 1.9–3.35:1 at 69 sites (buttons,
badges, step dots). Dedicated solid/`--on-*` tokens are tracked in the completion matrix,
because one token cannot serve both text-on-tint and white-on-solid in dark mode. New status tokens need 4.5:1 on their own tint. Visual checks should cover error
states, not only seeded success states. The intercepted-Chromium script fails every `/api`
call, so each page's error banner renders in every theme and viewport.

## RCA-087: Welcome Tour Added a Duplicate History Entry on Arrival from the Learning Hub

**Overview & Severity** — Medium navigation defect found while testing the learning
network in Chromium. First-time arrivals could not return to the hub with one Back action.

**Symptoms & Error Logs** — After following the hub's LLD link, browser Back stayed
on the LLD homepage. The cross-project check timed out waiting for the hub URL
(`page.waitForURL: Timeout 60000ms exceeded`).

**Root Cause** — The automatically opened welcome step always called
`navigate('/')`, even when already on that route. React Router pushed a second
home entry, hiding the original cross-origin arrival immediately behind it.

**Diagnostic Commands** — Inspected `SiteTourContext.jsx`,
`WebsiteTour.jsx`, and `tour/tourSteps.js`; reproduced the hub → LLD → Back
journey against built assets with Playwright request interception, without servers.
Ran `npx vitest run src/__tests__/siteTour.test.jsx src/components/LearningNetworkNav.test.jsx --maxWorkers=1`.

**Step-by-Step Resolution**

1. Added the current router pathname to the tour preparation context.
2. Made the welcome step navigate only when its destination differs from that pathname.
3. Added regressions proving Back reaches the previous entry and manual welcome
   still navigates home when opened from a module.
4. The focused suite passes all 15 tests; the production build passes. Chromium
   confirms hub → LLD → Back and Learning Home from home and deep routes.

**Preventative Measures** — Keep history behavior in the tour regression suite.
Validate cross-project Back navigation with first-visit onboarding enabled, not
only with returning-user storage fixtures.

## RCA-086: Status Banners Were Cleared Early by Stale Timers

**Overview & Severity** — Low/Medium UX defect across 14 pages (airline, blackjack,
cachelibrary, coupon, kvstore, library, linkedin, locker, payment, pubsub, shoppingcart,
stock-brokerage, webcrawler, workflow). A success or error banner could disappear well
before its intended display time, and errors vanished after four seconds whether or not
the user had read them. Found during the UI completion program's static scan; no data was
corrupted because banners are presentation only.

**Symptoms & Error Logs** — No console error. Reproduction: trigger an action, wait three
seconds, trigger a second action. The second banner disappears about one second later,
because the first action's timer fires and clears whatever is currently shown. Leaving the
page within four seconds left the timer pending against an unmounted component.

**Root Cause** — Each page duplicated the same helper:
`setMessage(value); setTimeout(() => setMessage(null), 4000)`. The timer ID was never
stored, so a newer message could not cancel an older timer and unmount could not cancel any
timer. The helper also treated errors like confirmations, so an actionable rejection had
the same short lifetime as a success notice.

**Diagnostic Commands**
```bash
cd frontend/src/lld
grep -n "setTimeout(() => set\(Message\|StatusMsg\|Banner\|Notice\)" */*.jsx
npx vitest run src/__tests__/transientMessage.test.jsx
npx eslint .   # compare warning count with the 16-warning baseline
```

**Step-by-Step Resolution**

1. Added `hooks/useTransientMessage(empty, duration)`: it stores the timer, cancels the
   previous timer on every new message, cancels on unmount, and keeps `type`/`kind ===
   'error'` messages until replaced or cleared.
2. Replaced the duplicated helpers' state and timers in all 14 pages; each page's banner
   markup and message shape are unchanged. Pages with an object empty value hoist it to a
   module constant so the reset value is stable.
3. In airline, the hold-expiry interval now sets the banner directly and lists the stable
   setter as a dependency; this also kept lint at its 16-warning baseline.
4. Moved the coffeemachine, vendingmachine and stackoverflow animation flags onto the same
   hook; `show(value, 0)` holds the brew/spin flag while the request is pending.
5. Added fake-timer tests for the stale-timer race, error persistence, the caller-supplied
   empty value, and unmount cleanup.

**Preventative Measures** — Status banners should use `useTransientMessage` instead of a
raw `setTimeout`. Any new timer in a page must store its ID and clear it in an effect
cleanup. The same scan found three short animation flags with the same untracked-timer
shape (coffeemachine brew, vendingmachine slot spin, stackoverflow rejection flash); they
now use the hook too, with a per-call `ms` of 0 to hold a flag while a request is pending.

## RCA-085: Workflow Race-Test Scheduling Assumption Temporarily Blocked PR CI

**Overview & Severity** — Low: PR #150's first backend check failed in an unchanged workflow
test. The identical commit passed the local suite, push CI, and the failed job's rerun.
The immediate CI interruption is cleared; the underlying flaky assertion remains a separate
test-maintenance follow-up, not a product fix included in the concurrency UI work.

**Symptoms & Error Logs** — Run `37228457288`, first attempt:

```text
WorkflowConcurrencyTest.approveAndEscalateRaceNeverBothTakeEffect:111
over 300 rounds escalate should win at least once ==> expected: <true> but was: <false>
Tests run: 2304, Failures: 1, Errors: 0, Skipped: 0
```

**Root Cause** — After asserting exactly one winner in each race, the existing test also
requires both contenders to win at least once across 300 rounds. A shared start latch does
not guarantee scheduler fairness; all rounds may legitimately favor the approver. The failure
was this distribution assertion, not the per-round atomicity invariant. No workflow source or
test changed in this PR; all changed-module tests passed on the first CI attempt.

**Diagnostic Commands** — Compare the failed assertion and the unchanged successful runs:

```bash
gh run view 37228457288 --log-failed
sed -n '45,114p' backend/src/test/java/com/lld/workflow/WorkflowConcurrencyTest.java
gh run view 37228451175
gh run rerun 37228457288 --failed
gh pr checks 150 --watch --interval 15
```

**Step-by-Step Resolution** — Inspect the actual failed test, distinguish scheduling coverage
from race safety, and confirm the local 2304-test suite and independent push backend job
passed. Rerun only the failed PR backend job without modifying or weakening any test. Its
second attempt passes all 2304 tests; frontend, security, and deployment checks also pass.
Document the incident and recheck CI after this documentation commit before merging.

**Preventative Measures** — Keep merge blocked while any required check is red. Preserve
logs and disclose reruns rather than treating flaky failures as product regressions. In a
separate test-maintenance change, exercise each legal ordering deterministically and retain
the simultaneous-race safety assertions; do not require random scheduling to cover both
outcomes or alter unrelated backend behavior as part of UI work.

**Resolution (follow-up test-maintenance change)** — `WorkflowConcurrencyTest` no longer
asserts the win distribution. The 300-round simultaneous race keeps, and tightens, its
per-round atomicity checks: exactly one contender takes effect; the loser receives the
matching typed rejection (`InvalidStepTransitionException` for a stale escalation,
`UnauthorizedApproverException` for a manager approval after escalation); and the final
status, step-0 decision and approver, `currentStepIndex`, and still-pending Director step all
match the winner. Unexpected exceptions now fail the round. Each legal outcome is pinned by two
sequential tests and two contended-lock tests. In the contended tests, the test thread holds
the fair per-instance `ReentrantLock` and starts each racer in turn, waiting on
`hasQueuedThread` until it is queued. No sleeps or reruns. The class has 6 tests (was 2); the
backend suite has 2308. No production code changed.

---

## RCA-084: Concurrency Replays Merged Independent Maps and Invented Worker State

**Overview & Severity** — Medium: concurrency demonstrations could misrepresent backend
state. The Concurrent HashMap view merged two independent map objects into one segment grid;
ordering views inferred live worker states and H2O cleared acquired atoms at bonding rather
than at each recorded departure. Standalone playback also lacked shared lifecycle safeguards.

**Symptoms & Error Logs** — Counter entries and configuration entries appeared to share
segment locks despite separate backend objects. FooBar changed lowercase backend tokens into
title case. Printed events were labelled as completed semaphore handoffs although the release
occurs later; H2O atoms vanished before their DEPARTED events. These are semantic errors, not
server exceptions. Invalid draft settings could drive local preview allocation.

**Root Cause** — Trace events identified a segment index but not its owning map. Frontend
projections guessed thread/lock state from partial observations and generated previews from
draft values. Four ordering APIs return `events`, while the shared playback originally only
accepted `trace`, leaving these modules on independent timer/request implementations.

**Diagnostic Commands** — Inspect event recording relative to mutation/unlock and run the
focused regressions without starting application servers:

```bash
rg -n 'new StripedHashMap|recorderFor|SEGMENT_LOCK_RELEASED|unlock' backend/src/main/java/com/lld/concurrency/concurrenthashmap
cd backend && mvn -Dtest=ConcurrentHashMapServiceTest,StripedHashMapTest,StripedHashMapConcurrencyTest,FooBarServiceTest,ZeroEvenOddServiceTest,FizzBuzzServiceTest,H2OServiceTest test
cd frontend && npx vitest run src/__tests__/concurrencyRecordedReplay.test.jsx src/__tests__/recordedTrace.test.jsx src/__tests__/recordedTraceApi.test.js
```

**Step-by-Step Resolution** — Add typed COUNTERS/CONFIG map-source telemetry to every
Concurrent HashMap event while preserving the shared sequence and existing business logic.
Fold each map independently, reject recordings missing identity, and label release events as
announcements rather than unlocked state. Inspect eight segments per page. Extend shared
playback to select the backend's event collection, and use it for all five modules. Preserve
actual printed tokens, track atom acquisitions by thread until matching departures, and show
worker observations instead of invented live states. Bound output/worker/log rendering and
validate native forms before requesting a run. Abort pending browser requests on departure,
discard late responses, and preserve previous recordings after failures.

**Preventative Measures** — Require explicit object identity when independent objects share
indices. Inspect exactly where telemetry is emitted relative to locks, barriers, and releases.
Do not infer thread termination, permit counts, parity, hashing, or output in the browser.
Test intermediate and reverse-seek projections, malformed telemetry, large recordings,
parameter validation, failed reruns, and pending-request cleanup in both themes and on mobile.
During validation, give output and worker panels distinct run-scoped React keys: sharing a
key between sibling panels can duplicate stale output when stepping backwards.

**Validation** — 2304 backend tests and 575 frontend tests pass; package/build and both chunk
budgets pass. Lint reports zero errors, with 16 unchanged warnings elsewhere. Chromium checks
all five routes at 320px light, 390px dark, and 1280px light with reduced motion, using recordings
generated directly by the Java services and intercepted static assets/API responses (no
application servers started). Checks include keyboard seeking, exact output, map separation,
H2O acquisitions/departures, bounded lists, failed reruns, stopped waits, and tab departure.

---

## RCA-083: Sort and Queue Replays Claimed State Their Traces Did Not Record

**Overview & Severity** — Medium. Merge Sort and Blocking Queue duplicated the detached
replay-timer lifecycle from RCA-082 and presented inferred state as a backend observation.

**Symptoms & Error Logs** — Merge Sort changed its displayed array on every `MERGE_WRITE`,
even though Java writes those values into a scratch buffer and commits them only at
`MERGE_COMPLETE`. Blocking Queue labelled an inferred last-event thread as the current
lock owner; no lock-release event exists in its trace. Its fixed three-column scene overflowed
narrow screens. Invalid draft queue capacities could reach `Array.from({ length: capacity })`
before validation, creating large render allocations. Merge Sort silently rounded/clamped
invalid settings instead of explaining why they were rejected. Both pages discarded previous
recordings before a new run succeeded and could start replay intervals after tab departure.

**Root Cause** — Visual reconstruction treated every merge write as a committed array write
and the last event as proof of live lock ownership. Backend facts, draft settings, and replay
state were not separated. Buttons bypassed native form validation and async callbacks owned
timers without abort/generation guards. Queue columns had fixed 200px side widths.

**Diagnostic Commands**
```bash
rg -n 'MERGE_WRITE|MERGE_COMPLETE|arraycopy' backend/src/main/java/com/lld/concurrency/mergesort
rg -n 'record|await|unlock' backend/src/main/java/com/lld/concurrency/blockingqueue/model/BoundedBlockingQueue.java
cd frontend && npx vitest run src/__tests__/sortQueueReplay.test.jsx src/__tests__/recordedTraceApi.test.js
cd backend && mvn -Dtest=MergeSortServiceTest,ParallelMergeSorterTest,ParallelMergeSorterConcurrencyTest,BlockingQueueServiceTest,BoundedBlockingQueueTest test
```

**Step-by-Step Resolution** — Move both modules to the shared recorded-trace hook and local
playback controls, pass caller abort signals, and key each tab's recording lifecycle. Validate
required integer inputs before submitting, preserve earlier successful recordings on failure,
and allocate views only from returned data. Display separate scratch and committed arrays;
apply recorded writes to scratch and commit the recorded range on merge completion. Show
only recorded task ranges and last-applied worker events, not predicted tasks or live locks.
Rebuild FIFO contents from successful queue events and label logical order separately from
physical ring indices. Use responsive queue columns, collapsed large worker rosters, and
16-index windows shared by both arrays, with paginated full traces and separate backend
summaries. Move ordered trace markers inside the scroll container so multi-digit event
numbers are not clipped by its fixed left padding.

**Preventative Measures** — Trace event names are not sufficient: inspect where the backend
records them relative to mutations, waits, and lock release. Do not invent missing lifecycle
facts. Test intermediate states, zero/signed values, interleaved tasks, reverse seeking,
invalid drafts, preserved errors, and late responses. Verify narrow layouts, keyboard controls,
both themes, and reduced motion without starting application servers.

## RCA-082: Recorded Experiments Started Replay Timers After Tab Departure

**Overview & Severity** — Medium. TTL Cache and Bloom Filter used separate replay loops
that could create timers after unmount, discard earlier successful recordings on failure,
and confuse a completed experiment's recording with current live state.

**Symptoms & Error Logs** — Leaving a tab during its backend request did not prevent the
late response from creating a new replay interval after cleanup had already run. The UI
offered no pause, backwards step, seek, or replay-without-rerun controls. Editing an invalid
Bloom bit-size draft could reach `Array(bitSize)` before backend validation, causing
`RangeError: Invalid array length`; large arrays rendered thousands of cells in a long strip.
TTL's recording was labelled live cache state and presented a countdown derived in the client.

**Root Cause** — Each page created intervals inside an awaited request handler without
an abort signal, lifecycle/generation guard, or mounted check. Draft configuration directly
controlled render allocation, backend collection and replay shared one button, and error
handling cleared the previous result before a new recording succeeded.

**Diagnostic Commands**
```bash
rg -n 'setInterval|Array\(bitSize\)|LIVE CACHE' frontend/src/lld
cd frontend && npx vitest run src/__tests__/recordedTrace.test.jsx src/__tests__/recordedTraceApi.test.js
cd backend && mvn -Dtest=TtlCacheServiceTest,BloomFilterServiceTest test
```

**Step-by-Step Resolution** — Add a shared recorded-trace lifecycle hook with serialized
explicit runs, caller abort signals, late-response generation checks, and effect-owned replay
timers. Load recordings paused, provide local pause/step/seek/rewind/final-state controls, and
preserve the previous result on errors. Clearly distinguish stopping the browser wait from
cancelling backend threads. Validate form parameters before submitting and allocate Bloom
cells only from returned run data. Render bit windows and paginated, labelled full traces.
Show TTL changes solely from recorded put/removal events, and keep server summaries separate
from the selected replay state. Add regressions for cancellation, duplicate runs, backwards
seeking, timers, invalid drafts, empty traces, signal forwarding, and large recordings.

**Preventative Measures** — Do not create detached playback intervals inside async run
callbacks. Guard every late response and cancel local work on unmount; never claim that aborting
HTTP stops server computation. Keep draft inputs separate from committed recording parameters,
never rerun the backend to rewind a trace, and verify large data, narrow layouts, both themes,
keyboard navigation, and reduced-motion behavior without starting application servers.

## RCA-081: Resilience Walkthroughs Continued After Failures or Leaving the Page

**Overview & Severity** — Medium. Circuit Breaker and LRU Cache had independent demo
controllers that could advance after failed requests or keep mutating a sandbox after the
visitor left the simulation tab.

**Symptoms & Error Logs** — Circuit Breaker's catch path incremented progress after any
exception, treating transport failures like an expected rejected call. LRU's fixed-delay
workload had no cancellation or catch/finally recovery, and manual writes, policy changes,
reset, and background polling could overlap it. A cache miss claimed to query a persistent
database even though the backend is entirely in memory. Placeholder-only inputs and fixed
dark scene styling made the controls less accessible and inconsistent in light mode.

**Root Cause** — The pages coordinated side effects with local state and an uncancellable
async loop instead of the shared serialized playback hook. Circuit Breaker conflated HTTP
failures with its backend's successful snapshot containing a `CALL_REJECTED` event. LRU's
illustration mixed real cache telemetry with an invented database fallback, without explaining
that counters persist across resets.

**Diagnostic Commands**
```bash
rg -n 'runAutoScenario|setStep|simCall|Querying DB' frontend/src/lld
cd frontend && npx vitest run src/__tests__/resilienceSimulation.test.jsx src/__tests__/simulationPlayback.test.jsx
cd backend && mvn -Dtest=CircuitBreakerServiceTest,LruCacheServiceTest test
```

**Step-by-Step Resolution** — Replace the bespoke controllers with shared playback and
reset-required error recovery. Split breaker clock advancement and trial calls into separate
steps, verify expected event types, and show the actual post-call phase. Initialize the cache
guide with an explicit clear, capacity five, and LRU policy; remove simulation polling and
the detached workload loop. Preserve manual experiments after completion through the same
serialized action gate, with labelled forms and explicit capacity/policy submissions. Render
theme-aware server snapshots, retain cumulative counters/logs honestly, and describe misses
without a fabricated database call. Add frontend recovery/control regressions and real backend
scenario tests proving the expected outcomes and isolation from live state.

**Preventative Measures** — Never count a failed request as a completed step or conflate
domain events with transport errors. Cancel scheduled actions on tab departure, serialize
manual mutations with guided actions, and require explicit reset after ambiguous failures.
Verify reset semantics against backend code, label forms independently of placeholders, and
check narrow screens, both themes, and reduced motion without starting application servers.

## RCA-080: Game Walkthroughs Misrepresented Random Outcomes and Retried Ambiguous Actions

**Overview & Severity** — Medium. Ludo, Chess, and Snakes & Ladders simulations had
inconsistent progress, unsafe recovery, and misleading board or outcome descriptions.

**Symptoms & Error Logs** — Ludo advertised capture and exact-home milestones that random
rolls did not guarantee. Its client-selected token could be blocked or overshoot. Dice-game
request failures could reject without an error handler, and the UI could retry an action
after its mutation succeeded but the log response failed. Snakes & Ladders displayed initial
position 0 as cell 1 and inferred the wrong actor on a winning roll. Chess's fixed-width
simulation board exceeded narrow screens. These were code-path defects, not server startup errors.

**Root Cause** — Per-page asynchronous controllers tracked progress independently of
committed backend state. Ludo duplicated token-choice rules in the client, random games used
scripted-outcome labels, and the snakes board used hardcoded connections and falsy fallbacks.

**Diagnostic Commands**
```bash
rg -n 'autoAct|position \\|\\||simRoll|nextMoveAction' frontend/src/lld
cd frontend && npx vitest run src/__tests__/gameSimulation.test.jsx src/__tests__/simulationPlayback.test.jsx
cd backend && mvn -Dtest=LudoServiceTest,ChessServiceTest,SnakeLaddersServiceTest test
```

**Step-by-Step Resolution** — Replace the three bespoke playback controllers with the
shared serialized hook and accessible controls. Advance only after state and telemetry
reads succeed; preserve the last committed result and require sandbox reset on failure.
Expose Ludo's legal token indices under the existing game lock, sharing the legality query
with automatic turn passing. Use truthful finite random-roll guides, server-supplied board
connections, exact player positions, and responsive labelled chess squares. Allow guarded
post-guide dice play and read-only review after a winner. Add focused rule, progress,
duplicate-request, free-play, and recovery regressions without starting application servers.
Use numeric dice labels in Ludo's sandbox board after browser inspection exposed an unavailable
emoji glyph, preserving the live board's existing presentation.

**Preventative Measures** — Keep move legality and winner determination on the backend.
Never promise random milestones or retry an ambiguous mutation automatically. Test zero
positions, early completion, failed telemetry reads, and legal token choices; verify layouts
at narrow widths in both themes and with reduced motion enabled.

## RCA-079: Vehicle Illustrations Depended on Unavailable Emoji Fonts

**Overview & Severity** — Low, resolved during browser verification of the fleet
simulation refresh. Decorative vehicles were not consistently visible across environments.

**Symptoms & Error Logs** — Headless Chromium screenshots showed empty replacement
glyph boxes where traffic and rental vehicle emoji should appear. No JavaScript or API
error accompanied the missing illustrations.

**Root Cause** — Vehicle artwork was text relying on a platform-provided emoji font.
The WSL Chromium environment did not provide those glyphs, unlike typical Windows browsers.

**Diagnostic Commands** — Capture Traffic Signal and Car Rental walkthroughs using
Chromium at 390px and inspect the screenshots, alongside the SVG text nodes.

**Step-by-Step Resolution** — Replace decorative vehicle emoji with small inline SVG
shapes. Keep textual server-status summaries as the accessible equivalent, and repeat
light/dark, mobile, and reduced-motion browser checks without installing platform fonts.

**Preventative Measures** — Use code-native vector shapes for essential scene artwork;
do not depend on emoji availability for an illustration. Verify the production build
in an environment without the author's desktop fonts.

## RCA-078: Fleet Walkthroughs Retried Ambiguous Mutations and Misreported Race Outcomes

**Overview & Severity** — Medium, resolved during the Elevator, Traffic Signal, and
Car Rental playback rollout. Network failures could leave partially committed sandbox
actions available for retry, and rental race results could name a nonexistent winner.

**Symptoms & Error Logs** — Traffic Signal offered "Retry Step" after any failed clock
advance, although the server could already have advanced. Car Rental's seed/pickup/return
steps combined mutations, could be rerun after partial failure, and assumed Cleo won
whenever Ben's request failed, including when both requests failed. Elevator's busy
wrapper had no catch, so rejected API promises did not populate its error panel.

**Root Cause** — Local step state was used as an action/retry gate without acknowledging
unknown server outcomes. Rental's Promise.allSettled results were interpreted without
checking winner count, pending status, or the losing error's HTTP/domain contract.

**Diagnostic Commands** — Inspect the old simulation handlers; run
`cd frontend && npx vitest run src/__tests__/fleetSimulation.test.jsx`.

**Step-by-Step Resolution** — Adopt serialized shared playback and require reset after
ambiguous failures. Separate rental pickup and return, retain returned reservation IDs,
require exactly one pending winner and one typed availability conflict, and refresh
the fleet/ledger after each step. Elevator errors now stop visibly, and maintenance is
described as changing the next dispatch rather than reassigning passengers in transit.

**Preventative Measures** — Cover transport failures, both-success/both-failure races,
wrong conflict codes, partial initialization, returned IDs, and reset completion. Keep
clock advancement explicit and distinguish completed playback from completed business work.
Preserve free-form exploration behind the same action lock and reset guard rather than
reintroducing an independent request lifecycle after a guide finishes.

## RCA-077: Fixed Site Utilities Obscured Page Controls

**Overview & Severity** — Medium, resolved during mobile playback validation. Global
documentation and theme controls covered page headings and simulation progress.

**Symptoms & Error Logs** — Chromium screenshots at 390px showed the Swagger link
overlapping "Guided simulation". Desktop screenshots also hid the progress summary
when the page scrolled. No JavaScript error was required to reproduce the overlap.

**Root Cause** — The application layout positioned its utilities at a fixed top-right
coordinate with a high stacking order, without reserving space in the document flow.

**Diagnostic Commands** — Inspect `Layout` in `frontend/src/App.jsx`; capture the
commerce simulation screens at 320px, 390px, and 1280px using Chromium.

**Step-by-Step Resolution** — Keep documentation and theme controls in a named,
wrapping navigation row before the page content rather than overlaying it. Add a
layout regression test and repeat the browser walkthrough and screenshot checks.

**Preventative Measures** — Reserve document space for persistent utilities and
inspect scrolled as well as initial layouts; a lack of horizontal overflow does not
prove that floating controls leave important content unobscured.

## RCA-076: Commerce Demos Advanced After Failed or Overlapping Actions

**Overview & Severity** — Medium, resolved in the Zomato, Splitwise, and Movie Ticket
Booking playback rollout. Progress could imply an action succeeded without a committed response.

**Symptoms & Error Logs** — Movie Ticket Booking's interval dispatched the next action from
inside a state updater regardless of whether the current action had finished. It advanced
before awaiting responses, swallowed hold failures, and cancelled hardcoded booking ID 1.
Zomato treated every cancellation failure, including network errors, as an expected 409 guard.
Splitwise's initial step advanced locally without resetting stale sandbox users and balances.

**Root Cause** — Each demo had independent step setters and error handling. Timer pacing
was allowed to dispatch mutations, and expected domain failures were not checked against
the shared status/code contract. IDs and initial state were partly assumed by the UI.

**Diagnostic Commands** — Inspect the old simulation handlers and interval; run
`cd frontend && npx vitest run src/__tests__/commerceSimulation.test.jsx`.

**Step-by-Step Resolution** — Adopt shared serialized playback and an explicit initialization
step. Retain IDs and state from committed responses, separate booking/expiry/cancellation actions,
refresh server snapshots and activity, and cancel future playback on unmount. Require the exact
expected domain error and status for demonstration guards; stop on unrelated errors or success.
Provide readable summaries, responsive layouts, and reduced-motion support.

**Preventative Measures** — Test all terminal actions, returned IDs, partial user creation,
settlement refresh, known versus unrelated rejections, unexpected successful conflicts, and
reset cleanup. Keep pacing separate from backend time and guard validation on the server.

## RCA-075: Zomato Simulation Delivered Orders Without Verifying the OTP

**Overview & Severity** — Medium, resolved during the simulation controls rollout. The
sandbox's delivery endpoint claimed OTP verification but accepted incorrect or missing OTPs.

**Symptoms & Error Logs** — `simDeliver(orderId, "0000")` changed an out-for-delivery order
to DELIVERED, incremented deliveries, released its agent, and logged "OTP verified" without
checking the supplied value. Live delivery checked the value using a raw exception.

**Root Cause** — The sandbox copied the delivery transition and agent-release logic but
omitted the live path's OTP comparison before mutation.

**Diagnostic Commands** — Inspect `ZomatoService#simDeliver` and `verifyOtpAndDeliver`;
run `mvn test -Dtest=ZomatoSimDeliveryTest,ZomatoServiceTest` in `backend`.

**Step-by-Step Resolution** — Use one OTP validator before either path mutates the order.
Return a typed `InvalidDeliveryOtpException` through the shared 400 error contract. Add
service tests proving invalid/null OTPs leave status, agent, counters, and events untouched,
and a MockMvc test for rejected then successful delivery.

**Preventative Measures** — Exercise rejection paths against the real sandbox service and
HTTP error contract. A visual OTP demonstration must rely on server validation, and a demo
must distinguish a known domain rejection from transport failures or unrelated errors.

## RCA-074: Playback Recovery Test Observed Reset Start Instead of Completion

**Overview & Severity** — Low, intermittent frontend CI test failure during the playback
rollout. The application reset worked, but its recovery test could assert too early.

**Symptoms & Error Logs** — One CI run failed in `mobilitySimulation.test.jsx` with
`expected '5' to be '1'` after reset; the parallel run and local suite passed.

**Root Cause** — Playback clears the error when reset starts, then commits progress after
the reset response. The test waited only for the alert to disappear and assumed progress
had already changed, making its assertion depend on scheduling.

**Diagnostic Commands** — `gh run view 37148761647 --job 111278023281 --log-failed`;
`cd frontend && npx vitest run src/__tests__/mobilitySimulation.test.jsx`.

**Step-by-Step Resolution** — Make both recovery tests wait for reset's committed progress
of one completed step, then assert that the error has cleared and no mutation was retried.

**Preventative Measures** — Await the outcome that proves an asynchronous operation has
completed. Clearing a loading indicator or an old error can signal only that a new operation
has started; it is not evidence that the response has been committed.

## RCA-073: Parking Scene Diverged from Assigned Spots and Uber Kept a Stale Final Snapshot

**Overview & Severity** — Medium, resolved in the Parking Lot and Uber playback rollout.
Simulation visuals and summaries could contradict the sandbox's actual state.

**Symptoms & Error Logs** — Parking highlighted the first visually empty cell even when the
server assigned a different vehicle type or floor. Its delayed animation callbacks survived
reset and could advance the scene again. Uber refreshed its snapshot only after the driver
race, so the final activity log missed OTP, arrival, and payment events; the final snapshot
step was labeled but never fetched. Async action failures were not handled consistently.

**Root Cause** — Independent local step setters, visual spot selection, and untracked timers
were separate from server responses. Uber kept ride updates and its event/driver snapshot in
different state variables, without refreshing the latter after subsequent mutations.

**Diagnostic Commands** — Inspect both simulation components and their `/sim/*` response
contracts; run `cd frontend && npx vitest run src/__tests__/mobilitySimulation.test.jsx`.

**Step-by-Step Resolution** — Replace both per-action control flows with shared serialized
playback. Initialize on explicit start/reset, derive Parking spaces and assigned highlighting
from server spot IDs, remove delayed step mutations, and use the payment event's actual receipt.
Give incorrect and correct OTP attempts separate guided steps. Refresh Uber snapshots after
each action and at the final step so payment, driver availability, and events stay current.
Stop after any failed action or follow-up read and require reset before continuing.

**Preventative Measures** — Test server-selected non-default parking assignments, distinct
preview/paid amounts, duplicate-click serialization, both OTP outcomes, final snapshot contents,
reset cleanup, and snapshot failure after a mutation. Keep business state in backend responses;
presentation steps and CSS transitions must never trigger business operations. The shared
executor receives the last committed result directly, so successive steps do not depend on
a rendered component closure having caught up with the prior response.

## RCA-072: Diagram Details Depended on Hover and Flow Changes Could Crash

**Overview & Severity** — Medium, resolved in the shared diagram viewing update. Diagram
content was difficult to inspect with a keyboard or on small screens.

**Symptoms & Error Logs** — Sequence labels longer than 56 characters were shortened, notes
were clipped, and extra detail required pointer hover. Class cards handled clicks but lacked
keyboard selection. Replacing sequence data with fewer flows could leave the selected index
outside the array and fail when reading `flow.participants`.

**Root Cause** — Visual rendering was the only complete interaction path; there was no full
text transcript or fallback for a stale flow index. Class connector measurements used screen
coordinates, which also needed normalization before adding zoom.

**Diagnostic Commands** — Inspect `ClassDiagram.jsx` and `SequenceDiagram.jsx`; run
`cd frontend && npx vitest run src/__tests__/diagramViewer.test.jsx`.

**Step-by-Step Resolution** — Add a shared scrollable zoom/fullscreen viewer with native
dialog focus containment and Escape dismissal. Supply legends and full text from the same
module data; support keyboard class selection; fall back to an existing flow when the index
is stale. Normalize connector coordinates to unscaled layout units, remove card scaling on
hover, and use unique SVG marker IDs per instance.

**Preventative Measures** — Test complete text availability, flow replacement, zoom bounds,
connector geometry, independent markers, and fullscreen focus/scroll restoration. Keep text
explanations sourced from diagram data so they cannot drift from the visual representation.

## RCA-071: Simulation Controls Skipped Initialization and Terminal Actions

**Overview & Severity** — Medium, resolved in the first shared playback rollout for Tic Tac
Toe, Rate Limiter, and Thread Pool. The UI could report progress without executing its steps.

**Symptoms & Error Logs** — Tic Tac Toe's initial Next action incremented past creation
while its game remained null; failed requests were logged but still advanced the index.
Rate Limiter disabled its last summary action. Thread Pool disabled its shutdown action
and had an unreachable snapshot branch. Rapid clicks were not synchronously serialized.
These were behavioral defects rather than compiler errors.

**Root Cause** — Each module combined displayed-step indices, next-action indices, and
completion state differently. Button disabling compared an upcoming index with the last
index rather than counting successful actions. Some indices advanced before awaiting APIs.

**Diagnostic Commands** — Inspect each module's runStep/handleNext implementation; run
`cd frontend && npx vitest run src/__tests__/simulationPlayback.test.jsx src/__tests__/simulationModules.test.jsx`.

**Step-by-Step Resolution** — Use a shared completed-action counter and synchronous request
lock. Execute index zero on Start, advance only after success, and run the complete sequence,
including shutdown and an explicit final snapshot. Stop playback on failure, prevent automatic
mutation retries, and require reset to recover. Stop timers and ignore late results on unmount.

**Preventative Measures** — Keep progress tied to successful backend responses. Regression
tests cover rapid clicks, pacing, pause during a request, failure/reset, unmount, and full module
API sequences. Do not apply linear autoplay to branching flows without adapting their semantics.

## RCA-070: Module Tab Semantics Did Not Match Keyboard Navigation

**Overview & Severity** — Medium, resolved in the navigation-memory update. The shared module
shell exposed tabs without the corresponding keyboard behavior and panel relationships.

**Symptoms & Error Logs** — Every tab was in the sequential tab order; arrow keys did not
switch sections, panels lacked accessible tab labels, and narrow layouts wrapped long labels
into multiple rows. Direct sessionStorage access could also throw when storage was blocked.

**Root Cause** — The tab list supplied roles and selected state but lacked roving focus,
aria-controls/labelledby relationships, and selected-tab visibility management.

**Diagnostic Commands** — Inspect `frontend/src/components/LldPage.jsx` and run
`cd frontend && npx vitest run src/__tests__/navigationMemory.test.jsx`.

**Step-by-Step Resolution** — Add roving focus with Left/Right and Home/End navigation; link
each tab to its named panel; keep selected tabs visible by adjusting only the navigation strip's
horizontal scroll. Preserve existing tab storage keys and guard storage access. Add regression
coverage for focus wrapping, restored selection, panel relationships, and unavailable storage.

**Preventative Measures** — Treat ARIA roles as behavioral contracts. Test tab selection with
keyboard input and stored state, and verify narrow layouts without moving the page vertically.

## RCA-069: Homepage Cards Nested Buttons Inside Navigation Links

**Overview & Severity** — Medium, resolved during the homepage discovery refresh. Module
cards combined navigation and progress actions in one interactive element.

**Symptoms & Error Logs** — DOM inspection found review/revisit buttons nested inside
anchors. The global arrow-key handler also moved focus into the grid from unrelated controls.
No runtime exception was required to trigger either accessibility issue.

**Root Cause** — Each whole card was a React Router Link containing buttons; cancelling click
events did not correct the invalid interactive nesting. Arrow handling did not require card focus.

**Diagnostic Commands** — Inspect `frontend/src/pages/Home.jsx`; run
`cd frontend && npx vitest run src/__tests__/homeControls.test.jsx`.

**Step-by-Step Resolution** — Replace the outer link with an article, put the navigation link
in its heading, and use a stretched CSS hit area without wrapping the action buttons. Restrict
arrow-key interception to focused module links. Add regression tests for independent actions,
next-module selection, search recovery, category filtering, and keyboard focus.

**Preventative Measures** — Keep controls as siblings of links; test keyboard behavior from
both cards and unrelated controls. Preserve visible focus, reduced motion, and named search controls.

## RCA-068: Stray Comment Marker Broke the FooBar Trace Comparator

**Overview & Severity** — High, **Resolved** (2026-09-09). An accidental `//` inside the
`TraceEvent::sequence` method reference made `FooBarService` syntactically invalid and prevented
the entire backend from compiling.

**Symptoms & Error Logs** — Maven failed during main-source compilation before any tests could
run:

```text
[ERROR] FooBarService.java:[82,67] ')' expected
[ERROR] Failed to execute goal maven-compiler-plugin:3.11.0:compile
[ERROR] BUILD FAILURE
```

The affected statement was
`orderedTrace.sort(Comparator.comparingLong(TraceEvent::seq//uence));`. Java treated `//uence));`
as a line comment, leaving an incomplete method reference and unmatched parentheses.

**Root Cause** — The `sequence` accessor name was split by an unintended line-comment marker in
an uncommitted working-tree edit. Because Java comments are processed before parsing, the visible
suffix was discarded and the comparator expression could not be parsed. The defect was unrelated
to FooBar's synchronization or trace-ordering algorithm.

**Diagnostic Commands**
```bash
git diff -- backend/src/main/java/com/lld/concurrency/foobar/service/FooBarService.java
sed -n '1,140p' backend/src/main/java/com/lld/concurrency/foobar/service/FooBarService.java
mvn -Dtest=FooBarServiceTest,FooBarPrinterTest test
```

**Step-by-Step Resolution**

1. Inspected the only outstanding working-tree diff and isolated the malformed method reference.
2. Reproduced the failure with the focused FooBar Maven command and captured javac's exact
   `')' expected` diagnostic at line 82.
3. Restored `Comparator.comparingLong(TraceEvent::sequence)`, preserving the intended stable
   ordering by each event's monotonic sequence number.
4. Re-ran the focused FooBar tests (`8` passed), the complete backend suite (`2,282` passed),
   frontend Vitest (`396` passed), and the production build (`268.34 kB` entry chunk). Backend
   validation ran from an isolated Linux-filesystem copy after javac stalled on the OneDrive mount;
   no server was started.

**Preventative Measures** — Keep compiler-backed validation in the pre-merge workflow and run at
least the affected module's tests before leaving a source edit pending. Review the actual diff for
comment delimiters inside identifiers or expressions; formatting and lint checks alone cannot
validate code that does not parse.


## RCA-122: Catalog bookmarks could overwrite newer lesson notes

### 1. Overview & Severity
Medium: adding catalog bookmark actions exposed an existing stale metadata-write
window in `useLessonProgress.updateLesson`.

### 2. Symptoms & Error Logs
A hook initialized before another tab saved notes could later bookmark the same
lesson using its old snapshot, silently replacing the newer notes. There is no
exception: the write is valid JSON. A separate quota failure can leave in-session
notes newer than storage, so blindly rereading storage is insufficient.

### 3. Root Cause
`visit` already reread storage before updating resume metadata, but `updateLesson`
merged against only its hook ref. Cross-tab storage notifications are asynchronous.

### 4. Diagnostic Commands
`cd frontend && npx vitest run src/__tests__/learnCatalog.test.jsx src/__tests__/learningLessons.test.jsx`
The regression saves new notes after hook initialization, then bookmarks without
first dispatching a storage event. Another test fails storage writes and checks
that a subsequent metadata action preserves the in-session notes.

### 5. Step-by-Step Resolution
1. Read and normalize latest storage before merging lesson metadata.
2. Apply only the requested fields, preserving other lessons, notes and resume.
3. Track failed writes and retain the newer session snapshot until a write succeeds.
   Ignore remote storage notifications during that unsaved state so they cannot
   discard the draft or clear its warning.
4. Preserve explicit storage notices and existing schema/key boundaries.

### 6. Preventative Measures
Keep metadata actions covered by concurrent-tab and quota-failure regressions.
This is not cross-tab transaction isolation: simultaneous writers remain subject
to localStorage's last-write behavior. No cross-device synchronization is claimed.


## RCA-123: Browser validation read assets while Vite replaced the build directory

### 1. Overview & Severity
Medium validation reliability issue; no deployed application defect. The local
six-lesson matrix was reading `frontend/dist` while a necessary recovery-link
change triggered another Vite build.

### 2. Symptoms & Error Logs
Seven contexts completed before the eighth was interrupted. The browser route
handler failed with `ENOENT` opening `frontend/dist/index.html`. Vite had cleaned
the output directory before writing the replacement index and hashed assets.
A prior catalog validation run had exposed the same risk for a hashed lesson
chunk; retaining a mutable build directory had not prevented recurrence.

### 3. Root Cause
The browser harness served the build tool's mutable output directory directly.
A rebuild and validation were concurrent readers/writers of that directory.
This is not evidence of a failed lesson import on the deployed application.

### 4. Diagnostic Commands
`tail /home/prem/validation/lld-six-lessons/browser.log` shows the context sequence
and missing index stack. `tail .../build-final.log` shows the overlapping successful
build. The serving callback's path identified the shared directory.

### 5. Step-by-Step Resolution
1. Wait for the replacement production build to complete successfully.
2. Copy the whole output to `validation/lld-six-lessons/dist-final`.
3. Serve only that immutable copy; continue reading canonical fixtures separately.
4. Flush the browser result ledger after each completed context.
5. Rerun the full matrix against the finished recovery-link implementation rather
   than counting the interrupted matrix as a complete pass.

### 6. Preventative Measures
Browser validation must name a frozen build directory for the entire run.
Never rebuild or replace that directory while a confirmed browser handle is live.
Record build provenance and per-context results so a partial run is distinguishable
from a full pass. Local intercepted assets still do not prove deployed MIME types
or hosted backend availability; verify those separately after release.


## RCA-124: A visited Next suggestion lost its catalog focus target

### 1. Overview & Severity
Medium accessibility/navigation defect. Opening a suggested lesson updates resume
metadata, changing the catalog hero before the learner returns.

### 2. Symptoms & Error Logs
The capstone browser pass timed out expecting `catalog-next` focus after a real
visit. With sixteen reviewed lessons and only the capstone unreviewed, recording
that visit removes the old suggestion and creates a Continue action for it. With
more unreviewed topics, the same `catalog-next` ID instead names a different lesson.
Four new regressions fail before the fix: both states through breadcrumb and Back.

### 3. Root Cause
Restoration matched a DOM ID without checking the lesson it represented. Existing
hero tests left the content promise pending, so no visit was recorded and the
promotion from Next to Continue never occurred.

### 4. Diagnostic Commands
`cd frontend && npx vitest run src/__tests__/learnCatalog.test.jsx -t 'keeps focus on the visited suggestion'`
The tests resolve actual lesson content, wait for persisted resume metadata, then
navigate back. Red/green logs and the browser reproduction are in
`/home/prem/validation/lld-oop-capstone/`.

### 5. Step-by-Step Resolution
1. Retain the originating lesson ID along with its transient control/scroll data.
2. When restoring a hero action, check its href against that lesson.
3. Search the primary/next hero roles for the same lesson after resume changes.
4. Preserve normal card restoration and the existing fallback when no matching
   action remains. Saved notes/review data are not rewritten by restoration.
5. Verify breadcrumb and browser Back after completed visits as well as visits
   abandoned while a content request is still pending.

### 6. Preventative Measures
Navigation tests must resolve the action's state-changing effects. A stable control
ID is not stable semantic identity when its destination changes. Keep both the
last-unreviewed and additional-unreviewed cases in the regression suite.


## RCA-125: ATM sandbox resource cards expanded the mobile page

### 1. Overview & Severity
Medium usability defect. The simulation's account/card and cassette panels made
the 320px page scroll horizontally, obscuring content on a phone.

### 2. Symptoms & Error Logs
The strict browser check failed with `149px overflow` at 320px. The resource panel
measured about 429px wide inside the narrow layout. The earlier label-only check
proved the same overflow with both Exact and legacy Greedy labels. Evidence is
in `/home/prem/validation/lld-atm-release/before.log` and the preceding agent
DOM/screenshot records under `lld-atm-exact-integrated`.

### 3. Root Cause
The parent grid and nested two-column inventory used intrinsic auto minimums.
Unwrapped flex rows preserved their children's minimum content width. Stacking
the outer grid alone did not let the panel shrink below the nested inventory.

### 4. Diagnostic Commands
`node /home/prem/validation/lld-atm-release/before.cjs` reproduces the failure
using frozen built assets and actual Java MockMvc responses over stdin. DOM
bounding boxes identify the resource panels and denomination rows as the source.

### 5. Step-by-Step Resolution
1. Scope sandbox styling under `atm-simulation` to keep the live terminal isolated.
2. Use zero-minimum grid tracks at both resource and inventory levels.
3. Allow account and denomination rows to wrap while retaining every value.
4. Keep controls at least 44px high and bound their width to the container.
5. Use theme status tokens for the affected state/blocked labels and readable HUD
   label sizing. Verify both themes with the real Java-backed browser workflow.

### 6. Preventative Measures
Mobile layout checks must include seeded/loaded data, not only the empty sandbox.
A responsive outer grid does not override descendants' intrinsic minimum widths.
Use scoped shrinkable tracks and wrapped values, and keep overflow assertions
strict rather than exempting a known failing simulation view. This layout change
does not certify sandbox state/race fidelity or the full ATM workflow.


## RCA-126: ATM sandbox snapshots and request burst reported stale results

### 1. Overview & Severity
High teaching/correctness defect in the isolated sandbox. It exposed mutable
state without a common capture boundary, and the request burst reported an early
balance and approval count unrelated to actual withdrawals. The live bank state
is separate; this entry does not certify or repair its broader session lifecycle.

### 2. Symptoms & Error Logs
A real Java-backed browser reproduction selects Sim Bob, withdraws ₹300, then
sends ten ₹600 requests. Java finishes at ₹500 with seven burst approvals, while
the UI displays ₹4100 and10/10 winners. Artifacts are in
`/home/prem/validation/lld-atm-release/before-burst.json` and its screenshot/log.
Snapshots returned the actual Account/Card/SimEvent instances and event log.
Reset initialization and response capture were separate controller calls.

### 3. Root Cause
Sandbox mutations used the service monitor, while reads did not. A copied outer
map still referenced mutable domain objects, so later mutations could change an
already-returned response. The frontend selected the first fulfilled request,
counted HTTP200 as a successful withdrawal even when events described failure,
and called the serialized sandbox a10-thread account-lock race. Sandbox card
selection/authentication also lacked inserted-card and selected-account checks.

### 4. Diagnostic Commands
`node /home/prem/validation/lld-atm-release/before-burst.cjs` reproduces the old
balance/count using frozen built assets and actual MockMvc over stdin.
`mvn -Dtest=AtmSandboxSnapshotTest,AtmRequestValidationTest test` verifies detached
responses, monitor-blocked capture, seven Bob approvals, session selection and
HTTP state/reset contracts. Focused UI/API tests cover all-settled refresh,
reordered responses, failed final reads, duplicate guards and departure aborts.

### 5. Step-by-Step Resolution
1. Capture accounts, cards, inventory and copied events/details under the same
   monitor as mutations; reset and capture now share one service operation.
2. Provide GET `/api/atm/sim/state`, retaining the legacy snapshots route.
3. Enforce inserted-card authentication and selected-account withdrawal. Include
   each withdrawal's explicit outcome in its detached response.
4. Wait for all burst responses, count explicit approvals and then read final
   state. Describe this as a client request burst processed serially by Java.
5. Retain the last confirmed snapshot/drafts on an unavailable or malformed read.
   Require an explicit read-only Retry before another mutation; never replay a
   cash operation automatically. Surface unknown response outcomes separately.
6. Guard synchronously, disable pending/conflicting controls, abort on departure
   and ignore late responses. Use labelled keyboard forms and focus the next
   workflow control or recovery action. Browser cancellation cannot roll back
   work already completed by Java.

### 6. Preventative Measures
Do not equate HTTP success with a domain outcome, input/arrival order with final
state, or parallel clients with competing JVM workers. Verify both seeded account
balances, including multiple approvals, and prevent partial state exposure during
serialization. Keep detached historical responses and explicit failed-read
recovery in regression coverage. Full module and hosted integration review remain
separate gates; this sandbox does not introduce idempotency or a durable ledger.


## RCA-128: Live ATM transition focus could overwrite a newer focus choice

### 1. Overview & Severity
Medium usability and validation defect. Deferred transition focus could overwrite
a newer focus choice on an already-rendered live terminal. CI exposed both an
insertion-readiness assertion race and the late authentication focus race.

### 2. Symptoms & Error Logs
Run40740293696 expected PIN focus at `atmLiveWorkspace.test.jsx:77` while body
was active. After the helper awaited a ready PIN input, run40741353890 exposed
another failure: Retry balance was expected to retain focus, but the amount input
was active. The original logs are retained as `ci-failed.log` and
`ci-focus-attempt-failed.log` under the sandbox-state validation directory.
A controlled regression reproduces the latter exactly: another consumer focuses
the ready balance control after the DOM commit, then deferred terminal focus
moves back to the amount input (`live-focus-order-red.log`).

### 3. Root Cause
The terminal applied transition focus in a passive effect, after DOM visibility
and interactivity. A newer focus choice could happen first and then be overwritten
by that late transition effect. The original test also treated heading presence
as PIN readiness. Waiting for the PIN assertion alone did not resolve the later
focus overwrite; the second CI failure and deterministic regression distinguish
the runtime race from an assertion-only timing issue.

### 4. Diagnostic Commands
`gh run view 40740293696 --log-failed` and
`gh run view 40741353890 --log-failed` capture both original failures.
`npx vitest run src/__tests__/atmLiveFocus.test.jsx` fails before the phase change
with expected Refresh Balance focus and actual amount focus; it passes afterward.
The Java-backed `browser-ci-focus.cjs` checks actual live PIN/amount readiness and
the full sandbox workflow across eight theme/viewport contexts.

### 5. Step-by-Step Resolution
1. Preserve both CI failures and add the controlled focus-order regression before
   changing runtime code. Do not remove focus assertions or increase timeouts.
2. Await an enabled PIN input in insertion helpers and retain the eventual-focus
   assertion; a heading alone does not prove readiness.
3. Apply guarded live and sandbox transition/recovery focus with useLayoutEffect,
   before paint, instead of leaving a pending passive focus handoff. Network and
   lifecycle work remain outside that layout effect. This SPA renders on the client.
4. Retain focus decisions by operation/state, pending guards and the stable receipt
   or error region. Do not focus on every field edit.
5. Verify the red-to-green regression, full suites, browser focus/requests and
   fresh green CI before merge. [React's layout-effect contract](https://react.dev/reference/react/useLayoutEffect)
   describes its pre-paint timing; the regression checks this app's focus outcome.

### 6. Preventative Measures
Treat focus handoff as part of the committed visual interaction. Test that it
cannot overwrite a later ready-control choice, and test intermediate disabled
states separately. Use synchronous pre-paint effects only for the small visual
focus step, not request orchestration or expensive work. Passing a rerun does not
prove that an intermittent focus failure was fixed.


## RCA-127: Class model viewer skipped a heading level

### 1. Overview & Severity
Medium accessibility defect. Each learning class-model section used h2 followed
by the shared viewer's fixed h4, skipping h3 in the structural outline. This was
reported as moderate heading-order by axe during the Class Diagram lesson review.

### 2. Symptoms & Error Logs
The prepared lesson's four browser contexts reported the viewer title at h4 after
its h2 section title. The same component served all published learning models.
The original review is retained under
`/home/prem/validation/lld-class-diagram-sidecar/`; heading-specific verification
belongs to `diagramViewerHeadings.test.jsx` and the viewer-heading sidecar.

### 3. Root Cause
DiagramViewer assumed its caller had an h3 title, as the module ClassDiagram and
SequenceDiagram do. LessonClassModel has an h2 section title, so that fixed level
was inappropriate when the shared viewer was reused there.

### 4. Diagnostic Commands
`rg -n 'DiagramViewer|<h3' frontend/src/components/ClassDiagram.jsx frontend/src/components/SequenceDiagram.jsx`
confirms existing module contexts. `npx vitest run src/__tests__/diagramViewerHeadings.test.jsx`
checks native heading levels, invalid-input fallback and fullscreen accessible names.
The frozen browser sidecar covers36 model/theme cases, including the prepared
lesson, with no heading-order violations inline or in native fullscreen.

### 5. Step-by-Step Resolution
1. Add a validated headingLevel input to DiagramViewer, retaining h4 by default
   for existing module h3 contexts.
2. Set headingLevel3 in LessonClassModel beneath its h2 section title.
3. Keep the same native heading, ID/accessible-name relationship, appearance and
   fullscreen/zoom/focus controls; do not hide meaningful titles to silence axe.
4. Verify shared module defaults, class-model context, invalid-level fallback,
   native modal, Escape and focus return. Broader release checks are recorded
   on the Class Diagram lesson PR; sidecar tests alone are not full integration.

### 6. Preventative Measures
Shared components need explicit semantic context when callers have different
heading hierarchies. Check rendered native headings and modal accessible names,
not just screenshots or label text. A heading-order check is a scoped automated
check, not a complete assistive-technology or whole-site accessibility audit.

## RCA-129: ATM live commands used different lifecycle and money lock boundaries

### 1. Overview & Severity
High correctness defect in the shared live terminal. Ejection could clear a session
while an admitted withdrawal was dispensing; completion then restored AUTHENTICATED
with no active card/account. Authentication also compared the inserted card's PIN
without checking the submitted card identifier. Mutable returned models aliased live
balances and audit receipts. The isolated sandbox has its own synchronization.

### 2. Symptoms & Error Logs
Three clean regressions fail on the prior release: ejection returns while a latch
holds dispensing; CARD-B with CARD-A's correct PIN authenticates CARD-A; changing a
returned account balance to1 changes the live balance from500 to1. Evidence:
`/home/prem/validation/lld-one-hour-completion/atm-lifecycle-red-recovered.log`.

### 3. Root Cause
Money operations held account/cassette locks but did not hold sessionLock. Ejection
used sessionLock independently, while setState directly overwrote live phases.
The active card identifier was never compared after insertion. Authentication and
transaction/history getters returned mutable repository/ledger objects.

### 4. Diagnostic Commands
`mvn --batch-mode --no-transfer-progress clean -Dtest=AtmLiveLifecycleTest test`
reproduces all three defects. `rg -n 'sessionLock|setState|activeCard|getTransactions'`
on AtmService identifies the split ownership and aliases. The ejection test pauses
the real dispense call with latches and releases workers in finally.

### 5. Step-by-Step Resolution
1. Hold the terminal lock across admission, account/cassette mutation and settlement,
   with fixed terminal → account → dispenser ordering. Ejection waits for admitted work.
2. Check the submitted card against the inserted card and the authentication phase.
3. Route live transaction phases through transitionTo's checked state table.
4. Return detached account/card and transaction subtype copies, including timestamp
   and denomination maps; store a separate ledger copy. Capture authentication phase
   with its account response and cassette totals/inventory under their owning locks.
5. Guard HTTP transaction history with the authenticated account. Internal detached
   audit inspection remains available for tests and explicit service use.
6. The focused green run passes103 tests, including the three reproduced failures,
   existing PIN/money validation and simultaneous same-account/cassette races.

### 6. Preventative Measures
Treat one physical terminal's lifecycle as part of admission and settlement. Reconcile
lock ordering across reads, writes and snapshot capture. Test ejection during a
paused real dispense, card mismatch without PIN-counter changes, and mutation of
returned snapshots. This in-memory locking does not provide durable recovery or
exactly-once hardware delivery; client-session ownership and request recovery have
their own explicit contract and tests.

## RCA-130: Live ATM visits could interfere and lost responses had no recoverable request identity

### 1. Overview & Severity
High live-workflow correctness issue. Every browser operated the same terminal
without owner/revision admission, and a response lost after a debit could not be
correlated with an operation result. A fresh retry could become another debit.

### 2. Symptoms & Error Logs
The prior API accepted eject/auth/money commands without a browser-session owner
or operation key. Frontend cancellation could not cancel work already admitted
by Java; the prior UI froze unknown money outcomes without a recoverable request
record. The new owned-session tests exercise real simultaneous commands/retries,
foreign owner/legacy API refusal, lost-result lookup, expiry, restart and eviction.

### 3. Root Cause
Terminal state, client intent and transport completion were treated as one lifecycle.
There was no boot/revision guard, retained request/body identity or outcome lookup.
A fresh balance alone cannot prove whether an earlier request will still arrive.

### 4. Diagnostic Commands
`mvn -Dtest=AtmOwnedSessionTest,AtmLiveLifecycleTest test` and
`npx vitest run src/__tests__/atmLiveWorkspace.test.jsx src/__tests__/atmLiveApi.test.js`
exercise Java admission/outcomes and the actual live hook. The browser bridge under
`/home/prem/validation/lld-one-hour-completion/atm-browser/` dispatches real MockMvc
requests over stdin, including original keys/headers, without a listening server.

### 5. Step-by-Step Resolution
1. Add an in-memory owner, boot UUID, monotonic revision and ten-minute inactivity
   timeout under the same terminal lock. Other clients see BUSY without account,
   card or history, and legacy HTTP commands cannot bypass an owned session.
2. Retain1024 request outcomes with a canonical body fingerprint. The same key/body
   replays its receipt/failure; changed bodies conflict. Every admitted attempt
   advances revision, so an evicted/stale command cannot become another execution.
3. Add read-only outcome lookup. NOT_FOUND remains uncertain; only an explicit
   original-body/key retry may send the pending command again. No read replays cash.
4. Persist tab ownership and financial recovery data separately from learning/module
   progress. Never persist the entered PIN. Guard pending work, invalidate late reads,
   retain drafts and confirmed views, and recover after navigation/reload.
5. Provide explicit confirmed local recovery ending after its session ends, retaining
   token/drafts/snapshot. Explain that this does not reverse a transaction; BUSY
   continues to prevent foreign insertion/ejection. Send no money POST on this action.
6. Mark ATM HTTP responses no-store so state/outcome views are not cached across
   owner headers. Retain keyboard labels and stable stage/recovery/receipt focus.

### 6. Preventative Measures
Separate transport cancellation from server admission and settlement. Test the
original request arriving after its retry, competing owners/revisions, rejected PIN
replays and bounded-cache loss. These tokens coordinate a teaching terminal; they
are not production identity verification. The journal is process-local, cannot
acknowledge physical cash delivery, and does not survive backend restart.

## RCA-131: Finite double-valued ATM amounts could report success with no ledger effect

### 1. Overview & Severity
High numerical correctness defect. A positive finite deposit could round away;
a sufficiently large finite balance could dispense cash without a representable debit.

### 2. Symptoms & Error Logs
Adversarial tests show a tiny deposit at1000 returning SUCCESS with balance1000.
After depositing2^64, withdrawing500 removed500 cash but changed the double balance
by0. Evidence: `/home/prem/validation/lld-atm-adversarial/maven.log` (two failures).

### 3. Root Cause
Positive/finite validation and overflow rejection did not check whether adding or
subtracting the amount produced a different representable double balance.

### 4. Diagnostic Commands
`mvn -Dtest=AtmOwnedSessionAdversarialTest test` reproduces both precision boundaries,
with real coordinator, banking repository and cassette state.

### 5. Step-by-Step Resolution
Calculate the proposed balance before money movement and reject equality with its
previous value using InvalidAtmRequestException. Keep the existing positive/finite,
overflow, balance and exact-note validation. Neither rejected case may change cash,
balance or ledger. The full package run includes both adversarial regressions.

### 6. Preventative Measures
Test representability as well as finite/range checks. This guard prevents zero-effect
operations; the teaching model still uses double and does not claim exact monetary
arithmetic or production banking suitability.

## RCA-132: An unexpected post-effect failure looked like a definitive client rejection

### 1. Overview & Severity
High recovery-classification defect found by fault injection. An internal exception
after cash deduction could be cached as400, allowing the UI to clear unknown recovery.

### 2. Symptoms & Error Logs
A CashDispenser subclass called real dispenseCash, then threw IllegalStateException.
The account and cassette each lost500, phase settled to AUTHENTICATED, no success
record existed, but cached httpStatus was400. Evidence is preserved in
`/home/prem/validation/lld-atm-adversarial/post-dispense-fault.log`.

### 3. Root Cause
The coordinator mirrored the global handler's broad IllegalStateException/argument
400 classification without distinguishing known pre-effect/compensated domain
rejections from unexpected infrastructure failures after possible side effects.

### 4. Diagnostic Commands
`mvn -Dtest=AtmOwnedSessionTest test` includes a real note-deduction fault followed
by outcome lookup and original-key replay, checking bank/cash are not changed again.

### 5. Step-by-Step Resolution
Keep known DomainException rejections at their existing4xx statuses. Wrap unexpected
money/coordinator failures in a separate non-domain AtmOperationUncertainException;
return the shared ErrorResponse with500 and retain500 in the journal. Restore an
inspectable live phase without claiming compensation. UI recovery stays uncertain
for a cached500 and cannot automatically start/replay another money command.

### 6. Preventative Measures
Inject failures after observable effects, not just before admission. A domain
rejection and an uncertain infrastructure outcome need different UI recovery.
DomainException subclasses remain4xx; no general rollback or durable bank recovery
is promised by this in-memory journal.

## RCA-133: Desktop SOLID picture columns split long endpoint names

### 1. Overview & Severity
Low-severity readability defect found during pre-release visual review. A wide
browser viewport did not guarantee enough space inside each side-by-side picture.

### 2. Symptoms & Error Logs
At1440px the lesson's bounded reading column split into two picture cards. Three
equal arrow columns wrapped StandardFee and BulkyOnlyFee onto a trailing letter.
There was no page overflow or application exception; the initial376 browser checks
passed, but the screenshot showed the reading problem. Before/after evidence:
`/home/prem/validation/lld-solid/before-layout-dark-1440-lsp.png` and
`local-dark-1440-lsp.png`.

### 3. Root Cause
The arrow row allocated equal widths to source, relation and target. A viewport
media query handled small phones only, missing narrow cards inside desktop grids.

### 4. Diagnostic Commands
Build with `cd frontend && npm run build`. Review the frozen build using
`node /home/prem/validation/lld-solid/browser.cjs` and inspect the selected LSP
picture screenshot at1440px; compare computed card widths with viewport width.
The harness intercepts immutable build assets and unavailable API paths; it does
not start application servers or verify production resource delivery.

### 5. Step-by-Step Resolution
1. Make each picture an inline-size query container.
2. Stack arrows in narrow picture cards regardless of the browser viewport.
3. At sufficient card width, keep endpoints and arrow on one row and give the
   relation label its own full-width row; keep every label and text alternative.
4. Rebuild and repeat all376 browser checks across light/dark themes at320,390,
   768 and1440px. Checks, keyboard/focus behavior and complete transcripts pass;
   visual comparison confirms whole endpoint names at the reviewed desktop width.

### 6. Preventative Measures
Review the width of nested components as well as the viewport. Overflow assertions
cannot establish reading quality; retain screenshot review and explicit text
alternatives. This change does not establish a full accessibility or module audit.

## RCA-134: Concurrent linked-worktree fetches raced the shared origin/main ref

### 1. Overview & Severity
Low-severity workflow interruption during release synchronization. One fetch was
rejected safely; no source changes or commits were lost.

### 2. Symptoms & Error Logs
The release worktree fetched main while the original checkout ran a pull. The
latter reported: `cannot lock ref 'refs/remotes/origin/main': is at 03 e 4 db 2... but
expected b 6159 f 8...` and `unable to update local ref`. Its merge did not run.

### 3. Root Cause
Linked worktrees have separate files and indexes but share remote-tracking refs.
Both fetches read the old ref; one updated it first. Git rejected the second
compare-and-swap instead of overwriting a ref it no longer expected.

### 4. Diagnostic Commands
Use `git worktree list`, `git rev-parse --git-common-dir` and
`git rev-parse refs/remotes/origin/main` in the affected worktrees. Check the
command result and branch before retrying; a ref mismatch is not evidence that
an index lock file should be deleted.

### 5. Step-by-Step Resolution
1. Let the first fetch finish and verify the merged release commit.
2. Run the original checkout's `git pull --ff-only origin main` sequentially.
3. Confirm its fast-forward from b 6159 f 8 to 03 e 4 db 2 succeeds without force/reset.
4. Keep unrelated source and author worktrees intact. Record the successful
   release/deployed browser checks separately from this local sync failure.

### 6. Preventative Measures
Serialize fetch/pull/push and shared-ref mutations across linked worktrees, even
when their working directories differ. Batch independent read-only GitHub/API
queries; directory isolation alone does not make repository mutations independent.
Do not delete locks or force-update refs to work around this comparison failure.

## RCA-135: State-machine feedback treated a rejected logical input as advancing time

### 1. Overview & Severity
Moderate teaching-correctness issue found by independent review before publication.
Canonical Java preserved state correctly; assessment feedback excluded valid
continuations and overstated which command could produce cancellation.

### 2. Symptoms & Error Logs
After hold(10), inspect(11), renew(12), confirm(22) rejects with lastMinute still 12.
Feedback said only expiry/cancellation could complete the reservation. In fact,
confirm(13) is valid because only accepted commands update the logical-time bound.
It also described expire(22) as the exclusive cause of the shown cancelled fields,
although cancel(22) yields the same state. Existing recorded snapshots did not
exercise those counterfactual continuations.

### 3. Root Cause
The explanation inferred a global advancing clock from an attempted method input,
contradicting the explicit accepted-command time contract. It also confused the
chosen demo path with every path reaching an equal observable result.

### 4. Diagnostic Commands
Run `cd backend && mvn -Dtest=StateMachineDiagramLessonExampleTest test`.
The added accepted-time continuation and equal-cancellation-outcome tests execute
those exact canonical Java files. The focused suite passes 21 tests.

### 5. Step-by-Step Resolution
1. Keep the existing Java policy: a rejected command preserves every stored scalar.
2. Explain confirm(13) after the rejected 22 input and name both expire(22) and
   cancel(22) as accepted cancellation paths.
3. Clarify the independent exercise's monotonicity relative to accepted commands.
4. Add Java counterexamples and a frontend assessment-content regression, then
   rebuild and rerun release checks on the corrected source.

### 6. Preventative Measures
Review continuations after rejection, not only the recorded demonstration. Separate
attempted input, accepted history and wall-clock assumptions. Avoid exclusive
claims based on a single chosen path when different commands can share an outcome.

## RCA-136: The canonical-model provenance guard excluded valid Java records

### 1. Overview & Severity
Low-severity integration-test compatibility issue. New Java 17 examples compiled,
but the all-published class-model check rejected their accurately labelled records.

### 2. Symptoms & Error Logs
The combined frontend suite failed for Activity BookingRequest and Sequence
ParcelFees.Quote. The source guard expected `class|interface|enum` before the
name, while those exact displayed sources declare `record`. Canonical Java checks
passed; source files and complete class-model text were present.

### 3. Root Cause
The lightweight provenance regex listed only the declaration kinds used by the
earlier lessons. It was neither a Java parser nor a complete Java 17 type list.

### 4. Diagnostic Commands
Run `cd frontend && npx vitest run src/__tests__/lessonClassModels.test.jsx`.
The initial full result is retained in
`/home/prem/validation/lld-uml/frontend-full.log`; the corrected model/feedback
scope passes 54 tests in `record-feedback-front.log`.

### 5. Step-by-Step Resolution
1. Recognize class, interface, enum and record declarations in the canonical source.
2. Also require the model's stated kind to agree with the matched declaration kind.
3. Preserve every publication/model ID, source binding, member text, typed endpoint,
   transcript and accessibility assertion. No record or lesson is skipped.
4. Continue compiling the exact Java 17 examples; the regex is only provenance
   evidence and does not replace compiler or behavioral checks.

### 6. Preventative Measures
Expand supported language coverage without weakening evidence. Test legitimate
new declaration forms through the same global guard and keep model-kind agreement.
Do not relabel records as ordinary class declarations merely to satisfy a regex.

## RCA-137: Authored UML captions obscured control-flow geometry

### 1. Overview & Severity
Moderate diagram-readability defect found in native-size pre-release screenshots.
The Java workflows and transcripts were correct, but an activity caption crossed
its continuation and a state caption masked part of a different transition.

### 2. Symptoms & Error Logs
The activity merge caption sat on the outgoing vertical arrow. The cancellation
label background spanned y 635..735 and covered the expiry route at y 690. Two final
completion routes also shared their last segment, reducing their visual distinction.
Before images are retained under `/home/prem/validation/lld-uml/before-layout-native-*.png`.
Page-overflow assertions alone did not detect these intersections.

### 3. Root Cause
Authored positions were individually within the canvas but were not checked against
neighboring flow segments and caption bounds. Valid node geometry was insufficient
to establish readable connections.

### 4. Diagnostic Commands
Build the frontend, run `/home/prem/validation/lld-uml/browser.cjs --quick-native`,
and inspect native-size Activity/State Machine canvas screenshots. Use SVG getBBox
and each authored polyline to check captions against neighboring flows.

### 5. Step-by-Step Resolution
1. Move the activity merge caption below/right of the diamond and clear of its
   vertical continuation and horizontal incoming alternatives.
2. Move the state cancellation caption above the expiry route.
3. Route the two completion arrows separately to distinct final-ring endpoints.
4. Preserve every node, transition, guard/effect, selection and complete transcript.
   The focused activity/state suite passes 32 tests after this geometry adjustment.
5. Add browser caption/flow intersection assertions and review the rebuilt final
   pictures at native size as well as responsive fit views.

### 6. Preventative Measures
Check actual text/background bounds against neighboring edges, not only canvas
bounds or page overflow. Keep normal-size text alternatives. Geometry checks are
specific to this authored subset and do not prove arbitrary UML layout correctness.

## RCA-138: The final lesson hint skipped earlier unpublished curriculum groups

### 1. Overview & Severity
Low-severity learning-navigation issue. Newly appended UML lessons made the final
page suggest concurrency while the earlier design-pattern group was still planned.

### 2. Symptoms & Error Logs
State Machine Diagram was the last published lesson. Its next-planned hint named
Introduction to Concurrency even though Singleton was the first ready unpublished
topic in the canonical curriculum and the next delivery phase was patterns.

### 3. Root Cause
The hint sliced the catalog after the current lesson. Catalog grouping and guided
publication order differ; newly published batches can leave unpublished topics
in earlier groups, which that forward-only slice discarded.

### 4. Diagnostic Commands
Run `cd frontend && npx vitest run src/__tests__/learningLessons.test.jsx`.
The final-UML journey preserves notes/reviews and now expects the Singleton hint;
all 23 journey tests pass with the corrected source.

### 5. Step-by-Step Resolution
Find the first planned topic in canonical curriculum order whose prerequisites
are published. Keep existing available-lesson previous/next order and catalog
grouping intact. Show this hint only after the last published lesson. Prerequisite
readiness guides the hint; it does not lock access or assert learner mastery.

### 6. Preventative Measures
Test the final-page hint after noncontiguous publication batches. Do not infer
course delivery priority from only the current topic's catalog position. Retain
honest planned labels and the canonical prerequisite/cycle consistency checks.

## RCA-139: Merge-sort worker proof depended on scheduler timing

### 1. Overview & Severity

Low severity: an existing concurrency proof could reject a correct parallel merge
sort and block CI. This is isolated test maintenance; production sorting, recorder
ordering and pool lifecycle are unchanged.

### 2. Symptoms & Error Logs

PR #194's first backend CI attempt reportedly failed
`ParallelMergeSorterConcurrencyTest.parallelSortUsesMoreThanOneRealThread` on
iteration 3 because only `ForkJoinPool-...-worker-1` appeared (pool identifier
abbreviated). The 2999-test local suite, push check and rerun passed. Those passes
did not remove the scheduling assumption.

### 3. Root Cause

Each of five 512-element sorts used threshold 4 and parallelism 8, then required
multiple observed workers. `right.fork()` makes work available for stealing, but
does not require another worker to steal a short task before the current worker
finishes it. Repetition and configured parallelism do not guarantee distribution.
The production callback order matters: `right.fork()` occurs before `FORK_RIGHT`,
so the forked right task may enter its recorder callback before the root does.

### 4. Diagnostic Commands

Run the focused tests from the worktree root:

```bash
mvn -f backend/pom.xml -Dtest=ParallelMergeSorterConcurrencyTest,ParallelMergeSorterTest,MergeSortServiceTest test
mvn -f backend/pom.xml -Dtest=ParallelMergeSorterConcurrencyTest,ParallelMergeSorterTest,MergeSortServiceTest -DargLine=-XX:ActiveProcessorCount=1 surefire:test
mvn -f backend/pom.xml '-Dtest=ParallelMergeSorterConcurrencyTest#parallelSortUsesMoreThanOneRealThread' surefire:test
```

The `surefire:test` commands execute already compiled tests. The last command is
also the red-counterexample entry point after temporarily compiling the test with
parallelism 1. Full Maven validation must instead use the `backend/` working
directory because the canonical lesson tests resolve `../frontend` from there.

### 5. Step-by-Step Resolution

1. Replace the scheduler assumption with a two-party `CountDownLatch` in the real
   recorder: the root's `FORK_RIGHT` callback and the root's forked right half's
   `PARTITION` callback must both arrive. Either arrival order is supported. Waiting
   occurs after releasing the trace monitor, with a five-second bound.
2. Capture the actual `ForkJoinWorkerThread` objects, require distinct identities
   in the same pool, and require the right worker's `MERGE_COMPLETE` for that entire
   right half. Preserve the five seeded arrays, reference-sort comparison,
   multi-thread trace assertion and separate fork-event test; also pin input
   immutability and the root fork event.
3. Release both latch parties in `finally`, then require pool termination within
   five seconds after success or recorder failure. Add a one-worker negative
   control: the same proof must raise `RunExecutionException` rooted in the
   rendezvous assertion, and its pool must still terminate. Check the full cause
   chain because ForkJoin can wrap the recorder's assertion.
4. Run the focused Maven test phase and four further scoped Surefire executions:
   all five runs pass 23 tests each (115 test executions, including 25 coordinated
   parallel sorts and five negative-control lifecycle checks). Runs 3 and 5 use
   `-XX:ActiveProcessorCount=1`; no test timeout or CI default is increased.
5. For an explicit red counterexample, temporarily change only the test's
   parallelism constant from 8 to 1, compile that test with `javac --release 17`
   using the classpath recorded by Surefire, and execute the positive test method.
   It fails in 5.425 seconds with `RunExecutionException` caused by the rendezvous
   assertion (one test, one error). The harness restores both source and compiled
   test in `finally`; all four subsequent scoped runs are green. Production source
   is untouched throughout this counterexample.
6. Complete sequential full validation on this branch's original main baseline
   (27 published lessons). From `backend/`, `mvn -B package` passes all 3000 tests
   across 319 suites and packages the JAR on the one unchanged full rerun (1:54).
   From `frontend/`, `npx vitest run --maxWorkers=1 --testTimeout=30000` passes
   1108 tests across 76 files; the 30-second CLI allowance is for this loaded host,
   with repository/CI defaults unchanged. `npm run lint` passes with zero errors
   and 14 existing warnings. `npm run build` passes; both CI chunk budgets pass:
   entry 313,838 / 512,000 bytes and largest non-entry 44,703 / 256,000 bytes.
7. Preserve the first full Maven attempt: 3000 tests, one failure, zero errors
   (3:55). The unchanged KV test
   `KvStoreSimulationLifecycleTest.ttlReadabilityIsReportedByJavaSeparatelyFromRetainedMappings`
   expected zero readable entries but observed one at line 200. Surefire reports
   0.013 seconds for that method, although its verified compiled implementation
   calls `Thread.sleep(1100)`. The failure is an assertion, not an interruption;
   repository tests contain no static Thread/System mocks. WSL kernel logs verify
   backward clock jumps, but their causal connection to this specific failure is
   unproven. The unchanged rerun's TTL method passes in 1.104 seconds. This single
   rerun validates the branch; the underlying KV TTL timing issue is **not fixed**.
   KV source/tests remain untouched and their follow-up is a separate concern.
   Keep the first log, XML/text reports, full report archive and clock/bytecode
   diagnostics alongside the successful rerun archive; do not use repeated reruns
   as the fix. Later integration with newer main requires its own backend check
   and evidence that the frontend matches the already validated release tree.

Validation logs and the temporary red/green harness are stored in
`/home/prem/validation/lld-merge-sort-worker-proof/`. No production files or CI
configuration are changed.

### 6. Preventative Measures

Coordinate the exact real-work event that a concurrency proof requires; do not
infer worker participation from array size, pool size, sleeps or successful
reruns. Never block recorder callbacks while holding a shared trace lock. Keep
bounded waits, release gates on failure, verify worker termination, and retain
negative controls so a sequential implementation cannot satisfy the proof.
Repeated focused runs check the fix; deterministic coordination is the fix.

## RCA-140: Factory lesson output checks depended on checkout line endings

### 1. Overview & Severity
Low-severity cross-platform test portability defect found in pre-release peer
review. Expected console fixtures could use CRLF after checkout while the helper
normalized actual process output to LF. The examples' behavior was unchanged.

### 2. Symptoms & Error Logs
The draft Factory Method assertion read its output fixture without normalization
and compared it with LF-normalized Java output. With core.autocrlf enabled and
only shell scripts explicitly pinned to LF in .gitattributes, equivalent Windows
text could fail equality. A controlled external CRLF fixture reproduces the old
comparison failure; normalizing both sides passes, retaining the trailing newline.
See `/home/prem/validation/lld-creational/crlf-regression.txt`.

### 3. Root Cause
The helper normalized actual output but the expected side initially assumed an
LF working tree. Git's normalized object content does not guarantee LF checkout
bytes on every supported machine.

### 4. Diagnostic Commands
Inspect `git config --get core.autocrlf`, `.gitattributes` and the exact-output
assertions in FactoryMethodLessonExampleTest/AbstractFactoryLessonExampleTest.
Create an external CRLF copy of each canonical output fixture; compare raw bytes
with LF output, then compare after replacing only CRLF pairs with LF. Run
`cd backend && mvn -Dtest=FactoryMethodLessonExampleTest,AbstractFactoryLessonExampleTest test`.

### 5. Step-by-Step Resolution
1. Normalize CRLF to LF on the expected fixture as well as the process output.
2. Apply the same exact-output contract to both factory lesson suites before
   integration. Do not trim whitespace, omit lines, or accept arbitrary output.
3. Verify controlled CRLF copies fail the former comparison and pass the corrected
   one, with trailing newlines intact. Author-focused Java checks pass 21 Factory
   Method and 26 Abstract Factory cases; the combined suite remains a release gate.
4. Preserve canonical Java, output text, snapshots and behavioral assertions.

### 6. Preventative Measures
State line-ending normalization on both sides of console-output checks. Preserve
significant spaces and final-newline checks; portability is not a reason to trim
or weaken semantic comparisons. Do not mutate canonical fixtures during concurrent
validation; use external copies for the checkout-format counterexample.

## RCA-141: Narrow desktop illustration cards split short field labels

### 1. Overview & Severity
Moderate lesson readability issue found in actual pre-release desktop screenshots.
The recorded values were correct but short field names broke across lines inside
three-column illustrations, reducing comprehension.

### 2. Symptoms & Error Logs
The dark desktop Prototype snapshot displayed runtimeType as runtimeTyp/e and
originalScore as originalSco/re. The page had no horizontal overflow, so the
existing overflow and exact-text checks passed. Mobile stacking already worked.
The pre-fix images are retained outside Git under the creational evidence folder.

### 3. Root Cause
Field rows used two fractional columns. Stacking was controlled only by a 480px
viewport media query, even though a desktop illustration can contain several
narrow cards. Viewport width did not describe the actual space available to a row.

### 4. Diagnostic Commands
Build the frontend, run the frozen-build creational browser review, and inspect
the three-card Prototype snapshot at 1440px. Use a DOM Range over each short
unbroken field label to count rendered text rectangles, rather than relying on
textContent or page overflow alone. Keep the canonical Java/fixtures unchanged.

### 5. Step-by-Step Resolution
1. Give each illustration card a named inline-size container.
2. Stack the label above its value when that card's content width is at most 300px;
   retain the existing mobile fallback and wider-card layout.
3. Preserve pre-wrap on recorded values and natural wrapping for genuinely long text.
4. Add browser geometry assertions for short labels in every recorded step and
   explicitly check normal-size class transcripts are visible and readable.
5. Rebuild and review both themes at 320/390/768/1440px. Final results belong to
   the creational release evidence; the earlier passing run is pre-fix evidence.

### 6. Preventative Measures
Validate the size of nested content, not only the viewport. Pair scalar fidelity
checks with screenshots and text-geometry checks. A page that does not overflow
can still have unreadable labels; retain complete normal-size text alternatives.

## RCA-142: KV TTL tests assumed elapsed delay guaranteed wall-clock expiry

### 1. Overview & Severity
Moderate test-reliability defect in the KV store's TTL checks. Tests depended on
host time advancing past an absolute expiry after a delay. Production already
reported either `TTL_EXPIRED` or `TTL_STILL_ALIVE` from the actual Java read;
that honest behavior and the real production delay are preserved.

### 2. Symptoms & Error Logs
An unchanged full backend run failed
`KvStoreSimulationLifecycleTest.ttlReadabilityIsReportedByJavaSeparatelyFromRetainedMappings:200`
with `expected: <0> but was: <1>` for readable entries. Surefire reported 0.013s
for that case despite the compiled experiment containing `Thread.sleep(1100)`.
A separate unchanged run passed. Prior diagnostics are retained at
`/home/prem/validation/lld-merge-sort-worker-proof/kv-ttl-diagnostics.log` and
include WSL journal messages `Time jumped backwards, rotating.` Neither the
reported duration nor those journal messages prove the clock behavior during
the specific failed experiment. This change does not claim that exact incident
has been causally reproduced or diagnosed as a WSL/JVM defect.

### 3. Root Cause
The verified defect is the test assumption: sleeping for 1100ms does not imply
that absolute wall-clock time is at or beyond a timestamp recorded 1000ms after
SET. A stalled/backward-adjusted wall clock can truthfully leave the key readable.
The repository, read template and simulation previously read host time directly,
so tests could not independently control expiry observations and waiting.
A 10ms sleep for a 1ms repository TTL and a bounding assertion around HTTP TTL
creation also depended on host-clock behavior. No Thread/System static mocks
were found in the prior diagnostics. The exact cause of the original run's
clock observations remains unproven.

### 4. Diagnostic Commands
Read `KvStoreRepository`, `KvReadTemplate`, `KvStoreSimulation`, `KvStoreService`
and the KV tests; inspect the existing diagnostics above without repeating the
WSL investigation. From the native WSL worktree's `backend` directory run:

```bash
mvn -q '-Dtest=KvStore*Test,CommandTest,KvReadTemplateTest' test
mvn -q -Dtest=KvReadTemplateTest test
```

The KV run passes 149 tests; the final template-only check passes eight after
adding a regression for expiry reached during lookup. Latest reports total 150
tests across 11 KV suites with no failures, errors or skips. Output is retained
in `/home/prem/validation/kv-ttl-focused.log`, `kv-ttl-template.log` and the
worktree's `backend/target/surefire-reports/`. Parent integration subsequently passes all 3098 backend tests across 326 suites
and Maven package. Browser evidence uses actual controlled-Java MockMvc
responses, with no application server started; production deployment is a
separate release gate.

### 5. Step-by-Step Resolution
1. Give the repository an injectable Java `Clock`; its public no-argument
   constructor still uses the system wall clock. GET/PEEK share the read
   template's overload accepting a clock; CAS checks that same clock
   inside its existing atomic compute. Checked expiry arithmetic is unchanged.
2. Give the package-private simulation a clock and interruptible delay seam.
   Its default constructor still uses the system clock/local zone and
   `Thread::sleep`, requesting the original real 1100ms experiment delay.
   Snapshots and event timestamps use the same simulation clock. The Spring
   service constructor still creates its own isolated default sandbox.
3. Replace the two unconditional expiry-demo assertions with controlled-clock
   cases for forward, stalled and backward observations, including exactly one
   millisecond before expiry, equality and after expiry. Replace the repository
   TTL sleep and HTTP time-window assertion with exact controlled timestamps.
4. Prove retained/readable counts, expired-key classification, GET/PEEK/CAS
   agreement, no mutation/WAL append on expired CAS rejection, preserved expiry
   on CAS/replay, and readability after a backward adjustment. Check the exact
   maximum representable expiry and unchanged state on overflow/nonpositive TTL.
5. Interrupt a latch-controlled delay to prove retained seed/WAL, interruption
   reporting, absence of false expiry/success, operation-gate release and usable
   reset. Prove live operations proceed while the sandbox experiment is held,
   and that sandbox time, replay and reset cannot mutate live mappings/WAL.
6. Run all focused KV tests, including the existing lock/concurrency, real HTTP
   validation and replay suites. Verify default Spring construction without
   Clock/Delay beans in a plain application context; no server is started.
7. Align the curriculum evidence guard with the Clock-accepting read overload.
   Browser review exposed the step title "Observe real TTL expiry" even when
   Java truthfully reported TTL_STILL_ALIVE. Rename it "Check TTL readability",
   explain both outcomes, and verify both counts, row labels and actual events
   in dedicated frontend tests. Preserve server-owned readability even with a
   deliberately different browser clock.

### 6. Preventative Measures
Use controlled absolute clocks and interruptible delay seams for deterministic
TTL assertions. Keep production TTL based on its recorded wall-clock expiry;
never substitute monotonic time or force expiration to make tests pass. A delay
is an experiment, not a guarantee that wall time advanced. Preserve both runtime
outcomes and distinguish a past read's event from a later snapshot if host time
changes between observations. Existing concurrency timeout bounds coordinate
threads; they are not TTL expiry waits. No frontend scheduling, HTTP testing
parameters, persistence changes or unrelated module clocks are introduced.

## RCA-143: Feature Flag context contradicted actual AND short-circuit behavior

### 1. Overview & Severity
Moderate documentation accuracy defect found while reviewing the Composite
lesson against the actual Feature Flag implementation. The coding context
incorrectly claimed AndCondition never short-circuits.

### 2. Symptoms & Error Logs
AGENTS.md described ConditionTest coverage as including "AndCondition never
short-circuits". AndCondition.evaluate returns false as soon as a child fails;
ConditionTest already describes AND short-circuiting in its nested-tree case.
The new lesson's independent counting probes also confirm the early return.
There was no production failure or failed CI assertion for this documentation bug.

### 3. Root Cause
A hand-maintained test summary conflated evaluation with full structural
description. evaluate can skip later children; describe deliberately includes
all configured children. The summary was not checked against those methods.

### 4. Diagnostic Commands
Read backend/src/main/java/com/lld/featureflag/condition/AndCondition.java and
OrCondition.java, ConditionTest, and CompositeLessonExampleTest's
actualAndOrShortCircuitButDescribeIncludesEveryConfiguredNode. Search AGENTS.md
and CLAUDE.md for AndCondition and short-circuit claims. Focused author Java
checks pass; the parent integration suite remains a separate release gate.

### 5. Step-by-Step Resolution
1. Verify the actual evaluate early-return paths and separate describe traversal.
2. Use independent child call counters in the Composite lesson's production
   mapping checks to prove AND stops at false and OR stops at true, while
   describe visits every configured node and preserves input membership copies.
3. Correct the existing ConditionTest summary to describe its actual matching,
   nested evaluation and immutability coverage without attributing new call-count
   checks to that older suite. No production behavior changes.

### 6. Preventative Measures
Check teaching and coding-context claims against executable source and focused
behavioral probes. Distinguish evaluation from structural descriptions, and
avoid inferring purity or concurrency guarantees for arbitrary custom children
from the built-in immutable condition implementations.


## RCA-144: Fractional lesson field columns split readable desktop labels

### 1. Overview & Severity
Moderate readability issue in the shared recorded-object view. The new Facade
lesson exposed a short field name splitting across lines in a desktop card.

### 2. Symptoms & Error Logs
The frozen-build browser review failed at 1440px for remainingAtBooking. A DOM
Range measured two lines in a 154px label column inside a 381px card. The card
and page did not overflow. Pre-fix screenshot and geometry are preserved in
/home/prem/validation/lld-structural-browser/before-label-fix-facade.png and
diagnose-label.log; exact Java scalar values were correct.

### 3. Root Cause
RCA-141 stacked fields in cards with at most 300px content width. Wider cards
still used independent fractional columns for each row. The resulting label
track could be narrower than a short label even above that container threshold.
A viewport/container threshold alone does not account for intrinsic text width.

### 4. Diagnostic Commands
Build the frontend, visit the frozen Facade route at 1440px, select the fifth
recorded step and inspect each dt with Range.getClientRects. Compare the same
step in the final frozen bundle. Scripts and logs are retained outside Git in
/home/prem/validation/lld-structural-browser/; no application server is started.

### 5. Step-by-Step Resolution
1. Give each card's definition list shared columns: fit-content(60%) for labels
   and minmax(0, 1fr) for values. Flatten only the generic field wrapper for that
   desktop grid, retaining the actual dl/dt/dd semantics and named scalar text.
2. Keep the existing narrow-card/mobile stacked pairs and significant-value
   whitespace. Let genuinely long labels wrap and allow values to shrink safely.
3. Confirm remainingAtBooking occupies one line in the same 381px card, with
   aligned values across rows. Inspect the final screenshot directly.
4. Rebuild and check all five creational plus seven structural lesson routes,
   recorded values, short-label geometry, normal-size transcripts and keyboard
   navigation in both themes at 320/390/768/1440px. Release evidence distinguishes
   the superseded fractional and interim layouts from the final grid bundle.

### 6. Preventative Measures
Validate text geometry as well as page overflow. Use shared intrinsic column
sizing for aligned field lists, retain stacked small-card layouts and complete
text alternatives, and review existing lessons when shared illustration CSS changes.


## RCA-145: Shared quiz label layout squeezed the pattern practice writing field

### 1. Overview & Severity
Moderate mobile usability issue in the new pattern comparison practice form.
The writing area was functional but unnecessarily narrow.

### 2. Symptoms & Error Logs
The first 264 browser interaction checks passed with no horizontal page overflow.
Native 320px screenshots nevertheless showed the Defend your decision label beside
the textarea, leaving roughly half the available form width for writing. Before
images and logs are preserved in /home/prem/validation/lld-pattern-review/before-notes-layout-fix/.

### 3. Root Cause
The shared .learn-quiz label rule gives all descendant labels a flex layout for
radio choices. Its specificity overrode the .learn-notes grid layout when the new
writing label was placed inside that form. Functional and overflow checks did
not measure the actual usable input width.

### 4. Diagnostic Commands
Inspect computed display and label/textarea rectangles in the frozen practice
route at 320px and 1440px. Run the pattern review browser script in the external
validation folder and inspect its screenshots; no application server is started.

### 5. Step-by-Step Resolution
1. Give the practice writing label a scoped grid display, retaining the shared
   radio-choice layout and existing theme tokens.
2. Keep the label above a full-width textarea at both desktop and mobile sizes.
3. Add real-browser geometry checks requiring the field to fill the form's
   content width and its label text to end above the writing area.
4. Rebuild and rerun both themes at 320/390/768/1440px. Final 264 checks pass,
   including field geometry, case-specific drafts, real lesson/back continuity,
   copy selection, bounded inputs and filtered catalog return. The 116 focused
   integration checks also pass; full release regression remains separate.

### 6. Preventative Measures
Scope generic control-label rules by their role or override intentional note
layouts explicitly. Inspect real writing areas, not only overflow and text
presence; DOM-only form tests do not prove a usable input width.


## RCA-146: Shared state-machine legend described only the original reservation

### 1. Overview & Severity
Moderate teaching-accuracy defect exposed while building the recurring-domain UML
review. Reusing the viewer for a different lifecycle displayed unrelated policies.

### 2. Symptoms & Error Logs
LessonStateMachineDiagram hardcoded DRAFT, HELD, inspect, renew and logical-minute
expiry in its Diagram legend. A request/approve/cancel model would still display
those names even though its actual nodes and transitions did not contain them.
The original lesson remained correct; reuse revealed the hidden coupling.

### 3. Root Cause
The reusable renderer owned both generic notation and the first lesson's authored
semantics. Model-specific text was not part of the model, so changing the model
could not replace that legend.

### 4. Diagnostic Commands
Inspect the renderer's legend and the original state-machine-diagram model.
Run stateMachineLegend.test.jsx with stateMachineDiagramLesson.test.jsx through
Vitest. The independent approval renderer fixture has different names and no
reservation clock, making leaked text observable.

### 5. Step-by-Step Resolution
1. Move all three original reservation paragraphs unchanged into its model.legend.
2. Render an authored legend when supplied; otherwise use domain-neutral notation
   and refer readers to that model's guards, transitions and source definitions.
3. Validate an optional legend as a nonempty array of nonblank strings.
4. Verify the original wording, a second domain's neutral fallback, custom-legend
   replacement on rerender, retained selection geometry and malformed data.
   All 29 dedicated/existing checks pass. No Java or domain policy changes.

### 6. Preventative Measures
Keep domain-specific teaching claims with their authored model. Exercise shared
viewers with at least two materially different domains; correct geometry and a
single original model do not prove reusable semantic presentation.


## RCA-147: Workflow context misclassified Coupon's eligibility chain

### 1. Overview & Severity
Moderate documentation accuracy defect found during the behavioral Chain of
Responsibility lesson audit. Workflow context used the wrong stop/continue policy.

### 2. Symptoms & Error Logs
AGENTS.md contrasted cumulative approval roles with "coupon's claim-and-stop
chain". EligibilityHandler.check instead returns immediately on a rejection and
delegates to the next handler when the current rule passes. A passing rule does
not claim the request and stop remaining eligibility checks.

### 3. Root Cause
A generic chain-shape comparison was treated as proof that every linked-handler
chain shares the same acceptance/continuation policy. It did not inspect the
actual Optional rejection contract.

### 4. Diagnostic Commands
Read coupon/chain/EligibilityHandler.java, MinCartValueHandler.java and the
new ChainOfResponsibilityLessonExampleTest's actual Coupon service mapping.
Search AGENTS.md, CLAUDE.md and README.md for claim-and-stop contrasts.

### 5. Step-by-Step Resolution
1. Verify rejection returns immediately while an empty Optional delegates.
2. Confirm focused lesson tests check actual eligibility before redemption and
   discount effects, not just a similarly named wrapper (10 Java checks pass).
3. Correct the Workflow context comparison to reject-and-stop/pass-and-continue.
   Keep its separate cumulative approval description and production code intact.

### 6. Preventative Measures
Describe request handling, acceptance, rejection and continuation separately.
Verify each production chain's own contract before comparing it with other
linked-handler structures; the common shape does not determine stop semantics.


## RCA-148: Pattern practice prose omitted required construction and request contracts

### 1. Overview & Severity
Moderate learning-content coherence gaps found by independent peer review before
release. Working examples and rendering checks alone did not prove complete
comparison requirements or independently implementable exercises.

### 2. Symptoms & Error Logs
The initial nine decision cases never contrasted Builder with Factory Method and
Abstract Factory, despite the coverage plan's explicit supporting-material rule.
The Chain exercise requested a forbidden-name handler but its stated request had
no filename. Peer review also found an omitted accepted draft edit in the State
model summary and the inaccurate phrase inherited private Gate.next.

### 3. Root Cause
Authored comparison and exercise prose was checked for presence and rendering,
but not fully reconciled with the requirement list, request schema or exact Java
member/accepted-event contracts. Correct canonical examples did not validate
these separate teaching claims.

### 4. Diagnostic Commands
Compare LLD_CURRICULUM_COVERAGE.md's supporting pattern comparisons with
patternDecisions.js; inspect the Chain exercise and its request fields. Compare
the State model summary with DraftState and the Gate association prose with its
private next declaration. Peer review used plain source reads.

### 5. Step-by-Step Resolution
1. Add a tenth requirement-driven case for staged construction, explicit Builder
   validation/reuse/ownership and Factory Method/Abstract Factory/constructor
   contrasts; retain a justified plain-constructor alternative.
2. Make the independent Chain extension explicitly add filename, place its gate
   after media and before authentication, and specify safe/blocked/missing-name
   outcomes while preserving earlier failure precedence. Align the audit matrix.
3. State that draft editing is internal and only other unlisted events reject.
   Describe next as the private field declared in Gate, not an inherited member.
4. Recheck all ten cases (15 UI checks) and State/Chain rendering/assessment
   (12 UI checks), preserving canonical Java and fixtures unchanged. Combined
   browser and release evidence is recorded separately.

### 6. Preventative Measures
Audit every named comparison and every exercise input/output against its source
requirement before marking a phase complete. Validate independent tasks as
implementable contracts, and distinguish object state from Java inherited members.


## RCA-149: H2O atom failures leaked acquired semaphore permits

### 1. Overview & Severity
High concurrency lifecycle defect in the H2O primitive. An atom that failed after
successful acquisition could permanently retain capacity, preventing later work
from entering. The cleanup fix does not reset a broken barrier or undo a bond.

### 2. Symptoms & Error Logs
The focused red suite ran 13 checks with nine failures and zero errors. Tests
observed hydrogen/oxygen capacity below the initial 2/1 permits after interrupted
barrier waits, broken peers and recorder exceptions. Earlier failures were
preserved in `/home/prem/validation/h2o-cleanup-red.log` and its report.

### 3. Root Cause
Both atom methods acquired a semaphore, then invoked recorder/barrier operations
before releasing it on the normal path. InterruptedException, wrapped
BrokenBarrierException, RuntimeException or Error bypassed release after a
successful acquisition. Moving release around acquisition itself would also be
wrong: an interrupted acquire must not create an unearned permit.

### 4. Diagnostic Commands
Inspect `backend/src/main/java/com/lld/concurrency/h2o/model/H2OBonder.java`.
Run from backend:
`mvn -q -Dtest=H2OBonderCleanupTest,H2OBonderTest,H2OServiceTest test`.
The author serialized Maven with the shared validation flock; no servers ran.

### 5. Step-by-Step Resolution
1. Reproduce missing capacity on actual atom threads, including interrupted
   acquisition/waiting, broken peers and recorder failures at each phase.
2. Put the recorder/barrier/departure body in try/finally strictly after a
   successful semaphore acquisition, releasing the matching permit in finally.
3. Keep exception identities and existing wrapped broken-barrier behavior.
   Retain already committed output/count when the bond recorder throws; preserve
   the broken barrier until a caller chooses a fresh primitive.
4. Verify actual reacquisition, successful later trios when the barrier remains
   usable, fresh-primitive recovery and bounded termination of all owned threads.
   The focused final suite passes 19 checks (13 new and six existing), with zero
   failures/errors. Green logs and reports are in
   `/home/prem/validation/h2o-cleanup-green*`. Combined release checks are separate.

### 6. Preventative Measures
Pair every successful resource acquisition with finally cleanup. Test both
pre-acquisition rejection and post-acquisition failure so cleanup cannot inflate
capacity. Check real recovery behavior as well as counters, preserve exception
contracts, and join every test-owned worker without relying on daemon exit.

## RCA-150: Failed thread-pool workers retained lifecycle bookkeeping

### 1. Overview & Severity
High thread-pool lifecycle defect. An unchecked task failure could leave a dead
worker registered, preventing reliable shutdown completion. Related termination
and finished-attempt accounting gaps were reproduced separately before fixing.

### 2. Symptoms & Error Logs
The original focused cleanup suite failed all ten checks. After adding only
Worker's finally cleanup, three focused accounting checks still failed: an empty
worker set could report termination while pending work remained, and a failed
CALLER_RUNS execution was absent from the finished count. Red and green reports
remain in `/home/prem/validation/thread-pool-cleanup-*`.

### 3. Root Cause
Worker.run called workerTerminated only after its normal loop. runTask's finally
marked a task COMPLETED and incremented completedCount, then allowed an unchecked
failure to escape; that skipped worker deregistration. Termination checked the
worker set without also checking the pending queue. Caller-runs updated completion
only after a normal return, unlike worker executions. The UI called this count
Completed without explaining that it included failed worker attempts, and ignored
the already-reported terminated flag when displaying lifecycle status.

### 4. Diagnostic Commands
Read threadpool/model/{Worker,CustomThreadPool,TaskStatus,PoolStats}.java and run
from backend:
`mvn -q -Dtest=WorkerCleanupTest,CustomThreadPoolTest,RejectionPolicyTest,ThreadPoolRepositoryTest,ThreadPoolServiceTest,ThreadPoolConcurrencyTest,ThreadPoolControllerIntegrationTest test`.
The focused author run used the shared validation flock. Independently compile
changed classes and run bounded error/queue/caller-run contract probes.

### 5. Step-by-Step Resolution
1. Reproduce actual worker failure, exception identity, skipped bookkeeping and
   shutdown behavior with owned workers joined in every test's finally cleanup.
2. Put worker deregistration in the run method's outer finally, exactly once.
   RuntimeException/Error still propagate; do not silently replace or retry work.
3. Require both an empty registered-worker set and an empty pending queue before
   declaring termination. If no worker survives, graceful shutdown remains
   incomplete until explicit shutdownNow rejects and returns pending work.
4. Count caller-run executions in finally as well. Document COMPLETED and
   completedCount as ended attempts, including failures, rather than successes.
5. Label live/sandbox counts Finished attempts, explain exceptions, and render
   Terminated before Shutting Down using the backend flag. Align design prose.
6. Final focused backend verification passes 49 checks across seven suites;
   independent peer probes found no introduced blocker. The UI regression passes
   one check covering running, waiting and terminated pools and honest counts.
   Scoped ESLint is clean; combined regression/release checks remain separate.

### 6. Preventative Measures
Guard worker-registration ownership with finally, test unchecked failures and
shutdown together, and verify pending-work disposition rather than worker counts
alone. Distinguish execution ending from task success. Preserve explicit limits:
there is no automatic replacement; termination tracks registered workers/queue,
not an already-running submitting caller; returned pending Runnables are caller
owned and this raw-Runnable API does not promise Future cancellation. Separate
simReset/core-zero limitations were observed outside this change and remain open.

## RCA-151: Teaching executor cleanup left discarded queued Futures pending

### 1. Overview & Severity
Moderate lifecycle defect in the unpublished Thread Pool Pattern Java example,
found by independent peer review before publication. Stopping owned worker threads
did not make an accepted but discarded queued Future terminal.

### 2. Symptoms & Error Logs
A public Java 17 probe held one running task, submitted another, then closed the
example through its forced-shutdown path. The pool reported stopped while the
queued Future remained neither done nor cancelled; bounded get timed out. The
original independent probe is preserved under
`/tmp/lld-progress-patterns-review-447jl2nz`.

### 3. Root Cause
OwnedPool called shutdownNow but ignored its returned queued Runnables. A removed
FutureTask is neither executed nor automatically cancelled by that call. Joining
the worker threads alone therefore did not settle the example's accepted work.

### 4. Diagnostic Commands
Compile the exact `frontend/src/learning/examples/threadpoolpattern/` sources
with `javac --release 17` and run a separate held-worker/queued-Future client.
Run the dedicated ThreadPoolPatternLessonExampleTest under the shared Maven
validation flock. Compare ReaderWriter's owner-held read/write boundary prose
with the JDK's reentrant write behavior.

### 5. Step-by-Step Resolution
1. Preserve the reproduction and inspect every forced-shutdown fallback path.
2. Centralize shutdownNow cleanup and cancel every returned queued Future.
   Explain that accepted but unstarted tasks may be discarded/cancelled, while
   running tasks retain their own normal/exceptional outcomes.
3. Add independent forced-close and interrupted-coordinator probes checking
   terminal queued Futures, unchanged running failure outcomes, restored
   interruption and bounded owned-thread termination.
4. Qualify the separate ReaderWriter JavaDoc: a read-only owner cannot upgrade,
   while an owner already holding the write lock may reenter it with a read hold.
5. Final focused pool/reader suites pass 9 and 10 checks; unchanged signaling and
   producer suites pass nine each (37 distinct Java checks total). All 20 UI
   checks and scoped ESLint pass. Final logs are in
   `/tmp/lld-concurrency-patterns-java-final.log` and related pattern logs.
   Combined regression and release validation remain separate gates.

### 6. Preventative Measures
Treat queued work disposition, Future completion and worker termination as
separate lifecycle obligations. Check every fallback with an independent client
and verify exact exception/cancellation contracts. Do not transfer this example's
Future-cancellation promise to the production raw-Runnable pool, whose explicit
returned-work ownership and caller-run limits are recorded in RCA-150.

## RCA-152: Released semaphore mapping retained a historical UI assertion

### 1. Overview & Severity
Moderate release integration failure: the lesson correctly described the merged
H2O cleanup, but its evidence guard still required wording about the earlier base.

### 2. Symptoms & Error Logs
Push CI run 46730378824 passed backend checks and failed one frontend assertion:
expected the module text to contain `In the inspected base`. The run passed the
other 1517 tests. Its failed log is preserved in
`/home/prem/validation/lld-concurrency-ci-initial-failure.log`.

### 3. Root Cause
Reconciliation with merged PR #200 updated the lesson and coverage, but omitted
the dedicated UI assertion that encoded the previous unreleased-source narrative.

### 4. Diagnostic Commands
Inspect the failed GitHub Actions log and the evidence guard in
`frontend/src/__tests__/semaphoresLesson.test.jsx`. Recheck that file with Vitest.

### 5. Step-by-Step Resolution
1. Confirm PR #200 is merged and its permit cleanup is independently verified.
2. Align the guard with the released finally cleanup and retained broken-barrier
   limitation; reject stale claims that the correction remains unmerged.
3. The focused final recheck passes all six tests with scoped ESLint clean.
   Full regression and pinned-head CI remain required before merge.

### 6. Preventative Measures
Update source evidence, lesson prose, coverage and their semantic assertions in
one integration concern. Run the affected lesson suite after reconciling an
external source fix, before treating earlier author checks as final release proof.

## RCA-163: Queue trace coverage depended on an optional thread schedule

### 1. Overview & Severity
Moderate test reliability defect blocking release validation. A valid producer/consumer execution could fail an assertion requiring every possible blocking narration event.

### 2. Symptoms & Error Logs
The interview release package ran 3490 tests with one failure in BlockingQueueServiceTest.traceCoversEveryEventTypeForASmallContendedRun: a legal schedule omitted empty-queue blocking events. Original report and log are preserved in /home/prem/validation/blocking-queue-trace-coverage/.

### 3. Root Cause
Capacity one and multiple producers/consumers do not guarantee that both sides encounter a wait. The test confused possible trace paths with mandatory events of every legal run.

### 4. Diagnostic Commands
Inspect BoundedBlockingQueue, TraceRecorder and the service test. Run the three blocking-queue suites under the shared Maven lock; independently omit each blocked callback in temporary source copies to check the new test detects missing narration.

### 5. Step-by-Step Resolution
1. Keep service checks for exactly one attempt/success per operation, actual item identities and global FIFO. Preserve both existing stress tests.
2. Add a real core-queue protocol: fill a capacity-one queue, observe a blocked producer, drain it, then observe an empty-queue consumer before supplying its item. Recorder callbacks only signal; they never wait while holding the queue lock.
3. Own both non-daemon workers, interrupt and join them in finally, and verify all eight events, occupancy, ordering and monotonic elapsed time.
4. All 13 focused checks pass. Both isolated omitted-blocked-event controls fail at their expected bounded assertion and leave zero owned workers alive. Full package and pinned-head CI remain required before merge.

### 6. Preventative Measures
Use controlled synchronization to cover optional concurrency paths. Keep schedule-independent orchestration assertions separate from forced primitive-path coverage; do not retry until a preferred schedule occurs.

## RCA-168: Logging recovery test confused error clearing with reset completion

### 1. Overview & Severity
Moderate test synchronization defect blocking interview release CI. The Logging sandbox correctly kept its form frozen while reset was pending; its test sometimes asserted readiness too early.

### 2. Symptoms & Error Logs
Push CI47870243868 failed loggingSimulation.test.jsx:106 with expect(element).not.toBeDisabled(): Received element is disabled: select. The paired pull-request run passed the same head6f609b6. Both files were unchanged by the interview feature. The original failure is retained in /home/prem/validation/lld-interview-ci-frontend-failure.log.

### 3. Root Cause
useSimulationPlayback clears the previous error before awaiting the reset operation. The test waited only for the error alert to disappear, then assumed reset had completed. Error visibility and operation completion are distinct states; the form should remain disabled until busy clears.

### 4. Diagnostic Commands
Inspect useSimulationPlayback.run and LoggingSimulation's disabled fieldset. Run loggingSimulation.test.jsx with the configuration-failure test selected. A controlled deferred reset makes the old enabled assertion fail deterministically without sleeps; red.log is retained in /home/prem/validation/lld-logging-reset-readiness/.

### 5. Step-by-Step Resolution
1. Hold the second reset response with a test-owned deferred Promise while preserving its normal mock implementation.
2. Verify the error clears, the draft remains and the settings remain disabled during the pending reset.
3. Release the Promise in finally, then wait for the actual enabled settings before advancing the walkthrough. No product code or timeout setting changes.
4. All seven focused Logging checks pass. Full frontend validation, unchanged-backend source verification and normal pinned-head CI remain release gates.

### 6. Preventative Measures
Synchronize recovery assertions with the state they promise to the user, rather than an intermediate notice disappearing. Use controlled pending/completion phases to prove request guards; preserve request counts, drafts and cleanup instead of retrying an unchanged flaky assertion.

## RCA-155: Interview draft reload rejected valid escaped notes

### 1. Overview & Severity
Moderate pre-release data-loss defect in the unpublished interview practice.
A successful tab save could not be restored by the same component.

### 2. Symptoms & Error Logs
Both real practice cases accept 6000 UTF-16 code units of notes. Filling each with
U+0001 produced 72139 JSON characters before manual reviews, exceeding the old
30000-character read guard. A reload silently returned an empty draft despite a
successful write. The focused reproduction and final checks are retained in
`/tmp/lld-interview-practice-ui-frozen.log` and the independent review log.

### 3. Root Cause
The reader capped serialized JSON using a limit unrelated to the per-case input
bounds. JSON escaping can require six characters per UTF-16 code unit, and review
metadata adds overhead. The writer did not enforce the same serialization budget.

### 4. Diagnostic Commands
Render InterviewPractice with its real two-case model, fill both bounded notes,
inspect the serialized sessionStorage value and remount. Run the dedicated
interviewPractice Vitest file and independently probe draftStorage.js.

### 5. Step-by-Step Resolution
1. Derive a shared read/write budget from worst-case note escaping, all known
   review keys/values and the longest valid selected case ID.
2. Keep per-field limits and validate restored IDs/reviews. Do not overwrite old
   storage merely by hydrating; show recovery/write-failure notices and retain
   editable in-memory notes with explicit selectable export.
3. Verify maximum escaped notes and all twenty reflections round-trip. The final
   component suite passes 22 checks; independent probes restore a 72732-character
   valid draft and reject an over-budget value without changing its old save.
4. Verify delayed timer sampling, pause/resume, expiry focus and owned interval
   cleanup alongside persistence; scoped lint passes. Actual-route visual and
   complete release checks remain separate gates.

### 6. Preventative Measures
Use one serialization budget for reads and writes, account for encoding overhead,
and test worst-case supported strings rather than only plain ASCII. Preserve
existing data on hydration failure and distinguish tab draft persistence from
lesson/module progress and transient timer state.

## RCA-162: Catalog return lost its originating focus after reload

### 1. Overview & Severity
Moderate keyboard continuity defect. Returning from a reloaded lesson focused the catalog heading instead of the lesson entry that opened it.

### 2. Symptoms & Error Logs
The actual-route interview browser review timed out waiting for lesson-answering-lld-interviews to receive focus after reload and the All lessons breadcrumb. The isolated catalog regression failed before the correction. Evidence: /home/prem/validation/lld-catalog-reload-focus-red.log.

### 3. Root Cause
Catalog positions live in a bounded transient module map. Reload or eviction removes the exact position. History state still retained a valid canonical lesson ID, but the return effect ignored it when the map lookup failed.

### 4. Diagnostic Commands
Inspect Learn.jsx and catalogNavigation.js; exercise filtered catalog to lesson, reload, then breadcrumb. Run learnCatalog.test.jsx and interviewLesson.test.jsx with one Vitest worker.

### 5. Step-by-Step Resolution
1. Retain exact position restoration when transient metadata exists.
2. Otherwise validate the history lesson ID against published lessons, focus its real catalog entry and scroll that entry into view. Exact former scroll is not promised after reload.
3. Add a regression that evicts the transient position while preserving history and query context. Clarify the interview worked-section assertion with its intended heading level.
4. Both focused files pass all 46 checks. Frozen-build browser and complete regression remain release gates. Evidence: /home/prem/validation/lld-catalog-reload-and-interview-heading-green.log.

### 6. Preventative Measures
Test navigation after transient state disappears as well as ordinary Back. Reuse validated history context without adding persistence or clearing user progress.

## RCA-165: Interview worktree index became zero-filled across a WSL restart

### 1. Overview & Severity
Moderate local environment interruption: Git could not inspect the interview worktree index after WSL restarted. Committed objects and working files remained available; no data loss is claimed.

### 2. Symptoms & Error Logs
Git status reported "error: bad signature 0x00000000" and "fatal: index file corrupt".
The 415426-byte worktree index consisted entirely of zero bytes. Native WSL uptime was about 63 seconds on inspection; the previously live Maven process and session were absent, and its new package log was empty. The earlier complete 1554-test frontend result remained intact. The first restarted package then failed at Surefire classpath scan with ClassFormatError: Truncated class file. Inspection found 99 generated class files with invalid headers, mostly zero-length. Evidence: /home/prem/validation/lld-wsl-index-recovery/recovery.json and invalid-generated-classes.json.

### 3. Root Cause
The direct Git failure was an invalid zero-filled index in the shared metadata directory on /mnt/c. WSL had restarted between observations. The restarted build also reused incomplete generated class files from target. The restart cause and mechanisms that damaged these files are unproven; this does not establish a OneDrive, disk, Maven or application defect.

### 4. Diagnostic Commands
Inspect /proc/uptime and live process command lines; run git rev-parse HEAD and git rev-parse --git-path index without loading the index. Inspect its bytes, preserve the original file and working tree, then run git fsck --full --no-reflogs --no-dangling.

### 5. Step-by-Step Resolution
1. Preserve the exact corrupt index plus a source/working-file tar archive before modifying metadata.
2. Build a temporary GIT_INDEX_FILE using git read-tree HEAD. Replace only the index; do not reset or overwrite working files.
3. Confirm recovered status contains the two expected documentation edits. HEAD remains c73baf5; full Git fsck exits zero without findings.
4. Preserve the empty interrupted log and the first restart failure. Inventory the 99 invalid generated class files, move the entire target directory into the recovery evidence folder, and rebuild cleanly from unchanged sources. Do not delete source or dependency caches. Earlier completed frontend results are not rerun solely because the session interrupted. The final clean Maven package passes 3491 tests /367 suites with zero failures/errors/skips and successful JAR packaging. CI and deployed checks remain release gates.

### 6. Preventative Measures
Keep branch commits and independent source backups before metadata recovery. Verify process state after interruption instead of treating a timeout as termination. Diagnose missing index metadata separately from object/source integrity; never use a hard reset to recover staging metadata or guess an external restart cause.

## RCA-153: Admitted pool work could lose its consumer

### 1. Overview & Severity
High lifecycle defect: legal zero-core submissions could remain queued indefinitely;
a normal idle-retirement race could strand later admitted work as well.

### 2. Symptoms & Error Logs
Deterministic zero-core submission failed without a second arrival. Holding a
non-core worker after its timed takeTask decision reproduced the retirement race.
An intermediate early-removal fix also falsely reported termination while that
owned retiring thread remained alive. Red logs are retained under
`/home/prem/validation/thread-pool-lifecycle-ux/`.

### 3. Root Cause
Admission assumed a queued task always had an existing consumer. Zero core size
and the interval between an idle-retirement decision and final bookkeeping broke
that assumption. Removing ownership too early fixed admission but lost shutdown
tracking and interruption of the retiring worker.

### 4. Diagnostic Commands
Run ZeroCorePoolTest and WorkerCleanupTest under the shared Maven validation
flock. Use controlled gates around real idle retirement, admission and shutdown;
inspect CustomThreadPool and Worker registration/final-callback ownership.

### 5. Step-by-Step Resolution
1. Ensure an admitted queue has a consumer when workerCount is zero, under the
   existing admission lock. This is submission-triggered, not failure replacement.
2. Keep retiring workers tracked until their final callback. Record normal idle
   retirement and normal exit separately; only that final normal path may restore
   a zero-consumer pending queue. Exceptional exits still do not auto-replace.
3. Verify final-slot admission, normal retirement, graceful draining, immediate
   shutdown ownership and unchecked-failure distinctions with bounded owned
   workers. Initial 32 focused checks passed; the final eleven-suite run also
   passes after the ownership correction. Parent release validation is separate.

### 6. Preventative Measures
Treat admission capacity, consumer progress and owned-thread termination as
separate invariants. Test lifecycle boundaries with gates, not scheduling luck,
and retain handles until all pool-controlled cleanup has finished.

## RCA-154: Sandbox reset abandoned the prior pool and its gates

### 1. Overview & Severity
High sandbox resource-lifecycle defect. Reset replaced the pool and cleared its
gate handles without stopping the previous owned workers.

### 2. Symptoms & Error Logs
A deterministic test retained the previous sandbox pool across reset and observed
that it remained open; gated workers could outlive the handles needed to release
them. The original two-case red run and focused green reports are retained in
`/home/prem/validation/thread-pool-lifecycle-ux/lifecycle-*`.

### 3. Root Cause
Reset treated visible counters/events and the pool reference as the whole state,
omitting the lifetime of already admitted work and its blocking gate resources.

### 4. Diagnostic Commands
Inspect ThreadPoolService.simReset/stopSimulation and run
SimulationResetLifecycleTest with the existing pool cleanup regressions.

### 5. Step-by-Step Resolution
1. Shut down the previous sandbox immediately and await its bounded termination
   before clearing gates/events or installing a new pool.
2. On timeout/interruption retain old handles for retry; restore interruption and
   return the typed 409 SimulationCleanupException through ErrorResponse.
3. Serialize sandbox reads/reset and add bean-destruction cleanup. Keep live
   pools separate. Initial focused lifecycle/pool verification passed 32 checks;
   later module checks and final release validation remain separately recorded.

### 6. Preventative Measures
Reset must dispose of owned work before discarding its control handles. Make
cleanup failure visible and retryable, and test old-resource termination rather
than only the new screen state. Browser abort is not server rollback.

## RCA-156: Recorded concurrency diagrams named fields absent from actual Java responses

### 1. Overview & Severity
Moderate teaching-contract defect in H2O and FooBar sequence narration. Runtime replay already read the real events; neighboring diagrams described different DTOs.

### 2. Symptoms & Error Logs
Preserved comparison: H2O claimed moleculesBonded and orderedTrace; FooBar claimed orderedTrace. Actual MockMvc JSON contains moleculeCount/events for H2O and events for FooBar. Original metadata and comparisons are retained under /home/prem/validation/lld-recorded-concurrency-ux/.

### 3. Root Cause
Authored sequence text was not checked against actual serialization. Working playback therefore failed to detect drift in the displayed API explanation.

### 4. Diagnostic Commands
Compare h2o-sequences-original.js and foo-bar-sequences-original.js with fixtures/*-run.json. Run H2ORecordedUxTest and FooBarRecordedUxTest through the shared Maven lock; their sequenceResponseUsesFieldsFromActualJavaSerialization guards parse current authored return fields.

### 5. Step-by-Step Resolution
Correct response names and distinguish illustrative schedules from recorded outcomes. Preserve bond/departure/finally and broken-barrier limits; no concurrency algorithm changes. Final focused evidence covers 37 distinct Java checks and 14 UI checks, with scoped lint/build green. Frozen intercepted browser review covers 216 views plus 16 learning journeys; combined shared-component review and release remain separate gates.

### 6. Preventative Measures
Verify authored API descriptions against real Java serialization and fixture semantics. Do not infer correctness of teaching prose from working playback, or describe intercepted fixtures as live HTTP E2E.

## RCA-157: Parking mandatory identifiers bypassed typed request validation

### 1. Overview & Severity
Moderate request-contract defect: omitted/null ticket identifiers reached live and sandbox map lookups rather than returning a typed client error.

### 2. Symptoms & Error Logs
Actual MockMvc scan/pay probes without ticketNumber raised NullPointerException: Cannot invoke Object.hashCode() because key is null. Blank ticket identifiers returned 404 instead of 400. The original 63-case run recorded 42 failures and eight errors; five entry-fixture failures were setup mistakes, not additional product defects. Evidence: /home/prem/validation/parking-final-review/requests-red.log and requests-red.xml.

### 3. Root Cause
Map-shaped scan/pay bodies lacked the mandatory-field Bean Validation of the entry DTO. Null reached ConcurrentHashMap; blanks fell through to not-found. Direct live service gate calls also lacked malformed-identifier validation.

### 4. Diagnostic Commands
Run mvn -q -Dtest=ParkingRequestValidationTest test under the shared Maven lock. Inspect the four exit/sandbox probes in missing-ticket-field.json and the existing DTO/controller validation precedence.

### 5. Step-by-Step Resolution
Validate null/blank mandatory gate and ticket values before lookup using InvalidParkingRequestException (400), preserving unknown nonblank IDs as 404 and existing operation/pricing precedence. Check unchanged lot state, events and charges on rejection. Final corrected 63 cases plus 83 existing Parking checks give 146 distinct Java checks; 36 UI checks pass. These are aggregate final checks, not a single 146-test command.

### 6. Preventative Measures
Test omitted, explicit-null, blank and unknown identifiers separately at service and real MockMvc boundaries. Preserve entry DTO error handling and the shared ErrorResponse shape. Combined accessibility, regression and hosted checks remain release gates.

## RCA-158: Parking teaching contracts overstated model protection and transaction scope

### 1. Overview & Severity
Moderate teaching/readability defect, with related lower-severity factory wording. Design metadata overstated mutation protection and payment/release atomicity and overflowed at 320px.

### 2. Symptoms & Error Logs
A public Java client changed a returned live ticket's payment status/amount and spot occupancy despite prose claiming no caller could do so. The original 320px requirements view had scrollWidth 358 from IllegalArgumentException/IllegalStateException. Factory text described a switch although the implementation uses EnumMap registries. Evidence: /home/prem/validation/parking-final-review/java-proof.json and baseline-browser-report.json.

### 3. Root Cause
Private repository fields and workflow locks were confused with immutable returned models. Lombok models expose setters. completeExit and releaseSpot use separate locks; factory registration and convenience-constructor assembly still depend on concrete implementations. Data/fixture checks did not establish mobile text layout.

### 4. Diagnostic Commands
Inspect ParkingLotRepository, service constructors, both strategy factories and the original design/diagram data. Run the saved public-client/MockMvc audit and frozen-build browser harness documented in FINAL_REVIEW.txt.

### 5. Step-by-Step Resolution
Correct data and relationship labels to distinguish mutable live Java aliases, serialized HTTP values and detached sandbox copies. Reconcile the Prototype lesson: its positive snapshot evidence belongs to ParkingLotSimService and the sandbox-only snapshot test, not the live repository; copied sandbox models are not thereby immutable products. Bound concurrency to each protected operation and describe registry resolution/explicit assembly accurately. Replace the unbreakable exception-name token with readable copy. Final changed-metadata review passes 24 views and 88 checks across eight contexts; no model immutability or transaction redesign was introduced.

### 6. Preventative Measures
Audit teaching claims against external Java clients as well as HTTP JSON, identify each actual lock boundary and inspect screenshots at narrow widths. Keep combined shared-renderer and hosted release gates separate from the scoped data corrections.

## RCA-159: Shared entity disclosures lacked native keyboard access and usable touch targets

### 1. Overview & Severity
Moderate shared accessibility defect. Independent module reviews found individual entity expansion unavailable to keyboard users and the All control only 15px high.

### 2. Symptoms & Error Logs
Original headers were clickable DIVs without role, tabIndex or aria-expanded. Narrow cards clipped descriptions, names and badges. A hovered method-text surface measured 4.3989:1. Original dimensions, DOM records and screenshots are in /home/prem/validation/lld-entity-disclosure-accessibility/.

### 3. Root Cause
Mouse handlers on noninteractive containers omitted native keyboard behavior and disclosure semantics. Intrinsic All-button height and unconstrained flex children caused small targets and clipped content; suppressions hid the noninteractive-click lint findings.

### 4. Diagnostic Commands
Inspect EntitiesTab.jsx and DesignDetails heading context. Run entitiesTab.test.jsx with one worker and scoped ESLint. The saved browser.cjs measures native activation, exact values, wrapping, dimensions and computed contrast.

### 5. Step-by-Step Resolution
Use native type=button disclosures under h4, h5 field/method headings, unique useId-based aria-controls/expanded/labelledby links and stable activating controls. Add scoped 44px targets, focus indicators and wrapping/min-width constraints while retaining local table scrolling and significant values. Use the readable existing success token for code text and remove only two proven stale suppressions. Eleven focused checks and sixteen local browser contexts pass; minimum measured text contrast is 4.660:1.

### 6. Preventative Measures
Treat native interaction, heading hierarchy, target dimensions, mixed state, repeated names and multiple viewers as component contracts. Validate computed layout and native keys in real browsers. Shared-component proof does not alone close every module or establish deployed behavior.

## RCA-160: Thread Pool raw request binding coerced or rejected invalid fields incorrectly

### 1. Overview & Severity
Moderate request-validation defect. Malformed existing submit/resize fields could start work, change pool sizes or escape typed validation.

### 2. Symptoms & Error Logs
The 15-case red suite had eight unexpected successes, five processing errors and two already-correct null-body controls. Errors included String cannot be cast to Number and Number.intValue on null. Fractions and overflowing numbers were narrowed; malformed names became strings. Evidence: /home/prem/validation/thread-pool-lifecycle-ux/validation-red.log.

### 3. Root Cause
Raw Map casts, intValue/longValue narrowing, String.valueOf and negative-duration clamping accepted invalid representations or raised unchecked exceptions before domain validation.

### 4. Diagnostic Commands
Run ThreadPoolRequestValidationTest under the shared Maven lock. Compare validation-red.log with java-owned-final.log and the saved Surefire XML/proof.json at frozen source 16b323a.

### 5. Step-by-Step Resolution
Require nonblank String names and exact integral numeric representations within explicit nonnegative long/int bounds before mutation. Use existing InvalidPoolConfigException (400), preserve omitted defaults/framework null-body handling and add service-entry guards. All fifteen cases now return 400 without pool-stat/sizing mutations. Final module focused proof totals 72 checks across eleven suites, zero failures/errors/skips.

### 6. Preventative Measures
Test explicit null, wrong JSON types, fractions and overflow before happy-path conversion. Keep rejection before mutation and preserve ErrorResponse. These MockMvc failures were not captured hosted 500 responses; combined release validation remains required.

## RCA-161: Diagram emphasis faded enabled class and relationship text

### 1. Overview & Severity
Moderate shared readability/accessibility defect. Hover/selection faded entire unrelated enabled class cards and relationship labels; the state could remain after fullscreen Escape.

### 2. Symptoms & Error Logs
ClassDiagram.jsx used whole-card opacity 0.18 and relationship-group opacity 0.08. Actual composited card-text contrast fell from at least 5.005:1 idle to about 1.28:1. Cards remained keyboard selectable. Two new regressions failed while four old idle-palette/focus checks passed. Evidence: /home/prem/validation/lld-class-diagram-legibility/before-results.json and ui-red.log.

### 3. Root Cause
Applying opacity to whole containers composites text and its surface together. Checking raw theme tokens or providing a separate transcript did not establish readability of enabled visible cards and labels.

### 4. Diagnostic Commands
Inspect class-box and SVG group opacity in ClassDiagram.jsx. Run classDiagramAccessibility.test.jsx. The saved browser.cjs composites both foreground and background against the actual outer surface and checks idle, hover, selected and fullscreen-return states.

### 5. Step-by-Step Resolution
Keep all enabled card text opaque and use neutral borders/shadows for emphasis. Move relationship fading onto connection paths alone, retaining opaque label badges/surfaces. Preserve graph/list membership, keyboard selection and focus. Six focused checks pass; sixteen local route contexts cover 64 card states, with minimum card contrast 5.005:1 and relationship badges 13.860:1. Combined module regression/release remains separate.

### 6. Preventative Measures
Review active interaction and fullscreen-return states, not only idle colors. De-emphasize decoration while preserving text readability. Record correct group compositing when opacity exists and do not treat text alternatives as a substitute for legible visible labels.

## RCA-164: Normal worker retirement required queue liveness and retained cleanup ownership

### 1. Overview & Severity
Moderate concurrency/lifecycle defect following the initial zero-core consumer correction. New work arriving after an idle-exit decision but before deregistration could remain queued without a consumer.

### 2. Symptoms & Error Logs
A controlled actual timed takeTask null result followed by submission reproduced stranded work (one of two checks failed). A proposed uncommitted early-removal correction then reported terminated=true while its paused owned worker remained alive (one of one failed). That draft was rejected before commit. Evidence: retirement-red.log and retirement-ownership-red.log under /home/prem/validation/thread-pool-lifecycle-ux/.

### 3. Root Cause
Admission counted a worker that would not consume again. Removing it early fixed that count but discarded the same handle used for shutdown interruption and termination bookkeeping. Availability and cleanup ownership could not be conflated.

### 4. Diagnostic Commands
Run ZeroCorePoolTest, including shutdownOwnsAPausedRetiringWorkerUntilItsFinalCallback, under the shared Maven lock. Compare both controlled red logs with java-owned-final.log and the frozen Worker/CustomThreadPool implementations.

### 5. Step-by-Step Resolution
Retain tracked ownership until the final callback, mark normal idle retirement and record normal loop exit. Under the pool lock, deregister exactly once and restore a pending consumer only after normal idle exit with no remaining workers and no shutdownNow. Preserve no automatic replacement after unchecked failure. Four controlled ZeroCore cases and ten WorkerCleanup checks pass within the final 72-check module proof; owned test threads are released and joined. Reconcile the Thread Pool Pattern lesson with historical PR200 bookkeeping, guarded normal idle restoration and bounded sandbox reset while preserving exceptional-exit limits.

### 6. Preventative Measures
Test the decision-to-exit window using gates, including immediate/graceful shutdown and failure after the idle decision. Preserve worker handles through cleanup and keep raw-Runnable/Future, already-running caller task and termination bookkeeping limits explicit. No released ownership regression is claimed for the rejected draft.

## RCA-166: Blocking Queue explanations overstated record immutability and worker cleanup

### 1. Overview & Severity
Moderate teaching/readability defect. The module described record components as deeply immutable, guaranteed worker termination after errors and used a token that overflowed at 320px.

### 2. Symptoms & Error Logs
An exact-source Java17 client cleared a returned RunResult.trace list while an independent run stayed unaffected. A preinterrupted public run threw before its workers physically exited; the workers then naturally stopped using the original service interrupts. No persistent leak was reproduced. Initial browser review found a 35px SOLID/OOP overflow. Artifacts: /home/prem/validation/lld-blockingqueue-final-review/.

### 3. Root Cause
Final record references were confused with immutable List membership. Interrupt requests and bounded joining were confused with established exceptional-path termination. Slash-joined parameter names lacked a mobile wrap opportunity.

### 4. Diagnostic Commands
Inspect RunResult, BlockingQueueService.awaitCompletion and design/sequence data. The retained AuditProbe compiles exact source with --release17; its private-helper gate is outside the queue lock and establishes helper return-before-exit, not a durable public leak. Run BlockingQueueRecordedUxTest and blockingQueueRecordedUx.test.jsx for delivery contracts.

### 5. Step-by-Step Resolution
Correct data to distinguish immutable event values, mutable returned trace-list membership and serialized HTTP values. Bound normal completion, join deadlines, cooperative exceptional cleanup and Condition rechecking; label the sequence illustrative and the tabs as experiment/replay. Replace the long parameter token with readable words. Final focused proof: 19 distinct Java checks and 11 UI checks, scoped lint/build green. Preserve the initial failed grid; two builds and final affected-view rechecks establish 112 distinct reviewed module/context/view pairs, not the sum of overlapping reruns. Shared integration and release remain gates.

### 6. Preventative Measures
Use actual clients to check collection boundaries and controlled interruption to separate requests from observed lifetime completion. Retain worker ownership/cleanup in probes, avoid inventing a persistent leak and inspect narrow screenshots even when semantic tests pass.

## RCA-167: FizzBuzz diagrams and extension claims drifted from Java contracts

### 1. Overview & Severity
Moderate teaching-contract defect. The sequence named a nonexistent response field and claimed a fifth divisor category required no changes to existing predicates.

### 2. Symptoms & Error Logs
Node/source comparison found orderedTrace absent from the actual RunResult, which exposes events. Adding a divisor-seven worker overlaps existing roles at 7, 21, 35 and 105; printing would depend on scheduling without a revised category partition. Fairness and completion-time descriptions also overstated guarantees. Original source/probe: /home/prem/validation/lld-fizzbuzz-final-review/.

### 3. Root Cause
Authored diagrams were not checked against real serialization. Predicate/formatter reuse was mistaken for modification-free extension, and lock fairness/work caps were mistaken for deterministic wake order and guaranteed execution time.

### 4. Diagnostic Commands
Compare FizzBuzzPrinter predicates, FizzBuzzService joining, RunResult fields and saved source-contract-proof.json. Run FizzBuzzRecordedUxTest against actual standalone MockMvc serialization and the dedicated fizzBuzzRecordedUx.test.jsx.

### 5. Step-by-Step Resolution
Describe events, mark the sequence illustrative and distinguish real execution from local replay. Explain the required complete/disjoint category partition plus entry/thread/event assembly for another divisor. Bound fair-lock acquisition preference, the work cap and exceptional join/interrupt behavior. Final focused proof: 14 Java checks across three suites, eight UI checks, scoped lint/build green. The frozen build passes 104 module views and eight journeys across both themes/four widths; shared accessibility integration and release remain separate.

### 6. Preventative Measures
Verify response-field claims against actual JSON, use counterexamples for extension claims, and separate scheduling/fairness from the predicates that own output order. Preserve unchanged runtime algorithms and label recorded browser playback accurately.

## RCA-169: Aggregation practice linked to an unregistered Parking route

### 1. Overview & Severity
Moderate navigation defect. The Aggregation lesson sent learners to /parking although the application registers /parking-lot.

### 2. Symptoms & Error Logs
The lesson and its dedicated test agreed on the same incorrect href. App routes that path to NotFound; no /parking alias exists. The mismatch was found while reviewing module learning mappings. Evidence: /home/prem/validation/lld-module-ux-integration/learning-mapping-review.md.

### 3. Root Cause
The href test copied the lesson's intended spelling without checking the application's actual registered route, so it reinforced a broken navigation contract.

### 4. Diagnostic Commands
Compare aggregation.js, App.jsx route registration and aggregationWholePartLesson.test.jsx. Inspect the mapping-fix changes.diff and focused proof under /home/prem/validation/lld-module-ux-integration/learning-mapping-fix/.

### 5. Step-by-Step Resolution
Change the lesson to /parking-lot. Independently read the actual Parking page registration in the existing UI test and assert the rendered href. All 14 focused checks across Aggregation, Prototype and Thread Pool Pattern pass with six-file scoped lint clean. No router redesign, alias or canonical Java change is introduced; real-browser roundtrip and combined regression remain gates.

### 6. Preventative Measures
Validate authored module links against registered routes, not only against lesson data. Keep route recovery visible and include the actual lesson-to-module-to-lesson roundtrip in the combined browser review.

## RCA-170: Module lint retained a resolved Thread Pool purity suppression

### 1. Overview & Severity
Moderate integration-build defect: the normal lint command exited 2 despite zero rule errors after the Thread Pool UI refactor.

### 2. Symptoms & Error Logs
full-lint.log reports fourteen warnings and unused suppressions. A temporary-file full prune identified only src/lld/thread-pool/ThreadPoolPage.jsx / react-hooks/purity, count 1, as newly stale. Evidence: /home/prem/validation/lld-module-ux-integration/suppression-cleanup.json.

### 3. Root Cause
The refactor removed the old finding but left its bulk-suppression entry. ESLint correctly rejects obsolete suppression retention even when active source rules pass.

### 4. Diagnostic Commands
Run npm run lint. Copy eslint-suppressions.json outside the repository, run ESLint with that temporary suppressions location and --prune-suppressions, then compare every key with the original before changing the canonical file.

### 5. Step-by-Step Resolution
Remove only the proven stale ThreadPoolPage entry and assert all other entries equal the temporary result. Rerun standard npm run lint without bypass flags: exit 0, zero errors and fourteen existing warnings. No rule was weakened and no unrelated baseline was pruned.

### 6. Preventative Measures
Reconcile suppressions when refactoring their owning files. Inspect a temporary prune diff first, retain real findings and require the normal complete lint command before release.

## RCA-171: Production resource verification misclassified valid cache revalidation

### 1. Overview & Severity
Moderate verification-harness defect, not a demonstrated deployed application failure. The first interview production checker required a fresh 200 and MIME header for every reload response.

### 2. Symptoms & Error Logs
The checker reached reload restoration, then rejected 304 responses whose Content-Type was omitted. The original production-harness-304-failure.log is preserved under /home/prem/validation/lld-interview-release-browser/. The page had loaded and earlier checks succeeded.

### 3. Root Cause
A valid 304 revalidates previously cached bytes and need not repeat the original MIME header. The checker treated every response as a new body instead of tracking validated per-context cache entries.

### 4. Diagnostic Commands
Inspect the retained response list and production-check.cjs. Track each asset URL only after a successful 200 with the expected JS/CSS MIME type, and match any later 304 against that same-context verified URL.

### 5. Step-by-Step Resolution
Accept 304 only when a preceding same-context 200 already established the identical URL and valid type; reject unknown cached URLs, bad statuses and bad fresh MIME types. Final real-network review passes 94 checks/four contexts with 76 validated 200 and 72 verified 304 responses. A separate uncached GET verifies the analytics script as 200 JavaScript and a missing asset as 404 text/plain without SPA index content.

### 6. Preventative Measures
Distinguish cached-body verification from fresh-response headers, preserve failing harness logs and do not report this false positive as a production defect. Keep deployed MIME/resource checks separate from local intercepted-fixture proof.

## RCA-172: Release-event recorder failures retained a striped-map lock

### 1. Overview & Severity
P2 reusable primitive cleanup defect. A throwing release-event callback could leave a stripe locked. The normal service recorder was not shown failing; no deployed outage is claimed.

### 2. Symptoms & Error Logs
Twelve controlled cases failed before the fix: all five public operations with RuntimeException and Error, plus two body/release exception precedence cases. Each failed because another thread could not finish public get while the owner remained alive. map-cleanup-red.log and map-cleanup-red.xml retain the first red result (12 failures, zero errors).

### 3. Root Cause
Each finally called recorder.record(SEGMENT_LOCK_RELEASED, ...) and then lock.unlock(). A callback exception skipped unlock; existing mutations were already committed.

### 4. Diagnostic Commands
In backend, under flock /home/prem/validation/lld-behavioral-java.lock: mvn -q -Dtest=StripedHashMapRecorderCleanupTest test (red); mvn -q -Dtest=StripedHashMapRecorderCleanupTest,StripedHashMapTest,StripedHashMapConcurrencyTest,ConcurrentHashMapServiceTest test (green).

### 5. Step-by-Step Resolution
Retain each release-event call before unlock. Wrap that call in a nested try/finally whose finally always unlocks, in put/get/remove/merge/computeIfAbsent. Preserve thrown release exception identity and precedence, committed mutation, and map-source telemetry. Green: 37 checks across four suites, no failures/errors/skips. Test-only reflection in the owning thread releases an old leaked lock during red cleanup; all owned non-daemon threads are joined in finally.

### 6. Preventative Measures
Keep callback failure/reacquisition coverage alongside the existing real contention and explicit COUNTERS/CONFIG serialization checks. Do not treat trace callbacks as safe merely because they run in a finally. Callback reentry/deadlock policy and custom null compatibility are outside this cleanup fix; no REST or compatibility capabilities were added. Full regression and normal CI remain release gates.

## RCA-173: Uber discovery and acceptance used different eligibility and lifecycle rules

### 1. Overview & Severity
P2 business-correctness defect in the in-memory Uber module: the live request list described nearby matching without checking distance or availability, direct acceptance bypassed vehicle/decline checks, and cancellation did not share assignment's ride lock.

### 2. Symptoms & Error Logs
The first controlled UberBroadcastTest run had ten tests, nine failures, zero errors/skips. It reproduced distant/offline/missing or invalid-location requests, wrong-vehicle and previously-declined acceptance, manually freeing an active driver, direct assignment after cancellation, and cancellation returning while acceptance still owned the ride. Logs and XML: /home/prem/validation/uber-broadcast/matching-red.*. No deployed outage is claimed.

### 3. Root Cause
Request discovery filtered only ride state, vehicle type and declines. Assignment checked driver availability and an existing assignment but did not recheck the ride lifecycle or all matching rules. UberService checked ride state before taking the assignment lock; cancellation and status updates followed separate unsynchronized paths. A ConcurrentHashMap does not serialize mutations of its stored mutable objects.

### 4. Diagnostic Commands
From backend, use flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest=UberBroadcastTest test for the initial reproduction. The cancellation test holds the existing driver lock in its owning test thread, waits until acceptance reaches that lock, then checks that cancellation must wait on the same ride lock. All owned workers are released/joined in finally. Focused regression also includes UberServiceTest, UberConcurrencyTest, UberRepositoryTest, UberSimEngineTest and UberControllerIntegrationTest.

### 5. Step-by-Step Resolution
Share a single DriverMatching predicate for availability, vehicle type, valid coordinates, a five-kilometer inclusive radius and prior declines. Recheck it during locked assignment. Make service lifecycle changes share the existing ride lock and preserve ride-before-driver ordering; serialize status updates with the driver lock and prevent manually freeing an active trip. Use a concurrent declined-driver set. All twelve targeted tests pass after correction, including the inclusive five-kilometer boundary and the requested specific assignment conflict. The first wider 75-test run exposed one old reclaim fixture whose next pickup was over five kilometers from the relocated driver; move only those next pickups to the drop-off, retaining the original relocation and exactly-one-winner assertions. The first full run had 3631 checks with one AssociationExampleTest error: its actual-Uber comparison used null pickup/driver locations, now intentionally ineligible. Supply one valid shared pickup to that comparison without changing canonical lesson Java or its reference-identity assertions. Preserve the failed log; stop the already-started next package before correcting its fixture, then run a fresh final package. Add a small best-effort SSE Observer gateway after committed changes; it carries refresh hints, while REST remains authoritative and reconciles every reconnect. Delivery uses a bounded queue outside business locks, removes broken streams and owns executor shutdown. No new broker, database, offer-state hierarchy or matching-strategy hierarchy is introduced. Keep the controller return type ResponseEntity<SseEmitter> so Spring selects streaming handling; domain advice explicitly sets application/json so an unknown driver still receives its typed JSON 404 when EventSource accepts only text/event-stream. MockMvc verifies both contracts after the first event flushes headers. The final focused stream/error-contract run passes. A real-browser 320px check also exposed the existing unwrapped Accept/Decline row overflowing by 72px; allow that action row to wrap, retaining both native buttons. The user-requested DriverAlreadyAssignedException is a separate typed 409 sibling of DriverUnavailableException; update simulation and contention handling and verify same-driver/different-driver repeated acceptance without consuming the losing driver.

### 6. Preventative Measures
Test REST discovery and direct acceptance against the same eligibility matrix, including the inclusive radius boundary. Keep deterministic accept/cancel contention alongside both existing assignment races. Verify SSE reconnect snapshots, targeted refresh, coalescing, broken connections and cleanup independently of domain state; notification delivery is not durable or exactly once. The live demo remains single-instance and in-memory, has no driver authentication, and mutable Java references are not an external security boundary. Simulation state remains separate. Final Maven package passes 3649 checks across 380 suites with zero failures/errors/skips. Eight light/dark browser contexts at 320/390/768/1280 pass the new dashboard workflow with mocked EventSource and intercepted REST; these are not live HTTP E2E. The final frontend suite passes 1640 checks across 134 files; the nested-location API refactor is covered by sixteen additional backend contract cases and an additional frontend API case. The controller receives one validated RideRequest and converts both input locations once before calling the typed service overload. Missing coordinates are rejected while valid zero and boundary coordinates remain valid; normal lint passes with zero errors and fourteen existing warnings, and the build stays within both chunk budgets. Normal CI and hosted transport verification remain release gates.

## RCA-174: Notification dispatch exposed mutable state and did not own retry-worker cleanup

### 1. Overview & Severity
P2 correctness/resource-lifecycle defects in the in-memory Notification module. This audit targets the existing educational pipeline, not external provider delivery or durable exactly-once messaging.

### 2. Symptoms & Error Logs
The first NotificationAuditTest run failed all seven controlled cases (zero errors/skips): a different request reused an existing idempotency key, caller changes altered stored payload, inspection lost retry work, a provider RuntimeException killed the only worker, shutdown returned while a worker slept, exponential multiplication wrapped to zero, and negative retry durations were accepted. Preserve /home/prem/validation/notification-audit/core-red.log and core-red.xml. No deployed outage is claimed.

### 3. Root Cause
The index compared keys without comparing request intent; input maps and returned Notification instances aliased internal mutable objects. drainOnce removed a retry without requeueing it. Workers only handled interruption, while shutdown only changed running and the backoff helper swallowed interruption. Millisecond multiplication could overflow to a nonnegative wrong value.

### 4. Diagnostic Commands
From backend under flock /home/prem/validation/lld-behavioral-java.lock, run mvn -q -Dtest=NotificationAuditTest test for reproduction. Focused regression includes NotificationServiceTest, NotificationPriorityQueueTest, NotificationIdempotencyConcurrencyTest, NotificationControllerIntegrationTest, NotificationRepositoryTest, NotificationStatusTest, ExponentialBackoffRetryPolicyTest and NotificationChannelTest. Controlled tests own and join their workers, including red cleanup; they do not rely on daemon exit.

### 5. Step-by-Step Resolution
Compare recipient/type/channel/effective priority/template data under the existing key lock and return typed IdempotencyConflictException (409) for conflicting reuse. Copy input maps and return coherent detached responses; they remain mutable copies, not immutable products. Requeue a RETRYING inspection attempt. Publish terminal diagnostics for unexpected runtime failures without losing the worker. Interrupt/join workers at shutdown, retain interrupted work, and reject restart while prior workers remain alive. Compute capped backoff with Duration arithmetic and validate configuration. Sort equal-priority admissions by monotonic ID rather than wall-clock ties. Initial focused core reports showed 41 checks green. Final `mvn -q clean package` completed with exit 0: 3679 tests across 382 suites, zero failures/errors/skips, including all 13 audit and 17 request-validation checks. See full-backend-final.log and its exit marker in the proof directory.

### 6. Preventative Measures
Keep admission, delivery attempts and external delivery guarantees distinct. Checkpoint/snapshot consumers must not mutate stored state. Test provider faults, worker cancellation, retry retention, invalid durations and cap arithmetic alongside the existing 200-round duplicate race. Record that simple workers wait during backoff, priority is not preemption, and JVM-fatal errors or uncooperative external senders are outside the simulated channel guarantee. No persistence, idempotency eviction or cross-process guarantee is added.


## RCA-175: Notification request coercion allowed malformed sends and silent preference changes

### 1. Overview & Severity
P2 API-validation defect. Invalid requests could fail with unhandled Java casts/null dereferences, truncate a fractional recipient ID, or silently opt a user out.

### 2. Symptoms & Error Logs
Seventeen real MockMvc cases against the original controller produced eight assertion failures, eight ServletException errors and one existing valid rejection control. Preserve request-red.log and request-red.xml under /home/prem/validation/notification-audit. Inputs include absent/null IDs, fractions/overflow, invalid type/priority/template shapes, and missing/string/number preference booleans. These are local reproductions, not evidence of a deployed 500.

### 3. Root Cause
The controller cast untyped map values to Number/String/Map and used Number.longValue without an exact-integer check. Boolean.TRUE.equals treated every missing or ill-typed value as false, changing preferences without a valid boolean request.

### 4. Diagnostic Commands
Run mvn -q -Dtest=NotificationRequestValidationTest test under the shared Maven lock. Each case exercises the real controller, service and GlobalExceptionHandler, then checks unchanged repository/preference state.

### 5. Step-by-Step Resolution
Introduce validated SendNotificationRequest and PreferenceRequest records. Module-local Jackson deserializers require exact JSON integers within long range and actual JSON boolean tokens. Required fields and template entries are validated before calling the service; enum names retain case-insensitive conversion. Existing URLs and response shapes remain unchanged, and the common ErrorResponse contract supplies typed 400 responses. All 17 targeted cases pass in the final full `mvn -q clean package` run: 3679 tests /382 suites, zero failures/errors/skips. Preserve full-backend-final.log and the final Surefire reports alongside the red evidence.

### 6. Preventative Measures
Keep invalid-body and rejected-state checks beside successful API round trips. Never silently convert a fractional ID or missing preference choice into business data. Keep parsing at the HTTP boundary and dispatch/preference decisions in Java services; do not copy business rules into the browser.

## RCA-176: Notification UI replaced complete sandbox state with partial action responses

### 1. Overview & Severity
P2 learning/workflow defect in the Notification page. Delivery remains simulated; this correction preserves the Java-owned results and makes recovery decisions visible.

### 2. Symptoms & Error Logs
Source inspection found that the old page assigned each action response directly to snapshot state. Actions return notification/event fields, while the snapshot endpoint returns recipient, notification history, preferences and events; those fields disappeared after a step. The old page also lacked a preference editor, pending submission guard, abort cleanup and a distinct uncertain-write recovery path. During review of the replacement, a controlled UI regression failed because a whitespace-only key was sent as a truthy retry key; the backend instead treats that input as a fresh auto-key admission (blank-key-red.log). No historical browser failure capture or deployed outage is claimed.

### 3. Root Cause
Action acknowledgements and complete read models were treated as interchangeable. Independent reads, mutation feedback and drafts had no separate lifecycle, so a network failure could invite an unsafe repeated mutation or discard the user's context. JavaScript truthiness also differs from the service's blank-key rule.

### 4. Diagnostic Commands
Compare NotificationController's simulation action and snapshot contracts with NotificationPage. Run `npx vitest run src/__tests__/notificationAudit.test.jsx src/__tests__/notificationApiAudit.test.js --maxWorkers=1`; the focused page/API checks cover pending guards, partial responses, uncertain sends, confirmed-action/failed-read recovery, departure cleanup and preference errors. Full frontend regression passed 1656 checks across 136 files before the additional registry test; the final focused page/API/loader run passes all 22 checks. Built-page review covers 80 measured views across eight theme/width contexts, with actual MockMvc JSON interception and no page overflow or runtime errors. See full-frontend-final.log, frontend-final-integration.log and browser-results.json in the proof directory.

### 5. Step-by-Step Resolution
Keep action responses in a transcript and fetch the full snapshot after each successful action. Retain last-good reads and rejected drafts, forward AbortSignal and guard synchronous submissions. Uncertain writes require inspection and an explicit decision; a confirmed action followed by a failed read retries only the read. Normalize blank UI keys to null before recording the attempt, so uncertain sends without a real key never offer a safe exact-key retry. Preserve nonblank keys and message whitespace. Add native labelled preference controls, bounded history/events, semantic status feedback, keyboard-scrollable tables and theme tokens. Show the final stage only after the actual GET succeeds. Add an illustrative sequence tab whose delivery and priority limits match Java.

### 6. Preventative Measures
Keep command acknowledgements distinct from query snapshots. Never promise that browser cancellation undoes server work or that a successful read proves a previous write cannot complete later. Verify form guards and recovery separately from polling, and inspect real built routes at mobile/desktop widths in both themes. MockMvc JSON interception is local browser evidence, not live HTTP or hosted provider delivery.

## RCA-177: New Notification sequence tab was not registered in the lazy data barrel

### 1. Overview & Severity
P2 learning integration defect caught during local release review. The added sequence content existed on disk but was unavailable from the actual module tab.

### 2. Symptoms & Error Logs
The built Notification route displayed "Sequence diagram not available for this module yet." after revealing the sequence tab. Preserve sequence-browser-missing.log and sequence-missing-dom.txt under /home/prem/validation/notification-audit. The new real-viewer regression failed one targeted check because the expected heading never appeared (sequence-registry-red.log); thirteen unrelated checks were filtered out, not failing.

### 3. Root Cause
The sequence barrel uses explicit lazy-loader entries, not a glob. The new content file and tab were added without the notification loader. Earlier page tests mocked LldPage and therefore never exercised its built-in sequence renderer; design/class coverage also does not establish sequence registration.

### 4. Diagnostic Commands
Inspect frontend/src/data/sequenceDiagrams.js alongside SequenceDiagram and useModuleData. Run `npx vitest run src/__tests__/notificationAudit.test.jsx -t 'real lazy registry' --maxWorkers=1` and the built-route browser sidecar to reproduce the missing view.

### 5. Step-by-Step Resolution
Register notification with a dynamic import of sequences/notification.js, preserving lazy loading. Add an integration check that renders the real SequenceDiagram through that registry, switches between both authored flows and checks retry explanation text. The final focused page/API/loader run passes 22 checks across three files (frontend-final-integration.log). The corrected Vite build succeeds, and the built-route grid verifies all five tabs/design sections at 320, 390, 768 and 1280 pixels in both themes. Retain the original missing-view evidence.

### 6. Preventative Measures
Exercise a real loader/viewer when publishing a built-in tab; a file on disk or a mocked page shell does not prove route integration. Keep command-flow metadata and complete transcripts available, and verify both the default and alternate flow before release.

## RCA-178: Recorded-module explanations disagreed with API fields and Bloom membership

### 1. Overview & Severity
P2 teaching defects in Bloom Filter, Concurrent HashMap and Zero Even Odd. Actual computations and serialized results were correct; diagrams and descriptions misrepresented their contracts.

### 2. Symptoms & Error Logs
Fresh Java 17 compilation and real MockMvc requests found nonexistent sequence response fields: Bloom Filter named falsePositiveFound/orderedTrace, Concurrent HashMap named computeInvocationCount/orderedTrace, and Zero Even Odd named orderedTrace. Actual fields are falsePositiveDemonstrated, computeExecutions and trace/events as appropriate. The original Bloom requirement also confused absence and false-negative terminology. Review caught an additional inverted membership sentence in the saved, unmerged draft before adopting it. Proof: /home/prem/validation/remaining-recorded-final-review/contract-audit.json, actual-contracts.log and recordings.json.

### 3. Root Cause
Hand-maintained teaching metadata drifted from the record components and conflated distinct deterministic hashes with statistical independence. The hash formula was labelled Strategy without a swappable policy abstraction. Unqualified timing, immutable-record and scheduling claims exceeded the implementation's contracts. Shape-only metadata tests did not compare response fields to actual serialization. The map TLDR also joined six operation names into one unbreakable label: the 320px browser recorded a 325px page with that list item reaching x=325.4 (layout-failure.json).

### 4. Diagnostic Commands
Compile the current three module source directories with javac --release 17 and run CaptureRecorded against real standalone MockMvc controllers (no server). Compare each sequence's return RunResult fields to the actual JSON keys. Independently verify successful inserted-item queries, a one-bit never-added false positive, COUNTERS/CONFIG conservation and exactly one successful configuration installation, and the exact zero-number output order. Reproduction commands and source hashes are retained with the proof artifacts.

### 5. Step-by-Step Resolution
Use actual serialized field names and label authored schedules as illustrative. State the Bloom guarantee correctly: after successful insertion, the same filter without reset/deletion returns true; a never-added item may also return true. Bound hashing, callback, aggregate snapshot, mutability and cancellation claims to current sources. Preserve COUNTERS/CONFIG identity and the already merged stripe-recorder cleanup fix. Replace the overflowing joined operation label and Fail Fast parameter chain with readable prose (the latter caused 165px of SOLID-view overflow at 320px), and reconcile the corresponding JavaDoc claims about hashing, stripe callbacks, aggregate observations and normal completion. Add RecordedMetadataContractTest to compare all three real serialized responses to their diagrams and independently check outcomes. Focused validation passes 64 Java checks across ten suites and 398 frontend checks. Full Maven package passes 3682 tests across 383 suites with zero failures/errors/skips. Browser review passes 336 measured views across 24 module/theme/width contexts (112 views/eight contexts per module), including full replay, retained 503 failures, diagrams/design sections and library return. Intercepted MockMvc recordings are not live HTTP E2E; full frontend validation passes 1657 tests /136 files; lint has zero errors /14 existing warnings; final build assets match the reviewed artifacts exactly. CI and hosted release evidence remain separate gates.

### 6. Preventative Measures
Validate explanatory response names through the real controller/serializer rather than inferred DTO names. Keep no-false-negative guarantees distinct from false positives, completed insertions distinct from failed callbacks, and immutable references distinct from mutable collections. A demonstrated successful schedule does not establish every timing, failure-cleanup or CPU-parallelism guarantee.

## RCA-179: Frontend validation was interrupted before its completion result was captured

### 1. Overview & Severity
P2 validation reliability issue in the execution environment. Partial test-file output could not satisfy the required complete local release check.

### 2. Symptoms & Error Logs
One run stopped after 103 completed files without a final summary. A later foreground run returned exit 143 after four files; neither was counted as a full pass. Process inspection confirmed no remaining Vitest process before replacement. Preserve frontend-full-interrupted.log and frontend-full-final.log under /home/prem/validation/remaining-recorded-final-review. The sender/reason for termination is not established, and no product test failure or deployed outage is claimed.

### 3. Root Cause
The observed failure was an incomplete, terminated validation process with no durable completion marker. The original job depended on a transient command session. The underlying origin of the termination remains unproven; attributing it to WSL, memory exhaustion or a source-code defect would exceed the evidence.

### 4. Diagnostic Commands
Inspect the command result, process table and final log summary together. For the supervised replacement, inspect supervised-state.json and verify the recorded supervisor/child PIDs with ps; a lock file or old progress log alone does not prove a live process. Capture Vitest and build outputs separately.

### 5. Step-by-Step Resolution
Start one detached validation supervisor after confirming previous workers are gone. Record supervisor/child PIDs, stage, exact exit codes and terminal state atomically. The supervisor tracks and waits for each child, runs the build only after successful tests, and records termination explicitly. The successful run finishes with both test and build children exited. The replacement completed all 1657 tests /136 files and the Vite build with exit 0 for both. Its asset hashes equal those used in the completed browser grid. The supervisor and generated artifacts stay outside Git.

### 6. Preventative Measures
Require a complete summary and successful terminal status before declaring a suite green. Preserve interrupted evidence, poll a specific live process and avoid duplicate runs while one remains active. Do not restart solely because an observation times out, and keep an environment workaround distinct from a proven root-cause diagnosis.

## RCA-180: Main-branch PR and CI requirements were documented but not enforced remotely

### 1. Overview & Severity
P2 repository-governance gap. AGENTS.md required PR-based changes and named backend/frontend CI checks, while the actual main branch was unprotected.

### 2. Symptoms & Error Logs
The GitHub protection endpoint returned HTTP 404 with Branch not protected, despite successful release checks. The authenticated repository permissions included admin access. Preserve protection-before.json and the applied/verified protection responses under /home/prem/validation/frontend-release-hardening. No unauthorized push or bypass is claimed.

### 3. Root Cause
The desired workflow existed in documentation and CI YAML but had no corresponding server-side branch rule. Passing checks on recent PRs did not establish that direct main updates were prevented.

### 4. Diagnostic Commands
Use gh api repos/Prem-Duvvapu/lld-with-ui/branches/main/protection and compare the required contexts with the exact CI job names. Inspect actual check runs to bind the contexts to the GitHub Actions app, rather than accepting identically named checks from any publisher.

### 5. Step-by-Step Resolution
Apply main protection requiring a pull request, an up-to-date branch and Backend — mvn test plus Frontend — vitest + build from GitHub Actions (app 15368). Enforce the rule for administrators and disable force pushes/deletion. Keep required human approvals at zero so the authorized automated green-PR workflow remains available. A fresh GET verifies both exact checks, strict status checking, administrator enforcement and the PR rule. The applied payload and verification response are preserved.

### 6. Preventative Measures
Treat workflow configuration and remote branch policy as separate release gates. Verify the live rule after changes and retain exact job names/app identity. Continue waiting for all checks before merging; repository administration is not a reason to bypass failing CI.

## RCA-181: Locked frontend dependencies retained known runtime and tooling advisories

### 1. Overview & Severity
P2 dependency-maintenance gap. The fresh 2026-12-18 audit reported 15 affected dependency entries: four critical, eight high and three moderate. These package-level findings do not by themselves prove exploitation of this application.

### 2. Symptoms & Error Logs
Preserve audit-before.json, install.log, audit-fix.log and audit-after.json under /home/prem/validation/frontend-release-hardening. The graph included react-router 7.18.2, Vite 6.4.3, Vitest 3.2.7, Happy DOM 20.14.5 and vulnerable transitive tooling. npm suggested a Vitest downgrade; that was not applied. An initial local report mixed npm update notices from stderr into JSON; separate streams fixed the validation helper before any dependency edit.

### 3. Root Cause
The lockfile preserved older packages, and direct minimum ranges still permitted versions below published fixes. Existing CI checked tests/build/lint and source secrets without auditing dependency advisories. Runtime route matching and developer-only mock/worker paths require different exposure analysis; a static SPA is still within the documented route-matching advisory's affected modes.

### 4. Diagnostic Commands
Run npm audit --json and inspect package-lock.json plus npm ls. Compare the actual graph to GitHub advisories GHSA-x8j4-g9rr-8j87 (route matching), GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr (Tinypool), and GHSA-82fw-gwwq-j7x9 (Vitest mocker). Check the versioned Vitest 4 migration guide and published engine/peer metadata before changing the runner.

### 5. Step-by-Step Resolution
Raise the React Router 7 minimum to 7.18.8, Vite 6 to 6.4.6, Vitest to the supported Node-20-compatible 4.1.12 line and Happy DOM to 21.0.4. Resolve the graph normally, then apply compatible npm audit fix updates without force. React and React DOM remain unchanged. Patched transitive packages replace the affected versions; Vitest 4 removes the old Tinypool dependency. The resulting npm audit exits 0 with zero findings at every severity. Final compatibility regression passes 3682 Java checks /383 suites and 1657 frontend checks /136 files. Standard lint passes with zero errors /14 retained warnings; build budgets pass at 316730-byte entry /45643-byte largest other JS. Local browser review covers 336 module views /24 contexts plus 276 curriculum route audits /four contexts and the full 69-lesson/storage journey. Final built assets match those reviewed. Release CI and hosted evidence remain separate gates before shipping.

### 6. Preventative Measures
Audit dependencies after locked installation in the existing frontend CI job, preserving its required check name. Validate the complete graph and Node/Vite compatibility instead of blindly accepting a suggested downgrade or adding broad overrides. Keep application assertions and runtime/browser validation intact during test-runner migrations, and date audit claims rather than promising permanent absence of vulnerabilities.

## RCA-182: Storage fault-injection mocks leaked across interview tests after the Vitest upgrade

### 1. Overview & Severity
P2 test-isolation regression during the dependency migration. Production interview-practice behavior was unchanged; two later tests inherited a denied-storage mock from an earlier test.

### 2. Symptoms & Error Logs
The initial full run passed 1655 checks and failed two of 1657: the expiry check threw the earlier SecurityError at its direct sessionStorage read, and the unmount/remount check could not restore its saved reasoning. Preserve tests-full-red.log and frontend-red-state.json under /home/prem/validation/frontend-release-hardening. The denied-storage test itself passed, leaving the stale mock visible in later cases.

### 3. Root Cause
Vitest 4 separates restoring property descriptors from resetting mock implementations/history. Happy DOM's Storage proxy retains method wrappers, so descriptor-only global restoration left the wrapper's throwing implementation active. Isolated fresh-process probes reproduced the leak and verified that explicitly resetting mocks before descriptor restoration restores the real storage method. This is evidence of test contamination, not a new application storage defect.

### 4. Diagnostic Commands
Run npx vitest run src/__tests__/interviewPractice.test.jsx --maxWorkers=1 and inspect the preceding blocked-storage case. The independent @vitest/spy/Happy DOM probe compares global restore, prototype restore, explicit mockRestore and reset-then-restore (storage-spy-probe.log). Consult the versioned Vitest 4 migration guide's mocking changes.

### 5. Step-by-Step Resolution
In this suite's afterEach, unmount components, reset mock implementations/history, restore descriptors, then restore real timers. Keep all existing assertions, fault injection and application code intact. The final targeted run passes all 22 checks, including denied storage, exact note persistence, expiry, timer cancellation and focus. After this correction, the complete frontend suite passes all 1657 checks /136 files with no skipped tests; lint, audit and build also exit 0. The final build matches the reviewed browser assets.

### 6. Preventative Measures
Give fault-injection spies an explicit cleanup lifecycle, especially around host-object proxies. Preserve the semantic storage/timer assertions and avoid hiding failures with skipped tests or weakened expectations. Separate test-environment compatibility from application behavior and confirm it with independent probes plus full regression.

## RCA-183: The deployed OpenAPI root proxy appended a slash and returned 404

### 1. Overview & Severity
P2 deployment integration defect. The Swagger page and its configuration loaded, but the proxied API definition root did not resolve.

### 2. Symptoms & Error Logs
Real GET https://lld-with-ui.vercel.app/v3/api-docs returned JSON 404 with message "No static resource v3/api-docs." and path "/v3/api-docs/". The nested swagger-config and Swagger HTML returned 200. A real browser displayed Failed to load API definition with zero operation tags (swagger-red.json/png). After the sleeping backend became available, its direct /v3/api-docs returned JSON 200 with 876 paths and 352426 bytes. Preserve swagger-diagnostic.json, api-state.json and openapi-direct-state.json under /home/prem/validation/release-reconciliation. Earlier 20-second read timeouts are retained; they are not proof of an application defect.

### 3. Root Cause
The only OpenAPI proxy rule used /v3/api-docs/:path* with the same wildcard in its destination. For the bare root, the empty suffix produced the upstream /v3/api-docs/ path. The Spring endpoint is registered at /v3/api-docs; that trailing-slash path has no resource. Existing tests checked exclusion from SPA fallback, but not an exact upstream root mapping.

### 4. Diagnostic Commands
Compare real GET responses for /v3/api-docs, /v3/api-docs/swagger-config and /swagger-ui.html on the Vercel and Render origins. Capture status, content type and actual error path rather than treating every 404 or timeout as the same cause. Inspect frontend/vercel.json and run npx vitest run src/__tests__/deploymentRouting.test.js --maxWorkers=1.

### 5. Step-by-Step Resolution
Add an explicit /v3/api-docs rewrite to the exact upstream /v3/api-docs before the wildcard rule. Keep the nested swagger-config rule and all API, asset, analytics and SPA boundaries intact. Add a regression checking exact destination and rule precedence; the focused deployment suite passes all five checks. The preview deploy succeeds but unauthenticated access redirects to Vercel login HTML, not API JSON; preview-protection-result.json records this without changing protection. After PR #210 merged as f2d72af with seven green checks, main CI and both production deployments succeeded. Real production Swagger loads 60 tags and 876 API paths with JSON 200 and no runtime errors; all five direct/proxied API checks pass. Analytics remains JavaScript and a missing chunk remains 404 text/plain. Earlier timed-out probes are preserved; they do not establish an application root cause. Exact proof is in production-final-proof.json and resources-after-merge.json. Local configuration tests alone do not simulate Vercel routing.

### 6. Preventative Measures
Test proxy roots separately from nested paths and inspect the upstream path in actual error responses. Retain real-network JSON/MIME verification alongside static routing guards. Do not fix an API-path failure by serving index.html or changing unrelated backend trailing-slash behavior.

## RCA-184: Completion records still described merged and verified releases as pending

### 1. Overview & Severity
P2 progress-tracking defect. Stale current-status paragraphs and an unchecked Phase 6 caused completed releases to be reported as missing work.

### 2. Symptoms & Error Logs
The plan still said Interview content/CI/production checks were open and PR #205 needed CI. Coverage rows repeated pending SOLID, behavioral and concurrency release gates. The handoff described six local reviews as awaiting shipping while GitHub showed merged #203/#205/#207/#208/#209, seven green PR checks each, successful main CI and both production deployments. The old coverage consistency test required Phase 6 to stay unchecked. Exact lines and API evidence are preserved in doc-audit.md and its sibling JSON files.

### 3. Root Cause
Author-time checkpoints and current summaries were mixed without a superseding reconciliation step. Content publication, scoped release, local module closure, hosted workflow acceptance and whole-project completion were conflated; a documentation guard preserved an outdated checkbox rather than the released state.

### 4. Diagnostic Commands
Inspect gh pr view and main-run/deployment status APIs for each exact merge SHA. Compare those results with the existing author browser proofs and combined FINAL_PROOF.json, then inspect the plan, coverage rows and module matrix. Run curriculumCoverage.test.js with deploymentRouting.test.js after correction.

### 5. Step-by-Step Resolution
Mark Phase 6's scoped release complete using #203 and repeated 94-check hosted evidence; keep Phase 7 open. Update the released row statuses without changing outcomes, prerequisites or assessments. Reconcile #205's final shipping gate against its complete author/shared-view proofs and merged green release: six modules join KV as seven local closures, with 53 local sign-offs still pending. Preserve partial/scoped reviews and separate hosted workflow acceptance. Update AGENTS, CLAUDE, README and the handoff/current next-agent instructions while retaining dated failures and historical counts. The focused documentation/routing run passes 16 checks across two files. Latest deployed curriculum review separately passes all 69 lessons in four contexts and retains 69 notes through reload.

### 6. Preventative Measures
Reconcile shipping evidence after each release rather than inferring it from draft prose. Guard the complete released topic groups and keep separate local/hosted acceptance columns. A lesson visit, shared-control adoption or successful deployment alone must never certify every module workflow or the user's overall completion goal.

## RCA-185: Shutdown recovery focus was checked before passive cleanup had settled

### 1. Overview & Severity
P2 test-synchronization defect discovered by the complete frontend release check. The test observed message/dialog DOM readiness but assumed focus restoration had already completed.

### 2. Symptoms & Error Logs
The initial complete run passed 1657 checks and failed one of 1658, in threadPoolWorkspace.test.jsx's failed-shutdown recovery case. The alert was present and the dialog was absent, while activeElement was still BODY rather than Live pools. The same branch's push CI had passed. Preserve tests-full-focus-red.log and frontend-focus-red-state.json under /home/prem/validation/release-reconciliation.

### 3. Root Cause
Confirmation restores focus in its useEffect cleanup. Waiting for asynchronous feedback text or dialog removal is not an explicit wait for that separate cleanup effect. The test asserted exact focus synchronously after the DOM condition, making the result sensitive to scheduling. No runtime focus change or production bug is established by this test failure.

### 4. Diagnostic Commands
Inspect Confirmation's cleanup in ThreadPoolPage.jsx and the failing assertion alongside its full-run DOM dump. Run npx vitest run src/__tests__/threadPoolWorkspace.test.jsx --maxWorkers=1. Retain the existing real-browser shutdown/recovery evidence from the module review separately.

### 5. Step-by-Step Resolution
Use waitFor around the exact activeElement equality check. Keep the same heading, failed API response, dialog-absence and reachable recovery-control assertions; do not increase global timeouts, skip the case or modify application behavior. All ten focused workspace checks pass. The final complete frontend rerun passes 1658 checks /136 files with zero skips/failures; lint, audit and build also exit 0. The already-passing unchanged 3682-test backend package is not repeated.

### 6. Preventative Measures
Wait for the actual asynchronous focus or lifecycle outcome being tested instead of treating a related message as its completion signal. Preserve intermittent failure evidence and require the full suite after the correction. Keep test synchronization distinct from a new production correctness claim.

## RCA-186 — ATM sandbox error readability and Exit keyboard focus

### 1. Overview & Severity
P2 accessibility: ATM's isolated sandbox rendered low-contrast error text and lost keyboard focus after the user exited its populated view. The live terminal already had scoped theme colors and separate focus handling.

### 2. Symptoms & Error Logs
The sandbox inherited fixed error text #ef4444 over rgba(239,68,68,0.2). Compositing against the actual background tokens gives source contrast 2.7608:1 light and 4.1015:1 dark, below 4.5:1. These are source calculations, not browser measurements. A focused regression reproduced Exit removing its focused button without focusing the new intro action: focus-red.log has one failed Exit assertion and one passing initial-focus control.

### 3. Root Cause
Only .atm-live-terminal overrode legacy .screen-alert.error colors. SimulationTab focused stage/recovery controls only for step > 0 or refresh recovery; Exit sets step 0 and unmounts the clicked control, leaving no focus target.

### 4. Diagnostic Commands
In the ATM audit worktree, through WSL:
- frontend: ./node_modules/.bin/vitest run src/__tests__/atmSandboxWorkspace.test.jsx --maxWorkers=1 -t focus
- frontend: scoped five-file ATM vitest run --maxWorkers=1 (66 passed)
- frontend: scoped ESLint of AtmPage.jsx and atmSandboxWorkspace.test.jsx, JSON report (unused global suppression retention allowed; no suppression configuration changed)
- backend: flock /home/prem/validation/lld-behavioral-java.lock mvn -q '-Dtest=com.lld.atm.**.*Test' test
Evidence: /home/prem/validation/atm-completion-audit/{SOURCE_AUDIT.md,focus-red.log,ui-focused.log,lint.json,java-focused.log,java-summary.json}.

### 5. Step-by-Step Resolution
1. Reproduced lost Exit focus with a previously focused real control and retained the red output.
2. Added sandbox-scoped danger/danger-bg/border tokens for error alerts.
3. Added an intro-action ref and a previous-snapshot guard: focus Reset Sandbox only when a populated snapshot becomes absent, leaving initial route/tab focus alone.
4. Verified 66 scoped ATM UI checks including both new focus checks; existing ownership, uncertain recovery, abort, request guards and API contracts remain covered. Java production source is unchanged.
5. Frozen-build browser verification passed 192 distinct checkpoints in eight theme/width contexts, using 240 actual Java/MockMvc responses over owned stdin. All five built-in tabs, both sequence transcripts, class selection/fullscreen/Escape, design disclosures/reveal focus, native validation, retained failed-read drafts, lost-money-response read-only recovery, sandbox approvals and tab/route departure passed without page overflow or runtime errors. Error-text contrast measured 4.9107:1 light and 5.0149:1 dark. Controlled restoration of the original CSS on the same built page reproduced sub-4.5 contrast, then removing that diagnostic style restored the passing theme colors. Exit keyboard focus passed all eight contexts. Built source/assets hashes stayed unchanged; one build produced a 316730-byte entry chunk. Browser reports/scripts/screenshots and frozen-source-dist.json are in the same proof directory. This is disk interception plus in-process MockMvc, not hosted/live-HTTP acceptance.

Parent visual integration review also found the initial failed-read view claiming to show a previous snapshot when none existed. The recovery message now distinguishes an unavailable first state from a retained confirmed state; refresh remains read-only. Final integrated build/browser evidence is recorded separately from the original frozen author build.

### 6. Preventative Measures
Keep status text/background pairs semantic and scope sandbox styling explicitly. Test focus when actions remove their own controls, alongside a no-initial-autofocus control. Preserve actual-route keyboard/contrast and shared diagram/design checks separately from source/unit evidence. No application servers, deployed workflow, physical cash device or whole-module closure is implied by these local checks.

ATM parent release evidence: #211 merged as53e4414 after seven green checks. Final
integration passes 3682 Java /1660 UI and 200 browser checkpoints/eight contexts
with 248 actual MockMvc responses. Four deployed presentation/read-only contexts
pass, including injected initial-read failure and real successful reads, with no
server mutations. Parent proof: /home/prem/validation/atm-final-review.

## RCA-187 — Airline checkout context, request ownership and displayed fare

### 1. Overview & Severity
P2: the Airline browser retained held seats and passenger drafts across flight/user changes, displayed a fixed ₹4,500 per-seat checkout price, and allowed overlapping mutation requests. This entry covers the bounded Airline UI/API-client correction; it does not close the whole module audit.

### 2. Symptoms & Error Logs
The dedicated pre-fix UI run failed all seven new checks: a ₹12,000 seat displayed ₹4,500 at checkout; switching passenger retained Confirm & Pay; duplicate hold clicks dispatched twice; empty search retained the previous cabin; entering simulation reset its shared sandbox; departing the tab did not abort the seat read; and a lost booking response permitted another payment submission. The controlled log is /home/prem/validation/airline-ux-audit/ui-red.log.

### 3. Root Cause
The actual MockMvc browser probe additionally exposed a serialization mismatch: Flight.seats is a map, while Flight.allSeats is the display list. The sandbox called array methods on the map and fell into the route error boundary; lightweight mocks had not supplied a real populated Flight shape. The renderer now reads allSeats, with a dedicated populated-response regression check.

Checkout state had no flight/user invalidation boundary. Independent async handlers neither guarded submission synchronously nor owned their response lifecycle. API wrappers could not receive abort signals. Search updated selection only for nonempty results. Simulation mounted with a reset POST. The price label duplicated an assumed economy fare rather than reading the server-priced seats.

### 4. Diagnostic Commands
Run from /home/prem/worktrees/lld-airline-ux-audit through WSL:
- cd frontend && npx vitest run src/__tests__/airlineWorkspace.test.jsx --maxWorkers=1
- cd frontend && npx eslint src/lld/airline/AirlinePage.jsx src/lld/airline/api.js src/__tests__/airlineWorkspace.test.jsx --pass-on-unpruned-suppressions --format json
- Inspect AirlineController, AirlineService.computeTotal, SeatLockManager, and the Airline page/API wrappers. Focused Java regression and browser artifacts are retained outside the repository in /home/prem/validation/airline-ux-audit.

### 5. Step-by-Step Resolution
1. Clear local checkout when its flight or passenger changes; empty search clears the previous selection/cabin.
2. Pass abort options through every Airline API wrapper, cancel superseded reads and requests on tab departure, and reject late aborted results before applying state.
3. Guard mutations with a synchronous ownership token and disable their controls while pending. Preserve rejected passenger input; require an explicit read before another mutation after an uncertain failure.
4. Read the sandbox on entry. Keep reset as an explicit action and serialize manual/guided mutations.
5. Display the sum of the selected seats' server prices. Add native flight buttons, named/pressed seat controls, labelled inputs, scoped theme colors, and a locally scrollable narrow cabin.

### 6. Preventative Measures
Dedicated UI checks cover independent user-visible contracts and controlled pending/late responses. Keep pricing and validation authoritative in Java. Browser abort does not roll back server work, payment processing is not an external provider, and a refreshed cabin alone does not establish payment recovery. Shared renderers, full regression, deployment and hosted workflow acceptance remain parent-owned gates. Existing backend malformed-request, mutable-model and cancellation/hold ownership limits are separate from this bounded fix.

## RCA-188 — Auction request validation and workspace request ownership

### 1. Overview & Severity
P2: malformed auction HTTP inputs escaped as uncaught null/cast/enum failures or were silently truncated; non-finite direct Java monetary values and overflowing auction windows were accepted. The workspace allowed duplicate pending writes and silently hid read failures; simulation transport failures could be narrated as expected domain rejection.

### 2. Symptoms & Error Logs
Corrected baseline AuctionRequestContractTest: 15 checks, 6 failures, 7 errors. Examples: Number.doubleValue null dereference, integer-to-String ClassCastException, and accepted fractional durations/non-finite bids. Logs are at /home/prem/validation/auction-ux-audit/.
Initial reproduction setup errors (wrong service overload, missing DOM environment/render-prop-array support) were corrected before interpreting product failures. An intermediate run had five fixture assertions incorrectly expecting an empty repository despite constructor seeding; these now compare against the existing directory size.

### 3. Root Cause
HTTP maps were cast directly, and Number.longValue/intValue discarded fractions. Comparisons with NaN are false, and unchecked minute arithmetic wraps. UI writes lacked synchronous admission guards and request ownership; initial effects duplicated immediate polling, read catches suppressed errors, and demonstration rejection catches accepted every failure as evidence of business validation. Generic module CSS selectors leaked outside the auction shell and status fills used fixed colors.

### 4. Diagnostic Commands
Run from the isolated auction worktree through WSL:
- Backend: flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest=AuctionRequestContractTest test (baseline).
- Backend: flock /home/prem/validation/lld-behavioral-java.lock mvn -q '-Dtest=Auction*Test' test (focused regression).
- Frontend: npx vitest run src/__tests__/auctionWorkspace.test.jsx src/__tests__/auctionSimulation.test.jsx --maxWorkers=1.
- Scoped ESLint with --pass-on-unpruned-suppressions --format json (no suppression file edits).
Browser evidence uses frozen built assets and actual standalone MockMvc dispatch over owned stdin, with no listening application server.

### 5. Step-by-Step Resolution
1. Parse finite numeric fields, exact integral identifiers/durations and bounded integer metadata; report existing InvalidAuctionOperationException.
2. Reject non-finite Java amounts/increments and check time arithmetic before allocating an auction ID or saving state. Preserve existing increment defaults and lifecycle rules.
3. Add synchronous pending guards, disabled fieldsets, associated labels, request abort forwarding and late-response checks. Refresh bidders after registration.
4. Use one immediate polling path, expose retryable read errors and retain last good values; ignore superseded read results.
5. Limit expected simulation rejection to the matching typed error, return failed steps to reset, cancel animation timers on departure and focus the next control.
6. Scope module styles, use semantic status/accent tokens and fit the auction grid to narrow screens. Narrow teaching claims about concrete dependencies, mutable Java aliases, observer failures and sandbox volatile references.

### 6. Preventative Measures
Focused tests cover malformed HTTP shapes, finite money, window overflow, preserved state, accepted/closed lifecycle, duplicate write admission, draft retention, read retry, cancellation, registration refresh, expected-vs-network failures and focus. Keep rules in Java; frontend hints remain advisory. This patch promises no idempotency, atomic sandbox reset, deep snapshot immutability or exceptional sim-race worker joining. Full suites, integration, hosted network acceptance and formal module sign-off remain parent-owned.


RCA-188 frozen-browser follow-up: the first 320px route audit additionally reproduced React error #31 in Design → Extensibility: three authored tradeoff objects (decision/rationale) were passed to the shared string-list renderer. A dedicated actual ExtensibilityTab test reproduced the crash before converting those three entries to strings while preserving both fields. A separate flow-description citation containing AuctionConcurrencyTest#equalAmountRace_onlyOneWins produced 90px page overflow at 320px (paragraph clientWidth 238, scrollWidth 369, overflow-wrap normal). Rephrased the displayed citation and preserved the exact method reference in a source comment. Parent authorized one necessary final rebuild. Original partial-browser screenshots/logs/manifests are preserved under /home/prem/validation/auction-ux-audit/baseline; the original full grid did not complete because of the crash. Early harness pageerror-only checks failed to detect the caught route boundary; final checks explicitly reject that boundary. No shared renderer edits were required.

Final parent completion of Auction browser checks: after the authored citation and
tradeoff-shape corrections, the final build passes 160 checkpoints/eight contexts
with 232 actual MockMvc responses, no page overflow/runtime errors or caught route
boundaries. The final source/dist stayed frozen. Original failed/partial runs are
preserved; they are not counted as additional passes. Evidence: final-complete/state.json.
## RCA-189 — Airline hold ownership and stale live cancellation release

### 1. Overview & Severity
**Severity: High (in-memory inventory integrity).** Rejected confirmation could clear another caller's held seat. Concurrent live cancellations could both accept the same booking; a late cancellation could release a seat subsequently sold to another customer. This entry covers shared confirmation and live cancellation only, not authentication, external refunds or whole-module acceptance.

### 2. Symptoms & Error Logs
Controlled baseline command ran seven dedicated checks: **5 failures, 0 errors, 0 skipped**. Wrong-owner live confirmation, wrong-owner expired-hold confirmation and a mixed-owner batch changed HELD to AVAILABLE. A refund-policy gate admitted a second cancellation before the first committed; that stale cancellation then succeeded after a replacement booking instead of throwing InvalidCancellationException. The eight-caller contention test observed five successful cancellations instead of one in the recorded run (the count is schedule-dependent).
Evidence is retained in /home/prem/validation/airline-ownership/red.log, red.xml and red-report.txt. Baseline production sources are saved alongside them.

### 3. Root Cause
SeatLockManager.confirmSeats combined invalid status, owner mismatch and expiry into one rejection condition, then cleared every HELD seat in that branch regardless of its owner or TTL. AirlineService.cancelBooking checked the mutable booking status before acquiring any seat lock; only releaseSeats locked, too late to make status validation, refund mutation and release one operation. ConcurrentHashMap storage does not make that compound lifecycle atomic.

### 4. Diagnostic Commands
All shell execution used WSL in /home/prem/worktrees/lld-airline-ownership:
- Baseline: cd backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest=AirlineOwnershipTest test
- Correction: cd backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -q '-Dtest=com.lld.airline.**.*Test' test
- Static review: git diff --check; inspect service confirmation/cancellation and existing lock acquisition/release ordering.
Logs and copied Surefire XML, exact commands, summaries and limitations are in /home/prem/validation/airline-ownership.

### 5. Step-by-Step Resolution
1. Reproduced before changing production using real services and existing lock primitives. Latches at injected refund-policy boundaries controlled the stale cancellation; named non-daemon owned workers are released, interrupted and joined in finally.
2. Limited eager confirmation cleanup to HELD seats actually owned by the caller whose TTL has expired. Wrong-owner rejection preserves status, owner, expiry and version. Actual-owner expiry and the scheduled stale-hold sweeper retain cleanup behavior.
3. Acquired existing ascending-order per-seat locks before live cancellation status validation and retained them through refund calculation, booking mutation and seat release, with unlock in finally. The nested release uses the same reentrant locks; no extra lock map or flight-wide infrastructure was added.
4. Passed **68 checks across six Airline suites**, including eight dedicated ownership checks: rejected wrong-owner holds, expired-owner cleanup, mixed batches, controlled stale cancellation versus replacement booking, eight-caller exactly-one cancellation, missing/departed validation and failed-refund state/lock preservation. Existing 60 checks include reversed-order lock acquisition, disjoint holds, fare policies and repository/service workflows.
5. Preserved current domain exception classes/messages and controller signatures. No frontend, API wrapper, pricing, payment, repository or controller source changes were needed.

### 6. Preventative Measures
Keep lifecycle validation inside the same existing seat-lock scope as inventory release. Check hold ownership separately from cleanup eligibility. Retain controlled interleaving and exceptional-unlock coverage rather than relying on natural schedules. These guarantees cover cooperating service operations; mutable public model aliases remain. Raw Map controller validation and the separate synchronized simCancel path's missing terminal-status guard are source-review findings recorded in LIMITS.md, outside this correction. No full regression, browser, build, application server, network Git, deployed acceptance or project-completion claim is made; parent integration and release gates remain open.


## RCA-190 — Airline/Auction integrated lint and status-style contract failures

### 1. Overview & Severity
P2 release-validation failures: full lint rejected unused baseline entries after the scoped Airline/Auction fixes removed corresponding violations. The subsequent full frontend suite found two status-style guard failures on decorative indicators. No lint rule or test enforcement policy was weakened.

### 2. Symptoms & Error Logs
The integrated `npm run lint` exited 2 with zero errors, thirteen retained warnings and “There are suppressions left that do not occur anymore.” Original output and exit state are retained under /home/prem/validation/airline-auction-integration/lint-original-red.log and frontend-original-red-state.json. The first full frontend run passed 1682/1684 checks; both failures were in statusSurfaces.test.js and are retained in tests-original-style-red.log. They identified a newly scoped Auction progress-line selector using a raw status fill and three Airline solid legend swatches without an explicit foreground. These are style-contract failures, not proof of measured unreadable text on empty indicators.

### 3. Root Cause
The pages were corrected without pruning their pre-existing ESLint baseline entries. Airline no longer used six suppressed violations; Auction no longer used ten label and two state-effect suppressions. Auction's remaining existing purity entry is retained. The page-local decorative styles also diverged from the existing static status-token contract; the scoped tests had omitted that cross-module guard.

### 4. Diagnostic Commands
Run `cd frontend && npm run lint`; inspect the two page entries in `eslint-suppressions.json` and ESLint's installed suppression-service pruning logic. Run the full frontend suite and inspect statusSurfaces.test.js together with the exact Auction rule and Airline legend spans. No inference was made from a scoped run that bypasses unused-entry checking.

### 5. Step-by-Step Resolution
Run the installed ESLint binary on the two changed pages with `--prune-suppressions`. Review the diff to confirm only obsolete entries were removed, preserve unrelated entries and restore the file's final newline. The normal full lint then passed with zero errors/thirteen retained warnings. Give the single Auction progress-line rule a solid-fill/foreground pair and explicitly pair the three empty Airline solid swatches. All 31 focused checks, including the seven unchanged status guards, pass. The complete final frontend run passes all 1684 checks across 140 files; fresh audit, scoped final lint and production build also pass. Full original lint remains zero errors/thirteen retained warnings. Final results and original failures are recorded in the release checkpoint.

### 6. Preventative Measures
When correcting a previously suppressed violation, prune the affected file's entries and review the baseline diff. Keep normal CI lint enabled; do not add suppressions or pass-on-unpruned flags to hide a stale baseline. Include the shared status-surface guard when changing embedded CSS or inline status styles; preserve the guard rather than adding selector exceptions.

## RCA-191 — Airline request validation and terminal sandbox cancellation

### 1. Overview & Severity
**Severity: High for sandbox inventory integrity; P2 for request-contract failures.** Malformed Airline HTTP maps could bypass structured client errors, mutate holds, or accept duplicate seats/unknown fare names. A sequential repeat of sandbox cancellation could release a seat already held or booked by a replacement customer. Scope is controller request validation and the existing synchronized sandbox cancellation path. The PR212 live ownership/cancellation fix is retained unchanged; this entry does not claim external refund-provider effects, authentication or whole-module closure.

### 2. Symptoms & Error Logs
One offline, locked RED invocation against preserved old main 53e4414897d9e3788ac17939edfa2038a5c61dc3 ran 228 checks: **155 failures, 73 passes, zero errors/skips**. The request suite had 148 failing invocations: 78 unresolved ClassCastException and 15 unresolved NullPointerException paths, 46 unexpected HTTP 200 responses, and nine domain-status responses (404/409/410/422) instead of input-validation 400. assertAll aggregates unresolved MockMvc ServletExceptions into JUnit failures; zero Surefire errors does not mean those exceptions were resolved, nor prove deployed HTTP 500 rendering.
The sandbox suite reproduced four stale cancel/reallocation failures, two terminal retries without reallocation, and one negative-notice cancellation. Retrying Alice's terminal booking recalculated its refund, changed its recorded outcome, released Bob's HELD/BOOKED seat and let Carol hold it while Bob's booking could remain CONFIRMED. No fixture/bootstrap mistakes were identified in that RED invocation.
Original logs/XML, exact tested drafts and fingerprints remain under /home/prem/validation/airline-next-audit/focused-red.log, focused-red-reports/, preserved-drafts/, final-tests/ and RED_SUMMARY.json. After the parent fast-forwarded this branch to PR212 merged main b7b2f28f2b6630a2728e0610fb935827d735dffa, the first fix regression run exposed an overstrict new direct-Java passenger-field check (one failure/four errors in existing ownership tests). Those are implementation regressions, not additional baseline defects or broken fixtures; fix-1-reports/ and airline-focused-fix-1.log retain them.

### 3. Root Cause
Unchecked raw-map and erased generic-list casts assumed non-null textual identifiers, seat members and nested passenger objects. getOrDefault distinguishes omission from explicit null; it did not protect ConcurrentHashMap lookups or hold ownership. The seat-lock manager deduplicates lock acquisition, not the original booking selection or price calculation. Live-only partial list checks and broad sandbox catches permitted invalid selections or misleading success/collision events. Unknown fare parsing silently selected FLEXIBLE. Negative logical notice could authorize a sandbox cancellation after departure.
simCancel already synchronized all sandbox mutations but never checked whether the booking was terminal before calculating another refund, overwriting cancellation fields and unconditionally releasing its seat list. Mutual exclusion cannot make that invalid sequential transition safe.

### 4. Diagnostic Commands
All terminal execution used wsl.exe -e bash -lc; application servers and network were not used.
- Preserved baseline: cd backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -o -B -Dstyle.color=never -Dtest=AirlineRequestContractTest,AirlineSandboxCancellationContractTest test
- Focused merged-main correction: cd backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -o -B -Dstyle.color=never '-Dtest=com.lld.airline.**.*Test' test
- Review: git diff --check; compare exact service/controller changes with merged-main-before-fix/ and source hashes with fix-2-source-sha256.json.
The external run-focused-*.sh wrappers hold that same flock for each complete Maven invocation and copy logs/Surefire XML outside the repository. Jobs were sequential; the final invocation is airline-focused-fix-2.log with fix-2-reports/.

### 5. Step-by-Step Resolution
1. Preserved the single old-main RED run honestly, then applied the correction only after the parent's branch update to merged PR212. Added small controller-local readers for required nonblank identifiers, text shapes, nonempty unique seat lists and nested passenger objects before passenger generation or any service call. Existing IllegalArgumentException advice provides ErrorResponse/400; no exception class, framework or dependency was added.
2. Added service preconditions before lookup/hold/confirmation/payment or sandbox catch/event paths so direct callers cannot pass null/empty/duplicate/nontext seat selections, null/blank flight/user IDs, null passenger entries, mismatched passenger counts or negative cancellation notice. Mismatched passenger counts now deliberately use IllegalArgumentException/400 rather than BookingFailedException/422; only that existing test assertion/import changed.
3. Kept omitted user/flight/payment/key/passenger-name defaults; omitted/null/empty passenger lists still generate passengers. Omitted/null/blank fares still default FLEXIBLE; supported fare names are trimmed and case-insensitive with Locale.ROOT, while unknown nonblank fare text is rejected. Cancellation hours retain omitted/null 25-hour and quoted-integer compatibility, zero and int-max support. No email format, payment-method allowlist or new passenger identity policy was imposed. Narrowed the first attempt's overstrict direct-Java field check to non-null Passenger entries, preserving existing name-only model callers.
4. Inside the existing synchronized simCancel, validate input, then return CANCEL_FAILED plus the current snapshot for CANCELLED/REFUNDED bookings before any refund-policy call, timestamp write or seat release. Missing nonblank sandbox IDs retain their failure-event/snapshot behavior. Valid unknown live flight IDs retain 404; no endpoint path or lock changed.
5. Final locked offline regression passed **327 checks across exactly eight Airline suites, zero failures/errors/skips**: 236 request-contract checks, 23 sandbox cancellation checks and all 68 existing checks across six suites, including PR212 ownership tests. The new tests cover value-copied state/payment/event preservation, direct-call guards, all four stale reallocation variants, third-user refusal, terminal HTTP 200/failure-event semantics, compatibility controls, server-priced distinct seats and refund boundaries. The final test set was expanded beyond the 228 baseline checks; the old RED was not rerun or relabelled as merged-main evidence.

### 6. Preventative Measures
Validate request structure before business mutations and keep terminal-state checks before refund/seat-release side effects, even in synchronized sandbox methods. Retain default/unknown-ID controls and separate malformed input from domain refusal events. Keep direct Java model compatibility distinct from explicit HTTP field shapes. Standalone real-service MockMvc is socket-free HTTP-dispatch evidence, not deployed/live-browser E2E.
Public Java model aliases, reset/serialization overlap, arbitrary external mutation, payment-provider recovery, authentication, payload limits and exhaustive sim/expire/read validation remain outside this correction. The existing live lock/ownership rules remain PR212's responsibility and pass the focused regression. No frontend, shared handler, Maven configuration, global suites, browser, deployment or formal module-sign-off claim is made; parent integration, full regression and PR/release remain separate.


## RCA-192 — Airline cabin ordering and read-context ownership

### 1. Overview & Severity
P2: both cabin views displayed map iteration order as an aircraft grid. First reads presented empty-looking cabins, cancelled old reads could surface obsolete errors, and a flight search could replace context while a hold was starting. The correction is presentation/request ownership; seat availability, holds, prices and booking rules remain server-owned.

### 2. Symptoms & Error Logs
The frozen local and production images show row14 seats before row1. The initial focused run failed nine of ten new checks: ordered row/letter positions, scroll access, initial loading, preserved IDs/prices, cancelled-read errors and the search/hold race. Evidence is under /home/prem/validation/airline-cabin-ux/ui-red.log and SOURCE_AUDIT.md. The first corrected focused run passes 33 checks across cabin, existing workspace and unchanged status-surface suites. A subsequent direct-Design test separately reproduced an unexpected hidden bookings read; its targeted RED output is direct-design-red.log.
Scoped lint initially rejected tabindex on a named region. Its output is retained as lint-scroll-region-original.log; the focusable overflow region has a single documented rule exception and real keyboard scrolling remains a browser gate. No before-contrast measurement is claimed for the former opacity0.35 booked cells.

### 3. Root Cause
Flight.getAllSeats copies ConcurrentHashMap values without row sorting, and both JSX grids consumed that order directly. There was no read-phase distinction between loading, a confirmed empty result and failure. The request owner checked abort after fulfillment but not rejection. The mutation guard did not account for an in-flight flights-channel search, which could later overwrite selectedFlight. The default active-workspace reference and eager user effect also fetched bookings when LldPage suppressed workspace children on a direct design view.

### 4. Diagnostic Commands
Run the new airlineCabin.test.jsx against the preceding source, then run it with airlineWorkspace.test.jsx and statusSurfaces.test.js after the correction. Inspect AirlinePage, Flight.getAllSeats and the saved 320px images. Scoped ESLint and the full normal lint remain required; all terminal commands use WSL. No application server is started.

### 5. Step-by-Step Resolution
Add one presentation component for live and read-only cabins. Group returned labels by numeric row and letter, retain row gaps and nonstandard labels, preserve the original seat objects/IDs, and expose a native table inside a named keyboard-scrollable region. Use explicit solid status roles and readable booked-cell opacity.
Track flight/seat/booking read phases, retain confirmed data on read failure, identify initial loading/empty results and keep cancellation controls blocked during booking refresh. Abort ownership now applies to rejected old requests too. Search and hold guards synchronously protect the selected-flight context.
Workspace ownership now starts inactive; each view loads on entry and a user change refreshes bookings only when that view is visible. Changing user also cancels the previous bookings read. Final focused and full results are recorded with the release evidence; scoped lint retains the single justified scroll-region directive. Full regression, frozen-build visual review and release remain separate required gates.

### 6. Preventative Measures
Exercise shuffled server labels, real API IDs/prices, delayed and rejected reads, same-turn search/hold actions and cancellation refresh. Preserve native row/column semantics, visible status text and keyboard scrolling at mobile widths. Keep original arrays unchanged and retain the shared status guards. The table describes the supplied demo's row/letter positions, not an aircraft blueprint or a financial transaction guarantee.

## RCA-193 — Auction sandbox reset crossed generation ownership

### 1. Overview & Severity
**Severity: P2 — sandbox state and telemetry consistency.** An Auction operation overlapping reset could update old state while logging or returning fresh state, and an old snapshot could overwrite a freshly seeded auction. Scope is sandbox generation isolation only. Live state, existing numeric validation, per-auction locks, HTTP paths and JSON/event shapes are retained.

### 2. Symptoms & Error Logs
The first controlled offline all-Auction RED run on base b7b2f28f2b6630a2728e0610fb935827d735dffa ran **80 checks across six suites: six failures, 74 passes, zero errors/skips**. Six new generation invocations failed; the new normal-race/control invocation and all 73 existing checks passed. No fixture/bootstrap mistakes were identified or corrected between RED and GREEN.
- A close queued on the real auction lock completed against the old repository, but fresh events gained AUCTION_CLOSED and its response showed the fresh ACTIVE auction.
- A snapshot paused after capturing old auction objects resumed after reset. Its status sync inserted an old, elapsed-start ACTIVE auction into the fresh repository; the subsequent pre-start bid against that fresh ID was incorrectly accepted.
- A race paused after saving all four old racers resumed after reset. Workers read the fresh repository, found no old racer IDs, returned zero successes/four rejections and appended RACE to fresh events.
- Old bid success/rejection cases exposed crossed response/notification/event ownership. Reset also retained the same event-list and event-counter objects.
Exact source/test fingerprints, original logs and Surefire XML are preserved outside the repository at /home/prem/validation/auction-sandbox-generation/{red-source-sha256.txt,red-tests.java,AuctionService-red.java,all-auction-red.log,red-reports/}. Multiple assertion failures within one test invocation are not additional test counts.

### 3. Root Cause
Separate volatile repository/notifier/feed references were published independently. Events and their counter survived reset, while sandbox entry points and race workers repeatedly read current references. Concurrent collections, per-auction locks and synchronized reset protected individual accesses but did not bind a request to one generation. Snapshot status sync could combine old model references with a freshly reread repository and insert those models under reused IDs.

### 4. Diagnostic Commands
All terminal execution used wsl.exe -e bash -lc; no application server or network was used. After the parent issued RESOURCE_CLEAR, RED and GREEN each ran this single scoped command sequentially from backend:
```bash
flock /home/prem/validation/lld-behavioral-java.lock mvn -o -B -Dstyle.color=never '-Dtest=com.lld.auction.**.*Test' test
```
Logs are all-auction-red.log and all-auction-green.log in the proof directory above, with matching red-reports/ and green-reports/. Review used git diff --check and an exact comparison of the unchanged dedicated test source between runs. Maven compiled project dependencies as needed; executed tests were limited to Auction.

### 5. Step-by-Step Resolution
1. Added AuctionSandboxGenerationTest with actual service/repository operations. Test-only reflection installs repository subclasses before worker startup, gates actual snapshot-list capture/last racer save, and obtains the existing private auction lock to observe an operation queued before reset. Bounded waits and finally release/join cleanup own the fixture threads; no sleeps, public test knobs, REST controls or framework changes were added.
2. Preserved the controlled RED before production edits. Replaced split sandbox fields with one private SandboxState containing final repository/notifier/feed/event-list/counter references and one volatile current-bundle reference.
3. Build and seed a fresh bundle privately, including INITIALIZE for explicit reset, then publish once. Preserve the constructor's existing empty-event behavior. Each sandbox API captures one bundle; snapshot status sync, race registration/workers/final lookup, success/error telemetry and returned snapshots use that same captured bundle.
4. Final offline all-Auction GREEN passed **80 checks across six suites, zero failures/errors/skips**: seven dedicated generation checks plus 73 existing service/concurrency/request/strategy/repository checks. Exact tests were unchanged from RED. Controlled old close, snapshot, race and bid operations now remain in their captured generation; fresh state remains reset-only until its own operations occur. Tests also cover fresh observer/event sequencing, distinct owner references, unchanged live references and normal one-winner/count-validation behavior.
5. Appended this entry immediately after focused resolution. Parent owns integration, full regression, PR checks and release; this local slice does not claim module closure.

Parent integration also updates the Auction design field and class diagram to the real SandboxState holder, explains captured generations and retained snapshot/worker limits, and bounds strategy/observer extension claims to actual registration and assembly.

### 6. Preventative Measures
Keep all generation-owned references, telemetry and counters together, and pass the captured bundle through child work and response construction. Preserve reset-overlap tests that assert object identity and fresh-state exclusion, not only aggregate counts or rejection messages. Event IDs remain local to a generation and may repeat across resets.
This correction does **not** make snapshots atomic during same-generation mutation, make models or responses immutable, order HTTP response arrival, or establish worker-lifetime cleanup. Existing simRace timeout/interruption behavior is unchanged: its bounded await does not guarantee all workers stopped. Captured ownership isolates any late work from newer generations without promising termination. Tests join their observed workers; this is fixture hygiene, not a new production guarantee. Arbitrary external model mutation and unrelated lifecycle issues remain outside this fix.


## RCA-194 — Locked optional parser dependency blocks the security gate

### 1. Overview & Severity
P2 release gate failure: npm audit reported the high-severity parse5 advisory GHSA-wp8c-jm64-5g84 in the optional development peer dependency closure. The lock contained parse5 8.0.1; the reviewed advisory identifies 8.1.1 as patched. Evidence concerns dependency maintenance and the audit gate; runtime exploitation was not assessed.

### 2. Symptoms & Error Logs
The combined frontend validation stopped with audit exit1 after lint passed. audit-full.log and dependency-update/audit-original-red.log preserve the report under /home/prem/validation/module-state-completion. The advisory source is [GitHub GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84).
npm explain found no installed parse5 in the reused dependency tree. The lock still contained optional jsdom -> parse5, which is included in the audit.

### 3. Root Cause
The locked optional parser version remained in the affected range. A prior zero-finding audit does not establish the result of a later registry audit. The upstream parser patch also requires entities ^9.0.0; that dependent change is part of the supported patch chain.

### 4. Diagnostic Commands
Use Node20 to run npm audit --audit-level=high, inspect the lock parent/dependency entries and query npm view parse5@8.1.1 dependencies --json. Compare the complete lock before and after the fix. Package manifests and original audit output are retained in dependency-update.

### 5. Step-by-Step Resolution
Run npm audit fix --package-lock-only --ignore-scripts without force. Review the two changed entries: parse5 8.0.1 -> 8.1.1 and its required entities 8.1.0 -> 9.0.0. Preserve the prior shared dependency installation by removing only this worktree's node_modules symlink, then run a clean local npm ci. The fresh audit reports zero vulnerabilities. Full frontend regression and build remain required before publication.

### 6. Preventative Measures
Keep the normal all-dependency audit and locked CI install enabled. Review optional peer entries as well as installed runtime packages, verify required dependency changes against the published package manifest, and validate dependency updates with an isolated install. Keep source manifests, red logs and final verification together.


## RCA-195 — Airline recovery must retain the command's original context

### 1. Overview & Severity

**Severity: Medium.** A lost Airline command response could be followed by a successful read of a different passenger or sandbox. That unrelated read cleared the retry block without checking the original command context. Manual Refresh also lacked synchronous request ownership, permitting an overlapping payment, and the old error banner remained after successful recovery.

### 2. Symptoms & Error Logs

On merged baseline9ed8af4, the new nine-case recovery suite reports **8 failed /1 passed**. Controlled promises reproduce an overlapping payment during Refresh, missing original-passenger reads after tab/user changes, omitted sandbox reads when recovering from Flights, and a stale connection-error banner. The existing frozen-build screenshot at /home/prem/validation/module-state-completion/browser-airline/dark-1280-sandbox-eight-steps-actual-java.png shows that banner alongside a completed walkthrough.

Original red evidence: /home/prem/validation/airline-recovery-context/red.log. The one passing control confirms a cancelled ordinary read does not itself require mutation recovery. These are controlled client/Java-fixture observations, not an external payment-provider incident.

Independent review added a cancellation case: with F1 selected and a booking for F2 cancelled, the first patch recovered F1 instead of F2. cancellation-context-red.log preserves the expected [F2, F1] versus actual [F1] failure. The final ten-case suite covers that correction as well.

### 3. Root Cause

needsRefresh was a context-free boolean. refreshCurrentState chose endpoints from the currently visible tab and passenger, then cleared that boolean after those reads. It neither captured the original command's passenger/flight/sandbox nor owned the busy token while awaiting reads. statusMsg was separate from readError, and the error-message hook deliberately retains errors until explicitly replaced.

### 4. Diagnostic Commands

Run from the native integration worktree using WSL and Node20:

```bash
cd /home/prem/worktrees/lld-release-reconciliation/frontend
export PATH=/home/prem/.nvm/versions/node/v20.19.4/bin:$PATH
npx vitest run src/__tests__/airlineRecovery.test.jsx --maxWorkers=1
npx vitest run src/__tests__/airlineRecovery.test.jsx src/__tests__/airlineWorkspace.test.jsx src/__tests__/airlineCabin.test.jsx --maxWorkers=1
```

The first command against baseline9ed8af4 produced the preserved red log. The second command after correction passes **37 tests /3 files**, including all ten final recovery cases; proof is focused-final.log in the same evidence directory. The full frozen-source rerun passes **1707 frontend tests /142 files** with two workers and a 30s local CLI allowance; repository and CI defaults are unchanged. Normal full lint has zero errors/13 retained warnings, audit has zero findings and both build budgets pass. The backend package passes **3978 tests /388 suites**. An earlier full run underway during the cancellation review retained the F2 failure (1706 passed/one failed); its logs remain in before-cancellation-correction rather than being counted as a pass.

### 5. Step-by-Step Resolution

1. Capture scope, passenger and flight on each command token. Cancellation captures the booked flight, which may differ from the selected cabin. Preserve that context on an unknown response or departure during a command.
2. Give manual Refresh its own synchronous busy token. Duplicate Refresh and overlapping mutations cannot start; departure aborts owned reads without creating a new uncertain mutation.
3. Read the original context before refreshing a different visible context. Keep the recovery gate after any failed or aborted read. Display recovered bookings only under their matching passenger and preserve useful passenger drafts.
4. Clear stale local checkout selection after successful command recovery and replace the obsolete error banner with explicit review guidance. No command is automatically retried.
5. Verify late/aborted responses, original-user reads, live/sandbox transitions, retained drafts and exactly one original booking request with controlled behavioral tests.
6. Narrow README payment/booking wording to the actual ordered confirmation, separate payment/save steps and non-atomic in-memory key cache. Neither readback nor that cache establishes exactly-once provider recovery.

### 6. Preventative Measures

Keep recovery state attached to the command that needs it, rather than inferring ownership from current UI selection. Test same-turn repeated clicks and controlled response ordering, not only final happy-path rendering. Readback is a current in-memory observation; it does not prove an external payment transaction, reverse server work, provide a cross-resource transaction or survive component/route destruction. Whole-module acceptance and deployed workflow evidence remain separate gates.


## RCA-196 — Auction minimum-bid rounding and finite arithmetic

### 1. Overview & Severity

P1 domain-invariant defect in the Auction module at base 9ed8af4ad4c2ac044db15d2fdfd81ed8efe1d321. A positive percentage could round the next minimum back to the current bid, allowing equal bids despite the per-auction lock. Large finite values also exposed long saturation or unchanged/infinite double results. This is a controlled local reproduction, not a claimed production incident.

Bounded fix: only FixedIncrementStrategy, PercentageIncrementStrategy and the new AuctionMinimumBidTest. The service, controllers, models, frontend, existing tests are unchanged by the code correction. This entry records the focused correction; wider acceptance integration and release remain separate.

### 2. Symptoms & Error Logs

Original production, focused dedicated RED: 20 invocations, 18 failures, zero errors/skips; Maven exit1. Two normal arithmetic cases passed.

- current0.01 /5% returned0.01 instead of the strictly larger0.02.
- current1 /0.01% returned1 instead of1.01.
- Both owned, start-gated two-bidder cases accepted TWO bids at the identical contested amount.
- current1e17 /5% returned9.223372036854776e16, below current, instead of1.05e17.
- Fixed increment1e16+0.01 stayed unchanged; Double.MAX_VALUE addition returned infinity.
- Percentage overflow saturated to a lower finite minimum instead of a typed rejection.
- Service overflow assertions observed either an incorrect BidTooLowException or no exception, rather than the existing InvalidAuctionOperationException.

Preserved evidence: focused-red.log, red-exit.txt and red-TEST-com.lld.auction.AuctionMinimumBidTest.xml in this directory. Both race assertion messages explicitly record expected1/actual2.

First green:100 checks/seven suites. Frozen final:101 checks/seven suites (21new+80existing), zero failures/errors/skips, Maven exit0. Final precision test specifically covers the next decimal cent converting back into the same large double. Evidence: focused-frozen.log, frozen-summary.json and frozen-*.xml/.txt. The new final precision case was added after the baseline20-case run; do not claim all21 were separately red-tested.

### 3. Root Cause

Percentage minimum used Math.round(raw*100)/100. Nearest-cent rounding can remove a positive increment. Math.round returns a long, so sufficiently large values saturate at Long.MAX_VALUE before division.

Fixed addition could overflow or lose a small increment to double precision. Neither strategy validated that its result was finite AND strictly above the current bid. AuctionService correctly acquired the per-auction lock and invoked the strategy before mutation, but its amount<minimum comparison cannot reject equality when minimum==current. Locking cannot repair an arithmetic invariant.

### 4. Diagnostic Commands

All execution used WSL. Equivalent focused commands:

```bash
wsl.exe -e bash -lc 'cd /home/prem/worktrees/lld-auction-minimum-bid/backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest=AuctionMinimumBidTest test'
wsl.exe -e bash -lc 'cd /home/prem/worktrees/lld-auction-minimum-bid/backend && flock /home/prem/validation/lld-behavioral-java.lock mvn -q "-Dtest=Auction*Test" test'
wsl.exe -e bash -lc 'cd /home/prem/worktrees/lld-auction-minimum-bid && git diff --check'
```

Actual argv is saved in red-command.json, green-command.json and frozen-command.json. Only one owned Maven invocation was active at a time; the initial run waited behind the parent's package job on the shared flock.

### 5. Step-by-Step Resolution

1. Add dedicated strategy, actual-service and owned two-bidder checks; run them against unchanged production and preserve the red reports.
2. Keep existing fixed double addition, but reject nonpositive/nonfinite inputs and any unchanged/infinite result with InvalidAuctionOperationException (existing annotated400).
3. Compute percentage multiplication in BigDecimal using the decimal representation of the double inputs. Retain nearest-cent rounding, explicitly HALF_UP; if that result does not advance, use the next decimal cent strictly above current.
4. Convert the result back to the existing double contract and reject nonfinite or non-increasing conversion results. No monetary model/API migration was introduced.
5. Rely on the existing strategy call under the service auction lock, before currentBid/highestBidderId/history/notifier changes. Actual-service assertions verify both rejected equality and unsupported arithmetic preserve those effects. Notification checks inspect the in-app feed and an independent observer sink.
6. Run all Auction tests, retain unchanged existing concurrency/request/generation tests, add the final decimal-conversion boundary check and run the frozen seven-suite set:101green.

### 6. Preventative Measures

Keep the independent literal cent-boundary expectations and the two start-gated contenders; each contender is non-daemon, and finally releases/interrupts/joins the owned workers. Keep finite-range, no-long-saturation, decimal-half-cent and double-conversion checks alongside ordinary rounding tests.

Treat finite, strictly increasing minimums as a strategy obligation before bid mutation. Unsupported precision/overflow is an explicit typed rejection when calculating a minimum; auction creation/default-increment behavior is unchanged. This fix does not impose a new blanket cents-only constraint on all existing double inputs.

Scope limits: no frontend hint correction, race-worker ownership change, other acceptance finding, whole-module closure, npm/Vite/browser/full-suite/server/network execution or hosted outcome is claimed. Parent must reconcile affected teaching/UI hints and complete integration/release separately.

## RCA-197 — Auction UI write recovery, session ownership and destructive confirmations

### 1. Overview & Severity
P2. The Auction page treated transport failures like ordinary refusals, discarded drafts/unresolved commands when views unmounted, and reset walkthrough presentation before server acknowledgement. Close and replacing a run lacked deliberate confirmation. This draft covers acceptance report findings 2–4 only. The UI now retains captured commands in a bounded, independent session workspace and requires inspection plus an explicit duplicate-risk decision before another attempt. This is not backend idempotency or an exactly-once guarantee.

### 2. Symptoms & Error Logs
The read-only report is /home/prem/validation/auction-acceptance-readonly/REPORT.md. Original deferred-write tests are preserved in /home/prem/validation/auction-workspace-recovery/red.log; the older auction-focused-second.log reported 35 passing and 3 failing checks. On takeover the preserved four-file snapshot already included later corrections: takeover-focused-initial.log passed 44/44. Do not attribute reproduction of those three older failures to this takeover.
A new focused negative check reproduced two additional confirmation-focus failures: takeover-focus-red.log has 2 failures, 1 pass (34 skipped). Closing disabled or removed the dialog trigger, so restoring focus to that trigger could not provide a stable result focus target. The same run proved context persistence before abort listeners. Final takeover-focused-verified.log passes all 47 checks in four suites, including the two previously failing focus cases.

### 3. Root Cause
Mutation errors had no distinction between a known domain refusal and an ambiguous outcome. Operation identity and drafts lived below navigation/remount boundaries. Aborting fetch suppresses late UI updates but cannot roll back server work; losing the command removed the user's recovery obligation. Reset eagerly cleared ladder/race presentation before its acknowledgement.
Storage additionally needs explicit read/write/schema/serialized-size failure handling: escaping can expand a 2,000-code-unit field by up to six JSON characters per code unit, and bounded nested server previews can still exceed the total budget. Acknowledged/refused Close also needed a stable focus target because its original trigger can be disabled or disappear.

### 4. Diagnostic Commands
All execution used WSL, without application servers. Commands ran from /home/prem/worktrees/lld-auction-workspace-recovery/frontend with /home/prem/.nvm/versions/node/v20.19.4/bin prepended to PATH.
- npx vitest run src/__tests__/auctionRecovery.test.jsx src/__tests__/auctionWorkspace.test.jsx src/__tests__/auctionSimulation.test.jsx src/__tests__/auctionDesign.test.jsx --maxWorkers=1
- npx vitest run src/__tests__/auctionRecovery.test.jsx --maxWorkers=1 -t "stable detail heading|before abort listeners" (negative control before focus correction)
- npx eslint src/lld/auction/AuctionPage.jsx src/__tests__/auctionRecovery.test.jsx src/__tests__/auctionWorkspace.test.jsx src/__tests__/auctionSimulation.test.jsx --pass-on-unpruned-suppressions --format json
- git diff --check
Final lint: takeover-eslint-verified-final.json, four files, zero errors/warnings/suppressed findings. The CLI flag allows unrelated unused suppression entries in the existing global retention file; it does not disable violations or modify suppression files. Test logs retain existing React act warnings; they are not an assertion-free browser or full-suite claim.

### 5. Step-by-Step Resolution
1. Keep drafts, selected auction, acknowledged simulation and per-lane command state in the Auction page owner. Use sessionStorage key lld-auction-workspace-v1, separate from lesson and module progress namespaces.
2. Capture pending command/context synchronously before invoking work. On actual route departure, persist pending as unknown before aborting owned requests. Ignore acknowledgements and failures from the departed owner; keep ongoing operations across internal section/detail switches.
3. Known typed Auction domain refusals keep editable drafts. Network failures, unrecognized codes, 5xx and AuctionRaceIncompleteException remain inspection-needed. The latter can follow partially committed bids even though it is a typed 409. Reading state alone never settles the earlier write. Inspection plus a fresh explicit duplicate-risk choice only enables a deliberate later submission; permission sends no request.
4. Add native Close and replace-run dialogs with cancel/Escape behavior. Change reset ladder, race result, step and snapshot only after acknowledgement. Focus unknown outcomes at recovery, acknowledged/refused Close at the stable detail heading, and acknowledged reset at the next control.
5. Bound retained fields to 2,000 characters, ten bid drafts, display lists to 60 entries, nesting/object entries and serialized workspace to 1,500,000 characters. Validate version/shapes; preserve unreadable or oversized saves and block writes until explicit review/start-fresh. Read denial, quota and oversized new previews warn and retain current context in module-local tab memory, leaving the prior saved copy unchanged; reload/close can lose memory-only data.
6. Retain and strengthen tests for commit-then-response-loss, read-before-late-commit, route/tab/detail navigation, old late callbacks, synchronous persist-before-abort, confirmations, focus, incomplete-race 409, escaped maximum drafts, hydration without writes, schema/version errors, denied reads, quota and oversized previews. Final 47/47 checks and scoped lint pass; no backend/math/race implementation, API framework, shared renderer or project documentation was edited.

### 6. Preventative Measures
Keep recovery state above remounting workspace views. Treat refusal classification as a code-specific contract, not a blanket 4xx rule. Assert unresolved command identity at abort time and after late callbacks. Test storage using maximum escaped values and retain invalid saves until deliberate recovery; never silently clear other namespaces.
Maintain independent tests for known refusals, ambiguous outcomes and partial-effect typed errors. Confirm destructive actions and focus stable result regions. Parent owns RCA integration, backend code/math/race integration, combined validation and release. No Maven, full suite, build, browser, hosted/network workflow or whole-module acceptance evidence is claimed by this UI slice; report findings 6–9 remain outside this change.

## RCA-198 — Auction race outcomes require owned-worker completion

### 1. Overview & Severity

Medium severity: sandbox simRace could report success while owned racers were still waiting or after unexpected worker failure. This was reproduced locally, not established as a persistent production leak.

### 2. Symptoms & Error Logs

The eight-case baseline produced six failures and two passing controls. A held real auction lock caused timeout/owner interruption to return sampled SUCCESS0/0. Controlled RuntimeException/Error and a failure after saving a bid also became success. Original evidence: /home/prem/validation/auction-race-lifetime/red.log and red.xml. The resumed takeover reviewed unchanged source and passed92checks/eight suites; takeover-focused.log and takeover-summary.json retain that result.

### 3. Root Cause

simRace discarded done.await(5, SECONDS)'s boolean and continued after owner interruption. Racers used ordinary non-interruptible acquisition. The latch alone did not prove thread termination; unexpected failures were omitted from accepted/rejected counts.

### 4. Diagnostic Commands

Commands ran via WSL in /home/prem/worktrees/lld-auction-race-lifetime:

```bash
flock /home/prem/validation/lld-behavioral-java.lock mvn -q -f backend/pom.xml -Dtest=AuctionRaceLifetimeTest test
flock /home/prem/validation/lld-behavioral-java.lock mvn -q -f backend/pom.xml -Dtest='Auction*Test,DomainExceptionContractTest' test
```

Final focused proof covers80existing Auction checks, eight lifecycle checks and four domain-contract checks. The separate minimum-bid correction is verified during combined integration.

### 5. Step-by-Step Resolution

1. Preserve the captured SandboxState and ordinary live bid implementation; racers acquire the same lock interruptibly before reentering the existing bid operation.
2. Check completion and record unexpected failures; interrupt waiters on timeout/interruption/failure.
3. Join actual worker termination before returning; restore owner interruption after cleanup.
4. Return normal success only with complete outcomes. Otherwise throw annotated409 AuctionRaceIncompleteException without publishing successful RACE telemetry.
5. Verify held-lock timeout, owner/pre-owner interruption, RuntimeException/Error, an already-saved bid, normal1/7 accounting and unchanged live locking. Test finally blocks release locks and join owned threads.

### 6. Preventative Measures

Keep task completion distinct from thread termination. Cancellation is not rollback: already-committing bids can remain. Five seconds starts cancellation, rather than bounding the entire response; a pathological non-cooperative callback may delay cleanup. Generation ownership does not imply immutable/atomic snapshots. Frontend inspection of partial outcomes, combined regression/browser checks and release remain separate gates.

Integration teaching data now describes finite increasing minimums, decimal rounding, owned-worker completion and incomplete outcomes; sequence narration distinguishes the accepted-offer invariant from winner identity. Existing metadata/loading/rendering checks pass389cases across three files, with scoped lint zero errors/warnings. These are schema/rendering checks, not independent proof of every domain interpretation.

## RCA-199 — Interrupted local WSL validation invocations

### 1. Overview & Severity

Local execution issue, medium severity: command launches intermittently failed and two validation sessions terminated before completion. No application-server restart, repository rollback or destructive recovery was performed.

### 2. Symptoms & Error Logs

Observed launch errors were UtilAcceptVsock accept4 failed110 and Wsl/Service/WSAETIMEDOUT. Sessions4826and1631 later returned143 with no assertion failure recorded; the backend log was empty and frontend output showed only partial progress. Preserved evidence: /home/prem/validation/auction-acceptance/interrupted-invocations. Partial output is not a passing suite.

### 3. Root Cause

The underlying cause is not established. The evidence proves launch failures and terminated invocations, not a source-code defect, resource-exhaustion cause or causal relationship between the two observations.

### 4. Diagnostic Commands

WSL commands included a direct /bin/echo readiness probe, /usr/bin/tail of RCA.md, process inspection through /proc and git status/log. Failed tool handles were polled to terminal before another attempt. Process inspection found no remaining Java/Vitest validation jobs in the integration worktree before rerunning them.

### 5. Step-by-Step Resolution

1. Preserve failed output and observed143 exits; check Git state and whether the intended RCA/test command actually executed.
2. Verify direct WSL commands respond without restarting WSL or user-managed application servers. No permanent environmental repair is claimed.
3. Complete the missing RCA update separately, then launch validation through a detached supervisor with atomic state files, child PIDs and exact exit results.
4. Confirm metadata tests and lint completed successfully under that supervisor. Backend validation continues with its own observed process and exit evidence; its result is recorded separately.

### 6. Preventative Measures

Observe the existing job before retrying; a timeout or missing observation alone does not prove completion. Use durable job-state records for longer validation, retain interrupted evidence and never count partial reports as a green run. Preserve source/worktrees and avoid disruptive environment restarts when the cause is unknown.

## RCA-200 — Provide server-owned Auction bid quotes

### 1. Overview & Severity

Medium severity: existing frontend minimumBid and scripted offers duplicate increment calculations. They can disagree with the corrected Java percentage rounding. A read-only backend quote is required so a future client correction can consume the actual strategy result.

### 2. Symptoms & Error Logs

The existing client rounds a percentage result back to the current amount at small boundaries, while Java now requires a strictly greater minimum. Eight new quote-contract cases initially fail because the endpoint and sandbox quote field are absent. Evidence: /home/prem/validation/auction-acceptance/quote-red.log and quote-red.xml. The implemented quote capability passes the combined Auction/domain-contract run; quote-green-state.json records exit0. Client adoption remains unfinished and is excluded from this shipping freeze.

### 3. Root Cause

Auction responses exposed policy inputs but no server-calculated minimum observation. The browser independently applied arithmetic instead of consuming the Strategy implementation that validates actual bids.

### 4. Diagnostic Commands

Through WSL in the integration backend:

```bash
flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest=AuctionBidQuoteTest test
flock /home/prem/validation/lld-behavioral-java.lock mvn -q -Dtest='Auction*Test,DomainExceptionContractTest' test
```

The new cases cover literal percentage boundaries, fixed quotes before/after a bid, unsupported precision, typed404 and sandbox quote provenance without live-history mutation.

### 5. Step-by-Step Resolution

1. Add an immutable BidQuote value with auctionId, observed currentBid, nullable minimumAmount and an explicit unavailableReason.
2. Compute it through the existing strategy under the existing auction lock. Reject unknown IDs through the established typed error path before allocating a lock entry.
3. Expose GET /api/auction/auctions/{id}/bid-quote and include bidQuotes in captured-generation sandbox snapshots/acknowledgements.
4. Report unsupported representability as an unavailable quote without hiding the auction or changing bid history.
5. Preserve the unimplemented client/display work separately when the user requested shipping and a development freeze. No browser-formula correction is claimed by this backend capability.

### 6. Preventative Measures

Consume backend quote values rather than duplicating policy calculations. A quote is an observation, not a reservation: actual bidding must still revalidate under its lock. Quote records do not make the entire sandbox snapshot immutable or atomic. Client adoption, remaining display/list/input corrections and whole-module acceptance remain open.

## RCA-201 — Remove an obsolete Auction lint suppression

### 1. Overview & Severity

Low severity, release blocker: full lint refused a stale suppression after the Auction refactor removed the suppressed purity violation.

### 2. Symptoms & Error Logs

Full lint exited2 despite zero errors and13 retained warnings: “There are suppressions left that do not occur anymore.” Evidence: /home/prem/validation/auction-acceptance/lint-stale.log and frontend-lint-stale-state.json.

### 3. Root Cause

The baseline retained one react-hooks/purity suppression for AuctionPage.jsx that no longer matched the refactored source.

### 4. Diagnostic Commands

Via WSL in frontend: npm run lint, then npm run lint:prune, followed by inspection of git diff -- eslint-suppressions.json. The pruning command exited0; lint-prune.log preserves output.

### 5. Step-by-Step Resolution

Run the repository's normal pruning script and verify the only semantic baseline change removes that one obsolete Auction entry. Preserve all rule settings and remaining suppressions. Rerun the normal full frontend validation pipeline; its final results are recorded separately.

### 6. Preventative Measures

Prune resolved baseline entries after refactoring and keep normal lint as the release gate. Do not bypass unused-suppression failures or add new suppressions merely to make a build green.
