import member from '../examples/umlreview/Member.java?raw';
import state from '../examples/umlreview/ReservationState.java?raw';
import outcome from '../examples/umlreview/Outcome.java?raw';
import reservation from '../examples/umlreview/Reservation.java?raw';
import client from '../examples/umlreview/ReservationClient.java?raw';
import demo from '../examples/umlreview/UmlReviewDemo.java?raw';
import output from '../examples/umlreview-output.txt?raw';
import snapshots from '../examples/umlreview-snapshots.json';

export const sources = [
  ['Member', member], ['ReservationState', state], ['Outcome', outcome],
  ['Reservation', reservation], ['ReservationClient', client], ['UmlReviewDemo', demo],
].map(([name, source]) => ({ filename: `umlreview/${name}.java`, source }));
export { output, snapshots };
export const run = `javac --release 17 -d out ${sources.map(block => block.filename).join(' ')}\njava -cp out com.lld.learning.examples.umlreview.UmlReviewDemo`;

export const perspectives = [
  ['Class', 'Which types, members and retained links exist?', 'Reservation → Member is navigable with 1 member per reservation; no reverse link or ownership diamond.', 'No command order, authentication or room-wide availability follows from that link.'],
  ['Use case', 'Which external roles pursue which goals within the subject?', 'Member requests/cancels; Coordinator approves within Single reservation protocol.', 'Roles are requirements participants. The API implements no permission checks; actor lines are not messages.'],
  ['Sequence', 'Which existing objects exchange messages in this trace?', 'client : ReservationClient calls reservation : Reservation; rejected Outcome values are normal replies.', 'One trace does not prove all possible inputs, timing, thread safety or human identity.'],
  ['Activity', 'Which checks, branches and effects occur during request?', 'Source state is checked before 1..4 attendees; alternatives merge and return.', 'This projection details request only. A merge does not synchronize parallel work; activity final is not lifecycle completion.'],
  ['State machine', 'Which accepted events change this one reservation over time?', 'DRAFT → REQUESTED → APPROVED → CANCELLED, with an alternate REQUESTED cancellation.', 'APPROVED is not final. Rejection preserves fields; completion retains the readable object.'],
];

export const protocol = [
  ['request(n)', 'DRAFT and 1 ≤ n ≤ 4', 'Store n and REQUESTED', 'Other source: Request requires DRAFT; otherwise invalid n: Attendees must be 1..4'],
  ['approve()', 'REQUESTED', 'Store APPROVED', 'Approve requires REQUESTED'],
  ['cancel()', 'REQUESTED or APPROVED', 'Store CANCELLED, retain attendees', 'Cancel requires REQUESTED or APPROVED'],
];

export const predictions = [
  { id: 'final', prompt: 'A reviewer marks APPROVED as final but keeps the shared cancel() reply accepted. Which repair makes the five views agree?', options: [
    { id: 'retain-cancel', text: 'Keep APPROVED open and complete only after CANCELLED.', feedback: 'Consistent: approve returns APPROVED, cancel is allowed from there, and only CANCELLED makes isComplete true. The use-case cancellation goal and sequence reply stay meaningful.' },
    { id: 'delete-reply', text: 'Keep APPROVED final and label the cancellation reply an exception.', feedback: 'Mismatch: canonical cancel returns Outcome(true, CANCELLED, null) from APPROVED. A normal returned value cannot be relabelled as an exception to rescue a wrong lifecycle.' },
    { id: 'actor-class', text: 'Add Coordinator extends Member to the class view.', feedback: 'Mismatch: role inheritance cannot repair a lifecycle contradiction. No Coordinator class exists and the two actor roles have no generalization requirement.' },
  ] },
  { id: 'rejection', prompt: 'After request(0), a draft diagram stores attendees 0 and enters REQUESTED. Predict the next request(2) and reconcile the actual Java.', options: [
    { id: 'unchanged', text: 'request(0) preserves DRAFT; request(2) succeeds as REQUESTED with 2 attendees.', feedback: 'Consistent: the activity invalid branch returns without storing, the first sequence reply is rejected DRAFT, and no state transition occurs. The later valid request still has its required source state.' },
    { id: 'consume', text: 'request(0) consumes DRAFT, so request(2) must reject.', feedback: 'Mismatch: request(0) performs no write. That diagram contradicts the activity branch, the recorded DRAFT snapshot and the accepted second request reply.' },
    { id: 'permission', text: 'The Member participation line authenticates M1, so validation can be skipped.', feedback: 'Mismatch: participation states a role and goal, not authentication. Member is a retained identity record; the Java API still validates input and source state.' },
  ] },
  { id: 'precedence', prompt: 'After cancellation, request(0) has both an invalid source and invalid attendees. Which explanation preserves the protocol across views?', options: [
    { id: 'source-first', text: 'Return Request requires DRAFT; remain CANCELLED with the original attendees.', feedback: 'Consistent: the activity checks source before input, and CANCELLED has no accepted request transition. A fresh rejected Outcome carries CANCELLED; no field or earlier Outcome snapshot changes.' },
    { id: 'input-first', text: 'Return Attendees must be 1..4 because invalid input always takes priority.', feedback: 'Mismatch: the source check runs first. Guard order is a deliberate Java policy, shown in activity connectivity; UML decision guards alone do not invent an evaluation priority.' },
    { id: 'new-request', text: 'Restart in DRAFT because each activity invocation begins at an initial node.', feedback: 'Mismatch: activity initial starts a new method invocation, not a new reservation lifecycle. CANCELLED remains readable and complete after rejection.' },
  ] },
];

export const transfer = 'Independently model one equipment-loan application for one fixed projector P1. Start DRAFT. submit(days) accepts 1..3 days only from DRAFT and enters SUBMITTED. A Custodian approves only SUBMITTED into APPROVED. An Applicant withdraws SUBMITTED or APPROVED into WITHDRAWN; WITHDRAWN completes the lifecycle and remains readable. Unlike the reservation protocol, a Custodian may also decline() from SUBMITTED into completed DECLINED; a declined application cannot later be approved or withdrawn. Invalid commands return rejection values without writes; source-state rejection precedes day validation. No inventory-wide availability or permission enforcement is required. Produce all five mutually consistent views, not five renamed copies: choose class responsibilities and navigation/counts, actors and a named software subject, an accepted/rejected object interaction, submit control flow, and the application lifecycle. Predict submit(0), submit(2), approve(), withdraw(), approve(), then submit(0). On a separate application predict submit(3), decline(), approve(). State what would need to change to implement real authorization or shared-projector capacity.';

export const rubric = [
  'Shared vocabulary and contract: match Application, Applicant identity, days and states across all five views. Define the state-before-days rejection priority and retained history. Separate the Applicant role from any identity value.',
  'Class view: show actual chosen declarations with visibility, typed fields and operations, a retained identity link with explicit multiplicities and one-way navigation, and returned-result dependencies. Explain any omitted helper and justify any ownership claim.',
  'Use-case view: place Applicant and Custodian outside a named single-application subject; submit/withdraw/approve/decline goals inside. State that participation does not authenticate callers or automatically create Java actor classes.',
  'Sequence view: name existing objects and types; pair each synchronous call with the correct normal reply for the six-call trace and the independent declined-application trace. Show rejected results and preserved values; identify which external role each command represents without turning a role into an invented object.',
  'Activity view: detail submit source check, then day-range check, complementary branches, sole accepted write, merge and normal return. Explain why activity completion does not complete the application lifecycle and why there is no fork/join.',
  'State view: DRAFT → SUBMITTED → APPROVED, cancellation-equivalent withdrawal from both open states, and final completion after WITHDRAWN or DECLINED. Unlike the worked reservation, add the SUBMITTED → DECLINED branch rather than merely renaming its states. Reject after completion without a successful self-transition, restart, deletion or exception substitution.',
  'Reconciliation and evidence: annotate every trace result in all relevant views, include submit(3) acceptance and submit(4) rejection on fresh drafts, and supply independent acceptance assertions or precise predicted scalars. State sequential use, no inventory-wide capacity, no persistence and no authentication.',
];

export const weakReasoning = 'Weak: “All five drawings have matching names, so APPROVED is final and the actor arrow secures it.” Matching names do not reconcile the accepted withdrawal after approval, method outcomes or permission enforcement.';
export const strongReasoning = 'Strong: “Approval is open because withdraw is accepted there. submit(0) follows the invalid branch with DRAFT unchanged, while submit(0) after WITHDRAWN rejects at the earlier source check. My client/application replies carry those states; class links retain identity without authenticating the Applicant role. This models one sequential application and does not reserve the shared projector.”';
