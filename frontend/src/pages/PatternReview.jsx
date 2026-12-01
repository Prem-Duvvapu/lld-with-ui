import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { findLesson } from '../learning/curriculum';
import { catalogReturn } from '../learning/catalogNavigation';
import { patternApplication, patternDecisions } from '../learning/patternDecisions';
import { usePatternReviewSession } from '../learning/patternReviewSession';
import '../learning/Learning.css';
import '../learning/PatternReview.css';

export default function PatternReview() {
  const location = useLocation();
  const heading = useRef(null);
  const caseHeading = useRef(null);
  const exportBox = useRef(null);
  const [draft, setDraft] = usePatternReviewSession();
  const { active, responses, compared, application } = draft;
  const setField = (field, value) => setDraft(previous => ({
    ...previous, [field]: typeof value === 'function' ? value(previous[field]) : value,
  }));
  const setActive = value => setField('active', value);
  const setResponses = value => setField('responses', value);
  const setCompared = value => setField('compared', value);
  const setApplication = value => setField('application', value);
  const [notice, setNotice] = useState('');
  const current = patternDecisions[active];
  const response = responses[current.id] || { choice: '', explanation: '' };
  const selected = current.options.find(option => option[0] === response.choice);
  const explored = Object.keys(compared).length;

  useEffect(() => { heading.current?.focus(); }, []);

  const move = index => {
    setActive(index);
    setNotice('');
    requestAnimationFrame(() => caseHeading.current?.focus());
  };
  const update = patch => setResponses(previous => ({
    ...previous, [current.id]: { choice: '', explanation: '', ...previous[current.id], ...patch },
  }));
  const exportText = patternDecisions.map(entry => {
    const saved = responses[entry.id];
    return `${entry.title}\nDecision: ${entry.options.find(option => option[0] === saved?.choice)?.[1] || 'Not selected'}\nReasoning: ${saved?.explanation || ''}`;
  }).join('\n\n') + `\n\nIndependent application\n${application}`;

  return <main className="learn-page pattern-review">
    <nav aria-label="Learning navigation" className="learn-breadcrumb"><Link {...catalogReturn(location.state)}>← All lessons</Link><Link to="/learning-path">Practice systems →</Link></nav>
    <header className="learn-hero">
      <p className="learn-eyebrow">PATTERN COMPARISON & APPLICATION</p>
      <h1 ref={heading} tabIndex={-1}>Choose a design you can defend</h1>
      <p>Start from requirements, choose a responsibility boundary, and explain its cost. Sometimes a plain solution is enough. These cases compare designs; they do not run Java or grade your written reasoning.</p>
      <p className="learn-muted">Your drafts stay in this tab while you explore related concepts. Reloading or closing the tab clears them; use “Take your responses with you” to keep a copy. This practice does not change lesson review marks.</p>
      <a href="#pattern-application">Jump to the independent design exercise ↓</a>
    </header>
    <nav aria-label="Design cases" className="pattern-case-list">
      {patternDecisions.map((entry, index) => <button key={entry.id} type="button" aria-current={active === index ? 'step' : undefined} onClick={() => move(index)}>{index + 1}. {entry.title}{compared[entry.id] && <span className="learn-muted"> · Explored</span>}</button>)}
    </nav>
    <p className="learn-muted">{explored} of {patternDecisions.length} cases explored on this page. This is a practice checklist, not a mastery score.</p>
    <section className="pattern-case" aria-labelledby="pattern-case-title">
      <h2 id="pattern-case-title" ref={caseHeading} tabIndex={-1}>{active + 1}. {current.title}</h2>
      <p className="learn-callout">{current.problem}</p>
      <form className="learn-quiz" onSubmit={event => {
        event.preventDefault();
        if (!selected) { setNotice('Choose a proposed design before comparing its reasoning.'); return; }
        setCompared(previous => ({ ...previous, [current.id]: true }));
        setNotice('');
      }}>
        <fieldset><legend>Which proposal fits the stated requirement?</legend>
          {current.options.map(([id, label]) => <label key={id}><input type="radio" name={`decision-${current.id}`} checked={response.choice === id} onChange={() => {
            update({ choice: id });
            setCompared(previous => { const next = { ...previous }; delete next[current.id]; return next; });
            setNotice('');
          }} />{label}</label>)}
        </fieldset>
        <label className="learn-notes">Defend your decision
          <textarea rows={5} maxLength={2000} value={response.explanation} onChange={event => update({ explanation: event.target.value.slice(0, 2000) })} aria-describedby="pattern-draft-help" />
        </label>
        <p id="pattern-draft-help" className="learn-muted">{response.explanation.length} / 2000 characters. Name the owner, the variation and a rejected alternative. You can compare before writing; prose is not automatically graded.</p>
        <button className="learn-primary" type="submit">Compare reasoning</button>
        <p role="status">{notice}</p>
        {compared[current.id] && selected && <div className="pattern-feedback" role="region" aria-label="Design reasoning">
          <h3>Compare your reasoning</h3><p>{selected[2]}</p>
          <h3>Check your explanation</h3><ul>{current.checks.map(check => <li key={check}>{check}</li>)}</ul>
          <p>Other designs can be defensible when requirements change. State the change rather than treating a pattern name as proof.</p>
          <nav aria-label="Related concepts" className="learn-actions">{current.lessons.map(id => {
            const lesson = findLesson(id);
            return lesson?.status === 'published' ? <Link key={id} to={`/learn/${id}`} state={location.state}>Review {lesson.title}</Link> : <span className="learn-muted" key={id}>{lesson?.title || id} (planned)</span>;
          })}</nav>
        </div>}
      </form>
      <nav className="learn-actions pattern-case-actions" aria-label="Case navigation">
        <button type="button" disabled={active === 0} onClick={() => move(active - 1)}>← Previous case</button>
        <button type="button" disabled={active === patternDecisions.length - 1} onClick={() => move(active + 1)}>Next case →</button>
      </nav>
    </section>
    <section id="pattern-application" aria-labelledby="pattern-application-title">
      <h2 id="pattern-application-title">Design without a pattern name</h2>
      <p>{patternApplication.prompt}</p>
      <label className="learn-notes">Your independent design
        <textarea rows={9} maxLength={2000} value={application} onChange={event => setApplication(event.target.value.slice(0, 2000))} />
      </label>
      <p className="learn-muted">{application.length} / 2000 characters. Sketch diagrams or code separately if useful. This answer is for your own review.</p>
      <details className="learn-disclosure"><summary>Check the application rubric</summary><ul>{patternApplication.rubric.map(point => <li key={point}>{point}</li>)}</ul></details>
      <details className="learn-disclosure"><summary>Compare weak and stronger reasoning</summary><h3>Weak reasoning</h3><p>{patternApplication.weak}</p><h3>Stronger reasoning</h3><p>{patternApplication.strong}</p></details>
    </section>
    <details className="learn-disclosure pattern-export"><summary>Take your responses with you</summary>
      <p>Select and copy the text below to keep your work before reloading or closing the tab. Nothing here is saved to lesson storage or sent to a server.</p>
      <label className="learn-notes">Responses to copy<textarea ref={exportBox} rows={8} readOnly value={exportText} /></label>
      <button type="button" onClick={() => { exportBox.current?.focus(); exportBox.current?.select(); }}>Select all responses</button>
    </details>
  </main>;
}
