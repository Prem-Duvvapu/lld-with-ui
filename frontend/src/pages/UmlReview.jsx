import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { catalogReturn } from '../learning/catalogNavigation';
import { useUmlReviewSession } from '../learning/uml-review/session';
import { classModel, diagrams } from '../learning/uml-review/models';
import { sources, output, snapshots, run, perspectives, protocol, predictions, transfer, rubric, weakReasoning, strongReasoning } from '../learning/uml-review/practice';
import '../learning/uml-review/UmlReview.css';

const LessonClassModel = lazy(() => import('../learning/LessonClassModel'));
const LessonDiagram = lazy(() => import('../learning/LessonDiagram'));
export const UML_DRAFT_LIMIT = 6000;

function Prediction({ question }) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  return <form onSubmit={event => {
    event.preventDefault();
    setFeedback(question.options.find(option => option.id === answer)?.feedback || 'Choose a prediction before checking the explanation.');
  }}>
    <fieldset><legend>{question.prompt}</legend>
      {question.options.map(option => <label key={option.id}><input type="radio" name={`uml-${question.id}`} value={option.id} checked={answer === option.id}
        onChange={() => { setAnswer(option.id); setFeedback(''); }} />{option.text}</label>)}
    </fieldset>
    <button type="submit">Explain this prediction</button>
    <p role="status">{feedback}</p>
  </form>;
}

export default function UmlReview() {
  const location = useLocation();
  const heading = useRef(null);
  const exportField = useRef(null);
  const [session, setSession] = useUmlReviewSession();
  const { draft, reflection, exportText } = session;
  const setField = (field, value) => setSession(previous => ({ ...previous, [field]: value }));
  const setDraft = value => setField('draft', value);
  const setReflection = value => setField('reflection', value);
  const setExportText = value => setField('exportText', value);
  const priorExport = useRef(exportText);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    if (exportText && exportText !== priorExport.current) { exportField.current?.focus(); exportField.current?.select(); }
    priorExport.current = exportText;
  }, [exportText]);
  return <article className="uml-review">
    <nav aria-label="Learning navigation"><Link {...catalogReturn(location.state)}>← All lessons</Link><Link to="/learn/pattern-review" state={location.state}>Pattern decisions →</Link></nav>
    <header>
      <p>Standalone application practice · all five UML views</p>
      <h1 ref={heading} tabIndex={-1}>Reconcile five views of one reservation</h1>
      <p>Compare structure, external goals, messages, control flow and lifecycle using one small Java protocol. Then create five consistent views for a different domain.</p>
      <p>Review the five dedicated UML lessons first. This standalone practice provides explanation and self-review, with no automatic grading or mastery claim.</p>
      <nav aria-label="UML concept reviews">{[
        ['class-diagram', 'Class Diagram'], ['use-case-diagram', 'Use Case Diagram'], ['sequence-diagram', 'Sequence Diagram'],
        ['activity-diagram', 'Activity Diagram'], ['state-machine-diagram', 'State Machine Diagram'],
      ].map(([id, title]) => <Link key={id} to={`/learn/${id}`} state={location.state}>Review {title}</Link>)}</nav>
    </header>
    <nav aria-label="UML practice sections"><a href="#uml-contract">Shared contract</a><a href="#uml-views">Five views</a><a href="#uml-trace">Recorded trace</a><a href="#uml-predict">Find mismatches</a><a href="#uml-transfer">Independent application</a><a href="#uml-source">Canonical Java</a></nav>
    <section id="uml-contract" aria-labelledby="uml-contract-title">
      <h2 id="uml-contract-title">Fix the scope before drawing</h2>
      <p>One already constructed Reservation retains member M1 for fixed room R1. DRAFT starts with zero attendees. Calls are sequential. Member requests/cancels and Coordinator approves in the requirements scenario; any Java caller can invoke these methods. The Member identity record is not authentication.</p>
      <p>There is no room-wide availability, credential verification, persistence, concurrency or transaction protocol. Two different reservations can both be approved for R1. Cancellation retains history and the Java object.</p>
      <div className="uml-review-table" role="region" aria-label="Reservation command contract" tabIndex={0}><table>
        <caption>All commands return Outcome normally; rejected commands preserve every stored field.</caption>
        <thead><tr>{['Command', 'Accepted when', 'Accepted effect', 'Rejected reason'].map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{protocol.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody>
      </table></div>
      <p>request checks the source state before the attendee range. Constructor null/blank identity errors are programming errors that throw; they occur before this successfully constructed-object trace and are not drawn as normal command rejections.</p>
    </section>
    <section aria-labelledby="uml-compare-title"><h2 id="uml-compare-title">What each view answers</h2>
      <div className="uml-review-table" role="region" aria-label="Compare five UML views" tabIndex={0}><table>
        <thead><tr>{['View', 'Question', 'Shared evidence', 'Limits'].map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{perspectives.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    <div id="uml-views">
      <Suspense fallback={<p role="status">Loading reservation class view…</p>}><LessonClassModel model={classModel} /></Suspense>
      {diagrams.map(model => <Suspense key={model.kind} fallback={<p role="status">Loading {model.kind} view…</p>}><LessonDiagram model={model} /></Suspense>)}
    </div>
    <section id="uml-trace" aria-labelledby="uml-trace-title"><h2 id="uml-trace-title">One recorded trace, reconciled</h2>
      <p>These are recorded Java results verified by the dedicated Java test. This browser does not execute Java or simulate domain rules. All six observations stay available at reading size.</p>
      <ol className="uml-review-snapshots">{snapshots.map(snapshot => <li key={snapshot.title}>
        <h3>{snapshot.title}</h3><p>{snapshot.explanation}</p>
        {snapshot.items.map(item => <div key={item.label}><h4>{item.label} : {item.typeLabel}</h4><dl>{item.fields.map(field => <div key={field.name}><dt>{field.name}</dt><dd>{String(field.value)}</dd></div>)}</dl></div>)}
      </li>)}</ol>
      <p>Reconcile each observation: use-case goals identify the participating role; class members store or return its data; sequence replies give the outcome; request follows the activity guards; accepted events follow lifecycle arrows. approve and cancel are separate activities omitted from this request-only control-flow projection. No arrow exists for the invalid request or final rejected approval.</p>
    </section>
    <section id="uml-predict" aria-labelledby="uml-predict-title"><h2 id="uml-predict-title">Find and explain mismatches</h2>
      {predictions.map(question => <Prediction key={question.id} question={question} />)}
    </section>
    <section id="uml-transfer" aria-labelledby="uml-transfer-title"><h2 id="uml-transfer-title">Independent application: projector loan</h2>
      <p>{transfer}</p>
      <p>Use paper or your own diagram tool for drawings. Record names, links, messages, guards and transitions here so the five views can be reviewed together.</p>
      <label htmlFor="uml-draft">Your five-view model and predicted trace</label>
      <textarea id="uml-draft" value={draft} maxLength={UML_DRAFT_LIMIT} rows={12} onChange={event => setDraft(event.target.value.slice(0, UML_DRAFT_LIMIT))} aria-describedby="uml-draft-notice" />
      <p id="uml-draft-notice">{draft.length}/{UML_DRAFT_LIMIT} characters. Drafts stay in this tab during related-concept navigation; a reload or close clears them. Copy/export your text and save diagrams separately to keep your work.</p>
      <label htmlFor="uml-reflection">Reflection: which mismatch did you repair, and what remains outside your model?</label>
      <textarea id="uml-reflection" value={reflection} maxLength={2000} rows={5} onChange={event => setReflection(event.target.value.slice(0, 2000))} />
      <p>{reflection.length}/2000 characters. Self-review notes do not record completion or mastery.</p>
      <button type="button" onClick={() => {
        setExportText(`UML application practice — projector loan\n\nFive-view model and predicted trace\n${draft}\n\nReflection\n${reflection}`);
        // The export field is always mounted, so focus is stable after preparation.
        exportField.current?.focus();
        exportField.current?.select();
      }}>Prepare text export</button>
      <label htmlFor="uml-export">Prepared text export — select and copy to save</label>
      <textarea id="uml-export" ref={exportField} value={exportText} readOnly rows={8} onFocus={event => event.target.select()} />
      <p>The prepared export is a snapshot. Prepare it again after editing. Use Ctrl+C or your device’s Copy command, then save it outside this page; no file is saved automatically.</p>
      <details><summary>Acceptance rubric and reasoning examples</summary>
        <ul>{rubric.map(item => <li key={item}>{item}</li>)}</ul><p>{weakReasoning}</p><p>{strongReasoning}</p>
        <p>Review against the contract and your predicted outcomes. These criteria are for human assessment; this page does not grade diagrams or award mastery.</p>
      </details>
    </section>
    <section id="uml-source" aria-labelledby="uml-source-title"><h2 id="uml-source-title">Canonical Java 17 and checked results</h2>
      <p>Save each displayed source at its shown path under a common working directory. The focused Maven test compiles these exact files with --release 17, checks output/scalars and independently tests public clients. The displayed output is a fixture, not browser execution.</p>
      {sources.map(block => <details key={block.filename}><summary>{block.filename}</summary><pre role="region" tabIndex={0} aria-label={`${block.filename} source`}><code>{block.source}</code></pre></details>)}
      <h3>Run from the common source directory</h3><pre role="region" tabIndex={0} aria-label="Java 17 run commands"><code>{run}</code></pre>
      <h3>Verified output</h3><pre role="region" tabIndex={0} aria-label="Recorded Java output"><code>{output}</code></pre>
    </section>
  </article>;
}
