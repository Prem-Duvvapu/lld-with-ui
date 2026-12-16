export default {
  title: 'Notification System — Design Details',
  requirements: [
    'Send a notification to a recipient over a chosen channel (Email, SMS, Push, WhatsApp), carrying arbitrary template data.',
    'Every notification type (OTP, Transactional, Promotional, Alert) carries an inherent default priority, overridable per request.',
    'Respect per-recipient, per-type, per-channel opt-out preferences — an opted-out send is suppressed, never delivered.',
    'Idempotent sends: the same key and matching payload resolve to one notification and one queue admission; conflicting reuse returns 409. Retries are separate delivery attempts, not an external exactly-once guarantee.',
    'Priority-ordered dispatch: higher priority wins among currently queued notifications, with admission ID breaking ties. Running work is not preempted and completion order can differ with several workers.',
    'Retry with exponential backoff on channel failure, up to a configurable attempt budget, then a terminal FAILED status.',
  ],
  entities: [
    {
      name: 'NotificationService',
      description: 'Facade the controller delegates to wholesale. Owns the production repository/channel factory plus a completely separate, isolated sandbox pair for the /sim/* engine.',
      fields: [
        { name: 'pendingQueue', type: 'PriorityBlockingQueue<Notification>', description: 'Ordered by Priority then monotonic admission ID; wall-clock ties or changes do not decide FIFO order' },
        { name: 'idempotencyLocks', type: 'ConcurrentHashMap<String, ReentrantLock>', description: 'Per-idempotency-key lock guarding the check-then-act race' },
        { name: 'idempotencyIndex', type: 'ConcurrentHashMap<String, Long>', description: 'Which notification a key already resolved to' },
      ],
      methods: [
        { name: 'send(recipientId, type, channel, templateData, idempotencyKey, priorityOverride)', returns: 'Notification', description: 'Atomically checks the idempotency key and either returns the existing notification or creates, persists and (only if newly created) enqueues a new one' },
        { name: 'drainOnce()', returns: 'Notification', description: 'Inspection-only single attempt, requeueing RETRYING work. Live workers use the shared attempt logic with backoff and interruption cleanup' },
      ],
    },
    {
      name: 'Notification',
      description: 'One message: who, what kind, which channel, current lifecycle status, and how many delivery attempts it has made.',
      fields: [], methods: [],
    },
    {
      name: 'NotificationStatus',
      stereotype: 'enum',
      description: 'PENDING -> SENT | RETRYING | SUPPRESSED | FAILED; RETRYING -> SENT | FAILED. A declared transition table enforced through one gate, the same idiom as uber.model.RideStatus.',
      fields: [], methods: [
        { name: 'canTransitionTo(next)', returns: 'boolean', description: '' },
      ],
    },
    {
      name: 'NotificationChannel',
      stereotype: 'interface',
      description: 'Strategy: EmailChannel, SmsChannel, PushChannel and WhatsAppChannel each simulate a delivery with a configurable failure probability, resolved by NotificationChannelFactory.',
      fields: [], methods: [{ name: 'send(notification)', returns: 'void', description: 'Throws ChannelDeliveryException on simulated failure' }],
    },
    {
      name: 'NotificationChannelFactory',
      description: 'Resolves a ChannelType to an already-registered NotificationChannel instance; this is a registry/simple factory, not the GoF Factory Method pattern. The production constructor wires the four real channel beans; a map constructor lets tests and the /sim/* sandbox swap in channels with forced failure rates.',
      fields: [], methods: [{ name: 'getChannel(type)', returns: 'NotificationChannel', description: 'Throws UnsupportedChannelException if no implementation is registered' }],
    },
    {
      name: 'RetryPolicy',
      stereotype: 'interface',
      description: 'Strategy for whether and how long to wait before another delivery attempt. ExponentialBackoffRetryPolicy is the one production implementation: delay doubles each attempt up to a max, capped at a max attempt count.',
      fields: [], methods: [
        { name: 'shouldRetry(attemptCount)', returns: 'boolean', description: '' },
        { name: 'backoffFor(attemptCount)', returns: 'Duration', description: '' },
      ],
    },
    {
      name: 'UserPreference',
      description: 'One recipient\'s opt-in/opt-out choice for a specific (type, channel) pair. Checked at send time; an opted-out combination transitions the notification straight to SUPPRESSED without ever touching a channel.',
      fields: [], methods: [],
    },
  ],
  designPatterns: [
    { name: 'Strategy Pattern (NotificationChannel)', used: true, explanation: 'NotificationChannel is the delivery strategy boundary. The four demo implementations simulate failure probabilities; they do not implement external delivery protocols.' },
    { name: 'Strategy Pattern (RetryPolicy)', used: true, explanation: 'ExponentialBackoffRetryPolicy computes backoff and attempt budget; a different policy (e.g. fixed-delay, no-retry) would be a drop-in replacement.' },
    { name: 'Factory Pattern', used: true, explanation: 'NotificationChannelFactory centralizes ChannelType-to-implementation resolution in one place instead of scattering it across call sites.' },
    { name: 'Facade Pattern', used: true, explanation: 'NotificationService is the single entry point the controller talks to, hiding the production/sandbox split and the priority queue/worker pool behind it.' },
  ],
  principles: [
    { name: 'Single Responsibility Principle (SRP)', description: 'NotificationRepository only stores and looks up notifications and preferences; all dispatch, retry and idempotency logic lives in NotificationService; all delivery simulation lives in the channel implementations.' },
    { name: 'Open/Closed Principle (OCP)', description: 'The dispatch loop accepts the existing interfaces. Adding a channel also changes ChannelType, registry wiring and relevant UI/sandbox choices; composition is not closed to every edit.' },
    { name: 'Dependency Inversion Principle (DIP)', description: 'Dispatch depends on NotificationChannel and RetryPolicy contracts. Registry and sandbox composition deliberately know the concrete implementations.' },
  ],
  oopConcepts: [
    { name: 'Polymorphism', description: 'send() and shouldRetry()/backoffFor() dispatch to completely different logic per concrete channel/policy without a single instanceof check in the service.' },
    { name: 'Encapsulation', description: 'Service transitions use one gate and API responses are detached snapshots. Notification remains a mutable Java model; returned copies are not immutable products.' },
  ],
  extensibility: [
    { area: 'A new delivery channel (e.g. Slack, in-app)', description: 'A new NotificationChannel implementation plus one NotificationChannelFactory registration — the dispatch loop is untouched.', difficulty: 'Easy' },
    { area: 'Per-recipient rate limiting (max N notifications/hour)', description: 'A check alongside the preference check in createAndClaim, backed by a small per-recipient counter — additive, not a redesign.', difficulty: 'Medium' },
    { area: 'Batched digest notifications (roll up several into one)', description: 'A materially different dispatch model — a scheduled aggregation window instead of one-shot immediate dispatch.', difficulty: 'Hard' },
  ],
  tradeoffs: [
    'In-memory state, queue and idempotency keys disappear on restart; there is no broker, persistent outbox, retention policy or external exactly-once guarantee.',
    'Preferences are checked at admission. Editing a preference affects new notifications rather than cancelling already-admitted work.',
    'Worker shutdown interrupts backoff and retains unfinished work in memory; an uncooperative real sender can prevent bounded cleanup. Real provider integration needs its own cancellation and delivery-idempotency contract.',

    'Delivery is simulated with a configurable failure probability rather than calling a real email/SMS provider — this module is about the dispatch machinery (priority, retry, idempotency), not third-party integration.',
    'A fixed worker pool waits during retry backoff. High priority cannot interrupt a running send or sleeping worker, and sustained high-priority traffic can starve lower priority work.',
  ],
  summary: 'A notification dispatch service whose centerpiece is a check-then-act race closed by a per-idempotency-key lock: two concurrent sends carrying the same key resolve to exactly one notification and one enqueue, verified by a 200-round repeated concurrency test after an early draft (enqueuing based on status alone, which a duplicate call also observes as PENDING) was caught by exactly that test. Priority-ordered dispatch, per-preference suppression, and exponential-backoff retry round out the pipeline, with a fully isolated /sim/* sandbox for the interactive walkthrough.',
  highlights: [
    'The idempotency guarantee: a per-key ReentrantLock (lazily created via computeIfAbsent) guards check-and-record as one atomic step, and only the call that actually created the notification may enqueue it — a duplicate call resolving to the same still-PENDING instance must not enqueue it again.',
    'A real Strategy + Factory for delivery channels: four simulated channels behind one interface, resolved from a registry. Real provider adapters are outside this demo.',
    'Priority dispatch that costs nothing extra: every Java enum is Comparable by ordinal, so HIGH.compareTo(LOW) < 0 falls out of the enum declaration order for free.',
    'A declared NotificationStatus transition table (mirroring uber.model.RideStatus) enforced through one gate, so an ordinary service transitions are validated; direct model mutation is not a security boundary.',
  ],
};
