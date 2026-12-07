// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LessonContent from '../learning/LessonContent';
import LessonClassModel from '../learning/LessonClassModel';
import { findLesson } from '../learning/curriculum';
import lesson from '../learning/lessons/answering-lld-interviews';

const directory = path.dirname(fileURLToPath(import.meta.url));
const examples = path.resolve(directory, '../learning/examples');
const read = name => fs.readFileSync(path.join(examples, name), 'utf8');
async function open() {
  await act(async () => {
    render(<MemoryRouter initialEntries={['/learn/answering-lld-interviews']}>
      <LessonContent lesson={lesson} metadata={{ ...findLesson('answering-lld-interviews'), duration: '30–35 minutes' }} />
    </MemoryRouter>);
  });
}
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('Interview lesson content without publication assumptions', () => {
  it('uses canonical raw sources, output and scalar fixtures with Java 17 run paths', () => {
    expect(lesson.code.map(block => block.filename)).toEqual(['interview/InterviewParkingLot.java', 'interview/ParkingTicket.java', 'interview/ParkingSnapshot.java', 'interview/InterviewWalkthrough.java', 'interview/InterviewDemo.java']);
    for (const block of lesson.code) {
      expect(block.source).toBe(read(block.filename));
      expect(lesson.run).toContain(block.filename);
    }
    expect(lesson.code.map(block => block.filename.split('/').at(-1)).sort()).toEqual(fs.readdirSync(path.join(examples, 'interview')).filter(name => name.endsWith('.java')).sort());
    expect(lesson.run).toContain('--release 17');
    expect(lesson.output).toBe(read('interview-output.txt'));
    expect(lesson.visual.snapshots).toEqual(JSON.parse(read('interview-snapshots.json')));
    expect(lesson.visual.snapshots).toHaveLength(5);
    const source = fs.readFileSync(path.resolve(directory, '../learning/lessons/answering-lld-interviews.js'), 'utf8');
    expect(source.match(/\.java\?raw'/g)).toHaveLength(5);
    expect(source).not.toContain('public final class');
  });

  it('renders every recorded scalar, reference label and canonical code block', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'How to Answer a LLD Interview Problem', level: 1 })).toHaveFocus();
    expect(screen.getByText(/A recorded illustration verified against the Java example/)).toBeVisible();
    const visual = screen.getByRole('heading', { name: lesson.visual.title }).closest('section');
    for (const [index, snapshot] of lesson.visual.snapshots.entries()) {
      const button = screen.getByRole('button', { name: `${index + 1}. ${snapshot.title}` });
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(within(visual).getByText(snapshot.explanation)).toBeVisible();
      for (const item of snapshot.items) {
        const card = within(visual).getByRole('heading', { name: `${item.label} : ${item.typeLabel}` }).parentElement;
        const terms = within(card).getAllByRole('term');
        expect(terms).toHaveLength(item.fields.length);
        expect(new Set(item.fields.map(field => field.name)).size).toBe(item.fields.length);
        for (const field of item.fields) {
          expect(field.value === null || ['string', 'number', 'boolean'].includes(typeof field.value)).toBe(true);
          const term = terms.find(entry => entry.textContent === field.name);
          expect(term).toBeVisible();
          expect(term.nextElementSibling.textContent).toBe(String(field.value));
        }
        if (item.references?.length) expect(within(card).getByText(item.references.join(' + '))).toBeVisible();
      }
    }
    for (const block of lesson.code)
      expect(screen.getByRole('region', { name: `${block.filename}, scrollable code` }).textContent).toBe(block.source.trim());
  });

  it('offers distinct prediction feedback, checked output and an independent exercise', async () => {
    await open();
    expect(lesson.quiz.options.filter(option => option.correct)).toHaveLength(1);
    expect(new Set(lesson.quiz.options.map(option => option.feedback)).size).toBe(4);
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText('Choose one answer before checking.')).toBeVisible();
    for (const option of lesson.quiz.options) {
      fireEvent.click(screen.getByRole('radio', { name: option.text }));
      fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
      expect(screen.getByText(option.feedback)).toBeVisible();
    }
    expect(lesson.exercise).toContain('expense review');
    expect(screen.getByText(lesson.exercise)).toBeVisible();
    fireEvent.click(screen.getByText('Self-check rubric', { selector: 'summary' }));
    for (const point of [...lesson.rubric, ...lesson.pitfalls]) expect(screen.getByText(point)).toBeVisible();
    fireEvent.click(screen.getByText('Compare with the Java output', { selector: 'summary' }));
    expect(screen.getByRole('region', { name: 'Expected output, checked by Java tests, scrollable code' }).textContent).toBe(lesson.output.trim());
  });

  it('preserves source-curated declarations and complete relationship text under selection', () => {
    const { container } = render(<LessonClassModel model={lesson.classModel} />);
    const toggle = screen.getByText('Text explanation', { selector: 'summary' });
    fireEvent.click(toggle); toggle.parentElement.open = true;
    const transcript = toggle.parentElement;
    for (const type of lesson.classModel.classes) {
      expect(transcript).toHaveTextContent(`${type.name} — ${type.kind}`);
      expect(transcript).toHaveTextContent(`Source: ${type.source}`);
      expect(transcript).toHaveTextContent(type.description);
      for (const member of [...type.fields, ...type.methods]) expect(transcript).toHaveTextContent(member);
      const source = lesson.code.find(block => block.filename === type.source).source;
      const declaration = source.match(new RegExp(`\\b(class|interface|enum|record)\\s+${type.name.split('.').at(-1)}\\b`));
      expect(declaration).toBeTruthy();
      expect(type.kind).toContain(declaration[1]);
    }
    for (const [index, edge] of lesson.classModel.relationships.entries()) {
      expect(['Association', 'Dependency', 'Realization']).toContain(edge.kind);
      fireEvent.change(screen.getByLabelText('Class model view'), { target: { value: String(index) } });
      expect(container.querySelectorAll('.lesson-class-model-type')).toHaveLength(2);
      expect([...container.querySelectorAll('.lesson-class-model-type')].map(node => node.dataset.type)).toEqual([edge.from, edge.to]);
      expect(container.querySelector('.lesson-class-model-connector')).toHaveAttribute('data-kind', edge.kind);
      expect(transcript).toHaveTextContent(`${edge.kind}: ${edge.from} → ${edge.to}`);
      for (const text of [edge.explanation, edge.multiplicity, edge.navigation]) expect(transcript).toHaveTextContent(text);
      for (const type of lesson.classModel.classes) expect(transcript).toHaveTextContent(`${type.name} — ${type.kind}`);
    }
    for (const note of lesson.classModel.notes) expect(transcript).toHaveTextContent(note);
    fireEvent.change(screen.getByLabelText('Class model view'), { target: { value: 'all' } });
    expect(container.querySelectorAll('.lesson-class-model-type')).toHaveLength(lesson.classModel.classes.length);
  });

  it('renders explanation, lazy model, bounded module/source mapping and primary references', async () => {
    await open();
    for (const section of lesson.explanation) expect(screen.getByRole('heading', { name: section.title, level: 3 })).toBeVisible();
    expect(await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 })).toBeVisible();
    expect(screen.getByText(lesson.module.text)).toBeVisible();
    expect(screen.getByRole('link', { name: `${lesson.module.title} →` })).toHaveAttribute('href', '/parking-lot');
    fireEvent.click(screen.getByText('Inspect the verified module source', { selector: 'summary' }));
    for (const source of lesson.module.sources) {
      expect(fs.existsSync(path.resolve(directory, '../../..', source))).toBe(true);
      expect(screen.getByRole('link', { name: source })).toHaveAttribute('href', expect.stringContaining(`/blob/main/${source}`));
    }
    for (const reference of lesson.references)
      expect(screen.getByRole('link', { name: reference.title })).toHaveAttribute('href', reference.url);
  });
  it('keeps all ten worked steps aligned with the canonical owner and manual reasoning', async () => {
    await open();
    const practice = lesson.interviewPractice;
    expect(practice.steps.map(step => step.id)).toEqual([
      'scope', 'use-cases', 'invariants', 'responsibilities', 'contracts',
      'interactions', 'failures', 'concurrency', 'tests', 'tradeoffs',
    ]);
    const worked = lesson.explanation.filter(section => /^\d+\. /.test(section.title));
    expect(worked).toHaveLength(10);
    const section = screen.getByRole('heading', { name: 'Start with the problem' }).closest('section');
    for (const [index, step] of practice.steps.entries()) {
      expect(worked[index].title).toBe(step.title);
      expect(worked[index].text).toBe(step.parking);
      expect(within(section).getByRole('heading', { name: step.title })).toBeVisible();
      expect(within(section).getByText(step.parking)).toBeVisible();
      expect(step.weak).not.toBe(step.strong);
      expect(step.prompt.length).toBeGreaterThan(20);
    }
    const text = worked.map(part => part.text).join(' ');
    for (const boundary of ['Math.incrementExact', 'ArithmeticException', 'available = capacity - active',
      'caller-created values', 'not HTTP contracts', 'noninterruptible', 'JVM resource exhaustion',
      'no scheduler fairness', 'one rejected scenario']) expect(text).toContain(boundary);
    expect(lesson.visual.summary).toContain('the browser does not execute');
    expect(lesson.pitfalls.join(' ')).toContain('does not execute a Parking engine');
  });

  it('requires exactly the five agreed prerequisite lessons and bounds the actual source mapping', async () => {
    await open();
    expect(findLesson(lesson.id).prerequisites).toEqual([
      'how-to-learn-lld', 'solid-code', 'class-diagram', 'sequence-diagram', 'race-conditions',
    ]);
    const links = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' })).getAllByRole('link');
    expect(links.map(link => link.getAttribute('href'))).toEqual(findLesson(lesson.id).prerequisites.map(id => `/learn/${id}`));
    const mapping = lesson.explanation.find(part => part.title === 'Reconcile the answer with the real Parking module').text;
    for (const limit of ['separate spotLock', 'not one cross-resource transaction', 'does not call an external payment provider',
      'CAR 50, BIKE 25 and TRUCK 100', 'generated setters']) expect(mapping).toContain(limit);
    const failure = lesson.explanation.find(part => part.title === 'Ask the failure question before promising recovery').text;
    expect(failure).toContain('sets exitTime before');
    expect(failure).toContain('does not claim rollback');
    expect(lesson.module.text).toContain('global failure atomicity');
    expect(lesson.classModel.notes.join(' ')).toContain('Public record constructors');
    expect(lesson.classModel.notes.join(' ')).toContain('not authenticate');
    expect(lesson.references.every(reference => reference.url.startsWith('https://docs.oracle.com/') || reference.url.startsWith('https://www.omg.org/'))).toBe(true);
  });

  it('provides distinct guided inventory and independent review contracts without answer scoring', async () => {
    await open();
    const practice = lesson.interviewPractice;
    expect(practice.cases).toHaveLength(2);
    const [guided, independent] = practice.cases;
    expect(guided.guide.length).toBeGreaterThan(0);
    expect(independent.guide).toEqual([]);
    expect(guided.prompt).toContain('two drills and one sander');
    expect(guided.prompt).toContain('compatible tool');
    expect(guided.acceptance.join(' ')).toContain('wrong-member return rejection');
    expect(independent.prompt).toBe(lesson.exercise);
    expect(independent.prompt).toContain('no greater than 1000');
    expect(independent.prompt).toContain('Only that assigned reviewer');
    expect(independent.prompt).toContain('first final decision wins');
    expect(independent.acceptance.join(' ')).toContain('Do not copy capacity-counter rules');
    expect(await screen.findByRole('heading', { name: practice.title })).toBeVisible();
    fireEvent.click(screen.getByText('Weak and strong answers: manual self-assessment', { selector: 'summary' }));
    const disclosure = screen.getByText('Weak and strong answers: manual self-assessment', { selector: 'summary' }).parentElement;
    disclosure.open = true;
    expect(disclosure).toHaveTextContent('reflection, not a score or mastery');
    for (const step of practice.steps) {
      expect(within(disclosure).getByText(step.weak)).toBeVisible();
      expect(within(disclosure).getByText(step.strong)).toBeVisible();
    }
    expect(lesson.rubric.join(' ')).toContain('manually');
    expect(lesson.rubric.join(' ')).toContain('no timer, review mark or self-assessment proves mastery');
  });
});
