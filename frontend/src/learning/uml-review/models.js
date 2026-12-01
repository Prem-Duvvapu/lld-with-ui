// Authored projections of one canonical Java protocol. Geometry executes no rules.
const source = 'umlreview/Reservation.java';
const summary = 'One sequential reservation for R1: DRAFT → REQUESTED → APPROVED → CANCELLED. Invalid request and approval after cancellation return rejected Outcome values without writes.';

export const classModel = {
  title: 'Reservation types and retained links', summary,
  classes: [
    { name: 'Reservation', kind: 'public final class', source, description: 'One aggregate retains a member identity and attendee history. Its methods enforce source states; room R1 is a constant return value, not a retained Room object.',
      fields: ['- member: Member {final}', '- state: ReservationState', '- attendees: int'],
      methods: ['+ Reservation(member: Member)', '+ request(attendees: int): Outcome', '+ approve(): Outcome', '+ cancel(): Outcome', '+ member(): Member', '+ roomId(): String', '+ state(): ReservationState', '+ attendees(): int', '+ isComplete(): boolean', '- accepted(): Outcome', '- rejected(reason: String): Outcome'] },
    { name: 'Member', kind: 'public record', source: 'umlreview/Member.java', description: 'Immutable identity value with a nonblank id. Many reservations can retain the same Member; this is not the external Member actor and validates no credentials.',
      fields: ['- id: String {final}'], methods: ['+ Member(id: String)', '+ id(): String'] },
    { name: 'ReservationState', kind: 'public enum', source: 'umlreview/ReservationState.java', description: 'DRAFT, REQUESTED, APPROVED and CANCELLED. An enum alone does not enforce transitions.',
      fields: ['+ DRAFT: ReservationState {static final}', '+ REQUESTED: ReservationState {static final}', '+ APPROVED: ReservationState {static final}', '+ CANCELLED: ReservationState {static final}'], methods: [] },
    { name: 'Outcome', kind: 'public record', source: 'umlreview/Outcome.java', description: 'Immutable observation of a normal command return. Earlier outcomes remain snapshots after the reservation changes. Its public constructor permits arbitrary values; the guarantees described here apply to Reservation-produced outcomes.',
      fields: ['- accepted: boolean {final}', '- state: ReservationState {final}', '- rejection: String {final}'], methods: ['+ Outcome(accepted: boolean, state: ReservationState, rejection: String)', '+ accepted(): boolean', '+ state(): ReservationState', '+ rejection(): String'] },
    { name: 'ReservationClient', kind: 'public final class', source: 'umlreview/ReservationClient.java', description: 'The actual caller object in the sequence view. It delegates all three commands and implements no role checks.',
      fields: ['- reservation: Reservation {final}'], methods: ['+ ReservationClient(reservation: Reservation)', '+ request(attendees: int): Outcome', '+ approve(): Outcome', '+ cancel(): Outcome'] },
  ],
  relationships: [
    { from: 'Reservation', to: 'Member', kind: 'Association', explanation: 'The constructor requires and retains one Member value; no exclusive ownership or destruction rule is imposed.', multiplicity: 'Each Reservation has exactly 1 Member; a Member may be referenced by 0..* Reservations.', navigation: 'Reservation → Member via member(); Member stores no reverse reservation reference.' },
    { from: 'ReservationClient', to: 'Reservation', kind: 'Association', explanation: 'The injected reservation is retained, and multiple clients may share the same aggregate under sequential use.', multiplicity: 'Each ReservationClient has exactly 1 Reservation; a Reservation may have 0..* clients.', navigation: 'ReservationClient → Reservation only. Reservation has no client field.' },
    { from: 'Reservation', to: 'Outcome', kind: 'Dependency', explanation: 'Commands construct and return an Outcome; the aggregate does not retain it.', multiplicity: 'A dependency gives no retained-link cardinality.', navigation: 'Reservation uses Outcome as a returned value.' },
    { from: 'Reservation', to: 'ReservationState', kind: 'Association', explanation: 'The current enum value is retained in state. Legal commands are enforced by methods, not by this connector.', multiplicity: 'Each Reservation has 1 current ReservationState; an enum value can be used by 0..* Reservations.', navigation: 'Reservation → ReservationState; the enum has no reverse references.' },
    { from: 'Outcome', to: 'ReservationState', kind: 'Association', explanation: 'Outcome retains a state observation. Reservation returns nonnull states; arbitrary public Outcome construction is outside that guarantee.', multiplicity: 'Public record construction allows 0..1 state per Outcome; every Reservation-produced Outcome has exactly 1. A state can be referenced by 0..* outcomes.', navigation: 'Outcome → ReservationState through state().' },
    { from: 'ReservationClient', to: 'Outcome', kind: 'Dependency', explanation: 'The client forwards the returned Outcome without retaining it.', multiplicity: 'No retained-link count is claimed.', navigation: 'ReservationClient uses Outcome in return signatures.' },
  ],
  notes: ['This source-curated view lists the five domain/caller types. UmlReviewDemo, JDK dependencies and generated record equality/hash/string and enum utility methods are omitted.', 'A plain association is not automatically bidirectional. Multiplicity counts possible links; it cannot enforce room-wide capacity or actor permissions.', 'Member actor, member : Member identity and client : ReservationClient are distinct concepts. No Coordinator Java class is implied by the use-case role.', 'No Room object, repository, lock, database, transaction or authentication subsystem exists. Two different reservations can both be approved for R1.'],
};

export const useCaseModel = {
  kind: 'use-case', title: 'Reservation goals and subject', summary,
  width: 850, height: 560,
  boundary: { label: 'Single reservation protocol', x: 260, y: 30, width: 550, height: 490,
    description: 'Software for one already constructed R1 reservation. Creating the identity and aggregate, room scheduling, authentication and physical access are outside this subject. Containment identifies scope, not ownership.' },
  actors: [
    { id: 'member', label: 'Member', x: 110, y: 140, description: 'External participant role requesting or cancelling a reservation. This role is not the retained Member identity record and is not verified by this Java API.' },
    { id: 'coordinator', label: 'Coordinator', x: 110, y: 390, description: 'External role reviewing and approving a request. This is a requirements responsibility, not a Java subclass, credential or implemented authorization check. Any caller with a Reservation reference can invoke approve().' },
  ],
  useCases: [
    { id: 'request', label: 'Request reservation', x: 530, y: 140, rx: 145, ry: 40, description: 'Member goal: submit 1..4 attendees from DRAFT, yielding REQUESTED. Invalid input or a non-DRAFT source returns rejection and preserves fields.' },
    { id: 'approve', label: 'Approve reservation', x: 530, y: 300, rx: 145, ry: 40, description: 'Coordinator goal: approve an existing REQUESTED reservation, yielding APPROVED. Every other source returns rejection. No room-wide vacancy is promised.' },
    { id: 'cancel', label: 'Cancel reservation', x: 530, y: 440, rx: 145, ry: 40, description: 'Member goal: cancel from REQUESTED or APPROVED, retaining attendee history and completing as CANCELLED. From DRAFT or CANCELLED it returns rejection.' },
  ],
  relationships: [
    { id: 'member-request', kind: 'association', from: 'member', to: 'request', points: [[132, 132], [385, 140]], description: 'Member participates in requesting. The plain line is not a synchronous call or ordering arrow.' },
    { id: 'member-cancel', kind: 'association', from: 'member', to: 'cancel', points: [[130, 175], [220, 230], [220, 440], [385, 440]], description: 'Member participates in cancellation. Participation states the scenario role, not a permission check.' },
    { id: 'coordinator-approve', kind: 'association', from: 'coordinator', to: 'approve', points: [[132, 382], [210, 300], [385, 300]], description: 'Coordinator participates in approval. No actor generalization, include, extend or Java inheritance is required by this bounded protocol.' },
  ],
  notes: ['These are external goals; getters and boolean guard checks are not separate use cases.', 'Request, approval and cancellation are distinct goals. Their temporal order is specified in sequence and state views, not by ellipse placement.', 'The subject has no room-wide capacity service. Actor roles describe who participates in the scenario, while the code has no authorization boundary.', 'All roles, goals, subject and descriptions remain available in the normal-size transcript when selecting a relationship.'],
};

const participants = [
  { id: 'client', name: 'client : ReservationClient', kind: 'component', description: 'Existing ordinary Java caller object from UmlReviewDemo; its command delegates to the same reservation. It can serve either human role but does not authenticate either.' },
  { id: 'reservation', name: 'reservation : Reservation', kind: 'component', description: 'The one existing aggregate retaining member M1. Its command validates and returns an Outcome. Member getters, Outcome construction and demo formatting are omitted from this selected interaction.' },
];
const commands = [
  ['request(0)', 'DRAFT; rejected', 'From DRAFT, 0 fails 1..4. Returns Outcome(false, DRAFT, "Attendees must be 1..4"); attendees remains 0. No exception is thrown.'],
  ['request(2)', 'REQUESTED; accepted', 'Still DRAFT after rejection: stores attendees 2 and REQUESTED, then returns Outcome(true, REQUESTED, null).'],
  ['approve()', 'APPROVED; accepted', 'From REQUESTED: stores APPROVED and returns Outcome(true, APPROVED, null). Attendees stays 2; this state remains cancellable.'],
  ['cancel()', 'CANCELLED; accepted', 'From APPROVED: stores CANCELLED and returns Outcome(true, CANCELLED, null). Attendees stays 2 and isComplete() is now true.'],
  ['approve()', 'CANCELLED; rejected', 'After cancellation: returns Outcome(false, CANCELLED, "Approve requires REQUESTED"). All stored fields remain unchanged. This is a normal reply, not stack unwinding.'],
];
export const sequenceModel = {
  kind: 'sequence', title: 'One shared accepted and rejected trace', summary,
  data: { title: 'Reservation command messages', description: 'One complete sequential interaction on two existing objects. Calls and replies use the canonical command names.', flows: [
    { id: 'shared-trace', label: 'Request, approve, cancel, reject', participants,
      description: 'Initially DRAFT, attendees 0, member M1, room R1. Within the client command methods, request(0), request(2), approve(), cancel(), approve() reach the same reservation in that order. Object setup and external role changes are outside the interaction boundary.',
      steps: commands.flatMap(([command, result, detail]) => [
        { from: 'client', to: 'reservation', text: command, activate: 'reservation', detail: `Within the client method, call reservation.${command} synchronously. The caller waits; no wall-clock duration or parallelism is implied.` },
        { type: 'return', from: 'reservation', to: 'client', text: result, deactivate: 'reservation', detail },
      ]) },
  ] },
  notes: ['A solid filled arrowhead denotes a synchronous call; dashed open arrowheads denote normal replies here. Each execution begins with the command and ends with its reply.', 'The two rejected business commands return Outcome values. Constructor argument errors can throw, but object construction and those exceptions are outside this chosen trace.', 'This is one actual sequential trace, not an alt frame, global timing diagram, actor diagram or proof of concurrency safety.', 'Every command/reply and both lifelines remain in the complete normal-size transcript. Row selection highlights an authored message and executes no Java.'],
};

const activityNodes = [
  ['initial', 'initial', 'Begin request', 460, 35, 'Each request(int) invocation starts a new activity, including when the reservation is no longer DRAFT.'],
  ['source', 'decision', 'DRAFT?', 460, 180, 'Evaluate state == DRAFT before inspecting attendees. Non-DRAFT takes the source-rejection branch.'],
  ['reject-source', 'action', 'Reject source state', 160, 180, 'Return reason Request requires DRAFT; preserve every field. This reason takes precedence even for invalid attendee input.'],
  ['input', 'decision', '1..4?', 460, 370, 'Only from DRAFT, evaluate attendees >= 1 && attendees <= 4. The two guards are complementary.'],
  ['reject-input', 'action', 'Reject attendees', 780, 370, 'Return reason Attendees must be 1..4; preserve DRAFT and attendees 0.'],
  ['store', 'action', 'Store request', 460, 570, 'Assign attendees from the argument and state REQUESTED. This is the only accepted branch and the only domain mutation in request.'],
  ['merge', 'merge', 'Merge alternatives', 460, 740, 'One alternative arrives here; the merge does not wait for other alternatives or synchronize parallel work.'],
  ['return', 'action', 'Return Outcome', 460, 860, 'Return accepted REQUESTED or rejected current state and reason normally. The browser does not perform this operation.'],
  ['final', 'activity-final', 'Request call ends', 460, 970, 'Ends this request activity only. A failed request leaves the reservation lifecycle open; another request is a separate invocation.'],
].map(([id, kind, label, x, y, description]) => ({ id, kind, label, x, y, description, source }));
const edge = (id, from, to, points, description, guard, labelPosition) => ({ id, from, to, points, description, source, ...(guard ? { guard, labelPosition } : {}) });
export const activityModel = {
  kind: 'activity', title: 'Request control flow and rejection precedence', summary: 'This projection details request(int). Approval and cancellation remain separate commands; their guards appear in the lifecycle and protocol table.', width: 960, height: 1040, nodes: activityNodes,
  edges: [
    edge('begin', 'initial', 'source', [[460, 47], [460, 132]], 'Start by reading the source state.'),
    edge('bad-source', 'source', 'reject-source', [[412, 180], [280, 180]], 'Non-DRAFT rejects before input validation.', 'not DRAFT', { x: 343, y: 160 }),
    edge('draft', 'source', 'input', [[460, 228], [460, 322]], 'DRAFT continues to attendee validation.', 'DRAFT', { x: 540, y: 280 }),
    edge('bad-input', 'input', 'reject-input', [[508, 370], [660, 370]], 'Invalid attendee input rejects without writes.', 'outside 1..4', { x: 585, y: 350 }),
    edge('valid-input', 'input', 'store', [[460, 418], [460, 540]], 'Valid DRAFT input stores the request.', 'within 1..4', { x: 550, y: 480 }),
    edge('source-merge', 'reject-source', 'merge', [[160, 210], [160, 740], [438, 740]], 'Source rejection bypasses input and storing.'),
    edge('input-merge', 'reject-input', 'merge', [[780, 400], [780, 740], [482, 740]], 'Input rejection bypasses storing.'),
    edge('stored-merge', 'store', 'merge', [[460, 600], [460, 718]], 'Accepted mutation joins the common continuation.'),
    edge('merged-return', 'merge', 'return', [[460, 762], [460, 830]], 'Pass the one selected outcome; no join synchronization.'),
    edge('end', 'return', 'final', [[460, 890], [460, 950]], 'A normal return completes only this invocation.'),
  ],
  notes: ['Decision guards are mutually exclusive and exhaustive at each diamond. State validation precedes attendee validation in canonical Java.', 'Request(0) follows DRAFT → outside 1..4 → rejection; request(2) follows DRAFT → within 1..4 → store REQUESTED.', 'A request after approval/cancellation takes not DRAFT regardless of attendee input. approve and cancel use the protocol table and state transitions, not an invented activity fork.', 'The merge is not a join. There is no parallel branch, room-wide vacancy check, database transaction or automatic retry.', 'Activity final ends one request invocation. Lifecycle completion happens only at CANCELLED in the state view; these two final symbols have different scopes.'],
};

const state = (id, label, x, y, description) => ({ id, label, kind: 'state', x, y, width: 240, height: 80, description, source });
const transition = (id, from, to, event, guard, effect, points, x, y, description) => ({ id, from, to, kind: 'external', event, guard, effect, points, labelPosition: { x, y }, labelLines: [event, `[${guard}]`, `/ ${effect}`], description, source });
export const stateMachineModel = {
  kind: 'state-machine', title: 'One reservation lifecycle', summary,
  width: 1120, height: 1000,
  nodes: [
    { id: 'initial', kind: 'initial', label: 'Initial', x: 560, y: 35, radius: 12, description: 'Construction initializes DRAFT before commands; not a command-processing state.', source },
    state('draft', 'DRAFT', 440, 90, 'No accepted request; attendees 0. Only valid request can leave DRAFT. cancel and approve both return rejection here.'),
    state('requested', 'REQUESTED', 440, 340, 'Stores 1..4 attendees. May be approved or cancelled; a second request rejects.'),
    state('approved', 'APPROVED', 70, 650, 'Approval retains attendees. Still accepts cancellation, so this state is not complete.'),
    state('cancelled', 'CANCELLED', 800, 650, 'Retained completed outcome. Every later command returns rejection, getters remain readable.'),
    { id: 'final', kind: 'final', label: 'Lifecycle complete', x: 920, y: 915, radius: 18, description: 'Final completion of this one region. Java retains CANCELLED and isComplete true; no object deletion, extra finish command or thread termination occurs.', source },
  ],
  transitions: [
    { id: 'initialize', kind: 'initial', from: 'initial', to: 'draft', event: '', guard: '', effect: '', labelLines: [], points: [[560, 47], [560, 90]], description: 'Implicit initial transition selects DRAFT; constructor null-member errors are outside the successfully constructed lifecycle.', source },
    transition('request', 'draft', 'requested', 'request(n)', '1 <= n <= 4', 'attendees = n; REQUESTED', [[560, 170], [560, 340]], 560, 220, 'Accept request only from DRAFT and within the attendee range. Failed guard returns rejected Outcome and does not execute a transition.'),
    transition('approve', 'requested', 'approved', 'approve()', 'true', 'state = APPROVED', [[440, 380], [190, 380], [190, 650]], 190, 485, 'Source REQUESTED is the precondition; no further guard. APPROVED is still cancellable.'),
    transition('cancel-requested', 'requested', 'cancelled', 'cancel()', 'true', 'state = CANCELLED', [[680, 380], [920, 380], [920, 650]], 920, 485, 'Cancel REQUESTED without first approving. Attendees are retained.'),
    transition('cancel-approved', 'approved', 'cancelled', 'cancel()', 'true', 'state = CANCELLED', [[310, 690], [800, 690]], 555, 620, 'Cancel APPROVED. This is the cancellation in the shared trace; no room resource is released by this example.'),
    { id: 'completion', kind: 'completion', from: 'cancelled', to: 'final', event: '', guard: '', effect: '', labelLines: [], points: [[920, 730], [920, 897]], description: 'Immediate completion of the single region with CANCELLED retained. No additional Java command is required.', source },
  ],
  definitions: ['n abbreviates the request(int attendees) argument. Source state is part of every transition precondition. Guard true means no additional condition beyond the source; no role check is implied.', 'request validates state before attendee range. approve accepts only REQUESTED. cancel accepts REQUESTED or APPROVED. Other commands return a rejected Outcome with current state and no field writes.', 'Rejection is normal return, not an accepted self-transition or a thrown exception. After cancellation, commands still return rejection; the completed domain lifecycle is not restarted.', 'No entry/exit counters, internal transitions, renewal, expiry, timer, concurrency or external event dispatcher exist. Reads preserve the retained outcome.'],
  legend: ['Rounded boxes are domain states. The initial circle points to DRAFT. Directed labels read event [guard] / effect; the source state is also a precondition.', 'Only accepted commands are transitions. Rejected commands return Outcome normally with all stored fields preserved; rejection is not a successful self-transition.', 'APPROVED remains cancellable. Only CANCELLED immediately completes the single region at the final bullseye; the Java object and history remain readable.', 'This model has no timer, entry/exit behavior, renewal, internal transition or authorization check. Complete definitions and source paths appear in the text explanation.'],
};

export const diagrams = [useCaseModel, sequenceModel, activityModel, stateMachineModel];
