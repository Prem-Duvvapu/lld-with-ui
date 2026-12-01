export default {
  "title": "Subject, registered observers and immutable notices",
  "summary": "Bulletin snapshots recipients, then invokes NoticeObserver synchronously; NoticeLog stores a separate projection of each event.",
  "classes": [
    {
      "name": "Bulletin",
      "kind": "public final class",
      "source": "observer/Bulletin.java",
      "description": "Concrete subject with identity-unique subscriptions, registration order and a per-publication membership snapshot.",
      "fields": [
        "- observers: List<NoticeObserver> {final}",
        "- publishing: boolean"
      ],
      "methods": [
        "+ subscribe(observer: NoticeObserver): boolean",
        "+ unsubscribe(observer: NoticeObserver): boolean",
        "+ subscriberCount(): int",
        "+ publish(notice: Notice): int"
      ]
    },
    {
      "name": "NoticeObserver",
      "kind": "public interface",
      "source": "observer/NoticeObserver.java",
      "description": "Callback protocol; a RuntimeException becomes one failed callback under Bulletin policy. Errors propagate. No acknowledgement protocol is supplied.",
      "fields": [],
      "methods": [
        "+ onNotice(notice: Notice): void {abstract}"
      ]
    },
    {
      "name": "NoticeLog",
      "kind": "public final class",
      "source": "observer/NoticeLog.java",
      "description": "Concrete observer retaining exact text in an unbounded private list; messages returns an immutable snapshot.",
      "fields": [
        "- messages: List<String> {final}"
      ],
      "methods": [
        "+ onNotice(notice: Notice): void",
        "+ messages(): List<String>"
      ]
    },
    {
      "name": "Notice",
      "kind": "public record",
      "source": "observer/Notice.java",
      "description": "Immutable validated event; its one String component preserves whitespace and has a generated accessor.",
      "fields": [
        "- text: String {final}"
      ],
      "methods": [
        "+ Notice(text: String)",
        "+ text(): String"
      ]
    }
  ],
  "relationships": [
    {
      "from": "Bulletin",
      "to": "NoticeObserver",
      "kind": "Association",
      "explanation": "The subject retains registered observer objects and dispatches through their interface. Identity, rather than equals, defines duplicate registration.",
      "multiplicity": "One subject has 0..* registered observers; an observer may subscribe to 0..* subjects.",
      "navigation": "Bulletin \u2192 NoticeObserver; observers need not retain the subject. A callback may independently capture it."
    },
    {
      "from": "NoticeLog",
      "to": "NoticeObserver",
      "kind": "Realization",
      "explanation": "NoticeLog implements onNotice and stores the event text; arbitrary clients can implement their own callback.",
      "multiplicity": "Each log is one observer object; registration lifetime is separate from object lifetime.",
      "navigation": "The realization triangle points to NoticeObserver."
    },
    {
      "from": "NoticeObserver",
      "to": "Notice",
      "kind": "Dependency",
      "explanation": "The callback signature accepts the event; the interface declares no event field.",
      "multiplicity": "One event argument per invocation; a publication may have zero recipients.",
      "navigation": "NoticeObserver \u2192 Notice in the parameter type."
    },
    {
      "from": "Bulletin",
      "to": "Notice",
      "kind": "Dependency",
      "explanation": "publish receives a validated immutable event and passes the same event to each captured recipient.",
      "multiplicity": "One event object per publication call, shared with 0..* captured observers.",
      "navigation": "Bulletin \u2192 Notice during dispatch; the subject retains no event field."
    },
    {
      "from": "NoticeLog",
      "to": "Notice",
      "kind": "Dependency",
      "explanation": "The log reads notice.text and retains its immutable String value, not a mutable event object.",
      "multiplicity": "One text append per successful callback, including repeated publication of the same event.",
      "navigation": "NoticeLog \u2192 Notice in onNotice."
    }
  ],
  "notes": [
    "Subscription is a retained association, not lifecycle composition or a guarantee of delivery across process failures.",
    "RuntimeException isolation, Error propagation, rejected nested publication and next-publication membership changes are explicit policies of this example, not universal Observer rules.",
    "The event record has immutable String content. No subscriber thread, durable queue, retry, rollback, bounded retention or concurrency guarantee exists.",
    "Generated record accessor text is shown; generated equals/hashCode/toString, lambdas, demo wiring and JDK collections are omitted. Complete normal-size text remains under pair selection."
  ]
};
