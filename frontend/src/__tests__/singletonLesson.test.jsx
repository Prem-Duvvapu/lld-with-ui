// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import LessonContent from '../learning/LessonContent';
import LessonClassModel from '../learning/LessonClassModel';
import lesson from '../learning/lessons/singleton';
import { LESSONS } from '../learning/curriculum';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
beforeEach(() => localStorage.clear());

describe('Singleton identity, scope and assembly comparison', () => {
  it('binds displayed files, output and scalar steps to canonical sources', () => {
    expect(lesson.code.map(block => block.filename)).toEqual([
      'singleton/PrintFees.java', 'singleton/SharedPrintFees.java', 'singleton/ConfiguredPrintFees.java',
      'singleton/PrintDesk.java', 'singleton/SingletonDemo.java',
    ]);
    for (const block of lesson.code) {
      expect(block.source).toBe(read(`frontend/src/learning/examples/${block.filename}`));
      expect(lesson.run).toContain(block.filename);
    }
    expect(lesson.run).toContain('--release 17');
    expect(lesson.output).toBe(read('frontend/src/learning/examples/singleton-output.txt'));
    expect(lesson.visual.snapshots).toEqual(JSON.parse(read('frontend/src/learning/examples/singleton-snapshots.json')));
    expect(lesson.quiz.options.filter(option => option.correct)).toHaveLength(1);
  });

  it('shows equal fees separately from identity and preserves later valid work after rejection', async () => {
    render(<MemoryRouter><LessonContent lesson={lesson} metadata={LESSONS.find(entry => entry.id === 'singleton')} /></MemoryRouter>);
    await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 });
    const visual = document.querySelector('.learn-visual');
    expect(within(visual).getAllByText('true')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '5. Equal behavior is not identity' }));
    expect(within(visual).getByText('false')).toBeVisible();
    expect(within(visual).getAllByText('100')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: '4. Rejection preserves later access' }));
    expect(within(visual).getByText('IllegalArgumentException: pages must be 1..20')).toBeVisible();
    expect(within(visual).getByText('150')).toBeVisible();
    expect(within(visual).getByText('true')).toBeVisible();
  });

  it('explains the chosen answer without equating injection, equality or interface realization with Singleton', async () => {
    render(<MemoryRouter><LessonContent lesson={lesson} metadata={LESSONS.find(entry => entry.id === 'singleton')} /></MemoryRouter>);
    await screen.findByRole('heading', { name: lesson.classModel.title, level: 2 });
    fireEvent.click(screen.getByRole('radio', { name: 'No: equal fees coexist with two distinct policy objects' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(lesson.quiz.options[0].feedback)).toBeVisible();
    expect(lesson.explanation.map(section => section.text).join(' ')).toContain('per bean definition and container');
    expect(screen.getByRole('heading', { name: 'Safe initialization does not serialize later work' })).toBeVisible();
  });

  it('retains all source compartments and typed links in the complete text view', () => {
    const { container } = render(<LessonClassModel model={lesson.classModel} />);
    const toggle = screen.getByText('Text explanation', { selector: 'summary' });
    fireEvent.click(toggle);
    const text = toggle.parentElement;
    for (const type of lesson.classModel.classes) {
      expect(text).toHaveTextContent(type.name);
      expect(text).toHaveTextContent(type.source);
      for (const member of [...type.fields, ...type.methods]) expect(text).toHaveTextContent(member);
    }
    const selection = screen.getByRole('combobox', { name: 'Class model view' });
    fireEvent.change(selection, { target: { value: '2' } });
    expect([...container.querySelectorAll('.lesson-class-model-type')].map(element => element.dataset.type)).toEqual(['PrintDesk', 'PrintFees']);
    expect(text).toHaveTextContent('a policy ← 0..* desks');
    expect(text).toHaveTextContent('not one per machine');
  });

  it('keeps production practice bounded to the actual reusable ATM descriptor', () => {
    for (const source of lesson.module.sources) expect(fs.existsSync(path.join(root, source))).toBe(true);
    expect(lesson.module.text).toContain('not proof that the entire ATM workflow');
    expect(read(lesson.module.sources[0])).toContain('public static final IdleSessionState INSTANCE = new IdleSessionState()');
    expect(lesson.exercise).toContain('6 attendees');
    expect(lesson.exercise).toContain('12');
    expect(lesson.rubric.join(' ')).toContain('multiple service replicas');
  });
});
