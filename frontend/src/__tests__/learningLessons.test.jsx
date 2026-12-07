// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Link, MemoryRouter, Route, Routes, createMemoryRouter, RouterProvider } from 'react-router-dom';
import Learn from '../pages/Learn';
import Lesson from '../pages/Lesson';
import { LESSON_STORAGE_KEY, useLessonProgress } from '../learning/useLessonProgress';
import { LESSONS, PUBLISHED_LESSONS } from '../learning/curriculum';
import { loadLesson } from '../learning/lessonLoader';
import content from '../learning/lessons/classes-and-objects';
import enumLesson from '../learning/lessons/enums';
import interfaceLesson from '../learning/lessons/interfaces';
import constructorLesson from '../learning/lessons/constructors';
import accessLesson from '../learning/lessons/access-modifiers';
import encapsulationLesson from '../learning/lessons/encapsulation';
import abstractionLesson from '../learning/lessons/abstraction';
import inheritanceLesson from '../learning/lessons/inheritance';
import polymorphismLesson from '../learning/lessons/polymorphism';
import associationLesson from '../learning/lessons/association';
import aggregationLesson from '../learning/lessons/aggregation';
import compositionLesson from '../learning/lessons/composition';
import dependencyLesson from '../learning/lessons/dependency';
import overloadLesson from '../learning/lessons/overloading-and-overriding';
import staticLesson from '../learning/lessons/static-and-instance';
import guideLesson from '../learning/lessons/how-to-learn-lld';
import capstoneLesson from '../learning/lessons/oop-overview';
import classDiagramLesson from '../learning/lessons/class-diagram';
import dryLesson from '../learning/lessons/dry';
import useCaseLesson from '../learning/lessons/use-case-diagram';
import yagniLesson from '../learning/lessons/yagni';
import kissLesson from '../learning/lessons/kiss';
import solidPicturesLesson from '../learning/lessons/solid-pictures';
import solidCodeLesson from '../learning/lessons/solid-code';
import sequenceLesson from '../learning/lessons/sequence-diagram';
import activityLesson from '../learning/lessons/activity-diagram';
import stateMachineLesson from '../learning/lessons/state-machine-diagram';
import singletonLesson from '../learning/lessons/singleton';
import factoryMethodLesson from '../learning/lessons/factory-method';
import abstractFactoryLesson from '../learning/lessons/abstract-factory';
import builderLesson from '../learning/lessons/builder';
import prototypeLesson from '../learning/lessons/prototype';
import adapterLesson from '../learning/lessons/adapter';
import bridgeLesson from '../learning/lessons/bridge';
import compositeLesson from '../learning/lessons/composite';
import decoratorLesson from '../learning/lessons/decorator';
import facadeLesson from '../learning/lessons/facade';
import flyweightLesson from '../learning/lessons/flyweight';
import proxyLesson from '../learning/lessons/proxy';
import iteratorLesson from '../learning/lessons/iterator';
import observerLesson from '../learning/lessons/observer';
import strategyLesson from '../learning/lessons/strategy';
import commandLesson from '../learning/lessons/command';
import stateLesson from '../learning/lessons/state';
import templateMethodLesson from '../learning/lessons/template-method';
import visitorLesson from '../learning/lessons/visitor';
import mediatorLesson from '../learning/lessons/mediator';
import mementoLesson from '../learning/lessons/memento';
import chainOfResponsibilityLesson from '../learning/lessons/chain-of-responsibility';
import interpreterLesson from '../learning/lessons/interpreter';

import concurrencyLesson0 from '../learning/lessons/introduction-to-concurrency';
import concurrencyLesson1 from '../learning/lessons/concurrency-vs-parallelism';
import concurrencyLesson2 from '../learning/lessons/processes-vs-threads';
import concurrencyLesson3 from '../learning/lessons/thread-lifecycle';
import concurrencyLesson4 from '../learning/lessons/race-conditions';
import concurrencyLesson5 from '../learning/lessons/mutex';
import concurrencyLesson6 from '../learning/lessons/semaphores';
import concurrencyLesson7 from '../learning/lessons/condition-variables';
import concurrencyLesson8 from '../learning/lessons/locking-granularity';
import concurrencyLesson9 from '../learning/lessons/reentrant-locks';
import concurrencyLesson10 from '../learning/lessons/deadlock';
import concurrencyLesson11 from '../learning/lessons/livelock';
import concurrencyLesson12 from '../learning/lessons/timed-locking';
import concurrencyLesson13 from '../learning/lessons/compare-and-swap';
import concurrencyLesson14 from '../learning/lessons/signaling';
import concurrencyLesson15 from '../learning/lessons/producer-consumer';
import concurrencyLesson16 from '../learning/lessons/thread-pool-pattern';
import concurrencyLesson17 from '../learning/lessons/reader-writer';
import interviewLesson from '../learning/lessons/answering-lld-interviews';

vi.mock('../learning/lessonLoader', () => ({ loadLesson: vi.fn() }));

function renderLearning(path = '/learn') {
  return render(<MemoryRouter initialEntries={[path]}><Link to="/learn">Catalog test link</Link><Routes><Route path="/learn" element={<Learn />} /><Route path="/learn/:lessonId" element={<Lesson />} /></Routes></MemoryRouter>);
}

async function openLesson() {
  renderLearning('/learn/classes-and-objects');
  await screen.findByRole('heading', { name: 'Classes and Objects', level: 1 });
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  loadLesson.mockReset().mockImplementation(id => Promise.resolve({
    'classes-and-objects': content, enums: enumLesson, interfaces: interfaceLesson,
    constructors: constructorLesson, 'access-modifiers': accessLesson, encapsulation: encapsulationLesson,
    abstraction: abstractionLesson, inheritance: inheritanceLesson,
    polymorphism: polymorphismLesson, association: associationLesson,
    aggregation: aggregationLesson, composition: compositionLesson, dependency: dependencyLesson,
    'overloading-and-overriding': overloadLesson, 'static-and-instance': staticLesson,
    'how-to-learn-lld': guideLesson, 'oop-overview': capstoneLesson, 'class-diagram': classDiagramLesson, dry: dryLesson, 'use-case-diagram': useCaseLesson, yagni: yagniLesson, kiss: kissLesson,
    'solid-pictures': solidPicturesLesson, 'solid-code': solidCodeLesson, 'sequence-diagram': sequenceLesson, 'activity-diagram': activityLesson, 'state-machine-diagram': stateMachineLesson,
    singleton: singletonLesson, 'factory-method': factoryMethodLesson, 'abstract-factory': abstractFactoryLesson, builder: builderLesson, prototype: prototypeLesson,
    adapter: adapterLesson, bridge: bridgeLesson, composite: compositeLesson, decorator: decoratorLesson,
    facade: facadeLesson, flyweight: flyweightLesson, proxy: proxyLesson,
    'iterator': iteratorLesson, 'observer': observerLesson, 'strategy': strategyLesson, 'command': commandLesson, 'state': stateLesson, 'template-method': templateMethodLesson, 'visitor': visitorLesson, 'mediator': mediatorLesson, 'memento': mementoLesson, 'chain-of-responsibility': chainOfResponsibilityLesson, 'interpreter': interpreterLesson,
    'introduction-to-concurrency': concurrencyLesson0,
    'concurrency-vs-parallelism': concurrencyLesson1,
    'processes-vs-threads': concurrencyLesson2,
    'thread-lifecycle': concurrencyLesson3,
    'race-conditions': concurrencyLesson4,
    'mutex': concurrencyLesson5,
    'semaphores': concurrencyLesson6,
    'condition-variables': concurrencyLesson7,
    'locking-granularity': concurrencyLesson8,
    'reentrant-locks': concurrencyLesson9,
    'deadlock': concurrencyLesson10,
    'livelock': concurrencyLesson11,
    'timed-locking': concurrencyLesson12,
    'compare-and-swap': concurrencyLesson13,
    'signaling': concurrencyLesson14,
    'producer-consumer': concurrencyLesson15,
    'thread-pool-pattern': concurrencyLesson16,
    'reader-writer': concurrencyLesson17,
    'answering-lld-interviews': interviewLesson,
  }[id]));
});

describe('Published curriculum learning journey', () => {
  it('offers all published lessons and filters concurrency accessibly', () => {
    renderLearning();
    expect(screen.getByRole('button', { name: 'Available lessons (69)' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: 'Classes and Objects', exact: true })).toHaveAttribute('href', '/learn/classes-and-objects');
    expect(screen.getByRole('link', { name: 'Enums', exact: true })).toHaveAttribute('href', '/learn/enums');
    expect(screen.getByRole('link', { name: 'Interfaces', exact: true })).toHaveAttribute('href', '/learn/interfaces');
    const constructors = screen.getByRole('article', { name: 'Constructors and Initialization' });
    expect(within(constructors).getByRole('link', { name: 'Constructors and Initialization', exact: true })).toHaveAttribute('href', '/learn/constructors');
    expect(within(constructors).getByText('Proposed addition')).toBeVisible();
    expect(constructors).toHaveTextContent('20–25 minutes');
    expect(screen.getByRole('article', { name: 'Access Modifiers' })).toHaveTextContent('Proposed addition');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search lessons' }), { target: { value: 'SOLID' } });
    expect(screen.getByRole('status')).toHaveTextContent('2 available lessons');
    expect(screen.getByRole('link', { name: 'SOLID Principles with Pictures', exact: true })).toHaveAttribute('href', '/learn/solid-pictures');
    expect(screen.getByRole('link', { name: 'SOLID Principles with Code', exact: true })).toHaveAttribute('href', '/learn/solid-code');
    fireEvent.change(screen.getByRole('combobox', { name: 'Section' }), { target: { value: 'concurrency-basics' } });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search lessons' }), { target: { value: 'Introduction to Concurrency' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 available lessons');
    expect(screen.getByRole('link', { name: 'Introduction to Concurrency', exact: true })).toHaveAttribute('href', '/learn/introduction-to-concurrency');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'no-match' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear lesson filters' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('starts with the learning guide and keeps its notes separate when entering Java fundamentals', async () => {
    renderLearning();
    const start = screen.getByRole('link', { name: 'Start learning →' });
    expect(start).toHaveAttribute('href', '/learn/how-to-learn-lld');
    fireEvent.click(start);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'How to Learn LLD', level: 1 })).toHaveFocus());
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Clarify the scope before choosing classes.' } });
    fireEvent.click(screen.getByRole('link', { name: 'Next: Classes and Objects →' }));
    await screen.findByRole('heading', { name: 'Classes and Objects', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    fireEvent.click(screen.getByRole('link', { name: '← How to Learn LLD' }));
    await screen.findByRole('heading', { name: 'How to Learn LLD', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Clarify the scope before choosing classes.');
  });

  it('focuses the lesson heading, explains the illustration, and shows independent Java object state', async () => {
    await openLesson();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Classes and Objects', level: 1 })).toHaveFocus());
    const third = screen.getByRole('button', { name: '3. Add an alias and review again' });
    fireEvent.click(third);
    expect(third).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('first + alias')).toBeInTheDocument();
    expect(screen.getByText('One class definition · two object instances · 3 references shown')).toBeInTheDocument();
    expect(screen.getByText(/not a live JVM/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'StudyCard.java, scrollable code' })).toHaveAttribute('tabindex', '0');
  });

  it('gives actionable prediction feedback without making review a quiz gate', async () => {
    await openLesson();
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText('Choose one answer before checking.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'first: 1, second: 0; three objects' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/Assignment copies a reference here/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'first: 2, second: 0; two objects' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/Exactly\. first and alias share/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
    expect(screen.getByRole('button', { name: 'Mark lesson not reviewed' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows enum parsing and rejection without reusing StudyCard fields', async () => {
    renderLearning('/learn/enums');
    await screen.findByRole('heading', { name: 'Enums', level: 1 });
    expect(screen.getByRole('link', { name: 'Review Classes and Objects' })).toHaveAttribute('href', '/learn/classes-and-objects');
    expect(screen.getByText('LOW, MEDIUM, HIGH')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2. Normalize one input' }));
    expect(screen.getByText('" high "')).toBeInTheDocument();
    expect(screen.getByText('true')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '3. Reject an unknown name' }));
    expect(screen.getByText('Unsupported priority: urgent')).toBeInTheDocument();
    expect(screen.queryByText('reviewCount')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'valueOf rejects it; parse returns the existing HIGH constant' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/Our boundary policy trims and normalizes/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows interface dispatch and the shared validation contract for both implementations', async () => {
    renderLearning('/learn/interfaces');
    await screen.findByRole('heading', { name: 'Interfaces', level: 1 });
    expect(screen.getByText('Hello', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2. Substitute a tagged implementation' }));
    expect(screen.getByText('[LLD] Hello', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '3. Check the shared contract' }));
    expect(screen.getAllByText('IllegalArgumentException', { exact: true })).toHaveLength(2);
    expect(screen.getAllByText('Text is required', { exact: true })).toHaveLength(2);
    expect(screen.getByRole('region', { name: 'TaggedFormatter.java, scrollable code' })).toHaveAttribute('tabindex', '0');
    fireEvent.click(screen.getByRole('radio', { name: '[LLD] Hello, through TaggedFormatter.format' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/same interface call reaches the tagged implementation/)).toBeInTheDocument();
  });

  it('shows constructor trace prefixes separately from the returned and later-mutated object', async () => {
    renderLearning('/learn/constructors');
    await screen.findByRole('heading', { name: 'Constructors and Initialization', level: 1 });
    expect(screen.getByText('OOP FUNDAMENTALS · 20–25 minutes')).toBeInTheDocument();
    expect(screen.getByText('Proposed addition', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('base topic=Objects', { exact: true })).toBeInTheDocument();
    expect(screen.queryByText('25', { exact: true })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '3. Return the initialized object' }));
    expect(screen.getByText('25', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '4. Change state after construction' }));
    expect(screen.getByText('30', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Base topic, focused duration, then convenience completion' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/super\(\.\.\.\) completes before the full constructor continues/)).toBeInTheDocument();
  });

  it('explains cross-package protected access without hiding its receiver restriction', async () => {
    renderLearning('/learn/access-modifiers');
    await screen.findByRole('heading', { name: 'Access Modifiers', level: 1 });
    fireEvent.click(screen.getByRole('button', { name: '3. A subclass in another package' }));
    const allowed = screen.getByText('protected via child receiver').closest('.learn-field');
    const rejected = screen.getByText('protected via base receiver').closest('.learn-field');
    expect(within(allowed).getByText('allowed')).toBeInTheDocument();
    expect(within(rejected).getByText('rejected')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'outside/VisibilityChild.java, scrollable code' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByText(/Save each file using its shown path/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '4. An unrelated external caller' }));
    expect(screen.getAllByText('rejected', { exact: true })).toHaveLength(3);
    fireEvent.click(screen.getByRole('radio', { name: 'Cross-package protected access restricts the qualifying receiver type' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/compiler checks this boundary/)).toBeInTheDocument();
  });

  it('contrasts a leaked final list with a guarded owner and its unchanged snapshot', async () => {
    renderLearning('/learn/encapsulation');
    await screen.findByRole('heading', { name: 'Encapsulation', level: 1 });
    expect(screen.getByText('true', { exact: true })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review Access Modifiers' })).toHaveAttribute('href', '/learn/access-modifiers');
    fireEvent.click(screen.getByRole('button', { name: '3. Keep the returned snapshot separate' }));
    expect(screen.getByText('UnsupportedOperationException', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '4. Preserve both the snapshot and the invariant' }));
    expect(screen.getByText('[Objects, Interfaces]', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('[Objects]', { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'The whole ReadingShelf becomes immutable after calling getTopics' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check prediction' }));
    expect(screen.getByText(/shelf still accepts valid additions/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('navigates between published lessons with fresh interaction state and separate saved notes', async () => {
    await openLesson();
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Class notes' } });
    fireEvent.click(screen.getByRole('button', { name: '3. Add an alias and review again' }));
    fireEvent.click(screen.getByRole('radio', { name: 'first: 2, second: 0; two objects' }));
    fireEvent.click(screen.getByRole('link', { name: 'Next: Constructors and Initialization →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Constructors and Initialization', level: 1 })).toHaveFocus());
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Constructor notes' } });
    fireEvent.click(screen.getByRole('link', { name: 'Next: Access Modifiers →' }));
    await screen.findByRole('heading', { name: 'Access Modifiers', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    fireEvent.click(screen.getByRole('link', { name: 'Next: Enums →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Enums', level: 1 })).toHaveFocus());
    expect(screen.getByRole('button', { name: '1. Inspect the constants' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    expect(screen.getAllByRole('radio').every(radio => !radio.checked)).toBe(true);
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Enum notes' } });
    fireEvent.click(screen.getByRole('link', { name: 'Next: Interfaces →' }));
    await screen.findByRole('heading', { name: 'Interfaces', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    fireEvent.click(screen.getByRole('link', { name: 'Next: Encapsulation →' }));
    await screen.findByRole('heading', { name: 'Encapsulation', level: 1 });
    expect(screen.getByRole('link', { name: 'Review Access Modifiers' })).toHaveAttribute('href', '/learn/access-modifiers');
    expect(screen.getByRole('link', { name: 'Next: Abstraction →' })).toHaveAttribute('href', '/learn/abstraction');
    fireEvent.click(screen.getByRole('link', { name: '← Interfaces' }));
    await screen.findByRole('heading', { name: 'Interfaces', level: 1 });
    fireEvent.click(screen.getByRole('link', { name: '← Enums' }));
    await screen.findByRole('heading', { name: 'Enums', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Enum notes');
    fireEvent.click(screen.getByRole('link', { name: '← Access Modifiers' }));
    await screen.findByRole('heading', { name: 'Access Modifiers', level: 1 });
    fireEvent.click(screen.getByRole('link', { name: '← Constructors and Initialization' }));
    await screen.findByRole('heading', { name: 'Constructors and Initialization', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Constructor notes');
    fireEvent.click(screen.getByRole('link', { name: '← Classes and Objects' }));
    await screen.findByRole('heading', { name: 'Classes and Objects', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Class notes');
  });

  it('continues through the remaining fundamentals with separate notes and correct prerequisites', async () => {
    renderLearning('/learn/encapsulation');
    await screen.findByRole('heading', { name: 'Encapsulation', level: 1 });
    for (const [title, prerequisite] of [['Abstraction', 'Interfaces'], ['Inheritance', 'Constructors and Initialization'], ['Polymorphism', 'Inheritance'], ['Method Overloading vs Overriding', 'Access Modifiers'], ['Static vs Instance Members', 'Constructors and Initialization']]) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      expect(screen.getByRole('link', { name: `Review ${prerequisite}` })).toBeInTheDocument();
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    }
    expect(screen.getByRole('link', { name: 'Next: Association →' })).toHaveAttribute('href', '/learn/association');
    fireEvent.click(screen.getByRole('link', { name: '← Method Overloading vs Overriding' }));
    await screen.findByRole('heading', { name: 'Method Overloading vs Overriding', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Method Overloading vs Overriding notes');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('connects relationships, the capstone, Class Diagram, Use Case, DRY, YAGNI and KISS with isolated notes and prerequisite reviews', async () => {
    renderLearning('/learn/association');
    await screen.findByRole('heading', { name: 'Association', level: 1 });
    for (const [title, prerequisite] of [['Aggregation', 'Encapsulation'], ['Composition', 'Static vs Instance Members'], ['Dependency', 'Interfaces']]) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      expect(screen.getByRole('link', { name: `Review ${prerequisite}` })).toBeInTheDocument();
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    }
    fireEvent.click(screen.getByRole('link', { name: 'Next: 15 Must-Know OOP Concepts →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: '15 Must-Know OOP Concepts', level: 1 })).toHaveFocus());
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    expect(within(screen.getByRole('navigation', { name: 'Prerequisite lessons' })).getAllByRole('link')).toHaveLength(15);
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Capstone notes' } });
    expect(screen.getByRole('link', { name: 'Next: Class Diagram →' })).toHaveAttribute('href', '/learn/class-diagram');
    fireEvent.click(screen.getByRole('link', { name: 'Next: Class Diagram →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Class Diagram', level: 1 })).toHaveFocus());
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Class Diagram notes' } });
    fireEvent.click(screen.getByRole('link', { name: 'Next: Use Case Diagram →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Use Case Diagram', level: 1 })).toHaveFocus());
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    expect(screen.getByRole('link', { name: 'Review How to Learn LLD' })).toHaveAttribute('href', '/learn/how-to-learn-lld');
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Use Case notes: external roles and goals' } });
    expect(screen.getByRole('link', { name: 'Next: DRY Principle →' })).toHaveAttribute('href', '/learn/dry');
    fireEvent.click(screen.getByRole('link', { name: 'Next: DRY Principle →' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'DRY Principle', level: 1 })).toHaveFocus());
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
    const prerequisites = screen.getByRole('navigation', { name: 'Prerequisite lessons' });
    expect(within(prerequisites).getAllByRole('link')).toHaveLength(1);
    expect(within(prerequisites).getByRole('link', { name: 'Review Encapsulation' })).toHaveAttribute('href', '/learn/encapsulation');
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next: YAGNI Principle →' })).toHaveAttribute('href', '/learn/yagni');
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'DRY notes: shared knowledge, independent state' } });
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    for (const [id, title, notes] of [['yagni', 'YAGNI Principle', 'YAGNI notes: approved evidence before expansion'], ['kiss', 'KISS Principle', 'KISS notes: preserve the contract while simplifying']]) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      expect(screen.getAllByRole('radio').every(radio => !radio.checked)).toBe(true);
      const reviews = screen.getByRole('navigation', { name: 'Prerequisite lessons' });
      expect(within(reviews).getAllByRole('link')).toHaveLength(1);
      expect(within(reviews).getByRole('link', { name: 'Review Classes and Objects' })).toHaveAttribute('href', '/learn/classes-and-objects');
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: notes } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons[id].notes).toBe(notes);
    }
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next: SOLID Principles with Pictures →' })).toHaveAttribute('href', '/learn/solid-pictures');
    fireEvent.click(screen.getByRole('link', { name: '← YAGNI Principle' }));
    await screen.findByRole('heading', { name: 'YAGNI Principle', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('YAGNI notes: approved evidence before expansion');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('link', { name: '← DRY Principle' }));
    await screen.findByRole('heading', { name: 'DRY Principle', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('DRY notes: shared knowledge, independent state');
    expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons.kiss.notes).toBe('KISS notes: preserve the contract while simplifying');
    fireEvent.click(screen.getByRole('link', { name: '← Use Case Diagram' }));
    await screen.findByRole('heading', { name: 'Use Case Diagram', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Use Case notes: external roles and goals');
    fireEvent.click(screen.getByRole('link', { name: '← Class Diagram' }));
    await screen.findByRole('heading', { name: 'Class Diagram', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Class Diagram notes');
    fireEvent.click(screen.getByRole('link', { name: 'Next: Use Case Diagram →' }));
    await screen.findByRole('heading', { name: 'Use Case Diagram', level: 1 });
    fireEvent.click(screen.getByRole('link', { name: 'Next: DRY Principle →' }));
    await screen.findByRole('heading', { name: 'DRY Principle', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('DRY notes: shared knowledge, independent state');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('link', { name: '← Use Case Diagram' }));
    await screen.findByRole('heading', { name: 'Use Case Diagram', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Use Case notes: external roles and goals');
    fireEvent.click(screen.getByRole('link', { name: '← Class Diagram' }));
    await screen.findByRole('heading', { name: 'Class Diagram', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Class Diagram notes');
    fireEvent.click(screen.getByRole('link', { name: '← 15 Must-Know OOP Concepts' }));
    await screen.findByRole('heading', { name: '15 Must-Know OOP Concepts', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Capstone notes');
    fireEvent.click(screen.getByRole('link', { name: '← Dependency' }));
    await screen.findByRole('heading', { name: 'Dependency', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Dependency notes');
    fireEvent.click(screen.getByRole('link', { name: '← Composition' }));
    await screen.findByRole('heading', { name: 'Composition', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Composition notes');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('continues from KISS through both SOLID views with exact prerequisite reviews and separate saved notes', async () => {
    renderLearning('/learn/kiss');
    await screen.findByRole('heading', { name: 'KISS Principle', level: 1 });
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'KISS notes before SOLID' } });
    const stages = [
      ['solid-pictures', 'SOLID Principles with Pictures', ['Abstraction', 'Polymorphism', 'Dependency', 'Composition']],
      ['solid-code', 'SOLID Principles with Code', ['SOLID Principles with Pictures']],
    ];
    for (const [id, title, prerequisites] of stages) {
      const next = screen.getByRole('link', { name: `Next: ${title} →` });
      expect(next).toHaveAttribute('href', `/learn/${id}`);
      fireEvent.click(next);
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      expect(screen.getAllByRole('radio').every(radio => !radio.checked)).toBe(true);
      const reviews = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(reviews.getAllByRole('link').map(link => link.textContent)).toEqual(prerequisites.map(name => `Review ${name}`));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} independent notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
      expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe(id);
    }
    expect(screen.getByRole('link', { name: 'Next: Sequence Diagram →' })).toHaveAttribute('href', '/learn/sequence-diagram');
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: '← SOLID Principles with Pictures' }));
    await screen.findByRole('heading', { name: 'SOLID Principles with Pictures', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('SOLID Principles with Pictures independent notes');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Mark lesson not reviewed' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('link', { name: '← KISS Principle' }));
    await screen.findByRole('heading', { name: 'KISS Principle', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('KISS notes before SOLID');
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const [id, title] of stages) expect(saved[id]).toMatchObject({ notes: `${title} independent notes`, reviewed: true, bookmarked: true });
  });

  it('continues through all three new UML views with prerequisite reviews and isolated notes', async () => {
    renderLearning('/learn/solid-code');
    await screen.findByRole('heading', { name: 'SOLID Principles with Code', level: 1 });
    const stages = [
      ['sequence-diagram', 'Sequence Diagram', ['Dependency', 'Class Diagram']],
      ['activity-diagram', 'Activity Diagram', ['How to Learn LLD']],
      ['state-machine-diagram', 'State Machine Diagram', ['Enums']],
    ];
    for (const [id, title, prerequisites] of stages) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      const reviews = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(reviews.getAllByRole('link').map(link => link.textContent)).toEqual(prerequisites.map(name => `Review ${name}`));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} separate notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
      expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe(id);
    }
    expect(screen.getByRole('link', { name: 'Next: Singleton →' })).toHaveAttribute('href', '/learn/singleton');
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    for (const title of ['Activity Diagram', 'Sequence Diagram']) {
      fireEvent.click(screen.getByRole('link', { name: `← ${title}` }));
      await screen.findByRole('heading', { name: title, level: 1 });
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue(`${title} separate notes`);
    }
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const [id, title] of stages) expect(saved[id]).toMatchObject({ notes: `${title} separate notes`, reviewed: true, bookmarked: true });
  });

  it('continues through five creational patterns with independent notes and a published structural continuation', async () => {
    renderLearning('/learn/state-machine-diagram');
    await screen.findByRole('heading', { name: 'State Machine Diagram', level: 1 });
    const stages = [
      ['singleton', 'Singleton', ['Static vs Instance Members', 'Encapsulation']],
      ['factory-method', 'Factory Method', ['Inheritance', 'Polymorphism', 'Interfaces']],
      ['abstract-factory', 'Abstract Factory', ['Factory Method', 'Composition']],
      ['builder', 'Builder', ['Constructors and Initialization', 'Encapsulation']],
      ['prototype', 'Prototype', ['Composition', 'Constructors and Initialization']],
    ];
    for (const [id, title, prerequisites] of stages) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      const reviews = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(reviews.getAllByRole('link').map(link => link.textContent)).toEqual(prerequisites.map(name => `Review ${name}`));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} independent notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
      expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe(id);
    }
    expect(screen.getByRole('link', { name: 'Next: Adapter →' })).toHaveAttribute('href', '/learn/adapter');
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    for (const title of ['Builder', 'Abstract Factory', 'Factory Method', 'Singleton']) {
      fireEvent.click(screen.getByRole('link', { name: `← ${title}` }));
      await screen.findByRole('heading', { name: title, level: 1 });
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue(`${title} independent notes`);
    }
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const [id, title] of stages) expect(saved[id]).toMatchObject({ notes: `${title} independent notes`, reviewed: true, bookmarked: true });
  });

  it('continues Prototype through all seven structural lessons, preserves notes and continues to published Iterator', async () => {
    renderLearning('/learn/prototype');
    await screen.findByRole('heading', { name: 'Prototype', level: 1 });
    const stages = [
      ['adapter', 'Adapter', ['Interfaces', 'Dependency']],
      ['bridge', 'Bridge', ['Abstraction', 'Composition']],
      ['composite', 'Composite', ['Interfaces', 'Composition']],
      ['decorator', 'Decorator', ['Interfaces', 'Composition', 'Polymorphism']],
      ['facade', 'Facade', ['Dependency']],
      ['flyweight', 'Flyweight', ['Static vs Instance Members', 'Composition', 'Encapsulation']],
      ['proxy', 'Proxy', ['Interfaces', 'Composition']],
    ];
    for (const [id, title, prerequisites] of stages) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      const reviews = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(reviews.getAllByRole('link').map(link => link.textContent)).toEqual(prerequisites.map(name => `Review ${name}`));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} structural notes` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
      expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe(id);
    }
    expect(screen.getByRole('link', { name: 'Next: Iterator →' })).toHaveAttribute('href', '/learn/iterator');
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    for (const title of ['Flyweight', 'Facade', 'Decorator', 'Composite', 'Bridge', 'Adapter']) {
      fireEvent.click(screen.getByRole('link', { name: `← ${title}` }));
      await screen.findByRole('heading', { name: title, level: 1 });
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue(`${title} structural notes`);
    }
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const [id, title] of stages)
      expect(saved[id]).toMatchObject({ notes: `${title} structural notes`, reviewed: true, bookmarked: true });
  });

  it.each([
    ['proxy', [['iterator', 'Iterator'], ['observer', 'Observer'], ['strategy', 'Strategy'], ['command', 'Command']]],
    ['command', [['state', 'State'], ['template-method', 'Template Method'], ['visitor', 'Visitor'], ['mediator', 'Mediator']]],
    ['mediator', [['memento', 'Memento'], ['chain-of-responsibility', 'Chain of Responsibility'], ['interpreter', 'Interpreter']]],
  ])('continues behavioral practice from %s with separate notes and canonical prerequisite links', async (start, stages) => {
    renderLearning(`/learn/${start}`);
    await screen.findByRole('heading', { name: LESSONS.find(entry => entry.id === start).title, level: 1 });
    for (const [id, title] of stages) {
      fireEvent.click(screen.getByRole('link', { name: `Next: ${title} →` }));
      await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      const prerequisites = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(prerequisites.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(
        LESSONS.find(entry => entry.id === id).prerequisites.map(prerequisite => `/learn/${prerequisite}`));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: `${title} independent reasoning` } });
      fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
    }
    if (stages.at(-1)[0] === 'interpreter') {
      expect(screen.getByRole('link', { name: 'Next: Introduction to Concurrency →' })).toHaveAttribute('href', '/learn/introduction-to-concurrency');
    }
    for (const [, title] of stages.slice(0, -1).reverse()) {
      fireEvent.click(screen.getByRole('link', { name: `← ${title}` }));
      await screen.findByRole('heading', { name: title, level: 1 });
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue(`${title} independent reasoning`);
    }
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const [id, title] of stages) expect(saved[id]).toMatchObject({ notes: `${title} independent reasoning`, reviewed: true, bookmarked: true });
  });

  it.each([["interpreter", ["introduction-to-concurrency", "concurrency-vs-parallelism", "processes-vs-threads", "thread-lifecycle", "race-conditions"]], ["race-conditions", ["mutex", "semaphores", "condition-variables", "locking-granularity", "reentrant-locks"]], ["reentrant-locks", ["deadlock", "livelock", "timed-locking", "compare-and-swap"]], ["compare-and-swap", ["signaling", "producer-consumer", "thread-pool-pattern", "reader-writer"]]])('continues the integrated concurrency journey from %s with separate progress', async (start, stages) => {
    renderLearning('/learn/' + start);
    await screen.findByRole('heading', { name: LESSONS.find(entry => entry.id === start).title, level: 1 });
    for (const id of stages) {
      const metadata = LESSONS.find(entry => entry.id === id);
      fireEvent.click(screen.getByRole('link', { name: 'Next: ' + metadata.title + ' →' }));
      await waitFor(() => expect(screen.getByRole('heading', { name: metadata.title, level: 1 })).toHaveFocus());
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('');
      const prerequisites = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' }));
      expect(prerequisites.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(metadata.prerequisites.map(prerequisite => '/learn/' + prerequisite));
      fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: id + ' reasoning' } });
      fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
    }
    if (stages.at(-1) === 'reader-writer') {
      expect(screen.getByRole('link', { name: 'Next: How to Answer a LLD Interview Problem →' })).toHaveAttribute('href', '/learn/answering-lld-interviews');
      expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    }
    for (const id of stages.slice(0, -1).reverse()) {
      const title = LESSONS.find(entry => entry.id === id).title;
      fireEvent.click(screen.getByRole('link', { name: '← ' + title }));
      await screen.findByRole('heading', { name: title, level: 1 });
      expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue(id + ' reasoning');
    }
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons;
    for (const id of stages) expect(saved[id]).toMatchObject({ notes: id + ' reasoning', reviewed: true });
  });

  it('continues Reader–Writer into the real Interview lesson, restores mock drafts after concept Back and returns to its catalog entry', async () => {
    const actualLoader = await vi.importActual('../learning/lessonLoader');
    loadLesson.mockImplementation(actualLoader.loadLesson);
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    localStorage.setItem('lld-progress-v1', '{"parking":123}');
    const query = '?view=roadmap&section=concurrency-patterns&q=Reader&sort=alphabetical';
    const router = createMemoryRouter([
      { path: '/learn', element: <Learn /> },
      { path: '/learn/:lessonId', element: <Lesson /> },
    ], { initialEntries: ['/learn' + query] });
    render(<RouterProvider router={router} />);
    fireEvent.click(screen.getByRole('link', { name: 'Reader-Writer Pattern', exact: true }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Reader-Writer Pattern', level: 1 })).toHaveFocus());
    const context = router.state.location.state.learnCatalog;
    fireEvent.click(screen.getByRole('link', { name: 'Next: How to Answer a LLD Interview Problem →' }));
    const title = 'How to Answer a LLD Interview Problem';
    await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
    const practice = () => screen.getByRole('region', { name: 'Practise explaining a design' });
    await screen.findByRole('heading', { name: 'Practise explaining a design', level: 2 });
    expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus();
    expect(router.state.location.state.learnCatalog).toEqual(context);
    const prerequisites = within(screen.getByRole('navigation', { name: 'Prerequisite lessons' })).getAllByRole('link');
    expect(prerequisites.map(link => link.getAttribute('href'))).toEqual([
      '/learn/how-to-learn-lld', '/learn/solid-code', '/learn/class-diagram', '/learn/sequence-diagram', '/learn/race-conditions',
    ]);
    expect(prerequisites.map(link => link.textContent)).toEqual([
      'Review How to Learn LLD', 'Review SOLID Principles with Code', 'Review Class Diagram',
      'Review Sequence Diagram', 'Review Race Conditions and Critical Sections',
    ]);
    const expectedSteps = [
      ['1. Scope', 'interchangeable bays'],
      ['2. Use cases', 'repeated exit'],
      ['3. Invariants', 'available = capacity - active'],
      ['4. Responsibilities', 'plain sequential available-count baseline'],
      ['5. Contracts', 'not proof that this lot issued it'],
      ['6. Interactions', 'caller.preview(id)'],
      ['7. Failures', 'ArithmeticException'],
      ['8. Concurrency', 'private nonfair ReentrantLock'],
      ['9. Tests', 'start gate outside the critical section'],
      ['10. Tradeoffs', 'serializes independent activity'],
    ];
    const explanation = within(screen.getByRole('heading', { name: 'Start with the problem', level: 2 }).closest('section'));
    for (const [step, claim] of expectedSteps)
      expect(explanation.getByRole('heading', { name: step, level: 3 }).nextElementSibling).toHaveTextContent(claim);
    expect(within(screen.getByRole('navigation', { name: 'On this lesson' })).getByRole('link', { name: 'Interview practice' })).toHaveAttribute('href', '#interview-practice-title');
    expect(screen.getByText(/not a live JVM or a memory-layout diagram/)).toBeVisible();
    expect(screen.queryByText(/Next planned concept:/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Next:/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to all lessons →' })).toHaveAttribute('href', '/learn' + query);
    expect(screen.getByRole('heading', { name: 'Keep practising with a new problem' })).toBeVisible();
    const terminal = within(screen.getByRole('navigation', { name: 'Curriculum practice' }));
    expect(terminal.getByRole('link', { name: 'Compare design choices →' })).toHaveAttribute('href', '/learn/pattern-review');
    expect(terminal.getByRole('link', { name: 'Reconcile five UML views →' })).toHaveAttribute('href', '/learn/uml-review');
    expect(screen.getByRole('link', { name: 'Continue with system practice →' })).toHaveAttribute('href', '/learning-path');
    expect(screen.getByRole('link', { name: 'Trace the actual Parking entry, preview and exit →' })).toHaveAttribute('href', '/parking-lot');

    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Interview lesson reasoning, separate from mock drafts.' } });
    expect(within(practice()).getByRole('heading', { name: 'Partially guided mock: workshop tool rental' })).toBeVisible();
    fireEvent.click(within(practice()).getByText('Open the partial guide', { selector: 'summary' }));
    expect(within(practice()).getByText(/may one member have two active tools/)).toBeVisible();
    fireEvent.change(within(practice()).getByRole('textbox', { name: 'Your mock reasoning' }), { target: { value: 'Keep rental quota evidence.' } });
    fireEvent.click(within(practice()).getByText('Weak and strong answers: manual self-assessment', { selector: 'summary' }));
    expect(within(practice()).getAllByRole('combobox', { name: /self-assessment$/ })).toHaveLength(10);
    fireEvent.change(within(practice()).getByRole('combobox', { name: '1. Scope self-assessment' }), { target: { value: 'needs-work' } });
    fireEvent.change(within(practice()).getByRole('combobox', { name: 'Practice prompt' }), { target: { value: 'independent-expenses' } });
    expect(within(practice()).getByRole('heading', { name: 'Independent mock: expense review' })).toBeVisible();
    expect(within(practice()).queryByText('Open the partial guide')).not.toBeInTheDocument();
    expect(within(practice()).getByRole('textbox', { name: 'Your mock reasoning' })).toHaveValue('');
    expect(within(practice()).getByRole('combobox', { name: '1. Scope self-assessment' })).toHaveValue('unreviewed');
    fireEvent.change(within(practice()).getByRole('textbox', { name: 'Your mock reasoning' }), { target: { value: 'Competing decisions preserve one final expense outcome.' } });
    fireEvent.change(within(practice()).getByRole('combobox', { name: '1. Scope self-assessment' }), { target: { value: 'evidence-ready' } });
    expect(within(practice()).getByText(/reflection, not a score or mastery/)).toBeVisible();
    fireEvent.click(within(practice()).getByText('Export practice notes', { selector: 'summary' }));
    const exported = within(practice()).getByRole('textbox', { name: 'Selectable practice export' }).value;
    expect(exported).toContain('Keep rental quota evidence.');
    expect(exported).toContain('Competing decisions preserve one final expense outcome.');
    expect(exported).toContain('Needs another attempt');
    expect(exported).toContain('Explained with evidence');
    fireEvent.click(within(practice()).getByRole('checkbox', { name: 'Use optional timer' }));
    fireEvent.change(within(practice()).getByRole('spinbutton'), { target: { value: '1' } });
    fireEvent.click(within(practice()).getByRole('button', { name: 'Start timer' }));
    expect(within(practice()).getByRole('button', { name: 'Pause timer' })).toHaveFocus();
    expect(within(practice()).getByRole('timer')).toHaveAttribute('aria-live', 'off');
    expect(within(practice()).getByText('Timer running.')).toBeVisible();

    fireEvent.click(screen.getByRole('link', { name: 'Review Class Diagram', exact: true }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Class Diagram', level: 1 })).toHaveFocus());
    expect(router.state.location.state.learnCatalog).toEqual(context);
    expect(screen.queryByRole('region', { name: 'Practise explaining a design' })).not.toBeInTheDocument();
    await act(() => router.navigate(-1));
    await waitFor(() => expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus());
    await screen.findByRole('heading', { name: 'Practise explaining a design', level: 2 });
    expect(screen.getByRole('heading', { name: title, level: 1 })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Interview lesson reasoning, separate from mock drafts.');
    expect(within(practice()).getByRole('combobox', { name: 'Practice prompt' })).toHaveValue('independent-expenses');
    expect(within(practice()).getByRole('textbox', { name: 'Your mock reasoning' })).toHaveValue('Competing decisions preserve one final expense outcome.');
    expect(within(practice()).getByRole('checkbox', { name: 'Use optional timer' })).not.toBeChecked();
    expect(within(practice()).queryByRole('timer')).not.toBeInTheDocument();
    expect(within(practice()).getByText(/timer resets when you leave or reload/i)).toBeVisible();
    fireEvent.click(within(practice()).getByText('Weak and strong answers: manual self-assessment', { selector: 'summary' }));
    expect(within(practice()).getByRole('combobox', { name: '1. Scope self-assessment' })).toHaveValue('evidence-ready');
    fireEvent.click(within(practice()).getByText('Export practice notes', { selector: 'summary' }));
    expect(within(practice()).getByRole('textbox', { name: 'Selectable practice export' })).toHaveValue(exported);
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY));
    expect(saved.lessons['answering-lld-interviews'].reviewed).toBe(false);
    expect(saved.lessons['class-diagram']?.reviewed).not.toBe(true);
    expect(saved.lessons).not.toHaveProperty('interview-practice');
    expect(saved.lessons['answering-lld-interviews'].notes).toBe('Interview lesson reasoning, separate from mock drafts.');
    expect(localStorage.getItem('lld-progress-v1')).toBe('{"parking":123}');
    fireEvent.click(screen.getByRole('link', { name: 'Back to all lessons →' }));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Reader-Writer Pattern', exact: true })).toHaveFocus());
    expect(router.state.location.search).toBe(query);
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('Reader');
    expect(screen.getByRole('button', { name: 'Full curriculum (69)' })).toHaveAttribute('aria-pressed', 'true');
  }, 20000);

  it('persists notes, bookmark, resume and review independently from module progress', async () => {
    localStorage.setItem('lld-progress-v1', JSON.stringify({ parking: 123 }));
    await openLesson();
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Each session has independent progress; the alias shares the first.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    expect(screen.getByText(/1 of 69 available lessons marked reviewed/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Bookmarked only' }));
    expect(screen.getByRole('status')).toHaveTextContent('1 available lessons');
    fireEvent.click(screen.getByRole('link', { name: 'Continue learning →' }));
    await screen.findByRole('textbox', { name: 'Your explanation' });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Each session has independent progress; the alias shares the first.');
    expect(screen.getByRole('button', { name: 'Remove bookmark' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('lld-progress-v1'))).toEqual({ parking: 123 });
    expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe('classes-and-objects');
  });

  it('renders an honest unknown-route recovery without calling the lesson loader', () => {
    renderLearning('/learn/not-a-lesson');
    expect(screen.getByRole('heading', { name: 'Lesson not found', level: 1 })).toHaveFocus();
    expect(screen.getByText(/does not match the curriculum/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /Mark lesson/ })).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Find a lesson →' })).toHaveAttribute('href', '/learn');
  });

  it('recovers from a lesson chunk failure without altering saved notes', async () => {
    localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({ lessons: { 'classes-and-objects': { notes: 'Retain this draft' } } }));
    loadLesson.mockRejectedValueOnce(new Error('chunk unavailable'));
    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
    const first = renderLearning('/learn/classes-and-objects');
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/saved notes and progress have not been changed/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reload lesson' }));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons['classes-and-objects'].notes).toBe('Retain this draft');
    first.unmount();
    renderLearning('/learn/classes-and-objects');
    expect(await screen.findByRole('textbox', { name: 'Your explanation' })).toHaveValue('Retain this draft');
    expect(loadLesson).toHaveBeenCalledTimes(2);
  });

  it('ignores content arriving after navigation away', async () => {
    let resolve;
    loadLesson.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
    renderLearning('/learn/classes-and-objects');
    expect(screen.getByRole('status')).toHaveTextContent('Loading lesson…');
    fireEvent.click(screen.getByRole('link', { name: 'Catalog test link' }));
    await act(async () => resolve(content));
    expect(screen.getByRole('heading', { name: 'Learn low-level design' })).toBeInTheDocument();
    expect(localStorage.getItem(LESSON_STORAGE_KEY)).toBeNull();
  });

  it('retains all published records including Interview while bounding notes, rejecting wrong types and pruning unknown IDs', async () => {
    const prior = Object.fromEntries(PUBLISHED_LESSONS.slice(0, 50).map(entry => [
      entry.id, { reviewed: true, bookmarked: true, notes: 'Retain ' + entry.id },
    ]));
    const interview = { reviewed: true, bookmarked: true, notes: 'Valid published Interview notes' };
    localStorage.setItem('lld-progress-v1', '{"parking":123}');
    localStorage.setItem('foreign-learning-data', 'keep exactly');
    sessionStorage.setItem('lld-interview-practice-v1', 'independent practice sentinel');
    localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({
      lastLessonId: 'answering-lld-interviews',
      lessons: {
        ...prior,
        'answering-lld-interviews': interview,
        'not-a-lesson': { reviewed: true, bookmarked: true, notes: 'Prune unknown' },
        'introduction-to-concurrency': { reviewed: true, notes: 'Retain concurrency notes' },
        'classes-and-objects': { notes: 'x'.repeat(3000), reviewed: 'true', bookmarked: true },
        'reader-writer': { notes: 123, reviewed: 'true', bookmarked: 'true' },
      },
    }));
    await openLesson();
    expect(screen.getByRole('textbox', { name: 'Your explanation' }).value).toHaveLength(2000);
    expect(screen.getByRole('button', { name: 'Mark lesson reviewed' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Remove bookmark' }));
    const saved = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY));
    expect(saved.lessons).not.toHaveProperty('not-a-lesson');
    expect(saved.lessons['answering-lld-interviews']).toEqual(interview);
    expect(saved.lessons['reader-writer']).toEqual({ notes: '', reviewed: false, bookmarked: false });
    expect(saved.lessons['classes-and-objects']).toEqual({ notes: 'x'.repeat(2000), reviewed: false, bookmarked: false });
    for (const [id, value] of Object.entries(prior))
      if (id !== 'classes-and-objects') expect(saved.lessons[id]).toEqual(value);
    expect(saved.lessons['introduction-to-concurrency']).toMatchObject({ reviewed: true, notes: 'Retain concurrency notes' });
    expect(localStorage.getItem('lld-progress-v1')).toBe('{"parking":123}');
    expect(localStorage.getItem('foreign-learning-data')).toBe('keep exactly');
    expect(sessionStorage.getItem('lld-interview-practice-v1')).toBe('independent practice sentinel');
    expect(saved.lastLessonId).toBe('classes-and-objects');
  });

  it('can resume a valid published Interview record without treating its manual review as mastery', async () => {
    localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({
      lastLessonId: 'answering-lld-interviews',
      lessons: { 'answering-lld-interviews': { notes: 'Keep interview review notes', reviewed: true } },
    }));
    renderLearning();
    expect(screen.getByRole('link', { name: 'Continue learning →' })).toHaveAttribute('href', '/learn/answering-lld-interviews');
    fireEvent.click(screen.getByRole('link', { name: 'Continue learning →' }));
    await screen.findByRole('heading', { name: 'How to Answer a LLD Interview Problem', level: 1 });
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Keep interview review notes');
    expect(screen.getByRole('button', { name: 'Mark lesson not reviewed' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/records your own review, not mastery or a test score/)).toBeVisible();
  });

  it('keeps a usable session when storage is malformed or blocked', async () => {
    localStorage.setItem(LESSON_STORAGE_KEY, '{');
    await openLesson();
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue({ setItem: () => { throw new Error('quota'); } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Your explanation' }), { target: { value: 'Keep this in the session' } });
    expect(screen.getByText(/Browser storage is unavailable/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Keep this in the session');
    fireEvent.click(screen.getByRole('button', { name: 'Mark lesson reviewed' }));
    expect(screen.getByRole('button', { name: 'Mark lesson not reviewed' })).toBeInTheDocument();
  });

  it('synchronizes valid cross-tab changes and removes its storage listener on departure', async () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    await openLesson();
    localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({ lessons: { 'classes-and-objects': { notes: 'Updated in another tab', bookmarked: true } } }));
    fireEvent(window, new StorageEvent('storage', { key: LESSON_STORAGE_KEY }));
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Your explanation' })).toHaveValue('Updated in another tab'));
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    expect(remove).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('does not overwrite notes saved by another tab between initialization and recording a visit', () => {
    const { result } = renderHook(() => useLessonProgress());
    localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({ lessons: { 'classes-and-objects': { notes: 'Saved during mount', bookmarked: true } } }));
    act(() => result.current.visit('classes-and-objects'));
    expect(result.current.progress.lessons['classes-and-objects'].notes).toBe('Saved during mount');
    expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons['classes-and-objects'].bookmarked).toBe(true);
  });
});
