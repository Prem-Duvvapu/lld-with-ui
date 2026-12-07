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
import lesson from '../learning/lessons/race-conditions';

const directory = path.dirname(fileURLToPath(import.meta.url));
const examples = path.resolve(directory, '../learning/examples');
const read = name => fs.readFileSync(path.join(examples, name), 'utf8');
async function open() {
  await act(async () => {
    render(<MemoryRouter initialEntries={['/learn/race-conditions']}>
      <LessonContent lesson={lesson} metadata={{ ...findLesson('race-conditions'), duration: '30–35 minutes' }} />
    </MemoryRouter>);
  });
}
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('Race Conditions and Critical Sections scoped lesson without publication assumptions', () => {
  it('uses canonical raw sources, output and scalar fixtures with Java 17 run paths', () => {
    expect(lesson.code.map(block => block.filename)).toEqual(["raceconditions/CriticalCounter.java", "raceconditions/OwnedThreads.java", "raceconditions/RaceConditionsDemo.java", "raceconditions/RaceExperiment.java", "raceconditions/RaceResult.java", "raceconditions/SplitCounter.java"]);
    for (const block of lesson.code) {
      expect(block.source).toBe(read(block.filename));
      expect(lesson.run).toContain(block.filename);
    }
    expect(lesson.code.map(block => block.filename.split('/').at(-1)).sort()).toEqual(fs.readdirSync(path.join(examples, 'raceconditions')).filter(name => name.endsWith('.java')).sort());
    expect(lesson.run).toContain('--release 17');
    expect(lesson.output).toBe(read('raceconditions-output.txt'));
    expect(lesson.visual.snapshots).toEqual(JSON.parse(read('raceconditions-snapshots.json')));
    expect(lesson.visual.snapshots).toHaveLength(5);
    const source = fs.readFileSync(path.resolve(directory, '../learning/lessons/race-conditions.js'), 'utf8');
    expect(source.match(/\.java\?raw'/g)).toHaveLength(6);
    expect(source).not.toContain('public final class');
  });

  it('renders every recorded scalar, reference label and canonical code block', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'Race Conditions and Critical Sections', level: 1 })).toHaveFocus();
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
    expect(lesson.exercise).toContain('AdmissionCounter');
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
    for (const section of lesson.explanation) expect(screen.getByRole('heading', { name: section.title })).toBeVisible();
    expect(await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 })).toBeVisible();
    expect(screen.getByText(lesson.module.text)).toBeVisible();
    expect(screen.getByRole('link', { name: `${lesson.module.title} →` })).toHaveAttribute('href', lesson.module.path);
    fireEvent.click(screen.getByText('Inspect the verified module source', { selector: 'summary' }));
    for (const source of lesson.module.sources) {
      expect(fs.existsSync(path.resolve(directory, '../../..', source))).toBe(true);
      expect(screen.getByRole('link', { name: source })).toHaveAttribute('href', expect.stringContaining(`/blob/main/${source}`));
    }
    for (const reference of lesson.references)
      expect(screen.getByRole('link', { name: reference.title })).toHaveAttribute('href', reference.url);
  });
  it('keeps authored Java experiments separate from browser scheduling', () => {
    const explanation = lesson.explanation.map(section => section.text).join(' ');
    expect(explanation).toContain('happens-before');
    expect(explanation).toMatch(/interrupt/);
    expect(explanation).toMatch(/fair/);
    expect(lesson.visual.summary).toContain('the browser does not execute Java');
    expect(lesson.references.every(reference => reference.url.startsWith('https://docs.oracle.com/'))).toBe(true);
    expect(lesson.classModel.classes.some(type => ['Thread', 'ReentrantLock', 'CountDownLatch'].includes(type.name))).toBe(false);
  });
});
