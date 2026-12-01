import classModel from '../class-models/proxy';
import source0 from '../examples/proxy/Report.java?raw';
import source1 from '../examples/proxy/ReportStore.java?raw';
import source2 from '../examples/proxy/LazyReportProxy.java?raw';
import source3 from '../examples/proxy/ProxyDemo.java?raw';
import output from '../examples/proxy-output.txt?raw';
import snapshots from '../examples/proxy-snapshots.json';

export default {
  "id": "proxy",
  "summary": "Control access to a report through the same Report contract and create its delegate only when an allowed read needs it. Follow refusal, construction failure, explicit retry and reuse without confusing a proxy with an adapter or decorator.",
  "prerequisites": "Interfaces and Composition: interface-typed calls and retained collaborators. The example explains Supplier as a factory callback and documents its failure and ownership policies.",
  "objectives": [
    "Identify Subject, RealSubject, Proxy and client roles while tracing same-contract dispatch.",
    "Predict creation counts for invalid, refused, failed, retried and cached reads.",
    "Distinguish Proxy access/lifetime intent from Adapter translation and Decorator added behavior, including explicit resource and concurrency limits."
  ],
  "problem": "A client may never open the reports view, and some clients are denied access entirely. Constructing a costly report source eagerly would do unnecessary work before either fact is known. The smallest solution for an always-used, always-allowed source is direct ReportStore construction. When access must be controlled and acquisition delayed, can the client keep calling the same Report.read operation while another object manages when the real subject is reached?",
  "explanation": [
    {
      "title": "Keep one subject contract",
      "text": "Report is the Subject; ReportStore is the RealSubject; LazyReportProxy is the Proxy; ProxyDemo is the client and composition root. Both implementations expose read(String). Report documents exact nonblank IDs, no report-content mutation and possible access/availability refusal. The store also rejects unknown IDs. A same-signature wrapper is not automatically a valid substitute: clients must be allowed to handle its declared failure semantics. A stricter proxy would violate a contract that instead guaranteed every valid read must succeed. This example explicitly permits refusal and does not claim the compiler proves behavioral substitutability."
    },
    {
      "title": "Compare direct and conditional construction",
      "text": "For a small always-needed source, new ReportStore(map) followed by read is enough. A caller can also use an ordinary if check and Supplier when only one call site needs conditional loading. A proxy centralizes that policy for clients that already depend on Report, so callers keep the same operation while access/acquisition vary. ReportStore is only an immutable in-memory stand-in: no network, file or actual expensive measurement occurs. Supplier provides a result but does not guarantee a fresh, distinct object on every get. The injected factory must satisfy this Report contract."
    },
    {
      "title": "Trace validation and refusal before loading",
      "text": "Proxy construction retains a non-null factory and a fixed allowed flag; it does not invoke get. read first calls the same exact-ID guard as the store, then refuses disallowed access with SecurityException(\"access denied\"). A malformed ID therefore gives the input error even on a denied proxy. An allowed valid read reaches factory.get only if delegate is absent. The denied demo proxy and allowed proxy share the same factory counter; refusal leaves it at zero. Authorization here is an assembly-time boolean for one instance, not a real authentication system, revocation check or security boundary against a caller holding the store directly."
    },
    {
      "title": "Choose failure and retry policies explicitly",
      "text": "The first factory invocation in ProxyDemo throws source unavailable. The exception propagates unchanged and delegate stays null; the proxy does not loop, sleep, retry or cache the failure. A later explicit read invokes the factory again. A null factory result instead throws factory returned no report and remains retryable. Once a non-null candidate is assigned, a delegate.read exception leaves that delegate cached. A later unknown-report failure therefore does not recreate the store. No read result is cached by the proxy, and each allowed read still delegates. The contract has no write side effect, so the example does not teach safe retry of payments or file writes."
    },
    {
      "title": "Make identity, data and resources clear",
      "text": "ReportStore copies map membership with Map.copyOf; caller edits after construction cannot change its report text. Keys and values are immutable Strings; the map rejects null keys/values and the store rejects blank IDs. Empty content is allowed, exact whitespace in a nonblank ID or returned content is preserved, and an empty catalog is valid. The proxy keeps one successful delegate for its own lifetime. Its factory may return a shared Report, so no exclusive ownership or fresh-identity guarantee is assumed. No close method or external resource exists. A real file/socket delegate would need explicit ownership, shutdown, failure cleanup and possibly cancellation policies rather than inheriting them from the Proxy name."
    },
    {
      "title": "Bound threading and changing permissions",
      "text": "The delegate field and factory counter are intentionally unsynchronized; confine each proxy and its supplier to one thread. Simultaneous reads could otherwise create multiple subjects or publish state unsafely. Making the field volatile alone would not make check-then-create atomic. A shared implementation must specify locking, failure publication and whether calls are serialized, plus the delegate’s own operation safety. A real revocable permission policy also needs a defined check on each call and a policy for already-acquired resources; this immutable allowed flag deliberately does not implement that."
    },
    {
      "title": "Distinguish structural wrapper intents",
      "text": "Proxy keeps the client’s subject contract and controls access, acquisition or indirection. Adapter translates an incompatible collaborator API into a required contract. Decorator composes added behavior, such as price additions or statistics, through a compatible interface. Similar delegation code can serve different intents, so inspect why the wrapper exists and what it promises. A facade instead offers a cohesive entry point over a subsystem; it need not implement the same subject contract. Avoid a proxy when a direct source and a visible composition-time decision suffice. Extra wrapper identity, hidden first-call work and failure timing make debugging and ownership harder. No framework-generated proxy mapping is inferred from Spring annotations."
    }
  ],
  "quiz": {
    "prompt": "An allowed proxy’s factory returns a Report on its first invocation. That delegate throws for missing ID, then succeeds for audit. If both reads are explicit client calls, how many factory invocations occur?",
    "options": [
      {
        "id": "retained",
        "text": "One: the successful delegate is retained even when its first read throws",
        "correct": true,
        "feedback": "Correct. Assignment to delegate occurs before read. Only creation failure/null leaves the field absent; a delegate read failure does not clear it."
      },
      {
        "id": "twice",
        "text": "Two: every failed read discards its delegate",
        "feedback": "This implementation keeps a successfully acquired delegate. The next explicit call reuses it, so a missing-ID read does not cause another creation."
      },
      {
        "id": "none",
        "text": "Zero: implementing the same interface removes the need for a real subject",
        "feedback": "The proxy controls access but does not implement report lookup itself. The first allowed valid read still needs a supplied Report delegate."
      },
      {
        "id": "automatic",
        "text": "An unbounded number: the proxy automatically retries until lookup succeeds",
        "feedback": "There is no retry loop. Each explicit call either validates/refuses, attempts one creation if absent, or invokes the retained delegate once."
      }
    ]
  },
  "exercise": "Design an ImageSource interface with describe(nonblank exact imageId), an immutable map-backed real source and a single-thread-confined lazy access proxy. A fixed per-proxy permission flag denies access before invoking its factory; invalid IDs are rejected before permission checks. The factory may throw or return null, leaving creation retryable on a later explicit call. Once acquired, keep the delegate even when describe throws; do not cache descriptions. Use counters to show direct use, refusal, one failed creation, a successful retry and later reuse. No real image resource, framework proxy or network is involved.",
  "rubric": [
    "State the shared contract, including invalid IDs, denial, availability failure and unknown images. Compare direct construction and a plain conditional call before justifying a proxy.",
    "Assert zero factory invocations after proxy construction, invalid input and denied valid input. Use a different image ID and text from the report example.",
    "Test a throwing supplier and a null-result supplier; each explicit call attempts at most one acquisition and a later repair can succeed. Assert exact counts, not just returned text.",
    "After successful creation, make a delegate operation fail and then succeed. Verify one retained delegate, no description cache and no extra factory invocation; supply a custom implementation through the interface.",
    "Defensively snapshot input map membership, retain exact IDs/content whitespace, and document fixed permissions, direct-access bypass, supplier aliasing, absent resource ownership and single-thread confinement. Distinguish intent from Adapter and Decorator."
  ],
  "pitfalls": [
    "Same signatures establish an API shape; the documented accepted inputs and failures determine whether clients can safely substitute a proxy.",
    "Lazy construction shifts work and possible failure to the first allowed valid call. It does not make acquisition free or automatically retry-safe.",
    "A successfully created delegate survives read failures here. Another policy is possible, but must be specified and tested.",
    "A framework annotation or generated object is not verified application Proxy teaching evidence. Browser steps replay results; no JVM or real resource is started."
  ],
  "module": {
    "path": "/learning-path",
    "title": "Inspect candidate wrappers by their contract",
    "text": "No positive application Proxy mapping is established by E23. The verified evidence here is the standalone Report family and independent supplier/delegate tests. A Spring-managed service or framework-generated proxy does not establish this particular application-level access and lazy-acquisition contract. Use system practice to inspect a real wrapper’s client, required interface, acquisition timing and refusal policy before assigning a pattern. Similar same-contract wrappers may instead be Decorators; no production wrapper is renamed or retrofitted in this lesson.",
    "sources": [
      "frontend/src/learning/examples/proxy/Report.java",
      "frontend/src/learning/examples/proxy/ReportStore.java",
      "frontend/src/learning/examples/proxy/LazyReportProxy.java",
      "backend/src/test/java/com/lld/learning/ProxyLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "A proxy controls access to a subject through the same client-facing contract; compatible syntax alone does not prove behavioral substitution.",
    "Specify validation, refusal, creation failure, explicit retry and retained-delegate behavior independently.",
    "Own permission, supplier identity, resources and threading policies explicitly; do not infer them from the pattern name."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher; structural patterns)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    },
    {
      "title": "Oracle Java 17 API: Supplier does not require fresh results",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/function/Supplier.html"
    },
    {
      "title": "Oracle Java 17 API: Map.copyOf snapshot and null restrictions",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html#copyOf(java.util.Map)"
    }
  ],
  classModel,
  visual: {"title": "Refusal, failed creation and explicit retry, recorded from Java", "summary": "Recorded Java results · select a verified step; the browser does not execute Java", snapshots },
  code: [{ filename: "proxy/Report.java", source: source0 }, { filename: "proxy/ReportStore.java", source: source1 }, { filename: "proxy/LazyReportProxy.java", source: source2 }, { filename: "proxy/ProxyDemo.java", source: source3 }],
  output,
  run: "javac --release 17 -d out proxy/Report.java proxy/ReportStore.java proxy/LazyReportProxy.java proxy/ProxyDemo.java\njava -cp out com.lld.learning.examples.proxy.ProxyDemo"
};
