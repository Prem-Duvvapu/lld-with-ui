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
import lesson from '../learning/lessons/thread-pool-pattern';

const directory = path.dirname(fileURLToPath(import.meta.url));
const examples = path.resolve(directory, '../learning/examples');
const read = name => fs.readFileSync(path.join(examples, name), 'utf8');
async function open() {
  await act(async () => {
    render(<MemoryRouter initialEntries={['/learn/thread-pool-pattern']}>
      <LessonContent lesson={lesson} metadata={{ ...findLesson('thread-pool-pattern'), duration: 'Author-focused review' }} />
    </MemoryRouter>);
  });
}
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('ThreadPoolPattern scoped lesson without publication assumptions', () => {
  it('uses exact canonical sources, output and all five scalar fixtures with usable Java17 CLI paths', () => {
    expect(lesson.code.map(block => block.filename)).toEqual(["threadpoolpattern/OwnedPool.java", "threadpoolpattern/ThreadPoolPatternExperiment.java", "threadpoolpattern/ThreadPoolPatternDemo.java"]);
    for (const block of lesson.code) {
      expect(block.source).toBe(read(block.filename));
      expect(lesson.run).toContain(block.filename);
    }
    expect(lesson.run).toContain('javac --release 17 -d out');
    expect(lesson.run).toContain('java -cp out com.lld.learning.examples.threadpoolpattern.ThreadPoolPatternDemo');
    expect(lesson.output).toBe(read('thread-pool-pattern-output.txt'));
    expect(lesson.visual.snapshots).toEqual(JSON.parse(read('thread-pool-pattern-snapshots.json')));
    expect(lesson.visual.snapshots).toHaveLength(5);
    const source = fs.readFileSync(path.resolve(directory, '../learning/lessons/thread-pool-pattern.js'), 'utf8');
    expect(source.match(/\.java\?raw'/g)).toHaveLength(3);
    expect(source).not.toContain('package com.lld.learning.examples');
  });

  it('renders actual LessonContent, every step/field and full canonical code/output', async () => {
    await open();
    expect(screen.getByRole('heading', { name: findLesson('thread-pool-pattern').title, level: 1 })).toHaveFocus();
    expect(screen.getByText(/A recorded illustration verified against the Java example/)).toBeVisible();
    expect(screen.getByText(lesson.visual.summary)).toBeVisible();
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
      }
    }
    for (const block of lesson.code)
      expect(screen.getByRole('region', { name: `${block.filename}, scrollable code` }).textContent).toBe(block.source.trim());
    fireEvent.click(screen.getByText('Compare with the Java output', { selector: 'summary' }));
    expect(screen.getByRole('region', { name: 'Expected output, checked by Java tests, scrollable code' }).textContent).toBe(lesson.output.trim());
  });

  it('provides distinct feedback and independent observable transfer acceptance', async () => {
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
    expect(screen.getByText(lesson.exercise)).toBeVisible();
    expect(lesson.exercise).toContain('checksum');
    expect(lesson.exercise).toContain('Java17');
    fireEvent.click(screen.getByText('Self-check rubric', { selector: 'summary' }));
    expect(lesson.rubric.length).toBeGreaterThanOrEqual(5);
    for (const point of [...lesson.rubric, ...lesson.pitfalls, ...lesson.summaryPoints])
      expect(screen.getByText(point)).toBeVisible();
  });

  it('keeps all typed canonical class/member/relationship text at normal size under endpoint selection', () => {
    const { container } = render(<LessonClassModel model={lesson.classModel} />);
    expect(container.querySelectorAll('.lesson-class-model-type')).toHaveLength(lesson.classModel.classes.length);
    const toggle = screen.getByText('Text explanation', { selector: 'summary' });
    fireEvent.click(toggle); toggle.parentElement.open = true;
    const transcript = toggle.parentElement;
    for (const type of lesson.classModel.classes) {
      expect(transcript).toHaveTextContent(`${type.name} — ${type.kind}`);
      expect(transcript).toHaveTextContent(`Source: ${type.source}`);
      expect(transcript).toHaveTextContent(type.description);
      for (const member of [...type.fields, ...type.methods]) expect(transcript).toHaveTextContent(member);
      const source = lesson.code.find(block => block.filename === type.source).source;
      expect(source).toMatch(new RegExp(`\\bclass\\s+${type.name.split('.').at(-1)}\\b`));
    }
    for (const [index, edge] of lesson.classModel.relationships.entries()) {
      expect(['Dependency', 'Association']).toContain(edge.kind);
      fireEvent.change(screen.getByLabelText('Class model view'), { target: { value: String(index) } });
      expect(container.querySelectorAll('.lesson-class-model-type')).toHaveLength(2);
      expect(container.querySelector('.lesson-class-model-connector')).toHaveAttribute('data-kind', edge.kind);
      expect(transcript).toHaveTextContent(`${edge.kind}: ${edge.from} → ${edge.to}`);
      for (const text of [edge.explanation, edge.multiplicity, edge.navigation]) expect(transcript).toHaveTextContent(text);
      for (const type of lesson.classModel.classes) expect(transcript).toHaveTextContent(`${type.name} — ${type.kind}`);
    }
    for (const note of lesson.classModel.notes) expect(transcript).toHaveTextContent(note);
    expect(lesson.classModel.notes.join(' ')).toContain('JDK');
    expect(lesson.classModel.classes.some(type => ['Thread','ReentrantLock','Condition','ThreadPoolExecutor'].includes(type.name))).toBe(false);
  });

  it('renders explanation, real lazy model, audited source links and official references', async () => {
    await open();
    for (const section of lesson.explanation) expect(screen.getByRole('heading', { name: section.title })).toBeVisible();
    expect(await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 })).toBeVisible();
    const comparison = screen.getByRole('heading', { name: 'Keep the custom-pool comparison bounded' }).parentElement;
    expect(comparison).toHaveTextContent('Historical revision 1e03cef');
    expect(comparison).toHaveTextContent('PR #200 fixed deregistration in finally');
    const mapping = screen.getByText(lesson.module.text);
    expect(mapping).toBeVisible();
    expect(mapping).toHaveTextContent('creates a consumer when there are zero workers, including core size zero');
    expect(mapping).toHaveTextContent('A normally idle-retiring worker stays registered until its final callback');
    expect(mapping).toHaveTextContent('only when retirement was idle, the loop exited normally, no workers remain, pending work exists and shutdownNow has not begun');
    expect(mapping).toHaveTextContent('Unchecked failures do not automatically replace workers or retry tasks');
    expect(mapping).toHaveTextContent('COMPLETED/completedCount count ended attempts, including failed worker and caller-run executions');
    expect(mapping).toHaveTextContent('not an already-running submitting caller');
    expect(mapping).toHaveTextContent('without a Future-cancellation promise');
    expect(mapping).toHaveTextContent('simReset stops and awaits the previous sandbox pool before replacing its handles');
    expect(mapping).toHaveTextContent('failed cleanup retains the old handles for retry');
    expect(mapping).toHaveTextContent('not a general task-termination promise');
    expect(lesson.module.text).toContain('E17');
    expect(screen.getByRole('link', { name: `${lesson.module.title} →` })).toHaveAttribute('href', lesson.module.path);
    fireEvent.click(screen.getByText('Inspect the verified module source', { selector: 'summary' }));
    for (const source of lesson.module.sources) {
      expect(fs.existsSync(path.resolve(directory, '../../..', source))).toBe(true);
      expect(screen.getByRole('link', { name: source })).toHaveAttribute('href', expect.stringContaining(`/blob/main/${source}`));
    }
    for (const reference of lesson.references) {
      expect(new URL(reference.url).hostname).toBe('docs.oracle.com');
      expect(screen.getByRole('link', { name: reference.title })).toHaveAttribute('href', reference.url);
    }
  });
});
