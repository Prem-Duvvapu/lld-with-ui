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
import { loadLesson } from '../learning/lessonLoader';
import lesson from '../learning/lessons/abstract-factory';

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const examples = path.resolve(testDirectory, '../learning/examples');
const readExample = filename => fs.readFileSync(path.join(examples, filename), 'utf8');
async function openLesson() {
  // Exercise the content directly while publication remains parent-owned.
  await act(async () => render(<MemoryRouter initialEntries={['/learn/abstract-factory']}>
    <LessonContent lesson={lesson} metadata={findLesson('abstract-factory')} />
  </MemoryRouter>));
}
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('Abstract Factory vertical slice', () => {
  it('loads only canonical raw Java with exact output and scalar fixtures', async () => {
    expect(await loadLesson('abstract-factory')).toBe(lesson);
    expect(findLesson('abstract-factory').prerequisites).toEqual(["factory-method", "composition"]);
    expect(lesson.code.map(block => block.filename)).toEqual(["abstractfactory/Family.java", "abstractfactory/Receipt.java", "abstractfactory/Label.java", "abstractfactory/CheckoutKitFactory.java", "abstractfactory/PlainKitFactory.java", "abstractfactory/BoxedKitFactory.java", "abstractfactory/Checkout.java", "abstractfactory/AbstractFactoryDemo.java"]);
    for (const block of lesson.code) {
      expect(block.source).toBe(readExample(block.filename));
      expect(lesson.run).toContain(block.filename);
    }
    expect(lesson.run).toContain('--release 17');
    expect(lesson.run).toContain('com.lld.learning.examples.abstractfactory.AbstractFactoryDemo');
    expect(lesson.output).toBe(readExample('abstract-factory-output.txt'));
    expect(lesson.visual.snapshots).toEqual(JSON.parse(readExample('abstract-factory-snapshots.json')));
    expect(lesson.visual.snapshots).toHaveLength(5);
    const content = fs.readFileSync(path.resolve(testDirectory, '../learning/lessons/abstract-factory.js'), 'utf8');
    expect(content.match(/\.java\?raw'/g)).toHaveLength(8);
    expect(content).not.toContain('public final class');
  });

  it('renders every recorded step, named scalar and canonical source accessibly', async () => {
    await openLesson();
    expect(screen.getByRole('heading', { name: 'Abstract Factory', level: 1 })).toHaveFocus();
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
        expect(terms).toHaveLength(4);
        expect(new Set(item.fields.map(field => field.name)).size).toBe(4);
        for (const field of item.fields) {
          expect(field.value === null || ['string', 'number', 'boolean'].includes(typeof field.value)).toBe(true);
          const term = terms.find(entry => entry.textContent === field.name);
          expect(term).toBeVisible();
          expect(term.nextElementSibling.textContent).toBe(String(field.value));
        }
      }
    }
    for (const block of lesson.code) {
      const code = screen.getByRole('region', { name: `${block.filename}, scrollable code` });
      expect(code).toHaveAttribute('tabindex', '0');
      expect(code.textContent).toBe(block.source.trim());
    }
  });

  it('gives distinct corrective feedback across all three factory styles', async () => {
    await openLesson();
    expect(lesson.quiz.options.filter(option => option.correct)).toHaveLength(1);
    expect(new Set(lesson.quiz.options.map(option => option.feedback)).size).toBe(4);
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText('Choose one answer before checking.')).toBeVisible();
    for (const option of lesson.quiz.options) {
      fireEvent.click(screen.getByRole('radio', { name: option.text }));
      fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
      expect(screen.getByText(option.feedback)).toBeVisible();
    }
    fireEvent.click(screen.getByText('Compare with the Java output', { selector: 'summary' }));
    expect(screen.getByRole('region', { name: 'Expected output, checked by Java tests, scrollable code' }).textContent).toBe(lesson.output.trim());
    const comparison = lesson.explanation.find(section => section.title === 'Compare all three factory styles');
    expect(comparison.text).toMatch(/simple factory/i);
    expect(comparison.text).toContain('Factory Method');
    expect(comparison.text).toContain('Abstract Factory');
  });

  it('retains the independent transfer contract, tradeoffs and source-backed contrast', async () => {
    await openLesson();
    expect(lesson.exercise).toContain("document-exchange");
    expect(screen.getByText(lesson.exercise)).toBeVisible();
    fireEvent.click(screen.getByText('Self-check rubric', { selector: 'summary' }));
    for (const point of lesson.rubric) expect(screen.getByText(point)).toBeVisible();
    for (const point of lesson.pitfalls) expect(screen.getByText(point)).toBeVisible();
    expect(lesson.module.text).toContain('No verified production');
    expect(screen.getByText(lesson.module.text)).toBeVisible();
    expect(screen.getByRole('link', { name: lesson.module.title + ' →' })).toHaveAttribute('href', '/parking-lot');
    fireEvent.click(screen.getByText('Inspect the verified module source', { selector: 'summary' }));
    for (const source of lesson.module.sources) {
      expect(fs.existsSync(path.resolve(testDirectory, '../../..', source))).toBe(true);
      expect(screen.getByRole('link', { name: source })).toHaveAttribute('href', expect.stringContaining(`/blob/main/${source}`));
    }
    for (const reference of lesson.references)
      expect(screen.getByRole('link', { name: reference.title })).toHaveAttribute('href', reference.url);
  });

  it('preserves all source-curated types and relationships in the normal-size transcript under selection', () => {
    const { container } = render(<LessonClassModel model={lesson.classModel} />);
    const model = lesson.classModel;
    for (const type of model.classes) {
      const source = lesson.code.find(block => block.filename === type.source)?.source;
      const declaration = source?.match(new RegExp(`\\b(class|interface|enum|record)\\s+${type.name.split('.').at(-1)}\\b`));
      expect(declaration, type.name).not.toBeNull();
      expect(type.kind).toContain(declaration[1]);
    }
    const toggle = screen.getByText('Text explanation', { selector: 'summary' });
    fireEvent.click(toggle);
    toggle.parentElement.open = true;
    for (const [index, relationship] of model.relationships.entries()) {
      fireEvent.change(screen.getByLabelText('Class model view'), { target: { value: String(index) } });
      const canvas = container.querySelector('.lesson-class-model-canvas');
      expect(canvas).toHaveAttribute('aria-hidden', 'true');
      const pair = canvas.querySelectorAll('.lesson-class-model-type');
      expect([...pair].map(node => node.dataset.type)).toEqual([relationship.from, relationship.to]);
      const edge = canvas.querySelector(`[data-kind="${relationship.kind}"] .lesson-class-model-edge`);
      expect(edge).not.toBeNull();
      if (['Generalization', 'Realization', 'Dependency'].includes(relationship.kind))
        expect(edge).toHaveAttribute('marker-end');
      if (['Dependency', 'Realization'].includes(relationship.kind)) expect(edge).toHaveAttribute('stroke-dasharray');
      else expect(edge).not.toHaveAttribute('stroke-dasharray');
      if (relationship.kind === 'Association') {
        expect(edge).not.toHaveAttribute('marker-start');
        expect(edge).not.toHaveAttribute('marker-end');
      }
    }
    const transcript = toggle.parentElement;
    for (const type of model.classes) {
      expect(transcript).toHaveTextContent(`${type.name} — ${type.kind}`);
      expect(transcript).toHaveTextContent(`Source: ${type.source}`);
      expect(transcript).toHaveTextContent(type.description);
      for (const member of [...type.fields, ...type.methods]) expect(transcript).toHaveTextContent(member);
    }
    for (const relationship of model.relationships) {
      expect(transcript).toHaveTextContent(`${relationship.kind}: ${relationship.from} → ${relationship.to}`);
      expect(transcript).toHaveTextContent(relationship.explanation);
      if (relationship.navigation) expect(transcript).toHaveTextContent(relationship.navigation);
      if (relationship.multiplicity) expect(transcript).toHaveTextContent(relationship.multiplicity);
    }
    for (const note of model.notes) expect(transcript).toHaveTextContent(note);
  });

  it('loads the class view lazily without changing publication metadata', async () => {
    await openLesson();
    expect(await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Class model', exact: true })).toHaveAttribute('href', '#lesson-class-model');
    expect(lesson.classModel.relationships).toEqual(expect.arrayContaining([
      expect.objectContaining({ from: 'Checkout', to: 'CheckoutKitFactory', kind: 'Association' }),
      expect.objectContaining({ from: 'Checkout', to: 'Receipt', kind: 'Dependency' }),
      expect.objectContaining({ from: 'Checkout', to: 'Label', kind: 'Dependency' }),
    ]));
    expect(lesson.classModel.relationships.some(edge => edge.kind === 'Composition')).toBe(false);
  });
});
