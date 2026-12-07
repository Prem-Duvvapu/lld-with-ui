import classModel from '../class-models/observer';
import source0 from '../examples/observer/Notice.java?raw';
import source1 from '../examples/observer/NoticeObserver.java?raw';
import source2 from '../examples/observer/Bulletin.java?raw';
import source3 from '../examples/observer/NoticeLog.java?raw';
import source4 from '../examples/observer/ObserverDemo.java?raw';
import output from '../examples/observer-output.txt?raw';
import snapshots from '../examples/observer-snapshots.json';

export default {
  "id": "observer",
  "summary": "Register independent observers, publish one immutable notice and trace recipient snapshots, subscription changes, failures and rejected nested publication.",
  "prerequisites": "Interfaces and Association. A retained callback reference neither transfers ownership nor creates a background worker.",
  "objectives": [
    "Identify an actual Subject, Observer, concrete observer and publication with registered recipients.",
    "Predict identity duplicates, callback order and membership changes during dispatch.",
    "Separate local failure and reentrancy policies from universal Observer claims or production guarantees."
  ],
  "problem": "A community desk posts a notice to a feed and audit view. ObserverDemo first directly appends to both lists: sensible for a permanently fixed pair. If every producer also knows every later sink, new views require producer edits and a feed can accidentally receive the same notice twice. Bulletin stores subscriptions and publishes through NoticeObserver. Construct a notice once, publish once, and let independently registered objects react. Do not also call a registered feed directly.",
  "explanation": [
    {
      "title": "Execute direct calls before adding subscriptions",
      "text": "The demo first appends \"  Open  \" to directFeed and directAudit. This is smaller for fixed dependencies and exposes ordinary call order. The growing requirement is independently registered views, not compulsory background execution. Bulletin moves fan-out behind a protocol so producers need not name each sink. It does not decide when the business should emit an event or eliminate construction and subscription wiring."
    },
    {
      "title": "Map actual subject and observer roles",
      "text": "Bulletin is the Subject; NoticeObserver is the callback protocol with onNotice(Notice). NoticeLog is a ConcreteObserver storing exact event text. Two log objects have independent histories even though they share a concrete type. Other callbacks change membership or attempt nested publication; the subject knows only the interface. Notice is a validated immutable record containing a nonblank nonnull String. Each callback receives the same immutable event. messages returns an immutable list snapshot; each log owns its separate mutable history."
    },
    {
      "title": "Specify identity, order and lifetime",
      "text": "subscribe rejects null and returns true only for a new object identity. Registering that exact observer again returns false; distinct observers whose equals returns true remain distinct subscriptions. unsubscribe also uses identity, rejects null and returns false if absent. Registration order is invocation order; removal followed by re-registration appends at the end. The subject strongly retains callbacks, including their captured objects, until unsubscription or subject release. There is no weak-reference policy, automatic disposal or bounded history."
    },
    {
      "title": "Capture recipients before callbacks",
      "text": "publish copies membership before invoking any observer. Callbacks may subscribe or unsubscribe, but those changes affect the next publication. In Change, the first callback removes audit and subscribes late. The captured audit still receives Change; late waits. After removing that membership-changing callback, Next reaches feed and late, while audit retains its historical messages. Snapshot membership is not a transaction over callback side effects. Earlier appends and membership edits survive later callback failures."
    },
    {
      "title": "Declare failure and reentrancy policies",
      "text": "Every RuntimeException is caught per callback, counted once and followed by the next recipient. The int result is failed attempts, not a durable-delivery acknowledgement. There is no retry or rollback. Error propagates and skips remaining callbacks, but finally resets the publication guard. Nested publish on this same subject throws IllegalStateException before any nested dispatch. If that exception escapes a callback, outer publish counts it and continues; if the callback handles it, outer publish need not count a failure. Another subject is independent. Null events reject before the reentrancy check. Observer itself mandates none of these policies."
    },
    {
      "title": "Bound execution and delivery claims",
      "text": "Callbacks run synchronously on the publisher thread; a slow observer delays the call. Bulletin and NoticeLog are thread confined, with no atomic concurrent registration or publication guarantee. Identity-unique subscriptions do not deduplicate events: publishing the same Notice twice gives two reactions. One attempt per captured recipient in a normally completed dispatch is not end-to-end exactly-once delivery. Membership copying costs O(n) per publication; log history is unbounded. Asynchrony, backpressure, durable queues, retries and bounded views require separately designed protocols."
    },
    {
      "title": "Compare Observer, Mediator and polling",
      "text": "Observer sends an event to independent subscribed reactions. Mediator centralizes collaboration decisions among participants, such as deciding which desk may reserve a room; merely forwarding a notice does not establish that role. A direct callback without registration can be a simple dependency. Browser polling asks for snapshots and is not the server’s subject/subscriber publication. Prefer direct calls for one required sequential collaborator or a core transactional workflow; use Observer when independent reactions are real and failure, ordering and subscription lifetime are specified."
    }
  ],
  "quiz": {
    "prompt": "A and B are subscribed. A removes B, adds C and throws RuntimeException during X. On Y, A repeats those actions and throws again. Which callbacks are attempted?",
    "options": [
      {
        "id": "snapshot",
        "text": "X: A then B; Y: A then C; one failure per publish",
        "correct": true,
        "feedback": "Correct. X captured A and B before A changed membership. Y captures A and C. Re-registering C is ignored by identity, and RuntimeException does not stop later callbacks."
      },
      {
        "id": "live",
        "text": "X: A then C; Y: A then C; one failure per publish",
        "feedback": "X walks the captured recipient list. B still receives X, and the new C waits until Y."
      },
      {
        "id": "stop",
        "text": "Only A on both; one failure per publish",
        "feedback": "RuntimeException is isolated per callback. Error would stop dispatch, but that is a different exception policy."
      },
      {
        "id": "rollback",
        "text": "X: A then B; Y: A then B; membership rolls back on failure",
        "feedback": "No rollback occurs. Membership edits happened before the exception and remain for Y."
      }
    ]
  },
  "exercise": "Design a separate workshop attendance subject publishing immutable Arrival(code) events to a sign-in view and a headcount view. Validate nonblank code without trimming. Declare identity-unique registration, synchronous registration-order dispatch, snapshot membership and a RuntimeException failure count. Reject nested publication on the same subject. Execute a direct two-call baseline first. Add a callback removing headcount and registering a late view during dispatch. Do not call registered views directly as well. Keep publication separate from payment or database operations.",
  "rubric": [
    "Independently assert exact first and next recipient order across mid-dispatch removal and registration. Distinguish duplicate identity from distinct equal observer objects.",
    "Inject RuntimeException before a healthy observer: report one failure and still deliver to the healthy observer. Preserve earlier side effects without implicit retry.",
    "Prove nested publication delivers no nested event. Check guard recovery after callback failures and after Error; explain that Error skips later recipients.",
    "Reject null events/subscriptions and blank codes without membership or view edits. Verify immutable returned view snapshots and preserved older snapshots.",
    "Publish one event object twice and observe two reactions. Unsubscribe and show only future dispatch is affected. Explain thread confinement, retained captures, unbounded history and absent durable exactly-once guarantees."
  ],
  "pitfalls": [
    "Directly calling a registered observer as well as publishing duplicates its side effect.",
    "Identity-unique registration does not deduplicate repeated events or guarantee exactly-once delivery.",
    "RuntimeException isolation is not rollback; Error handling is a separate policy.",
    "Production notifier equality and nested-call behavior differ from this teaching subject."
  ],
  "module": {
    "path": "/inventory-management",
    "title": "Inspect Inventory alert publication",
    "text": "E09 is a verified positive mapping. InventoryService.emitAlert builds one StockAlert and calls targetNotifier.publish once. InAppStockAlertObserver is already registered, so an extra direct callback duplicates the feed. StockAlertNotifier retains a CopyOnWriteArrayList, iterates in list order and catches RuntimeException per observer, logging to stderr and continuing. Error is not caught. registerObserver uses contains equality and separate check/add, unlike this lesson’s identity policy; uniqueness under concurrent registration is not guaranteed. Production has no same-subject nested-publication guard. InAppStockAlertObserver retains the latest 100 alert references and returns a copied list; StockAlert is mutable, unlike Notice. LoggingStockAlertObserver writes a log line. Dedicated tests exercise both real observers, failure isolation and a real service stock crossing producing one feed entry. These are inspected local behaviors, not universal Observer guarantees.",
    "sources": [
      "backend/src/main/java/com/lld/inventory/observer/StockAlertObserver.java",
      "backend/src/main/java/com/lld/inventory/observer/StockAlertNotifier.java",
      "backend/src/main/java/com/lld/inventory/observer/InAppStockAlertObserver.java",
      "backend/src/main/java/com/lld/inventory/observer/LoggingStockAlertObserver.java",
      "backend/src/main/java/com/lld/inventory/service/InventoryService.java",
      "backend/src/main/java/com/lld/inventory/model/StockAlert.java"
    ]
  },
  "summaryPoints": [
    "Observer needs actual registration and callback publication; extra direct calls can duplicate reactions.",
    "Order, identity, snapshot timing, exceptions and reentrancy are explicit local choices.",
    "A synchronous callback attempt is neither a transaction, durable delivery nor browser polling."
  ],
  "references": [
    {
      "title": "Java 17 CopyOnWriteArrayList snapshot iteration",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CopyOnWriteArrayList.html"
    },
    {
      "title": "Java 17 RuntimeException",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/RuntimeException.html"
    }
  ],
  "run": "javac --release 17 -d out observer/Notice.java observer/NoticeObserver.java observer/Bulletin.java observer/NoticeLog.java observer/ObserverDemo.java\njava -cp out com.lld.learning.examples.observer.ObserverDemo"
,
 classModel, output,
 visual: { title: 'One notice and changing subscriber membership', summary: 'Recorded canonical Java results · step selection does not execute Java', snapshots },
 code: [{ filename: 'observer/Notice.java', source: source0 }, { filename: 'observer/NoticeObserver.java', source: source1 }, { filename: 'observer/Bulletin.java', source: source2 }, { filename: 'observer/NoticeLog.java', source: source3 }, { filename: 'observer/ObserverDemo.java', source: source4 }]
};
