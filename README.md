# Low-Level Design with UI

Part of the [Learning Hub](https://learning-hub-with-ui.vercel.app/).
The shared **Learning network** navigation offers Learning Home and same-tab
links between DSA, LLD, HLD, and CS fundamentals on every route. These remain
independent apps: themes, backend state, and progress are not synchronized.

SDE-2 interview preparation portfolio (2+ years experience). **60 LLD projects** in a **single unified backend + frontend** architecture — Java 17 Spring Boot backend + React 19 / Vite frontend.

---


## Visitor analytics

The deployed frontend uses [Vercel Web Analytics](https://vercel.com/docs/analytics/quickstart)
through `@vercel/analytics/react`, mounted once in the application root. Production
builds track page visits, including client-side navigation. Query strings and URL
fragments are removed before sending page locations; no custom events, practice
answers, notes, or simulation inputs are configured for collection. Development
builds do not mount analytics.

For a new deployment, enable **Web Analytics** for this individual project in Vercel, then deploy after
enabling it. Visit the deployed app and check its Analytics dashboard and browser
Network panel for the analytics script and page-view requests. Each app and the
Learning Hub have independent analytics. A plain local server or Docker deployment
does not supply Vercel's analytics endpoint; blocked/unavailable analytics must not
prevent learning or navigation. Live visitor totals require dashboard verification.
The SPA fallback excludes `/_vercel/*` and `/assets/*`: platform scripts and missing
chunks must receive their own resource response, never `index.html` (RCA-108).

Production verification on 2026-10-28: the script returned JavaScript successfully
and four synthetic page-view requests were accepted, including client-side and
native navigation. Captured payloads omitted the test query strings/fragments.
The SDK excludes automated browsers; verification used a normal-browser profile.
Dashboard visitor totals were not inspected. See `COMPLETION_HANDOFF.md` for evidence.

## Learn LLD concepts

Open **Learn LLD concepts** from the homepage or the system learning path. `/learn`
has a searchable catalog with 69 implemented lessons and no planned topics. It
covers the
**How to Learn LLD** guide, **Classes and Objects**, **Constructors and
Initialization**, **Access Modifiers**, **Enums**, **Interfaces**,
**Encapsulation**, **Abstraction**, **Inheritance**, **Polymorphism**,
**Method Overloading vs Overriding**, **Static vs Instance Members**,
**Association**, **Aggregation**, **Composition**, **Dependency**, and the
**15 Must-Know OOP Concepts** capstone, followed by the dedicated
[**Class Diagram** lesson](https://lld-with-ui.vercel.app/learn/class-diagram),
[**Use Case Diagram** lesson](https://lld-with-ui.vercel.app/learn/use-case-diagram) and
[**DRY Principle** lesson](https://lld-with-ui.vercel.app/learn/dry),
[**YAGNI Principle** lesson](https://lld-with-ui.vercel.app/learn/yagni) and
[**KISS Principle** lesson](https://lld-with-ui.vercel.app/learn/kiss),
[**SOLID Principles with Pictures**](https://lld-with-ui.vercel.app/learn/solid-pictures) and
[**SOLID Principles with Code**](https://lld-with-ui.vercel.app/learn/solid-code),
[**Sequence Diagram**](https://lld-with-ui.vercel.app/learn/sequence-diagram),
[**Activity Diagram**](https://lld-with-ui.vercel.app/learn/activity-diagram) and
[**State Machine Diagram**](https://lld-with-ui.vercel.app/learn/state-machine-diagram),
[**Singleton**](https://lld-with-ui.vercel.app/learn/singleton),
[**Factory Method**](https://lld-with-ui.vercel.app/learn/factory-method),
[**Abstract Factory**](https://lld-with-ui.vercel.app/learn/abstract-factory),
[**Builder**](https://lld-with-ui.vercel.app/learn/builder) and
[**Prototype**](https://lld-with-ui.vercel.app/learn/prototype),
[**Adapter**](https://lld-with-ui.vercel.app/learn/adapter),
[**Bridge**](https://lld-with-ui.vercel.app/learn/bridge),
[**Composite**](https://lld-with-ui.vercel.app/learn/composite),
[**Decorator**](https://lld-with-ui.vercel.app/learn/decorator),
[**Facade**](https://lld-with-ui.vercel.app/learn/facade),
[**Flyweight**](https://lld-with-ui.vercel.app/learn/flyweight) and
[**Proxy**](https://lld-with-ui.vercel.app/learn/proxy), followed by all eleven
behavioral patterns, from **Iterator** through **Interpreter**.
The guided sequence puts published prerequisites before dependents. Its later lessons are
DRY → YAGNI → KISS → SOLID Pictures → SOLID Code → Sequence → Activity → State Machine.
It continues Singleton → Factory Method → Abstract Factory → Builder → Prototype.
It then continues Adapter → Bridge → Composite → Decorator → Facade → Flyweight → Proxy.
It continues Iterator → Observer → Strategy → Command → State → Template Method →
Visitor → Mediator → Memento → Chain of Responsibility → Interpreter.
It then continues through all eighteen concurrency lessons, from Introduction to
Concurrency through Reader-Writer, then finishes with **Answering LLD Interviews**
at `/learn/answering-lld-interviews`.
The SOLID pair shares five before/after responsibility pictures, canonical Java,
verified recorded results and separate assessments. Release evidence and remaining
gates are tracked in `COMPLETION_HANDOFF.md`. The catalog
supports available/full-curriculum views, outcome search, section/review/bookmark filters,
sorting, direct bookmarks and return navigation. Reading times and outcomes come
from the curriculum manifest. The five proposed additions retain their labels. The capstone follows all fifteen
individual concepts with linked reviews and an independent modeling exercise.
All sixty-nine lessons include source-curated class models, selectable typed
relationships, zoom/fullscreen controls and readable text alternatives. Phase 2
content and local visual review are complete; all UML and principles content is
implemented, along with all 23 design patterns and eighteen concurrency topics.
Phase 5 concurrency release is complete, with PR #201 and an expanded local review
of 2488 browser checks across all eighteen lessons, both themes and four screen
widths. Interview preparation is also released in PR #203. The latest hosted
review visits all 69 lessons in both themes at mobile/desktop widths and verifies
draft retention. Scoped curriculum acceptance is complete; the independent module UI/UX
audit remains open. See the plan and completion matrix for the evidence and limits.

**Answering LLD Interviews** works through ten Parking design steps, from scope
and invariants to tests and tradeoffs, then offers two distinct mocks: partially
guided workshop tool rental and independent expense review. Its five canonical
Java sources in `frontend/src/learning/examples/interview/` are checked by
`InterviewLessonExampleTest` for recorded results, contracts and contention.
Each mock saves notes (up to 6000 characters) plus manual reflections in this tab’s
session storage (`lld-interview-practice-v1`), separately from lesson notes and
module progress. Reload can restore drafts when storage is available; export a
copy to keep them. The optional timer resets when you leave or reload and never
submits or grades an answer. Reflection labels are personal checks, not mastery.

Practice responsibility choices at `/learn/pattern-review` with ten comparison
cases and an independent equipment-loan exercise. At `/learn/uml-review`, reconcile
all five UML views of one Java reservation protocol, predict mismatches and model
a separate projector-loan change. Both provide rubrics, bounded drafts that survive
related-lesson navigation within the current tab, and explicit text export.
Reloading or closing the tab clears these practice drafts. Neither adds a topic
to the 69-topic curriculum or changes lesson/module progress.

Each lesson connects a motivating problem, inspectable Java-verified illustrations,
the actual Java source, a prediction question with explanations, a modeling
exercise and self-check rubric, and verified links to relevant module implementations. Java source lives
in `frontend/src/learning/examples/` so a frontend-only deployment can build without
reaching outside its project root. The backend test suite compiles those exact files
with Java 17 and checks their output and illustration snapshots. The Enums and
Interfaces examples also have negative compiler checks and shared-contract tests.
Constructor delegation, cross-package access (including protected receivers), and
collection invariants/snapshots are checked by `StateBoundariesExampleTest`.
DRY follows duplicated delivery-fee knowledge through requirement drift, a
behavior-preserving extraction and a shared rule, while keeping quote records and
unrelated loyalty rules separate. `DryLessonExampleTest` verifies its five canonical
Java files, output, five recorded steps, boundaries and real Parking policy reuse.
Use Case Diagram adds a dedicated actor/ellipse/subject view, selectable
participation/include/extend/generalization, full text explanations and native
fullscreen controls. Its four canonical Java files verify six recorded outcomes;
roles/goals remain separate from the companion implementation class model.
YAGNI compares a current quote, an executed speculative alternative and an
approved fixed-discount change. KISS compares rule plumbing with direct fee
behavior while preserving every required rejection and boundary. Dedicated Java
and frontend checks verify canonical sources, output/scalars and source-backed
practice; their independent exercises transfer the reasoning to different domains.
No learner code is submitted or executed by the application.

Bookmarks, notes (up to 2000 characters), a resume destination, and review marks use
the separate `lld-lessons-v1` browser-storage key. They do not change module-reviewed
status, sync across devices, or participate in module progress import/export. Review
is a personal checklist, not a mastery score. Storage failures are visible; copy notes
before leaving if saving is unavailable. A content-download failure offers an explicit
reload without clearing saved learning. The shared route boundary also provides
recovery for failed page imports and render errors instead of a blank application.

`LLD_LEARNING_CURRICULUM_PLAN.md` tracks delivery, and
`LLD_CURRICULUM_COVERAGE.md` audits all 69 topics' outcomes, prerequisites, existing
source, exercises and delivery evidence. All 69 lessons are implemented and their
scoped releases are complete. Completed scoped curriculum acceptance remains distinct from
the module UI/UX matrix (eight locally closed, 52 local sign-offs pending). The audit
also corrects ATM's fictional transaction execution method and distinguishes KV's
per-key atomic updates/in-memory replay from stronger progress/persistence claims.

## Projects Overview

### Reading diagrams

Shared class and sequence diagrams provide zoom controls, Fit width, Reset view, and a
fullscreen dialog. Scroll inside the diagram to pan; Escape exits fullscreen and restores
focus to its control. Fullscreen keeps the current zoom level, and Reset view restores 100%
zoom and the scroll origin. The legend explains this renderer's notation rather than claiming
to be a complete UML reference. Text explanation provides unscaled, selectable content:
class members and relationships, or sequence participants, complete messages, notes, and
activation details. Class boxes can be selected with Enter or Space. Select a sequence flow
before opening it fullscreen. Loading states and solution-reveal gates remain unchanged.
Revealing or hiding a diagram keeps focus in its named solution region; design-section
disclosure restores focus to the selected section button. Draft attempts stay saved in
this browser. Shared filled controls use separate accessible accent roles in both themes.

### Recorded experiment playback

Nine modules — TTL Cache, Bloom Filter, Merge Sort, Blocking Queue, Concurrent HashMap,
FooBar, Zero Even Odd, FizzBuzz, and H2O — run one isolated backend experiment per explicit
form submission.
The full recording loads paused at event zero. Play/Pause, Previous/Next event, event seeking,
Rewind recording, Show final state, and 0.5×/1×/2× speed work locally: they do not issue another
request, change recorded timestamps, or control Java threads. Run parameters are validated
before submission; the backend remains the authority for the experiment and its outcomes.

While collecting a recording, Stop waiting aborts the browser request and ignores a late
response. Tab departure also aborts pending requests and clears replay timers. Neither action
guarantees cancellation of work already running on the server. Runs are independent; a failed
new run preserves the previous recording and never triggers an automatic retry.

TTL entries change only when replay applies recorded puts or removal events, never because
real time passes in the browser. Bloom bits and query outcomes come from the recorded events
and server summary, without local hashing or fabricated false positives. Large bit arrays use
64-bit windows with optional current-bit following; full traces are disclosed in 25-event pages.
All nine views distinguish the current replay state from the completed backend run summary.

Merge Sort separates scratch writes from committed array changes: `MERGE_WRITE` changes scratch
only, and `MERGE_COMPLETE` applies its recorded range to the array. Both arrays share
a 16-index window with optional selected-event following. Task ranges and worker
activity come from recorded events rather than a predicted recursion tree. The visualizer
accepts 1–64 elements/threshold and up to 16 workers; invalid drafts are reported, not clamped.
Blocking Queue reconstructs FIFO order from successful enqueue/dequeue events and shows each
worker's last applied observation. No live lock ownership, wakeup, or thread termination is
inferred because those events are not recorded. Its scene stacks on narrow screens; logical
FIFO slots are explicitly distinguished from physical circular-buffer indices. Larger
worker rosters start collapsed, with all observations available on demand.

Concurrent HashMap uses explicit COUNTERS/CONFIG telemetry to keep its two independent maps
and segment locks separate. Inspect eight segments at a time, with optional selected-event
following. Release events are announcements, not proof of an unlocked live lock.
The four ordering demos display the backend's exact printed tokens and worker observations,
never predicted alternation, parity, FizzBuzz decisions, permit counts, or live thread states.
H2O retains acquired atoms until each thread's recorded departure; a bond is not a departure.
Output uses 24-token pages and worker observations use 12-thread pages; all events remain
available in the full recording.

### Guided simulation playback

Tic Tac Toe, Rate Limiter, Thread Pool, Parking Lot, Uber, Zomato, Splitwise, Movie Ticket
Booking, Elevator, Traffic Signal, Car Rental, Ludo, Chess, Snakes & Ladders, Circuit Breaker,
and LRU Cache share Play/Pause, Start/Next step, Reset sandbox,
and 0.5×/1×/2× pacing controls. Each action waits for its isolated backend response before
progress advances. Pause stops future requests, not an action already sent; pacing changes
only the reading delay, not simulated time or backend calculations. Reset executes the first
sandbox-initialization step again. A failed request stops playback and requires an explicit
reset because a lost response does not prove that a mutation failed. Leaving the simulation
stops future playback, but cannot roll back a request already sent.

Parking Lot settings stay editable until the ticket is issued; reset to try another vehicle,
assignment strategy, pricing strategy, or payment method. Its layout highlights the server's
assigned spot, and its receipt uses the paid amount rather than the earlier preview. Presentation
steps explain parking and returning without changing the server's clock. Uber includes separate
wrong-OTP and correct-OTP steps, refreshes driver availability after each action, and fetches a
final snapshot with payment and complete activity.

Parking Lot's live Entry/Exit forms show gate-directory failures with Retry, preserve failed
drafts, and prevent duplicate submissions. A lost payment response requires rescanning before
paying again; a timeout does not prove that the server rejected the payment. Spots and Tickets
keep their last successful snapshot when a refresh fails. Active tickets use 25-row pages and
server-reported elapsed minutes, not a duration inferred from the browser's timezone. Gate
directories refresh every 60 seconds; spot/ticket snapshots refresh every five seconds while
their tab is visible. Leaving a live tab or the sandbox aborts browser requests and stops its
polling/playback; it cannot undo work already received by Java. The sandbox serializes reset
with mutations and returns detached model/event snapshots. Its event panel shows the latest
50 events with the full returned count.

Zomato walks through assignment contention, order preparation, the cancellation guard, and
incorrect/correct delivery OTPs before fetching the final delivery state. Its payment method
can be selected before placing the order. Splitwise creates participants and expenses with
equal, percentage, and exact splits, then refreshes the ledger and suggested transfers after
settlement. Movie Ticket Booking demonstrates an overlapping hold, alternate seats, explicit
hold release, bookings, and cancellation using the actual booking ID. Its walkthrough is
sequential; backend contention and thread safety have independent service tests. Expected
rejections must match the server's HTTP status and domain error code; connection failures,
other domain errors, and unexpected successful actions stop playback and require reset.
Leaving these simulation tabs cancels future playback. Other modules retain existing controls.

Chess replays seven backend-validated moves of Scholar's Mate, then reads the final board and
winner. Its responsive board labels every square and highlights the last move. Ludo demonstrates
three random rolls and their resolution without promising a capture or win; the backend's
`GET /api/ludo/sim/valid-tokens` query supplies legal choices using the same rules as turn passing.
Snakes & Ladders demonstrates six random rolls, renders the server's snake/ladder connections,
and shows initial cell 0 accurately. Both dice games support guarded sandbox play after the
guide, stop mutating when a winner is declared, and require reset after any ambiguous failure.

Circuit Breaker separates manual-clock advances from recovery trials, verifies the backend's
expected `CALL_REJECTED` event, and stops on transport errors rather than counting them as
successful steps. Cooldown reaching zero does not itself change OPEN to HALF_OPEN; that trial
is entered and resolved inside the next backend call. LRU Cache initializes an empty five-slot
LRU sandbox, fills it, refreshes a session, inserts a sixth key, and reads the evicted product.
After the guide, labelled forms support puts, gets, policy/capacity changes, removal, sample
loading, and clearing. The rack uses server ordering and real counters; a miss does not query
a database. Reset clears entries and restores LRU/capacity five, but counters and the backend's
last 50 log entries persist. Manual operations are serialized and stop after ambiguous failures.

Elevator follows a guided F1 → F3 ride, stepping door dwell and travel separately before
taking the idle car offline, requesting a second ride, and restoring it. Its final snapshot
can still contain a moving car: finishing the walkthrough does not complete that ride.
After the guide, its sandbox playground preserves custom floor requests, single-tick
advancement, and per-car maintenance under the same serialized action/error/reset guard.
Traffic Signal explicitly advances the sandbox clock, pauses ordinary cycling for West's
emergency priority, resumes through yellow, and shows both command and observed phase logs.
Car Rental refreshes vehicle and reservation state after every step, validates that its
overlapping requests produce exactly one pending winner and one typed availability conflict,
separates pickup from return, and cancels the winning pending reservation by its returned ID.
Rental payment choices match the backend's UPI, credit/debit card, and wallet methods; the
completed-action checklist is local UI history, not a backend audit log.

### Finding your next module

The homepage combines a guided learning-path entry point with a searchable module library.
Browse categories, combine difficulty and design-pattern filters, or search names, descriptions,
patterns, and route names such as `uber`. Empty results offer a one-click filter reset.
The suggested next module follows the existing learning order and your browser-local review
checklist; it is not a record of your last visit. Review and revisit actions remain independent
of module navigation. Press `/` to focus search, and use arrow keys while a module link is
focused to move between results. Progress import/export and the tour remain under More actions.

Search, filters, sorting, and library-relative scroll position are remembered in the current
browser tab. Recently visited modules (up to five) and introduction visibility are saved locally
across visits. The introduction collapses on your second visit unless you explicitly reopen it.
These preferences are separate from progress exports and do not sync between devices. Storage
restrictions do not prevent browsing. Module tabs scroll horizontally on phones, keep the active
section visible, and support Left/Right, Home, and End keys. The Module library link returns to
your saved browsing context.

| # | Project | Domain | Key Design Patterns & Features |
|---|---------|--------|--------------------------------|
| 1 | [Parking Lot](#1-parking-lot) | Multi-level parking | Singleton, Strategy (pricing/spot), Factory, ReentrantLock |
| 2 | [Zomato](#2-zomato) | Food delivery | State Machine, Strategy + Factory (delivery fees), OTP Handoff |
| 3 | [Uber](#3-uber) | Ride-hailing | State Machine (transition table), Strategy (standard/surge pricing), Per-Driver Lock, Haversine Distance, OTP |
| 4 | [Stack Overflow](#4-stack-overflow) | Q&A platform | Strategy + Factory (reputation), deterministic Question≤Answer≤User lock ordering, Votable interface, State Machine (question status) |
| 5 | [Tic Tac Toe](#5-tic-tac-toe) | 2-player game | Command (move/undo/reset), Exception Hierarchy, Per-Game Lock, Isolated Sim Engine |
| 6 | [Snake & Ladders](#6-snake--ladders) | Multiplayer board game | Dice Strategy, Per-Game Lock, Exact-Count Win Rule, Isolated Sim Engine |
| 7 | [ATM](#7-atm) | Banking ATM | State Machine, Denomination Strategy, ReentrantLock, Lockout |
| 8 | [Splitwise](#8-splitwise) | Expense sharing | Split Strategies (Equal/Percentage/Exact), Graph Debt Simplification |
| 9 | [Elevator](#9-elevator-system) | Elevator control | SCAN Scheduling Strategy, Proximity Scoring, ReentrantLock |
| 10 | [Library Management](#10-library-management) | Book Catalog & Loans | Strategy (fines), Factory (members), Observer (due date), Per-Book ReentrantLock |
| 11 | [Movie Ticket Booking](#11-movie-ticket-booking-bookmyshow) | Cinema seats & shows | Per-Seat ReentrantLock, Hold TTL, Strategy + Factory |
| 12 | [Hotel Management](#12-hotel-management) | Room reservation | State Machine, Strategy, Factory |
| 13 | [Airline Reservation](#13-airline-reservation) | Flight booking & seats | State Machine (holds/bookings), Strategy (pricing/refunds), Per-Seat ReentrantLock |
| 14 | [Coffee Machine](#14-coffee-machine) | Ingredient & brew engine | State Pattern, Factory (Recipes), Decorator (Customizations), Deadlock-Safe Multi-Ingredient Locking |
| 15 | [Digital Wallet](#15-digital-wallet) | Payment & ledger | Command Pattern, Per-Wallet ReentrantLock, Ascending Lock Ordering |
| 16 | [Chess](#16-chess) | 2-Player strategy game | Command, State, Strategy |
| 17 | [Ludo](#17-ludo) | Multiplayer board game | Token-Lifecycle State Machine, Dice Strategy, Exact-Count Home Entry, Per-Game Lock, Isolated Sim Engine |
| 18 | [Inventory Management](#18-inventory-management) | Stock & warehouse | Observer, Strategy + Factory (reorder policies), Per-Product ReentrantLock |
| 19 | [Shopping Cart](#19-online-shopping-system-shopping-cart) | E-commerce & checkout | Command (Undo), Strategy (Payment), Ascending Lock Ordering |
| 20 | [Minesweeper](#20-minesweeper) | Grid mine game | Strategy (mine placement), First-Click-Safe Policy, Recursive Flood-Fill, Per-Game Lock |
| 21 | [Vending Machine](#21-vending-machine) | State-based dispenser | State Pattern (Idle/Selection/Money/Dispensing), Chain of Responsibility Change Hopper |
| 22 | [Logging Framework](#22-logging-framework) | Log sink engine | Chain of Responsibility, Singleton |
| 23 | [Traffic Signal](#23-traffic-signal) | Signal timing engine | State Pattern, Observer |
| 24 | [Task Management System](#24-task-management-system) | Task workflow | State Pattern, Strategy + Factory (board ordering), Per-Task ReentrantLock |
| 25 | [LinkedIn](#25-linkedin) | Professional network | Graph Model, Strategy (ranking), Observer (alerts), Pair Locking |
| 26 | [LRU Cache](#26-lru-cache) | In-memory cache | Strategy (LRU/LFU/FIFO eviction), Doubly Linked List + HashMap, Isolated Sim Engine |
| 27 | [Pub Sub System](#27-pubsub-system-message-broker) | Message broker | Observer, Dedicated Per-Subscriber FIFO Worker Threads |
| 28 | [Car Rental System](#28-car-rental-system) | Vehicle fleet & booking | Overlapping-Interval Per-Vehicle Lock, Strategy + Factory (tiered pricing), State Machine |
| 29 | [Online Auction System](#29-online-auction-system) | Bidding engine | Observer, Strategy + Factory (bid increment), Per-Auction ReentrantLock |
| 30 | [Restaurant Management](#30-restaurant-management) | Order & kitchen workflow | State Machine, Factory |
| 31 | [Social Network](#31-social-network) | Posts & feeds | Observer (feed fan-out), Canonical Pair Locking, Isolated Sim Engine |
| 32 | [Concert Ticket Booking](#32-concert-ticket-booking) | Event seats & reservation | Per-Seat ReentrantLock, Hold TTL, Strategy (refund policy) |
| 33 | [CricInfo](#33-cricinfo) | Live cricket scorecard | Observer Pattern (ball-by-ball fan-out), Live Scorecard Projection, Per-Match Lock |
| 34 | [Course Registration System](#34-course-registration-system) | Student enrollment | Facade, Repository, Per-Section ReentrantLock + FIFO Waitlist, Prerequisite & Schedule-Conflict Checks |
| 35 | [Stock Brokerage Platform](#35-stock-brokerage-platform) | Trading & portfolio | Order Book (Price-Time Priority), Strategy+Factory (Market/Limit), Self-Trade Prevention, Observer Quotes |
| 36 | [Music Streaming Service](#36-music-streaming-service) | Audio catalog & playlists | Strategy (subscription tiers), Factory, Observer, Per-User ReentrantLock |
| 37 | [FooBar Alternately](#37-foobar-alternately) | Multithreading concurrency | Two-Semaphore Strict Alternation, real backend trace replay |
| 38 | [Zero Even Odd](#38-zero-even-odd) | Multithreading concurrency | Three-Semaphore Coordinated Handoff, real backend trace replay |
| 39 | [Fizz Buzz Multithreaded](#39-fizz-buzz-multithreaded) | Multithreading concurrency | ReentrantLock + Condition (4-thread monitor), real backend trace replay |
| 40 | [Building H2O](#40-building-h2o) | Multithreading concurrency | Semaphore-Bounded CyclicBarrier, real backend trace replay |
| 41 | [Thread-Safe TTL Cache](#41-thread-safe-ttl-cache) | Concurrent caching | Scheduled Executor, ConcurrentHashMap |
| 42 | [Concurrent HashMap](#42-concurrent-hashmap) | Concurrent data structure | Striped-Lock Segments (from scratch), real backend trace replay |
| 43 | [Blocking Queue](#43-blocking-queue) | Concurrent queue | Producer-Consumer, ReentrantLock + Condition |
| 44 | [Concurrent Bloom Filter](#44-concurrent-bloom-filter) | Probabilistic structure | BitSet + Kirsch–Mitzenmacher Double Hashing, real backend trace replay |
| 45 | [Multi-threaded Merge Sort](#45-multi-threaded-merge-sort) | Parallel sorting | ForkJoinPool / RecursiveAction, real backend trace replay |
| 46 | [Rate Limiter](#46-rate-limiter) | API request throttling | Strategy (Token Bucket / Sliding Window Counter), Factory, per-client ReentrantLock |
| 47 | [Circuit Breaker](#47-circuit-breaker) | Resilience pattern | State (Closed/Open/Half-Open), Strategy (trip policies), per-service ReentrantLock |
| 48 | [Meeting Scheduler](#48-meeting-scheduler) | Room booking | Facade, Repository, single module-wide lock guarding room- AND attendee-level conflict checks |
| 49 | [Thread Pool](#49-thread-pool) | Custom worker pool | Strategy (rejection policies), Producer-Consumer, from-scratch bounded queue + real worker threads |
| 50 | [Feature Flag](#50-feature-flag) | Feature flag targeting service | Composite (rule tree), Factory (rule builder), atomic volatile swap for race-free concurrent evaluation |
| 51 | [Notification System](#51-notification-system) | Multi-channel notification dispatch | Strategy (channels, retry policy), Factory, idempotent per-key locking, priority-ordered dispatch |
| 52 | [Job Scheduler](#52-job-scheduler) | Cron/interval job scheduler | Strategy (schedule, misfire policy), Factory, priority-queue dispatch, race-free cancel/dispatch guard |
| 53 | [Locker Management](#53-locker-management) | Amazon-style parcel lockers | Strategy (smallest-fit/first-fit allocation), State Machine (locker lifecycle), Factory (pickup codes), per-locker lock race safety |
| 54 | [Payment Gateway](#54-payment-gateway) | Stripe/Razorpay-style charge & refund | Strategy (payment methods), Chain of Responsibility (fraud pipeline), State Machine (payment lifecycle), idempotent double-submit protection |
| 55 | [Web Crawler](#55-web-crawler) | Multi-threaded frontier crawl | Producer-Consumer (frontier queue + worker pool), Strategy (URL filter policy), atomic dedup claim, per-domain politeness lock |
| 56 | [Generic Cache Library](#56-generic-cache-library) | Pluggable Cache<K,V> library | Builder (CacheBuilder), Strategy (eviction policy), Decorator (stats), segment/shard-locked concurrency |
| 57 | [Key-Value Store](#57-key-value-store) | Toy Redis-shaped KV store | Command (in-memory replay), Template Method (read path), per-key atomic compare-and-swap |
| 58 | [Coupon / Promotion Engine](#58-coupon--promotion-engine) | Cart discount application | Strategy (percentage/flat/BOGO discount), Chain of Responsibility (eligibility), race-free redemption limit |
| 59 | [Blackjack / Deck of Cards](#59-blackjack--deck-of-cards) | Real blackjack game loop | Factory (shuffled Shoe), Strategy (dealer house rules), State Machine (round lifecycle), lock-free shared-shoe draw |
| 60 | [Workflow / Approval Engine](#60-workflow--approval-engine) | Multi-step expense approval | Chain of Responsibility (threshold routing), State Machine (instance lifecycle), Strategy (escalation policy), race-free approve-vs-escalate lock |

---

## Architecture

```
lld-with-ui/
├── backend/                     ← Spring Boot app, single JAR (Port 59190)
│   └── src/main/java/com/lld/
│       ├── config/              ← CORS, OpenAPI, and the shared error contract
│       │   ├── DomainException      ← base class for every module's exceptions
│       │   ├── GlobalExceptionHandler ← maps them to real HTTP statuses
│       │   └── ErrorResponse        ← the one error body shape, null-safe
│       │
│       ├── airline/  atm/  auction/  chess/  coffeemachine/  digitalwallet/
│       ├── elevator/  hotel/  inventory/  library/  linkedin/  logging/
│       ├── lrucache/  ludo/  minesweeper/  movieticket/  parkinglot/  pubsub/
│       ├── shoppingcart/  snakeladders/  socialnetwork/  splitwise/
│       ├── stackoverflow/  stockbroker/  taskmanagement/  tictactoe/
│       ├── trafficsignal/  uber/  vendingmachine/  zomato/  ...
│       └── concurrency/         ← 9 primitive sub-packages (blockingqueue, bloomfilter, ...)
│                                   (52 backend module packages -> 60 LLD problems total)
│
│   Each module follows the same layering:
│       controller/ · service/ · model/ · repository/ · exception/
│       + a package per design pattern it actually uses
│         (strategy/ factory/ observer/ state/ command/ decorator/ chain/)
│
├── frontend/                    ← React 19 + Vite SPA (Port 53000)
│   └── src/
│       ├── components/          ← ClassDiagram, DesignDetails, ThemeToggle, ui/
│       ├── data/
│       │   ├── design/          ← one designDetails file per module
│       │   ├── diagrams/        ← one classDiagrams file per module
│       │   ├── designDetails.js ← barrel index
│       │   ├── classDiagrams.js ← barrel index
│       │   └── moduleKeys.js    ← the single module-id → data-key resolver
│       ├── lld/                 ← one folder per LLD: {Name}Page.jsx + api.js
│       └── __tests__/           ← route + design-data coverage guards
│
├── AGENTS.md                    ← Working context and conventions
├── RCA.md                       ← Root Cause Analysis & incident post-mortems
└── README.md
```

---

## Quick Start

```bash
# Terminal 1 — Start Java Spring Boot Backend (Port 59190)
cd backend && mvn spring-boot:run

# Terminal 2 — Start React + Vite Frontend (Port 53000)
cd frontend && npm run dev
```

Open **http://localhost:53000** to access the portfolio dashboard.
(`vite.config.js` pins port 53000; `start.sh` and `docker-compose.yml` both agree.)

**Ports are configurable.** Both default to the IANA dynamic/private range (53000 / 59190) so
they don't collide with common dev-tool ports, but either can be overridden with an env var if
something else already owns them:

```bash
BACKEND_PORT=8081 FRONTEND_PORT=8080 ./start.sh
# or per-terminal:
BACKEND_PORT=8081 mvn -f backend/pom.xml spring-boot:run
BACKEND_PORT=8081 FRONTEND_PORT=8080 npm --prefix frontend run dev
# Docker Compose — only remaps the host-side port, container internals are unchanged:
BACKEND_PORT=8081 FRONTEND_PORT=8080 docker compose up
```

The frontend dev server reads `BACKEND_PORT` to point its `/api` proxy at the right place
automatically; pass a full `VITE_BACKEND_URL` instead if the backend lives on another host.

### ⚡ Interactive Swagger API Documentation
- **Swagger UI Console**: [http://localhost:59190/swagger-ui.html](http://localhost:59190/swagger-ui.html) *(or `/swagger-ui/index.html`)*
- **OpenAPI 3.0 JSON Specification**: [http://localhost:59190/v3/api-docs](http://localhost:59190/v3/api-docs)
- The in-app **⚡ Swagger API** button resolves on whatever origin you are on: the Vite dev
  server and the Docker nginx both proxy `/swagger-ui` and `/v3/api-docs` to the backend.
  Override with `VITE_SWAGGER_URL` if the backend lives elsewhere.

### 🛠️ Incident Log & Root Cause Analysis (RCA)
- All critical issues, port collisions, and concurrency post-mortems are tracked in [RCA.md](file:///c:/Users/Hp/OneDrive/Desktop/lld-with-ui/RCA.md).

---

## Deployment (free tier)

Both halves already ship with a production `Dockerfile` (`backend/Dockerfile`,
`frontend/Dockerfile`) — deploying is wiring, not new code. This project is entirely in-memory
with no database, so there's no persistence layer to provision anywhere.

**Backend → [Render](https://render.com) free Web Service**
1. Push this repo to your own GitHub account (fork or your own remote).
2. On Render: **New → Blueprint**, connect the repo. Render reads `render.yaml` at the repo root
   and creates a free Docker web service from `backend/Dockerfile` automatically.
   *(No Blueprint support on your plan? New → Web Service → same repo → Runtime: Docker →
   Dockerfile path `backend/Dockerfile` → Plan: Free.)*
3. Deploy. Render assigns a public URL like `https://lld-backend-xxxx.onrender.com` — copy it.
   The backend already reads Render's injected `PORT` env var (`application.properties`), so no
   config is needed there.

**Frontend → [Vercel](https://vercel.com) free tier**
1. New Project → import the same repo → set **Root Directory** to `frontend`.
2. Before deploying, edit `frontend/vercel.json` and replace every
   `https://lld-backend.onrender.com` placeholder with the real Render URL from the step above,
   then commit and push.
3. Deploy. Vercel builds with `npm run build` automatically and serves `dist/`.
   `vercel.json`'s rewrites proxy `/api/*` (and Swagger) to the Render backend server-to-server,
   so the frontend's existing same-origin `/api` calls (`utils/api.js`) work unmodified — no
   CORS configuration needed, since the browser only ever talks to the Vercel domain.

**Known free-tier tradeoff**: Render's free plan sleeps after ~15 minutes idle; the first request
after a sleep takes 30–50s to wake the container. Expected and harmless for a portfolio link —
just don't be surprised by a slow first click.

---

## Design Patterns Reference

| Pattern | Module Usage | Rationale |
|---------|--------------|-----------|
| **Singleton** | `IdleSessionState.INSTANCE`, `SessionStates` | Private constructor and shared class-initialized state instance; distinct from Spring's per-container bean scope |
| **Strategy** | `DenominationDispenseStrategy`, `PaymentStrategy`, `SplitStrategy` | Pluggable runtime algorithms |
| **Command** | `AddItemCommand`, `RemoveItemCommand`, `UpdateQuantityCommand` | Encapsulates cart actions for single-step Undo |
| **Observer** | `SignalChangeNotifier`, `SubscriberWorker` | Decoupled event publication & async delivery |
| **State Machine** | `ATMState`, `OrderStatus`, `RideStatus`, `SeatStatus` | Formal lifecycle transitions with state guards |
| **Template Method** | `KvReadTemplate`, `GetOperation`, `PeekOperation` | One final read algorithm with different missing/found hooks; ATM transaction records do not execute it |
| **Concurrency** | `ReentrantLock`, `AtomicInteger`, `ConcurrentHashMap` | Protect workflow invariants; inspect each operation's scope, lock ordering and progress guarantees |

---

## Error Handling Contract

Every module reports failures the same way. A module's base exception extends
`com.lld.config.DomainException`; each concrete exception declares its HTTP status:

```java
@ResponseStatus(HttpStatus.CONFLICT)
public class SeatNotAvailableException extends AirlineException { ... }
```

`GlobalExceptionHandler` (`@RestControllerAdvice`) resolves that status and returns a
consistent body, so the UI always has a reason to show:

```json
{
  "error": "Seat 12A is already occupied or held by another passenger.",
  "code": "SeatNotAvailableException",
  "status": 409,
  "timestamp": "2026-08-20T17:42:03.918Z"
}
```

| Status | Meaning | Examples |
|---|---|---|
| `400 Bad Request` | Invalid input or a rejected state transition | `InvalidCancellationException`, `InvalidReturnException`, `InsufficientFundsException`, `InvalidOrderException` |
| `401 / 403` | Bad credentials / action not permitted | `InvalidCredentialsException`, `UnauthorizedActionException` |
| `404 Not Found` | Unknown identifier | `FlightNotFoundException`, `MemberNotFoundException`, `StockNotFoundException`, `AccountNotFoundException` |
| `409 Conflict` | Lost a race, or a quota/uniqueness rule | `SeatNotAvailableException`, `BookNotAvailableException`, `BorrowLimitExceededException`, `UserAlreadyExistsException` |
| `410 Gone` | A time-boxed hold expired | `HoldExpiredException` |
| `422 Unprocessable` | Understood but not executable | `BookingFailedException`, `OrderExecutionException` |

A domain exception never maps to a 5xx — a rule violation is the caller's problem, and
`DomainExceptionContractTest` fails the build if one does.

---

## Testing

[PR #213](https://github.com/Prem-Duvvapu/lld-with-ui/pull/213) established the
released Airline/Auction baseline after
[PR #212](https://github.com/Prem-Duvvapu/lld-with-ui/pull/212); both passed all
seven PR checks, main CI and frontend/backend deployments. The recovery correction's
full validation additionally passes lint (zero errors, 13 retained warnings), a
zero-finding dependency audit and build budgets (316765-byte entry, 45643-byte
largest other chunk).

```bash
cd backend  && mvn test        # 3978 tests across 388 suites
cd frontend && npx vitest run  # 1707 tests across 142 files
```

Six suites are cross-cutting rather than per-module, and they exist because each one
corresponds to a defect that shipped silently (see [RCA.md](RCA.md)):

| Suite | Guards against |
|---|---|
| `DomainExceptionContractTest` | A new exception silently returning 500 |
| `GlobalExceptionHandlerTest` | A documented status code drifting from the code |
| `ErrorContractIntegrationTest` | The advice not being registered, or swallowing framework routing |
| `ErrorResponseTest` | An error handler throwing on a null message |
| `designDataCoverage.test.js` | A page whose Design Details or Class Diagram tab is empty |
| `routing.test.js` | A home-page card that navigates to a blank screen |

---

## Project Details

### 1. Parking Lot

#### Key Features
- **Multi-Level Spot Tracking**: Manages spots across 3 floors tailored for CAR, BIKE, and TRUCK vehicle types.
- **Two Strategies Behind Two `EnumMap`-Backed Factories**: `NearestSpotStrategy`/`FarthestSpotStrategy` for spot assignment and `HourlyPricingStrategy`/`FlatRatePricingStrategy`/`DynamicPricingStrategy` for fares, each resolved in one lookup — the service never branches on the policy itself.
- **Full Typed Exception Hierarchy**: unknown gates, wrong gate type, unsupported vehicle type, no spot available, unknown ticket, and an already-exited ticket all map to the correct 4xx/409 status.
- **Race-Free Spot Allocation & Exit**: one lock guards the whole search-then-claim spot allocation, and ticket exit is an atomic check-then-pay — proven by concurrency tests with real `CountDownLatch`-synchronized threads, not sleeps.
- **Gate Management**: Controlled Entry (G1, G2) and Exit (G3, G4) gate workflows, with a two-step exit (scan for a price preview, then pay & release).
- **8-Tab Experience**: Entry, Exit, Spots, Tickets, an interactive sandboxed simulation with a telemetry HUD, class diagram, sequence diagram, and design details.

#### API Endpoints
- `GET /api/parking/gates`
- `POST /api/parking/entry`
- `POST /api/parking/exit/scan`
- `POST /api/parking/exit/pay`
- `POST /api/parking/exit`
- `GET /api/parking/floors`
- `GET /api/parking/spots/available`
- `GET /api/parking/tickets/active`
- `POST /api/parking/sim/reset`
- `POST /api/parking/sim/entry`
- `POST /api/parking/sim/scan`
- `POST /api/parking/sim/pay`
- `GET /api/parking/sim/state`
- `GET /api/parking/sim/events`

---

### 2. Zomato

#### Key Features
- **Multi-Entity Domain**: Customer, Restaurant, MenuItem, DeliveryAgent, Order, Payment, and Notification.
- **Guarded Order Lifecycle**: State machine (`PLACED` ➔ `CONFIRMED` ➔ `PREPARING` ➔ `READY_FOR_PICKUP` ➔ `OUT_FOR_DELIVERY` ➔ `DELIVERED` / `CANCELLED`).
- **OTP Verification & Payment Methods**: 4-digit delivery handoff OTP with UPI, Card, Wallet, and COD enum support; payment is modeled directly rather than as interchangeable strategies.
- **Delivery-Fee Strategy + Factory**: `DeliveryFeeStrategyFactory` selects free delivery for orders of at least ₹500, a 2x surge when demand overwhelms available agents, or the standard ₹30 + ₹8/km policy.
- **Interactive 2D Simulation**: Night city map with kitchen smoke particles, animated delivery agent, and live HUD.

#### API Endpoints
- `GET /api/zomato/restaurants`
- `POST /api/zomato/orders`
- `POST /api/zomato/orders/{id}/confirm`
- `POST /api/zomato/orders/{id}/prepare`
- `POST /api/zomato/orders/{id}/ready`
- `POST /api/zomato/orders/{id}/deliver`
- `POST /api/zomato/orders/{id}/cancel`

---

### 3. Uber

#### Key Features
- **Fare Estimation**: Haversine distance and duration calculation across Go, XL, and Premium rides.
- **Pricing Strategy**: `FarePricingStrategy` with standard (₹25 base + distance × per-km rate) and surge (1.8x default, clamped 1.0–5.0) implementations resolved by `FarePricingStrategyFactory`. Per-km rates live on the `VehicleType` enum. The estimate reports which strategy priced it.
- **Ride State Machine**: `RideStatus` declares its legal transitions in one table (`canTransitionTo` / `allowedNext` / `isTerminal`) and `UberService` routes every status change through a single gate. COMPLETED and CANCELLED are terminal; a failed payment is retryable.
- **Race-Free Driver Assignment**: `DriverAssignmentService` claims a driver under a fair per-driver `ReentrantLock`, re-reading availability **inside** the lock. Two riders accepting the same driver can no longer both win.
- **Driver Request Dispatch**: Broadcasts ride requests with explicit Accept/Decline decision options.
- **OTP Handoff**: 4-digit OTP verification before a trip may start.
- **Typed Exceptions**: `UberException` on the shared `DomainException` contract — 404 for unknown ride/driver/rider, 409 for an unavailable driver, 400 for an illegal transition or bad OTP, 422 for a failed payment.

#### API Endpoints
- `GET /api/uber/estimate`
- `POST /api/uber/rides`
- `GET /api/uber/drivers/{driverId}/requests`
- `PUT /api/uber/rides/{id}/accept`
- `PUT /api/uber/rides/{id}/verify-otp`
- `PUT /api/uber/rides/{id}/complete`

---

### 4. Stack Overflow

#### Key Features
- **Q&A Engine**: Question posting (with tag validation), answer submissions, comment threads, keyword/tag/author search.
- **Reputation Strategy + Factory**: `ReputationStrategy` (question upvote +5/downvote -2, answer upvote +10/downvote -2) resolved by `ReputationStrategyFactory` — never an inline switch. The accepted-answer bonus (+15) is a one-time constant applied by `VotingService.acceptAnswer`, not a per-vote strategy; an earlier draft folded it into the strategy interface and it silently re-fired on every subsequent vote, including downvotes (see `RCA.md`).
- **Deterministic locking**: `VotingService` acquires locks in a fixed **Question ≤ Answer ≤ User** tier order for every vote, accept and close, so concurrent votes on the same post can neither deadlock nor lose an update. Votes are idempotent (a repeated vote is a no-op) and vote changes apply only the net delta.
- **Votable interface**: `Question` and `Answer` both implement it so the vote/reputation math is written once, generically.
- **Question status state machine**: OPEN → ANSWERED (on accept) → CLOSED (author-only); CLOSED rejects new answers and a second close.
- **Isolated simulation sandbox**: `/api/stackoverflow/sim/*` runs an 8-step scripted walkthrough — including a 5-voter concurrent race — against a separate repository so it never touches live data.

#### API Endpoints
- `GET /api/stackoverflow/questions`
- `GET /api/stackoverflow/questions/{id}`
- `POST /api/stackoverflow/questions`
- `POST /api/stackoverflow/questions/{id}/answers`
- `POST /api/stackoverflow/questions/{id}/vote`
- `POST /api/stackoverflow/questions/{id}/accept`
- `POST /api/stackoverflow/questions/{id}/close`
- `POST /api/stackoverflow/answers/{id}/vote`
- `POST /api/stackoverflow/comments`
- `GET /api/stackoverflow/users`, `GET /api/stackoverflow/tags`
- `POST /api/stackoverflow/sim/reset`, `GET /api/stackoverflow/sim/state`, `POST /api/stackoverflow/sim/{ask,answer,vote,accept,close,race}`, `GET /api/stackoverflow/sim/events`

---

### 5. Tic Tac Toe

#### Key Features
- **2-Player Human vs Human**: a 3x3 board with turn-based X/O play — no AI opponent exists in this codebase.
- **Exact Win-Line Detection**: an O(N) row/column/diagonal scan returns the precise `[startRow, startCol, endRow, endCol]` winning line for the frontend to highlight, checked from an empty board opening through mid-game fork positions.
- **Typed Exception Contract**: `GameNotFoundException` (404), `InvalidMoveException` (400), `CellOccupiedException` (422), `NotYourTurnException` (409), `GameOverException` (409) — replacing an earlier ad hoc `IllegalArgumentException`/`IllegalStateException` + manual controller `try/catch`.
- **Command Pattern with Undo**: `PlaceMoveCommand` owns validation, execution, and exact LIFO reversal; `UndoMoveCommand` invokes that reversal and `ResetGameCommand` clears the match. The same commands drive live and simulation endpoints.
- **Per-Game Locking + Isolated Simulation Sandbox**: a `ReentrantLock` per game id, and `/api/tictactoe/sim/*` backed by a second in-memory repository so the demo tab can never corrupt a real match.

#### API Endpoints
- `POST /api/tictactoe/games`
- `GET /api/tictactoe/games/{id}`
- `POST /api/tictactoe/games/{id}/move`
- `POST /api/tictactoe/games/{id}/undo`
- `POST /api/tictactoe/games/{id}/reset`
- `POST /api/tictactoe/sim/reset`, `GET /api/tictactoe/sim/game`, `GET /api/tictactoe/sim/log`, `POST /api/tictactoe/sim/move`, `POST /api/tictactoe/sim/undo`

---

### 6. Snake & Ladders

#### Key Features
- **Multiplayer Board**: 100-cell board supporting 2-4 players (validated — 5+ players previously crashed with an unhandled 500; see RCA-014), 6 snakes and 11 ladders, turn order cycling correctly for every player count.
- **Dice as a Strategy**: `DiceRoller` — `RandomDiceRoller` in production, `FixedDiceRoller` replaying a pinned sequence in tests, the only way exact-landing/snake/ladder resolution can be asserted deterministically.
- **Exact-Count Win Rule**: landing exactly on cell 100 wins; overshooting forfeits the roll and the player stays in place.
- **Typed Exception Contract**: `GameNotFoundException` (404), `InvalidPlayerCountException` (400), `GameAlreadyFinishedException` (409).
- **Per-Game Locking + Isolated Simulation Sandbox**: a `ReentrantLock` per game id (the module previously had no locking at all around dice rolls), and `/api/snakeladders/sim/*` backed by a second in-memory repository.

#### API Endpoints
- `POST /api/snakeladders/games`
- `GET /api/snakeladders/games/{id}`
- `POST /api/snakeladders/games/{id}/roll`
- `POST /api/snakeladders/sim/reset`, `GET /api/snakeladders/sim/game`, `GET /api/snakeladders/sim/log`, `POST /api/snakeladders/sim/roll`

---

### 7. ATM

#### Key Features
- **State Pattern Session Machine**: one `SessionState` class per `ATMState` (`IdleSessionState` ➔ `CardInsertedSessionState` ➔ `AuthenticatedSessionState` ➔ `TransactionInProgressSessionState` ➔ `DispensingSessionState` ➔ `SessionEndedSessionState` / `CardBlockedSessionState`), each declaring its own legal-next-states set, enforced by `AtmService#transitionTo` — the single place `currentState` is ever assigned.
- **Denomination Dispensing Strategy + Factory**: `DenominationDispenseStrategyFactory` resolves `MINIMIZE_NOTES` (`GreedyDenominationDispenseStrategy`) or `CONSERVE_LARGE_NOTES` (`ConserveLargeNotesDispenseStrategy`) via an `EnumMap` — `CashDispenser` never branches on the mode itself.
- **Terminal and cash coordination**: live commands hold terminal → account → cassette locks through admission and settlement. Ejection waits for admitted dispensing; authentication checks the inserted card. Real-thread tests cover same-account/cassette races and ejection during a paused dispense.
- **Compensating Refund Transaction**: automatically credits account balance back if cash dispenser note combination fails after debiting.
- **Card Security Lockout**: tracks failed PIN attempts and blocks card (`CARD_BLOCKED`) after 3 consecutive failures.
- **Owned request recovery**: browser sessions carry an owner, boot and revision; a bounded in-memory journal retains original request outcomes. Reads never replay money, original-key retries are explicit, and cached unexpected failures stay uncertain. Inactive sessions expire after ten minutes. This does not provide production identity verification or durable hardware settlement.
- **Isolated Simulation Sandbox**: `/api/atm/sim/*` runs real money/dispensing behavior against a second repository/cassette pair. Sandbox phases are updated under its own monitor, separate from the live session-state table.

#### API Endpoints
- `GET /api/atm/terminal/state`
- `POST /api/atm/terminal/commands`
- `GET /api/atm/terminal/requests/{requestId}`

The live UI sends `X-ATM-Session`; commands also carry an `Idempotency-Key`,
boot identifier and expected revision. Token and financial recovery metadata live
in tab storage, never the entered PIN. Another owner sees BUSY and cannot eject
the current card. The following legacy routes work only on an unowned terminal;
coordinated clients use the three routes above.

- `POST /api/atm/insert-card`
- `POST /api/atm/authenticate`
- `GET /api/atm/{accountNumber}/balance`
- `POST /api/atm/{accountNumber}/withdraw`
- `POST /api/atm/{accountNumber}/deposit`
- `POST /api/atm/eject`
- `GET /api/atm/{accountNumber}/transactions`
- `GET /api/atm/dispenser`
- `POST /api/atm/sim/reset`
- `POST /api/atm/sim/insert-card`
- `POST /api/atm/sim/authenticate`
- `POST /api/atm/sim/withdraw`
- `POST /api/atm/sim/eject`
- `GET /api/atm/sim/events`
- `GET /api/atm/sim/snapshots`

---

### 8. Splitwise

#### Key Features
- **Expense Split Strategies**: Strategy Pattern resolving `SplitType` (`EQUAL`, `PERCENTAGE`, `EXACT`) via `SplitStrategyFactory` to calculate participant shares and remainder handling.
- **Min-Cash-Flow Debt Simplification**: Greedy graph algorithm optimizing $O(N^2)$ pairwise debts down to at most $N-1$ settlement transactions in $O(N \log N)$ time.
- **1-Click Settlement & Ledger Tracking**: Pairwise net balance computation with 1-click debt settlement in Balance Dashboard and custom settlement forms in Expense Manager.
- **Type-Safe Audit Event Feed**: `ExpenseEventType` enum (`USER_CREATED`, `GROUP_CREATED`, `MEMBER_ADDED`, `EXPENSE_ADDED`, `SETTLEMENT`) logging chronological activity with Indian Standard Time (`Asia/Kolkata`) timestamps and balance snapshots.
- **Thread Safety**: Service-level `ReentrantLock` ensuring atomic multi-user ledger updates and `ConcurrentHashMap` repository.
- **Lombok Domain Models**: Clean `@Data`, `@Builder`, `@NoArgsConstructor`, `@AllArgsConstructor` entity models.

#### API Endpoints
- `POST /api/splitwise/users`
- `GET /api/splitwise/users`
- `GET /api/splitwise/users/{id}`
- `POST /api/splitwise/groups`
- `GET /api/splitwise/groups`
- `GET /api/splitwise/groups/{id}`
- `PUT /api/splitwise/groups/{groupId}/members/{userId}`
- `POST /api/splitwise/expenses`
- `GET /api/splitwise/groups/{groupId}/expenses`
- `GET /api/splitwise/users/{userId}/balances`
- `POST /api/splitwise/settle`
- `GET /api/splitwise/users/{userId}/transactions`
- `GET /api/splitwise/groups/{groupId}/simplified-debts`
- `GET /api/splitwise/events`
- `POST /api/splitwise/sim/reset`
- `POST /api/splitwise/sim/users`
- `POST /api/splitwise/sim/groups`
- `POST /api/splitwise/sim/expenses`
- `POST /api/splitwise/sim/settle`
- `GET /api/splitwise/sim/balances`
- `GET /api/splitwise/sim/events`
- `GET /api/splitwise/sim/groups/{groupId}/simplified-debts`

---

### 9. Elevator System

#### Key Features
- **Two Dispatch Strategies Behind a Factory**: LOOK/SCAN (distance + direction proximity penalty scoring, 3-tier tie-breaking) and a raw Nearest-Car baseline, resolved by an `EnumMap`-backed `ElevatorDispatchStrategyFactory` and switchable at runtime.
- **Guarded State Machine**: A declared legal-transition table (one singleton class per `ElevatorState` — `IDLE`, `MOVING_UP`, `MOVING_DOWN`, `DOOR_OPEN`, `MAINTENANCE`) enforced on every state change via `Elevator#transitionTo`, rejecting an illegal jump with a typed 409 instead of silently overwriting the field.
- **Full Typed Exception Hierarchy**: out-of-range floors, unknown elevators, illegal state transitions and maintenance-unavailable calls all map to the correct 4xx/409 status.
- **Real Observer Wiring**: state-change/door/floor-reached telemetry fanned out to a logging observer and a bounded in-memory event ring buffer.
- **5-Tab Visualizer**: live building with animated sliding doors driven by real backend state (no client-side guessing), floor call buttons, a dispatch-policy selector, and an 8-step interactive simulation against an isolated sandbox.

#### API Endpoints
- `GET /api/elevator/elevators`
- `POST /api/elevator/request`
- `POST /api/elevator/destination`
- `POST /api/elevator/maintenance`
- `POST /api/elevator/tick`
- `GET /api/elevator/policy`
- `POST /api/elevator/policy`
- `POST /api/elevator/sim/reset`
- `POST /api/elevator/sim/request`
- `POST /api/elevator/sim/step`
- `POST /api/elevator/sim/maintenance`
- `GET /api/elevator/sim/events`
- `GET /api/elevator/sim/snapshots`

---

### 10. Library Management

#### Key Features
- **Multi-Copy Catalog Management**: Aggregates titles, ISBNs, and physical `BookCopy` assets with barcode tracking and rack locations.
- **Factory Pattern for Typed Members**: `MemberFactory` creates `STUDENT` (3 books / 14 days), `FACULTY` (10 books / 30 days), and `GENERAL` (5 books / 21 days) members with distinct `LoanPolicy` constraints.
- **Fine-Grained Concurrency**: Per-book `ReentrantLock` preventing last-copy race conditions, and per-member mutexes guarding quota oversubscription.
- **Strategy & Observer Patterns**: `FineStrategy` (`StandardFineStrategy`) calculating daily overdue fees, and `DueDateNotifier` dispatching automated reminder/overdue alerts via background sweeps.
- **Explicit Loan State Machine**: `ACTIVE` ➔ `RETURNED` / `OVERDUE` with idempotent return validation.

#### API Endpoints
- `GET /api/library/books`
- `GET /api/library/books/search?query=`
- `POST /api/library/books`
- `POST /api/library/books/{isbn}/copies`
- `GET /api/library/members`
- `POST /api/library/members`
- `POST /api/library/borrow`
- `POST /api/library/return/{loanId}`
- `POST /api/library/members/{memberId}/pay-fine`
- `GET /api/library/members/{memberId}/loans/active`
- `GET /api/library/members/{memberId}/notifications`
- `POST /api/library/sim/reset`
- `POST /api/library/sim/borrow`
- `POST /api/library/sim/return/{loanId}`
- `POST /api/library/sim/sweep`

---

### 11. Movie Ticket Booking (BookMyShow)

#### Key Features
- **Per-Seat Lock Granularity**: `ReentrantLock` per seat (`showId:seatId`) preventing global serialization.
- **Seat-Hold Lifecycle & TTL**: `AVAILABLE` ➔ `HELD` (5-minute TTL) ➔ `BOOKED` with automated background cleanup.
- **Deadlock Prevention**: Ascending seat ID lock acquisition ordering.
- **Strategy + Factory Patterns**: `PricingStrategyFactory` selects base or surge pricing by show time; `SeatFactory` creates the seeded seat maps. The former empty `SeatMapNotifier` was removed because it had no registered production observer.

#### API Endpoints
- `GET /api/movie-ticket/movies`
- `GET /api/movie-ticket/shows/{id}/seats`
- `POST /api/movie-ticket/shows/{id}/hold`
- `POST /api/movie-ticket/book`
- `POST /api/movie-ticket/cancel`

---

### 12. Hotel Management

#### Key Features
- **Per-Room Overlap-Aware Locking**: `RoomBookingService` holds a per-room `ReentrantLock` and answers "is this room free" from `Booking#overlaps()` against the room's active reservations — never a room-wide status flag (`RoomStatus` only distinguishes `AVAILABLE`/`MAINTENANCE`).
- **Tariff Strategy**: `TariffStrategyFactory` resolves `WeekendTariffStrategy` (1.25× surcharge on any Friday/Saturday night touched) vs. `StandardTariffStrategy` purely from the requested date range.
- **Cancellation Refund Strategy**: `CancellationRefundStrategyFactory` resolves `FullRefundStrategy` (3+ days notice), `PartialRefundStrategy` (50%, under 3 days), or `NoRefundStrategy` (on/after check-in, or a no-show) purely from days-until-check-in.
- **Reservation State Machine**: `PENDING → CONFIRMED → CHECKED_IN → CHECKED_OUT`, with `CANCELLED`/`NO_SHOW` reachable per their own declared transition table.
- **Isolated Simulation Sandbox**: a second `HotelRepository`/`RoomBookingService` pair backs an 8-step guided walkthrough, including a `simRace` endpoint that fires N guests at the same room/dates via a `CountDownLatch`-released `ExecutorService` to prove the per-room lock lets exactly one win.

#### API Endpoints
- `GET /api/hotel/hotels`
- `GET /api/hotel/hotels/{id}`
- `GET /api/hotel/hotels/{hotelId}/rooms`
- `GET /api/hotel/hotels/{hotelId}/rooms/available`
- `POST /api/hotel/bookings`
- `POST /api/hotel/bookings/{id}/check-in`
- `POST /api/hotel/bookings/{id}/check-out`
- `POST /api/hotel/bookings/{id}/cancel`
- `GET /api/hotel/bookings/{id}`
- `GET /api/hotel/bookings/active`
- `POST /api/hotel/sim/reset`
- `GET /api/hotel/sim/state`
- `GET /api/hotel/sim/events`
- `POST /api/hotel/sim/book`
- `POST /api/hotel/sim/bookings/{id}/check-in`
- `POST /api/hotel/sim/bookings/{id}/check-out`
- `POST /api/hotel/sim/bookings/{id}/cancel`
- `POST /api/hotel/sim/race`

---

### 13. Airline Reservation

Recent releases add validated booking requests, safe repeated sandbox cancellation
and cabins ordered by row and seat. Recovery now reads the original passenger and booking flight
even after switching views, blocks overlapping commands while refreshing and
replaces the old error message after successful state reads.
The module's full review remains open.

#### Key Features
- **Multi-Passenger Flight Booking**: Seat confirmation checks the requested holds under ordered seat locks, then the service calculates the fare, records a simulated payment and saves the booking. These steps are not one cross-resource transaction.
- **Deadlock-Free Multi-Seat Locking**: Per-seat `ReentrantLock` keyed `flightId:seatNumber`, always acquired in ascending seat-number order (an explicit lock-ordering comment documents why) to eliminate circular-wait deadlocks — proven with real threads and latches in `AirlineConcurrencyTest`.
- **Seat Hold State Machine & TTL**: `AVAILABLE` ➔ `HELD` (5-minute TTL) ➔ `BOOKED` with automated background cleanup of stale holds. `confirmSeats` rejects an already-`BOOKED` seat without mutating it (RCA-024) — overbooking is refused at both the hold and the confirm step.
- **Strategy + Factory for Pricing**: `PricingStrategyFactory` resolves a `PricingModel` (`STANDARD` flat per-class fare, `DEMAND_SURGE` dynamic pricing that scales up inside the 14-day/3-day departure windows) to the `PricingStrategy` that prices every seat at flight-creation time.
- **Strategy + Factory for Refunds**: `RefundPolicyFactory` resolves each booking's `FareType` (`FLEXIBLE` ➔ tiered refund: 100% ≥24h, 50% 24h–2h, 0% <2h; `BASIC` ➔ always non-refundable) independently per cancellation.
- **Simulated Payments**: `PaymentProcessor` keeps an in-memory result cache for caller-supplied keys. Its check-then-store is not atomic, and it does not provide whole-booking or external-provider exactly-once recovery. An uncertain browser response requires state inspection before a deliberate new action.

#### API Endpoints
- `GET /api/airline/flights`
- `GET /api/airline/flights/search`
- `GET /api/airline/flights/{flightId}`
- `GET /api/airline/flights/{flightId}/seats`
- `POST /api/airline/flights/{flightId}/hold`
- `POST /api/airline/bookings`
- `POST /api/airline/bookings/{bookingId}/cancel`
- `GET /api/airline/bookings/{bookingId}`
- `GET /api/airline/users/{userId}/bookings`
- `POST /api/airline/sim/reset`
- `POST /api/airline/sim/hold`
- `POST /api/airline/sim/book`
- `POST /api/airline/sim/cancel`
- `POST /api/airline/sim/expire`
- `GET /api/airline/sim/snapshots`
- `GET /api/airline/sim/events`

---

### 14. Coffee Machine

#### Key Features
- **Decorator Pattern for Drink Customization**: Dynamically wrap base coffees with chained add-ons (`ExtraShotDecorator`, `ExtraMilkDecorator`, `WhippedCreamDecorator`, `CaramelSyrupDecorator`, `OatMilkDecorator`), computing cumulative prices and unwrapping aggregated multi-ingredient requirements.
- **Factory Pattern for Recipe Creation**: `CoffeeFactory` encapsulates recipe lookups (`Espresso`, `Latte`, `Cappuccino`, `Americano`, `Mocha`) and supports runtime registration of new handcrafted coffee formulas.
- **State Pattern Machine Lifecycle**: Hardware FSM transitions (`IDLE` ➔ `SELECTING` ➔ `PAYMENT_PENDING` ➔ `BREWING` ➔ `DISPENSED` ➔ `IDLE`), guarding operations against invalid invocations.
- **Deadlock-Free Multi-Ingredient Locking**: Orders requiring multiple hoppers acquire fine-grained per-ingredient `ReentrantLock`s in strict ascending enum order, eliminating circular wait under concurrent overlapping demands.
- **Telemetry & Low-Stock Alerts**: Continuous monitoring across 7 hoppers with low-stock warnings and isolated `/sim/*` educational test runner.

#### API Endpoints
- `GET /api/coffeemachine/menu`
- `GET /api/coffeemachine/status`
- `GET /api/coffeemachine/inventory`
- `GET /api/coffeemachine/orders`
- `POST /api/coffeemachine/order`
- `POST /api/coffeemachine/customize`
- `POST /api/coffeemachine/payment`
- `POST /api/coffeemachine/brew`
- `POST /api/coffeemachine/collect`
- `POST /api/coffeemachine/cancel`
- `POST /api/coffeemachine/refill`
- `POST /api/coffeemachine/sim/reset`
- `POST /api/coffeemachine/sim/select`
- `POST /api/coffeemachine/sim/customize`
- `POST /api/coffeemachine/sim/payment`
- `POST /api/coffeemachine/sim/brew`
- `POST /api/coffeemachine/sim/collect`
- `POST /api/coffeemachine/sim/cancel`
- `POST /api/coffeemachine/sim/refill`
- `POST /api/coffeemachine/sim/race`
- `GET /api/coffeemachine/sim/events`
- `GET /api/coffeemachine/sim/snapshot`

---

### 18. Inventory Management

#### Key Features
- **Observer Pattern**: `StockAlertNotifier` (Subject) fans every `StockAlert` out to independent observers — `InAppStockAlertObserver` (the queryable feed behind `GET /alerts`) and `LoggingStockAlertObserver` — neither aware the other exists.
- **Strategy + Factory (Reorder Policies)**: `ReorderStrategyFactory` resolves `MIN_RESTOCK` (exact shortfall to reorder level), `EOQ` (classic Harris economic-order-quantity lot size), or `URGENT_BUFFER` (5× reorder level on a stock-out, 3× otherwise) via an `EnumMap` — `InventoryService` never branches on the policy itself.
- **Per-Product ReentrantLock with Crossing Detection**: `updateStock`/`reorder` take a fair per-product lock (`computeIfAbsent`, same idiom as `DriverAssignmentService`) around the stock arithmetic AND the low-stock/out-of-stock/restocked crossing check, so two concurrent sales of the last unit can never both succeed and a crossing alert fires exactly once, not on every subsequent mutation while already in that state.
- **Shared Live/Sim Mutation Path**: `updateStock`, `transferStock`, `simSell`, `simRestock`, `simTransfer` and `simRace` all funnel through one private `doUpdateStock()`, so validation, arithmetic and alerting can never drift between the live and sandboxed paths.
- **Isolated Simulation Sandbox with a Live Race**: `/api/inventory/sim/*` runs against a second repository/notifier pair; `simRace` fires N concurrent single-unit purchases at one product via a `CountDownLatch` and returns exactly how many succeeded, how many were rejected, and the final stock.

#### API Endpoints
- `GET /api/inventory/products`
- `POST /api/inventory/products`
- `POST /api/inventory/products/{id}/stock`
- `GET /api/inventory/products/low-stock`
- `POST /api/inventory/products/{id}/reorder`
- `POST /api/inventory/products/{id}/transfer`
- `GET /api/inventory/products/{id}/movements`
- `GET /api/inventory/suppliers`
- `GET /api/inventory/alerts`
- `GET /api/inventory/events`
- `POST /api/inventory/sim/reset`
- `GET /api/inventory/sim/state`
- `POST /api/inventory/sim/sell`
- `POST /api/inventory/sim/restock`
- `POST /api/inventory/sim/transfer`
- `POST /api/inventory/sim/reorder`
- `POST /api/inventory/sim/race`
- `GET /api/inventory/sim/alerts`
- `GET /api/inventory/sim/events`

---

### 19. Online Shopping System (Shopping Cart)

#### Key Features
- **Command Pattern with Undo**: Cart commands (`AddItemCommand`, `RemoveItemCommand`, `UpdateQuantityCommand`) with single-step atomic Undo — `UpdateQuantityCommand` snapshots the full previous `CartItem` (not just its quantity) so undo correctly restores the item even if the update had dropped its quantity to 0.
- **Multi-Strategy Payment**: Process checkout via UPI, Credit Card, Debit Card, or Wallet strategies, resolved by `ShoppingCartPaymentProcessor`; an unsupported/unregistered method throws `PaymentFailedException`.
- **Deadlock-Free Checkout**: `placeOrder()` sorts every product touched by an order by id ascending and locks them in that order — never cart-insertion order — so two carts sharing products in opposite orders can never deadlock each other. Proven under real concurrent threads across 50 repeated rounds.
- **Atomic Stock Protection**: CAS check-and-decrement (`AtomicInteger`) preventing negative stock under high-concurrency race conditions, backed by a per-product `ReentrantLock` during checkout.
- **Idempotent Checkout**: a client-supplied idempotency key makes a retried `placeOrder()` call return the identical cached `Order` with no second stock decrement or payment charge — proven under concurrent retries, not just sequential ones.
- **Typed Exception Hierarchy**: `ShoppingCartException` (abstract) with `ProductNotFoundException` (404), `CartEmptyException`/`InvalidOrderStateException` (400), `InsufficientStockException` (409), `PaymentFailedException` (422).
- **Guarded Order Lifecycle**: `OrderStatus.canAdvanceTo`/`isTerminal` (same idiom as Uber's `RideStatus`) enforce forward-only progress — skipping an intermediate status is fine, a backward move or anything out of a terminal status is rejected with `InvalidOrderStateException`.
- **Isolated Simulation**: an 8-step interactive walkthrough against a completely separate `/sim/*` sandbox — two shoppers contend for low stock, a multi-product checkout visualizes lock-acquisition order vs. cart-insertion order, and a guarded cancel-after-ship rejection.

#### API Endpoints
- `GET /api/shoppingcart/products`
- `GET /api/shoppingcart/cart/{userId}`
- `POST /api/shoppingcart/cart/{userId}/add`
- `POST /api/shoppingcart/cart/{userId}/update`
- `POST /api/shoppingcart/cart/{userId}/undo`
- `POST /api/shoppingcart/checkout`
- `POST /api/shoppingcart/orders/{id}/status`
- `POST /api/shoppingcart/orders/{id}/cancel`
- `POST /api/shoppingcart/sim/reset`
- `POST /api/shoppingcart/sim/add-to-cart`
- `POST /api/shoppingcart/sim/place-order`
- `POST /api/shoppingcart/sim/update-status`

---

### 21. Vending Machine

#### Key Features
- **State Pattern Lifecycle Management**: Encapsulates behavior into discrete state implementations (`IdleState`, `HasSelectionState`, `HasMoneyState`, `DispensingState`) preventing invalid hardware actions at the type level.
- **Chain of Responsibility (CoR) for Change Dispensing**: `ChangeDispenserChain` coordinates descending denomination handlers (`₹500` → `₹100` → `₹50` → `₹20` → `₹10` → `₹5` → `₹2` → `₹1`) with coin/note hopper availability bounds.
- **Dual-Path Operation**: Supports selecting product first then paying, or depositing cash first then choosing an item.
- **Atomic Coil Motor Dispense & Concurrency Protection**: `ReentrantLock` guarantees thread-safe inventory decrements and hopper change deduction.
- **Edge Case Exception Safety**: `OutOfStockException` (409), `InsufficientPaymentException` (402), `InsufficientChangeException` (409), `ProductNotFoundException` (404), and `InvalidStateException` (400) with automatic refund on failure.
- **Interactive 5-Tab React UI**: Hardware Console with 3x4 Matrix Showcase, Alphanumeric Keypad, Bill/Coin Acceptor, Admin Restock Drawer, 8-Step 2D Simulation Sandbox, Class Diagram, and Design Details.

#### API Endpoints
- `GET /api/vendingmachine/slots`
- `GET /api/vendingmachine/products`
- `GET /api/vendingmachine/status`
- `GET /api/vendingmachine/change-inventory`
- `GET /api/vendingmachine/transactions`
- `POST /api/vendingmachine/select`
- `POST /api/vendingmachine/insert-money`
- `POST /api/vendingmachine/dispense`
- `POST /api/vendingmachine/cancel`
- `POST /api/vendingmachine/restock`
- `POST /api/vendingmachine/refill-change`
- `POST /api/vendingmachine/sim/reset`
- `POST /api/vendingmachine/sim/select`
- `POST /api/vendingmachine/sim/insert-money`
- `POST /api/vendingmachine/sim/dispense`
- `POST /api/vendingmachine/sim/cancel`
- `POST /api/vendingmachine/sim/restock`
- `GET /api/vendingmachine/sim/events`
- `GET /api/vendingmachine/sim/snapshot`

---

### 22. Logging Framework

#### Key Features
- **Chain of Responsibility**: a `LogHandler` pipeline (`Trace → Debug → Info → Warn → Error → Fatal`) assembled via `LogHandlerChainBuilder`.
- **Strategy Formatters**: `LogFormatter` interface with `SimpleTextFormatter`, `JsonFormatter`, and `PatternFormatter` (token interpolation), resolved via `LogFormatterFactory`.
- **Observer + Strategy Appenders**: `LogAppender` contract with `ConsoleAppender`, `FileAppender` (simulated file rotation and byte limits), `DatabaseAppender` (SQL inserts), and `ElasticsearchAppender` (JSON document PUTs).
- **Async Dispatch**: `AsyncLogDispatcher` backed by a bounded `ArrayBlockingQueue` and a dedicated background worker thread, with dropped-log telemetry when the queue is full.
- **Hierarchical Loggers**: `Logger` supports parent-child level inheritance and MDC context tags (e.g. `traceId`/`userId`), managed by a `LogManager` registry.

#### API Endpoints
- `POST /api/logging/configure`
- `POST /api/logging/logger-level`
- `POST /api/logging/formatter`
- `POST /api/logging/appender/toggle`
- `POST /api/logging/async`
- `POST /api/logging/log`
- `GET /api/logging/logs`
- `GET /api/logging/config`
- `GET /api/logging/appenders/{type}/logs`
- `POST /api/logging/burst`
- `POST /api/logging/clear`
- `POST /api/logging/sim/reset`
- `POST /api/logging/sim/log`
- `GET /api/logging/sim/logs`
- `GET /api/logging/sim/telemetry`
- `GET /api/logging/sim/appenders/{type}/logs`

---

### 23. Traffic Signal

#### Key Features
- **State Pattern**: one class per phase (`RedState`/`YellowState`/`GreenState`) drives each `TrafficLight`'s automatic cycling (`RED 10s → GREEN 8s → YELLOW 3s → RED`), rejecting a manual transition that isn't that light's one legal next phase.
- **Deterministic Ticking**: real-time cycling is abstracted behind a `SignalTicker` interface — `ScheduledExecutorSignalTicker` in production, `ManualSignalTicker` in tests, so phase timing is testable without sleeping.
- **Observer Notifications**: `SignalChangeNotifier` fans every transition (automatic, manual, or emergency) out to `InAppSignalObserver` and `LoggingSignalObserver`.
- **Emergency Override**: forces exactly one light to `GREEN` and every other to `RED` immediately, freezing normal cycling until `resumeNormalOperation()` is called explicitly; a second override while one is active is rejected, not queued.
- **Multi-Intersection Support**: `TrafficRepository` stores any number of independently-ticking `Intersection` instances.

#### API Endpoints
- `GET /api/traffic/intersections`
- `GET /api/traffic/intersections/{id}`
- `GET /api/traffic/status`
- `POST /api/traffic/intersections/{id}/emergency`
- `POST /api/traffic/intersections/{id}/resume`
- `PUT /api/traffic/intersections/{id}/lights/{lightId}`
- `POST /api/traffic/transition`
- `POST /api/traffic/emergency`
- `POST /api/traffic/sim/reset`
- `POST /api/traffic/sim/tick`
- `POST /api/traffic/sim/emergency`
- `POST /api/traffic/sim/resume`
- `POST /api/traffic/sim/manual-transition`
- `GET /api/traffic/sim/events`
- `GET /api/traffic/sim/snapshot`

---

### 24. Task Management System

#### Key Features
- **State Pattern**: `com.lld.taskmanagement.state` — one singleton class per `TaskStatus` (`TodoState`, `InProgressState`, `ReviewState`, `BlockedState`, `DoneState`, `CancelledState`), each declaring the exact `Set<TaskStatus>` it may legally move to next. `Task#transitionTo()` is the one enforcement point; an illegal jump (e.g. `TODO` straight to `DONE`) throws `IllegalTaskTransitionException` (409) instead of being silently applied.
- **Strategy + Factory (Board Ordering)**: `TaskOrderingStrategyFactory` resolves `FIFO_PRIORITY` (priority weight, ties by creation order), `DUE_DATE_FIRST` (earliest deadline first), or `WEIGHTED_SCORE` (priority weight plus a deterministic urgency bonus) via an `EnumMap` — `TaskService` never branches on the policy itself.
- **Per-Task ReentrantLock guarding two real races**: a fair per-task lock re-validates the transition (or the claim-if-unassigned check) against the CURRENT state inside the lock, so two actors racing to move the same task to two different terminal statuses — or racing to claim the same unassigned task — can never both win.
- **Isolated Simulation Sandbox with Two Live Races**: `/api/tasks/sim/*` runs against a second repository seeded with tasks walked through the real state machine; `simClaimRace` and `simTransitionRace` fire concurrent callers via a `CountDownLatch` and return exactly who won and who was rejected.

#### API Endpoints
- `GET /api/tasks/boards`
- `POST /api/tasks/boards`
- `GET /api/tasks/boards/{boardId}`
- `GET /api/tasks/boards/{boardId}/tasks`
- `GET /api/tasks/boards/{boardId}/ordered`
- `POST /api/tasks/boards/{boardId}/tasks`
- `GET /api/tasks/{id}`
- `PUT /api/tasks/{id}/status`
- `PUT /api/tasks/{id}/priority`
- `PUT /api/tasks/{id}/assignee`
- `POST /api/tasks/{id}/claim`
- `DELETE /api/tasks/{id}`
- `POST /api/tasks/sim/reset`
- `GET /api/tasks/sim/state`
- `POST /api/tasks/sim/move`
- `POST /api/tasks/sim/claim`
- `POST /api/tasks/sim/order`
- `POST /api/tasks/sim/claim-race`
- `POST /api/tasks/sim/transition-race`
- `GET /api/tasks/sim/events`

---

### 25. LinkedIn

#### Key Features
- **Professional Graph & Canonical Pair Locking**: User profiles, connection requests (`PENDING`, `ACCEPTED`, `REJECTED`), and deadlock-free pair locking (`min(u1, u2) + "#" + max(u1, u2)`).
- **Strategy Pattern for Weighted Ranking**: `UserSearchRankingStrategy` (4-factor scoring: name, headline, skill overlap, network degree) and `JobSearchRankingStrategy` (title, skills, location, recency).
- **Observer Pattern for Event Dispatching**: `NotificationObserver` pipeline broadcasting in-app alerts and log records for connection requests, direct messages, and job applications.
- **Direct Messaging Guards**: Enforces 1st-degree `ACCEPTED` connection status prior to message delivery.
- **Interactive 6-Tab React UI**: My Profile & Network, Jobs & Applications, Messaging & Inboxes, 2D Sandbox Simulation, Class Diagram, and Design Details.

#### API Endpoints
- `GET /api/linkedin/users`
- `GET /api/linkedin/users/{id}/profile`
- `POST /api/linkedin/users/{id}/profile`
- `POST /api/linkedin/connections/request`
- `POST /api/linkedin/connections/accept`
- `POST /api/linkedin/messages`
- `GET /api/linkedin/messages/{u1}/{u2}`
- `GET /api/linkedin/jobs`
- `POST /api/linkedin/jobs`
- `POST /api/linkedin/jobs/{id}/apply`
- `GET /api/linkedin/search/users?query=`
- `GET /api/linkedin/search/jobs?query=`
- `POST /api/linkedin/sim/reset`
- `POST /api/linkedin/sim/connect`
- `POST /api/linkedin/sim/message`

---

### 27. Pub/Sub System (Message Broker)

#### Key Features
- **Dedicated Per-Subscriber Workers**: Independent `SubscriberWorker` daemon threads, each draining its own bounded `ArrayBlockingQueue<Message>`, guaranteeing strict FIFO delivery order per subscriber and total isolation from every other subscriber on the same topic.
- **Non-Blocking Broadcast Dispatch**: `Broker.publish()` enqueues to every subscriber and returns immediately; a full queue is reported back as a rejected-id list, never an exception — one slow subscriber can never stall delivery to the rest of the topic.
- **Strict Point-to-Point Send**: `Broker.publishToSubscriber()` targets exactly one subscriber and throws instead — `QueueFullException` (409, queue momentarily full) or `DispatchFailedException` (410, worker already stopped) — for callers that need a hard guarantee for one delivery.
- **Typed Exception Hierarchy**: `PubSubException` (abstract) with `TopicNotFoundException` (404), `SubscriberNotFoundException` (404), `DuplicateSubscriptionException` (409 — re-subscribing an already-active id is rejected, not silently replaced), `QueueFullException` (409), `DispatchFailedException` (410).
- **Composite-Keyed Subscriber Directory**: `PubSubRepository` tracks subscribers by `(topicName, subscriberId)`, so the same subscriber id can be active on two different topics with independently tracked message history.
- **Lock-Free Iteration**: `CopyOnWriteArrayList` for subscriber registration.
- **Isolated Simulation Sandbox**: `/api/pubsub/sim/*` backed by its own `Broker` + `PubSubRepository` pair and `SimEvent` telemetry log, including a direct-send demo that surfaces the strict-send exceptions live.

#### API Endpoints
- `POST /api/pubsub/topics`
- `GET /api/pubsub/topics`
- `GET /api/pubsub/topics/{name}`
- `POST /api/pubsub/subscribe`
- `POST /api/pubsub/unsubscribe`
- `POST /api/pubsub/publish`
- `POST /api/pubsub/publish/direct`
- `GET /api/pubsub/subscribers/{id}/messages`
- `POST /api/pubsub/sim/reset`
- `POST /api/pubsub/sim/create-topic`
- `POST /api/pubsub/sim/subscribe`
- `POST /api/pubsub/sim/unsubscribe`
- `POST /api/pubsub/sim/publish`
- `POST /api/pubsub/sim/publish-direct`
- `GET /api/pubsub/sim/events`
- `GET /api/pubsub/sim/snapshots`

---

### 28. Car Rental System

#### Key Features
- **Overlapping-Interval Reservation Locking**: `ReservationLockService` claims a per-vehicle fair `ReentrantLock` (via `computeIfAbsent`) and re-reads the vehicle's **entire reservation set** inside the lock, rejecting on any date-range overlap before committing — a genuinely different lock shape from a single free/busy flag, since the invariant spans a set of existing bookings, not one boolean.
- **Tiered Pricing Strategy + Factory**: `PricingStrategyFactory.forDuration(days)` resolves `StandardPricingStrategy` (1–2 days), `WeeklyDiscountPricingStrategy` (3–6 days, 10% off) or `LongRentalDiscountPricingStrategy` (7+ days, 20% off) — `CarRentalService` never branches on duration itself.
- **Reservation State Machine**: `ReservationStatus` declares its legal transitions in one table (`PENDING → CONFIRMED → ACTIVE → COMPLETED`, or `CANCELLED` from the first two) enforced through a single `transition()` gate, same idiom as Uber's `RideStatus`.
- **Vehicle Status Is a Fleet Gate, Not a Per-Date Flag**: `VehicleStatus` (`AVAILABLE`/`RENTED`/`MAINTENANCE`/`RETIRED`) only gates new reservations via `MAINTENANCE`/`RETIRED` — real per-date availability is always answered by scanning the reservation set, so one vehicle can legitimately carry many non-overlapping future reservations.
- **Late Fee & Refunds**: Returning after the booked end date adds a 1.5x-daily-rate late fee to the actual cost; cancelling a paid (`CONFIRMED`) reservation refunds the captured payment.
- **Isolated Simulation Sandbox**: `/api/car-rental/sim/*` backed by a second `CarRentalRepository` + `ReservationLockService` pair, so the interactive demo (including a live two-customer overlap race) never touches live fleet data.

#### API Endpoints
- `GET /api/car-rental/vehicles/available`
- `GET /api/car-rental/estimate`
- `POST /api/car-rental/reservations`
- `PUT /api/car-rental/reservations/{id}/confirm`
- `PUT /api/car-rental/reservations/{id}/pickup`
- `PUT /api/car-rental/reservations/{id}/return`
- `PUT /api/car-rental/reservations/{id}/cancel`
- `POST /api/car-rental/sim/reset`
- `POST /api/car-rental/sim/reservations`

---

### 29. Online Auction System

Recent releases add request validation, clearer retry behavior and sandbox reset
isolation: work started before reset stays with its original sandbox. These scoped
improvements shipped in PRs #212–213. A subsequent source review identifies further
bidding-boundary and recovery/workflow gaps that need controlled verification;
full module review remains open.

#### Key Features
- **Per-Auction ReentrantLock with Check-Then-Act Fix**: `AuctionService#doPlaceBid` takes a fair per-auction lock (`computeIfAbsent`, same idiom as `InventoryService.productLocks`) and re-fetches the auction and re-checks the current highest bid **inside** the lock, so two bidders offering the identical amount at the identical instant can never both be recorded as the leading bid — exactly one wins, the rest get `BidTooLowException`.
- **Observer Pattern**: `AuctionNotifier` fans every `OutbidEvent` out to independent observers — `InAppAuctionObserver` (the queryable feed behind `GET /notifications`) and `LoggingAuctionObserver` — neither aware the other exists, and only fired when a bid actually supersedes a previous leading bidder.
- **Strategy + Factory (Bid Increment)**: `BidIncrementStrategyFactory` resolves `FIXED` (flat currency step) or `PERCENTAGE` (percent of the current bid, rounded to the cent) via an `EnumMap` — `AuctionService` never branches on the policy itself.
- **Time-Derived Lifecycle Guards**: a bid before an auction's start time throws `InvalidAuctionWindowException`; a bid after its end time or on an already-closed auction throws `AuctionClosedException` — both derived from wall-clock time against `startTime`/`endTime` directly, not from a background-scheduler-maintained status flag that could go stale.
- **Isolated Simulation Sandbox with a Live Race**: `/api/auction/sim/*` runs against a second repository/notifier pair, seeded with 3 bidders and 4 auctions across both increment policies and every lifecycle state; `simRace` fires N concurrent identical-amount bids via a `CountDownLatch` and returns exactly how many succeeded, how many were rejected, and the winning bidder.

#### API Endpoints
- `GET /api/auction/auctions`
- `POST /api/auction/auctions`
- `GET /api/auction/auctions/{id}`
- `POST /api/auction/auctions/{id}/close`
- `GET /api/auction/auctions/{id}/bids`
- `POST /api/auction/bidders`
- `GET /api/auction/bidders`
- `POST /api/auction/bids`
- `GET /api/auction/notifications`
- `POST /api/auction/sim/reset`
- `GET /api/auction/sim/snapshot`
- `POST /api/auction/sim/bid`
- `POST /api/auction/sim/close`
- `POST /api/auction/sim/race`
- `GET /api/auction/sim/events`

---

### 30. Restaurant Management

#### Key Features
- **Per-Table Locking**: `TableAllocationService` holds a per-table `ReentrantLock` so two waiters racing to seat different parties at the same table produce exactly one winner.
- **Order Lifecycle State Machine**: `PLACED → PREPARING → READY → SERVED → BILLED`, with `CANCELLED` reachable only from `PLACED`/`PREPARING` — every other transition is rejected by `OrderStatus`'s own transition table.
- **Order-Level Kitchen Workflow**: `KitchenService` moves an order as a whole through `PREPARING`/`READY`/`SERVED` — there is no per-item kitchen tracking.
- **Time-of-Day Billing Strategy**: `generateBill()` requires the order to be `SERVED`, then prices the subtotal through whichever `BillingStrategy` matches the current time of day (standard vs. happy-hour).
- **Isolated Simulation Sandbox**: a second table/order/kitchen/billing stack backs an 8-step guided walkthrough, including a `simRace` endpoint proving the per-table lock.

#### API Endpoints
- `GET /api/restaurant/tables`
- `GET /api/restaurant/menu`
- `POST /api/restaurant/tables/{tableId}/seat`
- `POST /api/restaurant/orders`
- `GET /api/restaurant/orders`
- `GET /api/restaurant/orders/{orderId}`
- `POST /api/restaurant/orders/{orderId}/cancel`
- `GET /api/restaurant/kitchen/pending`
- `POST /api/restaurant/kitchen/{orderId}/prepare`
- `POST /api/restaurant/kitchen/{orderId}/ready`
- `POST /api/restaurant/kitchen/{orderId}/serve`
- `POST /api/restaurant/orders/{orderId}/bill`
- `POST /api/restaurant/bills/{billId}/pay`
- `POST /api/restaurant/sim/reset`
- `GET /api/restaurant/sim/state`
- `POST /api/restaurant/sim/seat`
- `POST /api/restaurant/sim/order`
- `POST /api/restaurant/sim/prepare`
- `POST /api/restaurant/sim/ready`
- `POST /api/restaurant/sim/serve`
- `POST /api/restaurant/sim/bill`
- `POST /api/restaurant/sim/pay`
- `POST /api/restaurant/sim/cancel`
- `POST /api/restaurant/sim/race`
- `GET /api/restaurant/sim/events`

---

### 31. Social Network

#### Key Features
- **Observer Pattern for Feed Fan-Out**: `FeedNotifier` (Subject) fans a `FeedEvent` out to independent observers on every `createPost` — `InAppFeedObserver` (queryable log behind `GET /api/social/feed-events`, bounded to 100) and `LoggingFeedObserver` (server log) — neither aware the other exists, mirroring `inventory.observer.StockAlertNotifier`.
- **Canonical Pair Locking for Friend Requests**: a `ConcurrentHashMap<String, ReentrantLock>` keyed by `min(userId1, userId2) + "#" + max(userId1, userId2)` (the `LinkedInService` idiom, adapted to `long` ids) serializes `sendFriendRequest`/`respondToRequest` between the same pair regardless of call direction, so two concurrent sends or two concurrent accepts on the same pair can never both succeed.
- **Typed Exception Hierarchy**: `SocialException` (abstract) with `UserNotFoundException`/`PostNotFoundException`/`FriendRequestNotFoundException` (404), `AlreadyFriendsException`/`DuplicateFriendRequestException`/`RequestAlreadyRespondedException` (409), `InvalidSocialActionException` (400).
- **Isolated Simulation Sandbox with a Live Pair-Lock Race**: `/api/social/sim/*` runs against a second repository/notifier pair seeded with 3 demo users; `simRaceFriendRequests` fires N concurrent friend-request attempts (alternating direction) at one pair via a `CountDownLatch` and returns exactly how many won and how many were rejected.

#### API Endpoints
- `POST /api/social/users`
- `GET /api/social/users`
- `GET /api/social/users/{id}`
- `POST /api/social/friends/request`
- `PUT /api/social/friends/respond/{requestId}`
- `GET /api/social/friends/{userId}`
- `GET /api/social/requests/{userId}`
- `POST /api/social/posts`
- `GET /api/social/feed/{userId}`
- `GET /api/social/posts`
- `GET /api/social/feed-events`
- `POST /api/social/posts/{postId}/like`
- `POST /api/social/posts/{postId}/comment`
- `POST /api/social/sim/reset`
- `POST /api/social/sim/users`
- `POST /api/social/sim/posts`
- `POST /api/social/sim/friends/request`
- `POST /api/social/sim/friends/respond/{requestId}`
- `POST /api/social/sim/posts/{postId}/like`
- `POST /api/social/sim/posts/{postId}/comment`
- `POST /api/social/sim/race`
- `GET /api/social/sim/events`
- `GET /api/social/sim/snapshot`

---

### 32. Concert Ticket Booking

#### Key Features
- **Per-Seat Lock Granularity**: `ReentrantLock` per seat (`eventId:seatId`), adapted from the airline/movie-ticket `SeatLockManager` pattern, preventing global serialization across a venue's seat map.
- **PENDING-Booking Hold Lifecycle & TTL**: `selectSeats` creates a visible `PENDING` booking the moment seats are held (`AVAILABLE` ➔ `HELD`, 10-minute TTL) — not just a seat-level lock — so a hold-expiry sweep has a booking record to cancel, not just seats to release.
- **Deadlock Prevention**: Ascending seat-id lock acquisition ordering for multi-seat holds.
- **Strategy Pattern for Cancellation Refunds**: `CancellationPolicy` (`FullRefundPolicy` ≥7 days, `PartialRefundPolicy` 2–6 days at 50%, `NoRefundPolicy` <2 days) resolved by `CancellationPolicyFactory` from days-until-event.
- **Idempotent Payment Confirmation**: `X-Idempotency-Key` on `confirmBooking` returns the cached booking on retry instead of double-charging.

#### API Endpoints
- `GET /api/concert-ticket/events`
- `GET /api/concert-ticket/events/{eventId}/seats`
- `POST /api/concert-ticket/events/{eventId}/select`
- `POST /api/concert-ticket/bookings/{bookingId}/confirm`
- `POST /api/concert-ticket/bookings/{bookingId}/cancel`
- `GET /api/concert-ticket/users/{userId}/bookings`
- `POST /api/concert-ticket/sim/reset`
- `POST /api/concert-ticket/sim/select`
- `POST /api/concert-ticket/sim/confirm`
- `POST /api/concert-ticket/sim/cancel`
- `POST /api/concert-ticket/sim/expire`

---

### 33. CricInfo

#### Key Features
- **Observer Pattern, Ball-by-Ball**: `MatchPublisher` (Subject) fans every `BallEvent` out to four independent observers via a `CopyOnWriteArrayList<BallEventObserver>` — `ScorecardProjectionObserver` folds the ball into the innings' running totals and rebuilds the live scorecard, `PlayerCareerStatsObserver` updates each player's career aggregates, `CommentaryObserver` derives ball-by-ball text, and `BallEventAuditObserver` writes the audit/telemetry log — none aware the others exist.
- **Live Scorecard Projection**: `Scorecard` is a read-model folded entirely from the raw `Innings.balls` event stream, not re-derived by the client — clients poll `GET /matches/{id}/scorecard` instead of replaying deliveries themselves.
- **Atomic Per-Match Ball Recording**: `BallRecordingEngine` holds a per-match `ReentrantLock` (looked up by `matchId`, same shape as zomato's per-agent lock) around numbering the ball, appending it, and synchronously publishing to every observer — so two ball events racing for the same match can never interleave into a lost or double-counted run. Verified with a concurrency test comparing N concurrent deliveries against a strictly sequential reference run.
- **Dynamic Subscribe/Unsubscribe**: Non-core observers (Commentary, PlayerCareerStats, BallAudit) can be unsubscribed and resubscribed from the publisher at runtime via `PUT /observers/{name}` — demonstrated live in the simulation tab, which mutes and un-mutes commentary mid-innings.
- **Real Cricket State Machine**: `MatchStatus` (`UPCOMING → LIVE → INNINGS_BREAK → LIVE → COMPLETED`, or `ABANDONED`) gates every mutator through one `transition()` method; strike rotation on odd runs, over-completion, the "no consecutive overs" rule, and all-out/overs-exhausted innings completion are all modeled explicitly.

#### API Endpoints
- `GET /api/cricinfo/teams`, `GET /api/cricinfo/matches`
- `POST /api/cricinfo/matches`
- `PUT /api/cricinfo/matches/{id}/toss`
- `PUT /api/cricinfo/matches/{id}/start`
- `POST /api/cricinfo/matches/{id}/balls`
- `PUT /api/cricinfo/matches/{id}/next-innings`
- `GET /api/cricinfo/matches/{id}/scorecard`
- `GET /api/cricinfo/matches/{id}/commentary`
- `GET /api/cricinfo/observers`, `PUT /api/cricinfo/observers/{name}`
- `POST /api/cricinfo/sim/reset`
- `POST /api/cricinfo/sim/bowl`
- `GET /api/cricinfo/sim/telemetry`

---

### 34. Course Registration System

#### Key Features
- **Per-Section Capacity Lock + FIFO Waitlist**: `SectionCapacityManager` adapts the airline/car-rental per-entity `ReentrantLock` pattern to a capacity *counter* plus a `Deque<String>` waitlist instead of a single seat flag — `register()` re-checks `enrolledCount < capacity` inside the lock and enrolls-or-waitlists atomically, so N students racing for the last seat always yield exactly one ENROLLED and the rest WAITLISTED (never rejected outright).
- **Drop Promotes Under the Same Lock**: dropping a confirmed registration releases the seat and promotes the FIFO-head waitlisted student inside the *same* lock acquisition as the drop — a concurrent new registration for the freed seat can never win ahead of an already-queued student.
- **Prerequisite Checking**: registration is rejected with the specific missing course code(s) unless every prerequisite in `Course.prerequisiteCourseCodes` is in the student's `completedCourseCodes`.
- **Schedule-Conflict Detection**: `TimeSlot.conflictsWith()` rejects registration if the target section's weekly meeting time overlaps any section the student is currently `ENROLLED` in — day-set intersection AND half-open time-interval overlap, both required.
- **Isolated Simulation Sandbox**: `/api/course-registration/sim/*` backed by a second repository + lock-manager pair, including a `simRace` endpoint that fires N concurrent `register()` calls at one section via a `CountDownLatch` so the race is visible live in the UI, not just in a JUnit test.

#### API Endpoints
- `GET /api/course-registration/courses`
- `GET /api/course-registration/courses/{courseId}/sections`
- `GET /api/course-registration/students/{studentId}/registrations`
- `POST /api/course-registration/register`
- `POST /api/course-registration/drop`
- `POST /api/course-registration/sim/reset`
- `POST /api/course-registration/sim/race`
- `POST /api/course-registration/sim/register`
- `POST /api/course-registration/sim/drop`

---

### 35. Stock Brokerage Platform

#### Key Features
- **In-Memory Limit Order Book**: Price-Time Priority matching engine with dual `TreeMap` price levels (`bids` descending, `asks` ascending) and FIFO queues.
- **Strategy + Factory for Order Execution**: `MarketExecutionStrategy` (immediate liquidity sweep across multiple depth levels) and `LimitExecutionStrategy` (immediate match + resting in book), resolved via an `EnumMap`-backed `OrderExecutionStrategyFactory`; `OrderFactory` separately produces the typed `BuyOrder`/`SellOrder`.
- **Self-Trade Prevention**: a top-of-book guard rejects (`OrderExecutionException`, Cancel-Newest policy) an order that would match against the placing account's own best resting counter-order.
- **Atomic Pre-Trade Balance Reservation**: Mutex-guarded cash reservation for Buy orders and share reservation for Sell orders, preventing over-commitment and race conditions — proven with real concurrent-thread tests, not just single-threaded assertions.
- **Observer Pattern for Live Quotes**: Registered `StockPriceObserver` instances receive push updates on last-traded price and executed volume.
- **Per-Symbol Concurrency Serialization**: Dedicated per-symbol `ReentrantLock` ensuring atomic matching while allowing independent stock tickers to trade in parallel — never held nested with the per-account lock, so lock-ordering deadlock is structurally impossible.

#### API Endpoints
- `GET /api/stockbroker/stocks`
- `GET /api/stockbroker/stocks/{symbol}`
- `GET /api/stockbroker/orderbook/{symbol}`
- `GET /api/stockbroker/accounts/{accountId}`
- `GET /api/stockbroker/accounts/{accountId}/orders`
- `POST /api/stockbroker/orders`
- `POST /api/stockbroker/orders/{orderId}/cancel`
- `GET /api/stockbroker/quotes`
- `POST /api/stockbroker/sim/reset`
- `POST /api/stockbroker/sim/order`
- `POST /api/stockbroker/sim/cancel`
- `GET /api/stockbroker/sim/snapshots`
- `GET /api/stockbroker/sim/events`

---

### 36. Music Streaming Service

#### Key Features
- **Strategy + Factory for Subscription Tiers**: `SubscriptionStrategy` interface — `FreeSubscriptionStrategy` (1 concurrent stream, ads, 6 skips/hour, no downloads, 128kbps), `PremiumSubscriptionStrategy` (2 streams, ad-free, unlimited skips, downloads, lossless FLAC), `FamilySubscriptionStrategy` (6 streams, ad-free, downloads, 320kbps) — resolved by `SubscriptionStrategyFactory` via an `EnumMap`, the same shape as Splitwise's `SplitStrategyFactory`.
- **Concurrent-Stream Limit (Per-User ReentrantLock)**: `PlaybackService.startStream` guards the check-then-act race in "count my account's active sessions, then start a new one if under the plan's limit" with a `ReentrantLock` keyed per `userId`, so unrelated accounts stream fully in parallel while one account's device cap is enforced atomically.
- **Observer Pattern for Playback Events**: `PlaybackEventListener` is notified whenever a stream starts — `ListeningHistoryListener` records the play, `PlayCountListener` bumps the song's global play count — without `PlaybackService` knowing either exists.
- **Genre-Affinity Recommendations**: ranks unheard songs by the genres in a user's liked songs and listening history, falling back to global top plays for a new user.

#### API Endpoints
- `GET /api/music-streaming/songs`
- `GET /api/music-streaming/artists`
- `GET /api/music-streaming/albums`
- `GET /api/music-streaming/search`
- `GET /api/music-streaming/users/{userId}`
- `POST /api/music-streaming/users/{userId}/subscription`
- `GET /api/music-streaming/users/{userId}/recommendations`
- `POST /api/music-streaming/users/{userId}/playlists`
- `POST /api/music-streaming/playlists/{playlistId}/songs`
- `POST /api/music-streaming/playback/start`
- `POST /api/music-streaming/playback/{sessionId}/skip`
- `POST /api/music-streaming/users/{userId}/download/{songId}`
- `POST /api/music-streaming/sim/reset`
- `POST /api/music-streaming/sim/race`
- `GET /api/music-streaming/sim/events`

---

### 15. Digital Wallet

#### Key Features
- **Command Pattern**: Every credit, debit and transfer is a `WalletCommand` (`CreditCommand`, `DebitCommand`, `TransferCommand`) — each owns its own validation and locking, and `WalletService`'s command log of executed commands *is* the wallet's operational history.
- **Deadlock-Free Two-Account Transfer Locking**: no global lock — one `ReentrantLock` per wallet. `TransferCommand` always locks `min(fromId, toId)` before `max(fromId, toId)`, regardless of transfer direction, so two opposite-direction transfers racing the same wallet pair can never deadlock.
- **Typed Exception Hierarchy**: `WalletException` (abstract) with `WalletNotFoundException` (404), `InsufficientBalanceException` (409), `InvalidAmountException` (400), `SelfTransferException` (400).
- **Isolated Simulation Sandbox with a Live Race**: `/api/wallet/sim/*` runs against a second `WalletRepository`; `simRace` fires N concurrent alternating-direction transfers between two wallets via a `CountDownLatch` and reports the combined balance conserved exactly before and after.

#### API Endpoints
- `POST /api/wallet/create`
- `GET /api/wallet`
- `GET /api/wallet/{id}`
- `GET /api/wallet/{id}/balance`
- `POST /api/wallet/{id}/add-funds`
- `POST /api/wallet/{id}/withdraw`
- `POST /api/wallet/send`
- `GET /api/wallet/{id}/transactions`
- `GET /api/wallet/command-log`
- `POST /api/wallet/sim/reset`
- `GET /api/wallet/sim/state`
- `POST /api/wallet/sim/credit`
- `POST /api/wallet/sim/debit`
- `POST /api/wallet/sim/transfer`
- `POST /api/wallet/sim/race`
- `GET /api/wallet/sim/events`

---

### 16. Chess

#### Key Features
- **Strategy Pattern for Move Legality**: one `PieceMoveStrategy` per piece type (Pawn, Rook, Knight, Bishop, Queen, King), resolved by `PieceMoveStrategyFactory` via an `EnumMap` — adding a piece type is a new `@Component`, not a new `switch` arm.
- **Command Pattern for Move Application**: `ApplyMoveCommand` applies an already-validated move (board write, castling's rook hop, en passant's off-square capture, promotion's piece swap) as a reversible unit with a working `undo()`, decoupled from the legality checks.
- **State Machine for Game Status**: `GameStatus` (`ACTIVE`/`CHECK`/`CHECKMATE`/`STALEMATE`/`DRAW`/`RESIGNED`) declares its legal transitions in a `Map<GameStatus, Set<GameStatus>>` with `isTerminal()`, the same shape as `uber.model.RideStatus`.
- **Full Rule Coverage**: pins (a shape-legal move that exposes the mover's own king throws a distinct `MoveIntoCheckException`), castling (kingside/queenside with every illegality condition — moved king/rook, blocked squares, in check, passing through or landing on an attacked square), en passant (with correct one-move expiry), and pawn promotion (defaulting to queen, or a caller-chosen piece).
- **Per-Game Locking**: a `ReentrantLock` per game id serializes concurrent move requests for the *same* game while unrelated games proceed fully in parallel.
- **Isolated Simulation Sandbox**: `/api/chess/sim/*` backed by a second `ChessRepository`, playing a scripted Scholar's Mate against a sandbox game that can never touch a real one.

#### API Endpoints
- `POST /api/chess/games`
- `GET /api/chess/games/{id}`
- `POST /api/chess/games/{id}/move`
- `GET /api/chess/games/{id}/valid-moves`
- `POST /api/chess/games/{id}/resign`
- `POST /api/chess/sim/reset`
- `GET /api/chess/sim/game`
- `GET /api/chess/sim/log`
- `POST /api/chess/sim/move`

---

### 17. Ludo

#### Key Features
- **Token-Lifecycle State Machine**: `com.lld.ludo.state` — `HomeState`/`ActiveState`/`FinishedState`, each declaring the exact set of statuses it may move to next. `HOME -> ACTIVE` only on a roll of exactly 6, `ACTIVE -> HOME` on capture, `ACTIVE -> FINISHED` on an exact-count landing; `FINISHED` is terminal. `Token#transitionTo` is the single enforcement point — an illegal jump throws `InvalidMoveException` and leaves state unchanged.
- **Dice as a Strategy**: `DiceRoller` — `RandomDiceRoller` in production, `FixedDiceRoller` replaying a pinned sequence in tests — the only way "roll a 6 to leave home" and exact-count home entry can be asserted deterministically.
- **Exact-Count Home Entry**: a token needs the precise remaining roll to reach its home cell; an overshoot is rejected outright and the token stays exactly where it was (see RCA-020 for the overshoot-wraps-the-board bug this closed).
- **Captures & Safe Squares**: landing on a non-safe square held by an opponent's token sends it back HOME; the 4 start squares plus 4 star squares (8 total) are immune to capture.
- **Typed Exception Contract**: `GameNotFoundException` (404), `InvalidMoveException`/`InvalidPlayerCountException` (400), `NotYourTurnException`/`GameOverException` (409).
- **Per-Game Locking + Isolated Simulation Sandbox**: a `ReentrantLock` per game id (replacing a single module-wide lock), the die rolled inside that lock so a pending roll can never be double-spent, and `/api/ludo/sim/*` on a fixed 4-player sandbox backed by a second in-memory repository.

#### API Endpoints
- `POST /api/ludo/games`
- `GET /api/ludo/games/{id}`
- `POST /api/ludo/games/{id}/roll`
- `POST /api/ludo/games/{id}/move`
- `POST /api/ludo/sim/reset`, `GET /api/ludo/sim/game`, `GET /api/ludo/sim/log`, `POST /api/ludo/sim/roll`, `POST /api/ludo/sim/move`

---

### 20. Minesweeper

#### Key Features
- **First-Click-Safe Policy**: mines are placed lazily, on the first reveal, excluding only the clicked cell — a player's opening click can never lose the game. This did not exist before; mines used to be placed at game-creation time.
- **Mine Placement as a Strategy**: `MinePlacer` — `RandomMinePlacer` in production, `FixedMinePlacer` with an explicit layout in tests, the only way flood-fill shape, win/loss, and the first-click guarantee can be asserted deterministically.
- **Recursive Flood-Fill**: a zero-adjacency reveal cascades through every connected zero-adjacency cell and the numbered cells bordering them, without cascading past a numbered cell; bounds are checked before every array access.
- **Typed Exception Contract**: `GameNotFoundException` (404), `GameOverException` (409), `InvalidCellException` (400 — an out-of-bounds reveal/flag previously threw a bare, unhandled `ArrayIndexOutOfBoundsException`; see RCA-016), `InvalidBoardConfigException` (400 — a mine count at or above the cell count previously spun the placement loop forever, an unbounded CPU-pinning hang; see RCA-015).
- **Per-Game Locking + Isolated Simulation Sandbox**: a `ReentrantLock` per game id (replacing a single module-wide lock that serialized every unrelated game), and `/api/minesweeper/sim/*` on a fixed 5x5/3-mine board backed by a second in-memory repository.

#### API Endpoints
- `POST /api/minesweeper/games`
- `GET /api/minesweeper/games/{id}`
- `POST /api/minesweeper/games/{id}/reveal`
- `POST /api/minesweeper/games/{id}/flag`
- `POST /api/minesweeper/sim/reset`, `GET /api/minesweeper/sim/game`, `GET /api/minesweeper/sim/log`, `POST /api/minesweeper/sim/reveal`, `POST /api/minesweeper/sim/flag`

---

### 26. LRU Cache

#### Key Features
- **Strategy Pattern for Eviction**: `EvictionPolicy<K,V>` — `LRUEvictionPolicy` (sentinel head/tail doubly-linked list), `LFUEvictionPolicy` (access-count ranking), `FIFOEvictionPolicy` (strict insertion order) — swappable at runtime via `setPolicy()`, which replays every current entry into the newly-active policy.
- **Validated Capacity**: `InvalidCapacityException` (400) — the constructor and `setCapacity()` previously silently accepted (and ignored) a non-positive capacity; both now reject it with a real error instead of a stale 200.
- **Real-Time Telemetry**: hit/miss/eviction counters, hit rate %, and a rolling 50-entry operation log powering the Telemetry and Logs tabs.
- **Isolated Simulation Sandbox**: `/api/lrucache/sim/*` runs against a fully independent second `LruCache` instance, so the interactive "2D Memory Rack" demo can never perturb the primary cache's telemetry — already correctly wired before this pass; verified, not rebuilt.
- **Latch-Based Concurrency Proof**: N threads inserting distinct keys settle at exactly capacity and never above it; a mixed GET/PUT storm on a shared key space never returns a corrupted value; concurrent `remove()` of the same key is linearizable.

#### API Endpoints
- `GET /api/lrucache/snapshot`, `GET /api/lrucache/stats`
- `GET /api/lrucache/get/{key}`, `POST /api/lrucache/put`, `DELETE /api/lrucache/remove/{key}`, `POST /api/lrucache/clear`
- `POST /api/lrucache/capacity`, `POST /api/lrucache/policy`, `POST /api/lrucache/batch-simulate`
- `GET /api/lrucache/sim/snapshot`, `GET /api/lrucache/sim/get/{key}`, `POST /api/lrucache/sim/put`, `DELETE /api/lrucache/sim/remove/{key}`, `POST /api/lrucache/sim/clear`, `POST /api/lrucache/sim/capacity`, `POST /api/lrucache/sim/policy`, `POST /api/lrucache/sim/batch-simulate`

---

### 37. FooBar Alternately

#### Key Features
- **Two-Semaphore Strict Alternation**: `fooSemaphore` starts permitted (1), `barSemaphore` starts blocked (0) — each thread acquires its own semaphore before printing and releases the other's, so "foo"/"bar" can never interleave or repeat out of order.
- **Real Thread Trace, Not an Animation**: every attempt/print is recorded with a timestamp, elapsed nanos, and real thread identity, and the frontend replays that genuine trace rather than a scripted keyframe sequence.
- **Bounded, HTTP-Synchronous Run**: a run completes in seconds and returns its full trace in one response, so the demo needs no polling or WebSocket.

#### API Endpoints
- `POST /api/concurrency/foo-bar/run`

---

### 38. Zero Even Odd

#### Key Features
- **Three-Semaphore Coordinated Handoff**: `zeroSemaphore` starts with one permit; `oddSemaphore` and `evenSemaphore` start with zero permits — the zero thread always fires immediately before every number, then hands off to whichever parity thread is next, producing the exact `0 1 0 2 0 3 ...` interleave.
- **Real Thread Trace, Not an Animation**: every attempt/print is recorded with a timestamp and real thread identity for genuine replay.
- **Synchronous recording**: normal completion joins workers and returns the full trace in one response. Input ceilings and nominal join timeouts do not promise a hard deadline or joined worker exit after failure.

#### API Endpoints
- `POST /api/concurrency/zero-even-odd/run`

---

### 39. Fizz Buzz Multithreaded

#### Key Features
- **`ReentrantLock` + `Condition` Monitor**: four dedicated threads (number/fizz/buzz/fizzbuzz) coordinate through one lock and condition rather than semaphores — each thread wakes, checks whether the current count belongs to it, and either prints or waits.
- **No Skips, No Duplicates**: the monitor guarantees every number from 1..n is handled by exactly one of the four threads.
- **Real Thread Trace, Not an Animation**: every attempt/print is recorded with a timestamp and real thread identity.

#### API Endpoints
- `POST /api/concurrency/fizz-buzz/run`

---

### 40. Building H2O

#### Key Features
- **Semaphore-Bounded `CyclicBarrier`**: permits admit 2 H and 1 O to each successful trip. The triggering thread runs `bond()` before waiting calls return; atoms then record departure and release their acquired permits in finally.
- **Verified Balanced Runs**: validated, capped molecule requests supply 2 H per O. Successful groups retain the 2:1 ratio under varied starts. Failure cleanup does not reset a broken barrier or undo a committed bond.
- **Real Thread Trace, Not an Animation**: every attempt/acquire/depart/bond event is recorded with a timestamp and real thread identity.

#### API Endpoints
- `POST /api/concurrency/h2o/run`

---

### 41. Thread-Safe TTL Cache

#### Key Features
- **Lazy + Proactive Expiry**: `get(key)` never returns an expired value even if the background sweep hasn't run yet, and a `ScheduledExecutorService` sweeper proactively reclaims expired entries so memory isn't held forever.
- **Miss Reason Is Observable**: the trace distinguishes "never existed" from "existed but expired," even though both return empty to the caller.
- **Real Thread Trace, Not an Animation**: every put/hit/miss/background-eviction event is recorded with a timestamp and responsible thread.

#### API Endpoints
- `POST /api/concurrency/ttl-cache/run`

---

### 42. Concurrent HashMap

#### Key Features
- **Striped-Lock Segments, Built From Scratch**: `StripedHashMap` partitions the key space across N independent `ReentrantLock`-guarded segments so keys on different stripes use different stripe locks. Distinct keys can share a stripe, and trace recording can contend.
- **Atomic Compound Operations**: `merge()` is a single atomic read-modify-write with no lost updates; the fresh CONFIG key and successful nonnull callback produce one installation shared by racing callers. Null, failed or removed mappings do not have a lifetime once-per-key guarantee.
- **Callback boundary**: ordinary nonrecursive operations acquire one stripe internally. Mapping and recorder callbacks execute under that lock and must not re-enter the map; arbitrary callbacks have no deadlock-freedom guarantee.
- **Real Thread Trace, Not an Animation**: every lock acquire/release and put/get/remove/merge/compute outcome is recorded with a timestamp, thread identity, and segment index.

#### API Endpoints
- `POST /api/concurrency/concurrent-hashmap/run`

---

### 43. Blocking Queue

#### Key Features
- **`ReentrantLock` + Two `Condition`s**: a genuine hand-built monitor (`notFull`/`notEmpty`), not a wrapped `LinkedBlockingQueue` — `put()` blocks while full, `take()` blocks while empty, each waking the other side on completion.
- **Spurious-Wakeup Safe**: every wait re-checks its predicate in a loop rather than assuming a wakeup means the condition holds.
- **Real Thread Trace, Not an Animation**: every attempt/success/blocked/full/empty event is recorded with a timestamp and real thread identity.

#### API Endpoints
- `POST /api/concurrency/blocking-queue/run`

---

### 44. Concurrent Bloom Filter

#### Key Features
- **`BitSet` + Kirsch–Mitzenmacher Double Hashing**: two distinct deterministic hash computations (Java's specified `String.hashCode()` and a hand-written FNV-1a) combine to derive `k` bit positions deterministically, so a discovered false positive reliably reproduces.
- **Genuine False-Positive Search**: `mightContain()` returns true after successful insertion on the same filter without deletion/reset; the demo's false-positive query is a real traced search against the live filter, not a canned answer.
- **Thread-Safe Concurrent `add()`**: a single lock guards every read/write of the shared bit array.
- **Real Thread Trace, Not an Animation**: every attempt, per-bit set/collision, and query outcome is recorded with a timestamp and real thread identity.

#### API Endpoints
- `POST /api/concurrency/bloom-filter/run`

---

### 45. Multi-threaded Merge Sort

#### Key Features
- **Real Fork/Join Parallelism**: `ParallelMergeSorter` submits one root `SortTask` (a `RecursiveAction`) to a purpose-built `ForkJoinPool`, forking the right half onto the pool and sorting the left half on the current thread — genuinely different worker threads, not a simulated split.
- **Sequential Threshold**: small subranges sort without the overhead of forking a task per element.
- **Non-Mutating & Reproducible**: the original input array is never mutated, and parallelism degree is an explicit pool size, not the shared common pool.
- **Real Thread Trace, Not an Animation**: every partition/fork/merge-start/merge-write/merge-complete event is recorded with a timestamp and real thread identity, letting the frontend draw the actual recursion tree.

#### API Endpoints
- `POST /api/concurrency/merge-sort/run`

---

### 46. Rate Limiter

#### Key Features
- **Two Real, Interchangeable Algorithms**: `TokenBucketRateLimiter` (continuous refill, capacity-capped, fractional-token accurate) and `SlidingWindowCounterRateLimiter` (weighted current+previous window estimate), both behind one `RateLimiter` Strategy interface and built by `RateLimiterFactory`.
- **True Per-Client Isolation**: one `RateLimiter` instance per client id, each guarded by its own `ReentrantLock` — unrelated clients never contend, and `ConcurrentHashMap.computeIfAbsent` makes first-touch client creation atomic without a global lock.
- **Deterministic Virtual Clock**: every algorithm call takes `now` as an explicit parameter instead of reading `System.currentTimeMillis()` internally, making both the concurrency race test and the `/sim/*` demo fully reproducible.
- **Isolated Simulation Sandbox**: a dedicated `/sim/*` client, repository, and manually-advanced virtual clock demonstrate throttling and refill without ever touching the two production demo clients seeded on boot.
- **RCA-049-Safe by Design**: every endpoint returns a plain, flat DTO (`RateLimitDecision` / `ClientStatus`) — never the `RateLimiter` or its internal lock — so there is nothing for Jackson to leak or fail on.

#### API Endpoints
- `POST /api/ratelimiter/clients/{clientId}/request`
- `GET /api/ratelimiter/clients/{clientId}/status`
- `GET /api/ratelimiter/clients`
- `PUT /api/ratelimiter/clients/{clientId}/config`
- `POST /api/ratelimiter/sim/reset`
- `POST /api/ratelimiter/sim/request`
- `POST /api/ratelimiter/sim/advance`
- `GET /api/ratelimiter/sim/events`
- `GET /api/ratelimiter/sim/snapshot`

---

### 47. Circuit Breaker

#### Key Features
- **State Pattern (Closed/Open/Half-Open)**: `CircuitBreaker` delegates its phase to a `CircuitState` singleton (`ClosedState`/`OpenState`/`HalfOpenState`); each state actively drives its own transition (`onSuccess()`/`onFailure()`) rather than the context branching on an enum.
- **Pluggable Trip Policies (Strategy)**: `ConsecutiveFailureTripPolicy` (N failures in a row) and `FailureRateTripPolicy` (a rolling-window failure rate, gated by a minimum-calls floor) — three live demo services are seeded mixing both, so the pluggability is exercised, not just declared.
- **Exactly-One Half-Open Trial**: `attemptCall()` holds one lock for the entire operation, guaranteeing a second caller arriving mid-trial blocks until the first has already resolved the breaker to `CLOSED` or back to `OPEN` — never two concurrent "trial" calls.
- **Deterministic Cooldown via a Clock Abstraction**: `SystemClock` in production, `ManualClock` in tests and the `/sim/*` sandbox, so a cooldown-elapsed test never sleeps for real time.
- **Isolated Simulation Sandbox**: `/api/circuitbreaker/sim/*` runs an 8-step guided demo — cold boot, a run of failures tripping the breaker, a rejected call while `OPEN`, and recovery through `HALF_OPEN` — on a completely separate registry from the three live demo services.

#### API Endpoints
- `GET /api/circuitbreaker/services`
- `GET /api/circuitbreaker/{serviceName}/state`
- `POST /api/circuitbreaker/{serviceName}/call`
- `POST /api/circuitbreaker/{serviceName}/reset`
- `POST /api/circuitbreaker/sim/reset`
- `POST /api/circuitbreaker/sim/call`
- `POST /api/circuitbreaker/sim/advance-clock`
- `GET /api/circuitbreaker/sim/events`
- `GET /api/circuitbreaker/sim/snapshot`

---

### 48. Meeting Scheduler

#### Key Features
- **Two-Dimensional Conflict Detection**: a booking is rejected if the room has an overlapping meeting OR if the organizer/any attendee already has an overlapping meeting **in any other room** — not just a room-availability check.
- **Single Module-Wide Lock, Deliberately**: `ConflictDetectionService` uses one `ReentrantLock` for the whole module rather than a per-room lock, because an attendee conflict spans rooms — a per-room lock cannot see it. Documented tradeoff: less throughput, but correctness across both conflict dimensions.
- **Cancellation Frees Both Dimensions**: cancelling a meeting immediately frees its room and every participant's calendar for that slot.
- **Isolated `/sim/*` Sandbox**: the interactive demo runs against its own `MeetingSchedulerRepository` + `ConflictDetectionService` pair, so it can race a real room conflict and a real cross-room attendee conflict without touching live bookings.

#### API Endpoints
- `GET /api/meetingscheduler/rooms`
- `GET /api/meetingscheduler/rooms/{roomId}`
- `GET /api/meetingscheduler/rooms/{roomId}/availability?date=...`
- `POST /api/meetingscheduler/rooms/{roomId}/book`
- `GET /api/meetingscheduler/meetings`
- `GET /api/meetingscheduler/meetings/{meetingId}`
- `DELETE /api/meetingscheduler/meetings/{meetingId}`

---

### 49. Thread Pool

#### Key Features
- **Built From Scratch**: real `Thread`-backed `Worker` objects pulling from a real bounded queue — not a wrapper around `java.util.concurrent.ThreadPoolExecutor`.
- **Core/Queue/Max Admission**: below core size, create a first-task worker; with queue room, enqueue and ensure a consumer exists even at core size zero; below max size, create an extra worker; otherwise apply the rejection policy. The custom lifecycle differs from JDK executors.
- **Four Rejection Policies (Strategy)**: `AbortPolicy` (throws), `CallerRunsPolicy` (runs on the submitting thread), `DiscardPolicy` (silently drops), `DiscardOldestPolicy` (evicts the oldest queued task) — two live demo pools seed different policies.
- **A Freshly-Spawned Worker Bypasses the Queue Entirely**: a worker created specifically for a task is handed that task directly rather than through the shared queue — an earlier version routed every task through the queue and had a real, test-caught race where a not-yet-scheduled new worker's own task made `queueSize()` transiently overcount.
- **Isolated Simulation Sandbox**: explicit task gates and observed backend progress drive the walkthrough. Reset stops and awaits the old sandbox before replacing its handles; failed cleanup retains them. Registered workers are not a claim about per-worker busy state.
- **Honest Lifecycle Counters**: completed counts mean ended attempts, including failures. Unchecked worker failure has no automatic replacement/retry promise; normal idle retirement and zero-worker admission have separate guarded consumer creation. Raw returned work and already-running caller tasks retain their documented ownership limits.

#### API Endpoints
- `GET /api/threadpool/pools`
- `GET /api/threadpool/{poolId}/stats`
- `POST /api/threadpool/{poolId}/submit`
- `POST /api/threadpool/{poolId}/resize`
- `POST /api/threadpool/{poolId}/shutdown`
- `POST /api/threadpool/sim/reset`
- `POST /api/threadpool/sim/submit`
- `POST /api/threadpool/sim/release`
- `POST /api/threadpool/sim/shutdown`
- `GET /api/threadpool/sim/events`
- `GET /api/threadpool/sim/snapshot`

---

### 50. Feature Flag

#### Key Features
- **Composite Targeting Rules**: four leaf conditions (country, user id, attribute equals, percentage rollout) and three composites (AND/OR/NOT) share one `Condition` interface, so an arbitrarily nested rule tree evaluates through one recursive call.
- **Race-Free Concurrent Evaluation**: `FeatureFlag.rule` is `volatile` and `updateRules` always swaps in a brand-new tree rather than mutating an existing one — a single volatile write is atomic, so a concurrent `evaluate()` always sees either the fully-old or fully-new rule generation, never a torn mix. Proven with a 250-round repeated concurrency test.
- **Kill Switch**: a disabled flag always evaluates to `false` regardless of its configured targeting rule — no rule tree needs to be discarded to turn a feature off.
- **Deterministic Percentage Rollout**: a hash-bucketed rollout, stable per user id, rather than a fresh coin-flip on every call.
- **`ConditionTreeBuilder` Factory**: turns a loosely-typed wire format into a validated, immutable `Condition` tree, rejecting every malformed shape as a readable `InvalidRuleException` rather than a 500.

#### API Endpoints
- `POST /api/featureflag/flags`
- `GET /api/featureflag/flags`
- `GET /api/featureflag/flags/{key}`
- `PUT /api/featureflag/flags/{key}/enabled`
- `PUT /api/featureflag/flags/{key}/rules`
- `POST /api/featureflag/flags/{key}/evaluate`
- `POST /api/featureflag/sim/reset`
- `POST /api/featureflag/sim/create`
- `POST /api/featureflag/sim/enabled`
- `POST /api/featureflag/sim/rule`
- `POST /api/featureflag/sim/evaluate`
- `POST /api/featureflag/sim/concurrent-demo`
- `GET /api/featureflag/sim/events`
- `GET /api/featureflag/sim/snapshot`

---

### 51. Notification System

#### Key Features
- **Idempotent admission**: matching requests with one key share one notification ID; conflicting payloads return 409. A per-key lock protects admission, and the 200-round concurrent-send test remains in place. Blank keys request a new admission.
- **Priority dispatch**: pending work is ordered by priority then monotonic ID. Background workers can finish in a different order; retry waits occupy a worker and do not preempt delivery.
- **Preferences**: recipients can opt out of a type/channel pair. The check applies to new sends; suppressed notifications never call a channel. The App tab includes a preference editor.
- **Retry and cleanup**: capped exponential backoff preserves retry work, runtime provider failures record diagnostics, and shutdown interrupts and joins owned workers. The default retry waits are 600 ms and 1200 ms.
- **Four simulated channels**: Email, SMS, Push and WhatsApp share the NotificationChannel strategy contract; the factory resolves registered implementations. SENT is a simulated result, not external delivery confirmation.
- **Inspectable workflow**: paginated history shows attempts, errors, keys and template data. The guided sandbox retains full snapshots and action responses; uncertain writes require inspection before explicit recovery. Class, sequence and design views explain the same Java behavior.
- **Scope**: state is in memory and resets on restart. There is no durable broker, cross-process idempotency, key/history eviction or external exactly-once guarantee. Responses are detached mutable copies.

#### API Endpoints
- `POST /api/notification/notifications`
- `GET /api/notification/notifications`
- `GET /api/notification/notifications/{id}`
- `PUT /api/notification/preferences/{userId}`
- `GET /api/notification/preferences/{userId}`
- `GET /api/notification/recipients`
- `POST /api/notification/sim/reset`
- `POST /api/notification/sim/send-otp`
- `POST /api/notification/sim/send-promo-opted-out`
- `POST /api/notification/sim/send-forced-failure`
- `POST /api/notification/sim/retry-outcome`
- `POST /api/notification/sim/send-duplicate`
- `POST /api/notification/sim/concurrent-duplicate-race`
- `GET /api/notification/sim/events`
- `GET /api/notification/sim/snapshot`

---

### 52. Job Scheduler

#### Key Features
- **A Real Cron Parser**: a genuine 5-field Unix cron expression parser and next-fire-time walker (`*`, a single number, comma lists, step values), not a stubbed lookup table.
- **Three Schedule Strategies**: one-time, fixed-rate (self-correcting so it never drifts under load), and cron — all behind one `Schedule` interface, resolved by a `ScheduleFactory`.
- **Race-Free Cancel/Dispatch**: cancelling a job and a worker dispatching it serialize on the same per-job `ReentrantLock`, with `cancelled` re-checked inside that lock — proven with a 200-round repeated concurrency test, not a single lucky pass.
- **Two Misfire Policies**: Fire Immediately (catches up every missed occurrence in a burst) and Skip to Next Occurrence (drops the backlog, jumps to the future) — genuinely different real-world behavior behind one `MisfirePolicy` interface.
- **Deterministic Testability**: a `Clock` abstraction (`SystemClock` live, `ManualClock` for the sandbox and every test) means every scheduling and misfire computation is exercisable without sleeping for real wall-clock time.

#### API Endpoints
- `POST /api/jobscheduler/jobs`
- `GET /api/jobscheduler/jobs`
- `GET /api/jobscheduler/jobs/{id}`
- `POST /api/jobscheduler/jobs/{id}/cancel`
- `GET /api/jobscheduler/jobs/{id}/history`
- `POST /api/jobscheduler/preview`
- `POST /api/jobscheduler/sim/reset`
- `POST /api/jobscheduler/sim/schedule-one-time`
- `POST /api/jobscheduler/sim/schedule-cron`
- `POST /api/jobscheduler/sim/advance-clock`
- `POST /api/jobscheduler/sim/trigger-misfire`
- `POST /api/jobscheduler/sim/cancel-job`
- `POST /api/jobscheduler/sim/race`
- `GET /api/jobscheduler/sim/events`
- `GET /api/jobscheduler/sim/snapshot`

---

### 53. Locker Management

#### Key Features
- **Two Allocation Strategies Behind One Factory**: `SmallestFitFirstAllocationStrategy` (minimizes wasted space) vs `FirstFitAllocationStrategy` (first fitting locker in scan order, genuinely wasteful when it lands on an oversized one) — resolved by `LockerAllocationStrategyFactory` via an `EnumMap`.
- **Race-Free Deposit Allocation**: two couriers whose allocation scan lands on the identical candidate locker can never both claim it — the whole "still EMPTY? claim it" sequence runs under that locker's own fair `ReentrantLock`, and the loser retries against a fresh candidate rather than failing outright. Proven with a 300-round repeated concurrency test and an 8-couriers-vs-3-lockers race asserting exactly `min(couriers, lockers)` succeed.
- **Guarded Locker Lifecycle**: `LockerStatus` declares its own legal-next-states (`EMPTY → OCCUPIED → AWAITING_PICKUP → EMPTY`, a cycle with no terminal state) enforced through one `Locker#transitionTo` gate — the same declared-transition-table idiom as Uber's `RideStatus`.
- **Factory-Generated Pickup Codes**: `PickupCodeFactory` hands out 6-digit codes guaranteed unique against every currently-active code; a wrong or already-consumed code is rejected with `InvalidPickupCodeException`.
- **Isolated Simulation**: a 7-step interactive walkthrough against a completely separate `/sim/*` sandbox — a live 4-courier race for the bank's one scarce SMALL locker, a rejected wrong-code pickup, the real winner's pickup, and a fresh courier reusing the just-freed locker.

#### API Endpoints
- `GET /api/locker/banks`
- `GET /api/locker/banks/{bankId}/lockers`
- `POST /api/locker/deposit`
- `POST /api/locker/pickup`
- `POST /api/locker/sim/reset`
- `POST /api/locker/sim/deposit`
- `POST /api/locker/sim/pickup`
- `POST /api/locker/sim/race`
- `GET /api/locker/sim/events`
- `GET /api/locker/sim/snapshot`

---

### 54. Payment Gateway

#### Key Features
- **Idempotent Double-Submit Protection**: a client retrying the same `idempotencyKey` (e.g. after a timeout) is guaranteed to never be charged twice and always gets back the identical `Payment` — a per-key lock (not a lock-free CAS) wraps the whole check-cache → charge → populate-cache sequence, mirroring Shopping Cart's own idempotent-checkout precedent. Proven with a 300-round repeated 4-way race.
- **Chain of Responsibility Fraud Pipeline**: `VelocityCheckHandler` → `BlacklistCheckHandler` → `AmountLimitHandler`, each able to short-circuit to a rejection — the same `setNext`-linking shape as Logging Framework's handler chain.
- **Strategy-Based Payment Methods**: `PaymentMethodStrategy` (Credit Card / UPI / Wallet), resolved by `PaymentGatewayProcessor` via a `Map`.
- **Guarded Payment Lifecycle**: `PaymentStatus` declares its own legal-next-states (`INITIATED → AUTHORIZED → CAPTURED → REFUNDED` / `FAILED`) enforced through one `Payment#transitionTo` gate — the same idiom as Uber's `RideStatus`.
- **Race-Free Refund**: concurrent refund attempts on one payment serialize on that payment's own `ReentrantLock`; a 300-round repeated test asserts exactly one ever succeeds.
- **Isolated Simulation**: a 7-step interactive walkthrough — a clean charge, tripping the velocity check, a duplicate-charge idempotency demo, a refund, and a live 6-way double-submit race.

#### API Endpoints
- `POST /api/payment/charge`
- `GET /api/payment/{paymentId}`
- `POST /api/payment/{paymentId}/refund`
- `POST /api/payment/sim/reset`
- `POST /api/payment/sim/charge`
- `POST /api/payment/sim/{paymentId}/refund`
- `POST /api/payment/sim/race`
- `GET /api/payment/sim/events`
- `GET /api/payment/sim/snapshot`

---

### 55. Web Crawler

#### Key Features
- **Two Races Closed by One Method**: `WebCrawlerService#processUrl` closes a URL-dedup race (an atomic `ConcurrentHashMap.putIfAbsent` claim, never `containsKey`+`put`) and a per-domain politeness race (a per-domain `ReentrantLock` held across the whole "check last-fetch-time, then update it" sequence) in the same pass — a politeness loser releases its claim and re-queues for a later wave rather than failing outright. Proven with a 300-round repeated test that seeds one wave with a duplicate URL on one domain and two distinct URLs on a second domain, asserting exactly one page per domain every round.
- **Producer-Consumer Frontier**: a `LinkedBlockingQueue` frontier drained in waves of up to 8 URLs, each wave submitted to a fixed worker pool and joined on a `CountDownLatch` before the next wave — the same shape as this repo's Blocking Queue / Thread Pool concurrency primitives, driving a real crawl algorithm instead of a synthetic demo.
- **Strategy-Based URL Filtering**: `UrlFilterStrategy` (Allow All / Respect robots.txt / Domain Allowlist), resolved by `UrlFilterStrategyFactory` via an `EnumMap`.
- **Fully Simulated Fetching**: `PageFetcher` returns deterministic content and two child links per page — never a real outbound HTTP call.
- **Isolated Simulation**: a 5-step interactive walkthrough — seed a job with a duplicate URL and same-domain siblings, dispatch waves until it completes, and a standalone live 6-worker dedup race.

#### API Endpoints
- `POST /api/webcrawler/jobs`
- `GET /api/webcrawler/jobs`
- `GET /api/webcrawler/jobs/{jobId}`
- `GET /api/webcrawler/jobs/{jobId}/pages`
- `POST /api/webcrawler/sim/reset`
- `POST /api/webcrawler/sim/seed`
- `POST /api/webcrawler/sim/{jobId}/dispatch`
- `POST /api/webcrawler/sim/race`
- `GET /api/webcrawler/sim/events`
- `GET /api/webcrawler/sim/snapshot`

---

### 56. Generic Cache Library

#### Key Features
- **Not Another Single-Policy Cache Demo**: `lru-cache` and `ttl-cache` each implement one fixed algorithm from scratch — this module is the pluggable *library design* itself. `CacheBuilder.newBuilder().maximumSize(100).evictionPolicy(LFU).withStats().build()` composes three independent, orthogonal choices (eviction policy x TTL x stats) into genuinely different cache shapes from one fluent API.
- **Segment/Shard-Locked Concurrency**: the same throughput idea real `ConcurrentHashMap`/Guava/Caffeine caches use — keys are partitioned across N independently-locked shards, so concurrent operations on *different* shards never contend while same-key operations (always the same shard) still serialize correctly. `Shard#put` holds its lock across the whole "check capacity → evict if needed → insert" sequence, closing the classic two-step check-then-act eviction race. Proven with a 300-round repeated test asserting a full shard never overshoots its capacity under concurrent puts, plus a deterministic cross-shard independence test using `Integer` keys whose `hashCode()` is fully controlled.
- **Strategy-Based Eviction**: `EvictionPolicy<K>` (LRU/LFU/FIFO), minted fresh per shard by `EvictionPolicyFactory` — deliberately *not* a shared singleton, since each policy holds mutable per-shard bookkeeping.
- **Decorator-Based Stats**: `StatsDecorator` wraps any `Cache<K,V>` and counts hit/miss/eviction without the wrapped `ShardedCache` ever knowing stats exist.
- **Isolated Simulation**: a 6-step interactive walkthrough — fill a small cache past capacity (watch LRU eviction), a real TTL expiry wait, a stats readout, and a live 8-worker 4-shard concurrency race.

#### API Endpoints
- `POST /api/cachelibrary/configure`
- `GET /api/cachelibrary/configure`
- `PUT /api/cachelibrary/{key}`
- `GET /api/cachelibrary/{key}`
- `GET /api/cachelibrary/stats`
- `POST /api/cachelibrary/sim/reset`
- `POST /api/cachelibrary/sim/configure`
- `PUT /api/cachelibrary/sim/{key}`
- `GET /api/cachelibrary/sim/{key}`
- `POST /api/cachelibrary/sim/ttl-demo`
- `POST /api/cachelibrary/sim/race`
- `GET /api/cachelibrary/sim/events`
- `GET /api/cachelibrary/sim/snapshot`

---

### 57. Key-Value Store

#### Key Features
- **Per-Key Atomic Compare-and-Swap**: `KvStoreRepository#cas` performs version validation and replacement inside one `ConcurrentHashMap#compute` operation. Contending updates may block; the map does not promise lock-free progress. The existing 300-round single-race and 200-round multi-wave tests check one winner and the expected version changes, not a nonblocking progress property.
- **Command Pattern for In-Memory Replay**: logged commands rebuild map state from the retained in-memory log. This is not disk durability or recovery after a process restart; both map and log disappear on restart.
- **Ordered Writes and Coherent Snapshots**: SET, CAS and DELETE append inside the key's compute callback before publishing the map change. Key operations share a lifecycle gate; replay, reset and snapshots take its exclusive side. Detached response entries cannot mutate stored state. Independent-key concurrency and paused-append lifecycle races are covered by `KvStoreReplayConcurrencyTest` (RCA-106).
- **Template Method for the Read Path**: `KvReadTemplate` governs both a throwing `GetOperation` and a non-throwing `PeekOperation` — deliberately *not* extended to CAS, whose expiry-and-version check must stay atomic inside `compute()` itself.
- **No Eviction, By Design**: explicitly differentiated from Generic Cache Library (shipped just before this module) — no capacity limit, no eviction policy at all. Every key lives until explicitly deleted or TTL-expired.
- **Live Workspace Recovery**: Store/CAS retain drafts and confirmed responses across module tabs, expose retryable read failures, prevent overlapping submissions and confirm deletion. Only a typed missing-key response is shown as a miss. An interrupted or uncertain write requires inspection and an explicit decision before another write; a read is a snapshot, not proof that an earlier request cannot complete. Recent SET responses are bounded saved snapshots, not a current inventory (RCA-109).
- **Validated API Inputs**: `value`/`newValue` must be strings; empty strings are valid. `ttlSeconds` is an optional positive whole JSON integer (omit or use null for no expiry); `expectedVersion` must be a positive whole JSON integer. Strings, fractions, structured values and TTL overflow receive typed HTTP 400 responses before changing state. CAS experiments accept 1–32 workers, defaulting to eight; the bound is checked before starting workers (RCA-110).
- **Isolated Simulation**: seven acknowledged steps cover reset, SET, GET, in-memory replay, a real TTL check, a selected-worker CAS race and a final server read. Shared controls provide step/play/pause/reset and pacing. Settings persist across tabs; commands/events are bounded for display and mappings use 25-row pages. Java distinguishes readable entries from expired retained mappings and keeps the completed race summary. The sandbox coordinator joins actual workers before permitting reset and detaches returned events/details; pause and browser cancellation do not control JVM scheduling or roll back server work (RCA-111).

#### API Endpoints
- `PUT /api/kvstore/{key}`
- `GET /api/kvstore/{key}`
- `DELETE /api/kvstore/{key}`
- `POST /api/kvstore/{key}/cas`
- `POST /api/kvstore/sim/reset`
- `PUT /api/kvstore/sim/{key}`
- `GET /api/kvstore/sim/{key}`
- `POST /api/kvstore/sim/replay`
- `POST /api/kvstore/sim/ttl-demo`
- `POST /api/kvstore/sim/cas-race`
- `GET /api/kvstore/sim/events`
- `GET /api/kvstore/sim/snapshot`

---

### 58. Coupon / Promotion Engine

#### Key Features
- **Race-Free Redemption Limit**: `Coupon#tryRedeem` holds "read count, compare to limit, increment" as one atomic block under that coupon's own fair `ReentrantLock` — the classic bounded-counter check-then-act race, closed the same way every per-entity-lock module in this portfolio closes it. Proven with a 300-round repeated test racing 12 threads against a coupon with exactly 3 redemptions remaining (exactly 3 succeed, every round) plus a 200-round test with 20 racers against a 5-redemption limit.
- **Chain of Responsibility for Eligibility**: `MinCartValueHandler` → `CategoryRestrictionHandler` → `FirstOrderOnlyHandler`, each able to independently reject with a specific reason — deliberately a different pattern shape than Feature Flag's Composite condition tree, to keep the portfolio's pattern usage varied.
- **Strategy-Based Discounts**: `PercentageOffStrategy` / `FlatOffStrategy` / `BogoStrategy`, resolved by `DiscountStrategyFactory` via an `EnumMap`. BOGO is the one strategy that genuinely depends on `itemCount`, not just the discount value — every 2nd item in the cart is free.
- **Isolated Simulation**: a 5-step interactive walkthrough — a successful apply, a rejected apply showing which eligibility condition failed, and a live 8-worker race against a coupon with only 3 redemptions left.

#### API Endpoints
- `POST /api/coupon`
- `GET /api/coupon/{code}`
- `POST /api/coupon/{code}/apply`
- `POST /api/coupon/sim/reset`
- `POST /api/coupon/sim/{code}/apply`
- `POST /api/coupon/sim/{code}/race`
- `GET /api/coupon/sim/events`
- `GET /api/coupon/sim/snapshot`

---

### 59. Blackjack / Deck of Cards

#### Key Features
- **Lock-Free Shared-Shoe Draw (this module's centerpiece)**: multiple tables share ONE physical `Shoe` — the same way real casinos run several tables off one continuous shuffle. `Shoe#draw` is a single atomic `AtomicInteger#getAndIncrement` into a pre-shuffled, fixed-size, immutable card array — genuinely lock-free, unlike every other race-closing mechanism in this repo. Proven with a 300-round repeated test where 16 threads fully drain a 52-card shoe (every card dealt exactly once, never duplicated, never over-drawn) plus a 200-round "more racers than cards" test.
- **Correct Soft/Hard Ace Handling**: an Ace counts as 11 unless that would bust the hand, in which case it downgrades to 1 — a hand can hold multiple Aces, only as many as needed ever downgrade.
- **Factory-Built Shoe**: `Deck.of(deckCount)` shuffles N standard 52-card decks into one flat `Shoe`.
- **Strategy-Based Dealer Play**: `HitOnSoft17Strategy` vs `StandOnSoft17Strategy` — genuinely different house rules on the one hand that distinguishes them, a soft 17.
- **Declared Round State Machine**: `BETTING → DEALING → PLAYER_TURN → DEALER_TURN → SETTLEMENT`, the same declared-transition-table idiom as Uber's `RideStatus`.
- **Isolated Simulation**: a 6-step interactive walkthrough — play one table by hand, then race 15 tables against a deliberately near-exhausted shared shoe.

#### API Endpoints
- `POST /api/blackjack/tables`
- `GET /api/blackjack/tables`
- `GET /api/blackjack/{tableId}`
- `POST /api/blackjack/{tableId}/deal`
- `POST /api/blackjack/{tableId}/hit`
- `POST /api/blackjack/{tableId}/stand`
- `POST /api/blackjack/sim/reset`
- `POST /api/blackjack/sim/tables`
- `POST /api/blackjack/sim/{tableId}/deal`
- `POST /api/blackjack/sim/{tableId}/hit`
- `POST /api/blackjack/sim/{tableId}/stand`
- `POST /api/blackjack/sim/race`
- `GET /api/blackjack/sim/events`
- `GET /api/blackjack/sim/snapshot`

---

### 60. Workflow / Approval Engine

#### Key Features
- **Approve-vs-Escalate Race (this module's centerpiece)**: a human `approve()` and an automatic timeout `triggerEscalation()` racing on the SAME pending step of the SAME instance. Both serialize on the instance's own fair `ReentrantLock`, holding "is this step (and this exact step index) still current and pending? decide it if so" as one atomic block. Proven with a 300-round repeated test racing the two actions on the identical step (exactly one ever takes effect, never both, never neither) plus a 200-round test with 8 threads racing concurrent approvals.
- **Cumulative Chain of Responsibility**: `ManagerThresholdHandler` → `DirectorThresholdHandler` → `FinanceThresholdHandler` resolve WHICH roles an amount requires — deliberately cumulative (every applicable handler contributes) rather than claim-and-stop, since a $7,500 expense genuinely needs Manager AND Director AND Finance, not just one of them.
- **Declared Instance State Machine**: `PENDING → IN_REVIEW → APPROVED/REJECTED/ESCALATED`, the same declared-transition-table idiom as Uber's `RideStatus`. `ESCALATED` is deliberately non-terminal — it marks a timeout, not a finished workflow, so the escalation target can still resolve the chain.
- **Strategy-Based Escalation Policy**: `AutoEscalateStrategy` (routes the step to the next approver automatically) vs `NotifyOnlyStrategy` (flags it without touching routing at all) — genuinely different policies, not two names for the same behavior.
- **Isolated Simulation**: a 6-step interactive walkthrough — submit a small Manager-only expense and a large Manager→Director→Finance one, approve the large one's Manager step, then a live Director-approve-vs-timeout-escalate race on the Director step.

#### API Endpoints
- `POST /api/workflow`
- `GET /api/workflow/{id}`
- `GET /api/workflow`
- `POST /api/workflow/{id}/approve`
- `POST /api/workflow/{id}/reject`
- `POST /api/workflow/{id}/escalate`
- `POST /api/workflow/sim/reset`
- `POST /api/workflow/sim/submit`
- `POST /api/workflow/sim/{id}/approve`
- `POST /api/workflow/sim/{id}/reject`
- `POST /api/workflow/sim/{id}/race`
- `GET /api/workflow/sim/events`
- `GET /api/workflow/sim/snapshot`

---

## Tech Stack

- **Backend**: Java 17, Spring Boot 3.2, Maven (Single Spring Boot JAR, Port 59190)
- **Frontend**: React 19, Vite 6, React Router 7 (Single SPA, Port 53000, route-level code splitting)

## License

This project's original code and documentation are licensed under the [MIT License](LICENSE).
Copyright (c) 2026 Prem Duvvapu.

Third-party dependencies and materials remain subject to their own licenses and notices;
the project license does not replace those terms.
