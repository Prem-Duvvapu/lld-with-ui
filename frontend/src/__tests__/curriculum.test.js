import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { CURRICULUM_GROUPS, LESSONS, PUBLISHED_LESSONS, findLesson } from '../learning/curriculum';
import lesson from '../learning/lessons/classes-and-objects';
import { loadLesson } from '../learning/lessonLoader';

describe('Curriculum inventory and publication contract', () => {
  it('accounts for all requested families and identifies the five proposed additions', () => {
    expect(LESSONS).toHaveLength(69);
    expect(LESSONS.filter(entry => ['oop', 'relationships'].includes(entry.group))).toHaveLength(15);
    expect(LESSONS.filter(entry => entry.group === 'creational')).toHaveLength(5);
    expect(LESSONS.filter(entry => entry.group === 'structural')).toHaveLength(7);
    expect(LESSONS.filter(entry => entry.group === 'behavioral')).toHaveLength(11);
    expect(LESSONS.filter(entry => entry.group === 'uml')).toHaveLength(5);
    expect(LESSONS.filter(entry => entry.proposed).map(entry => entry.id)).toEqual(['constructors', 'access-modifiers', 'overloading-and-overriding', 'static-and-instance', 'interpreter']);
    expect(CURRICULUM_GROUPS.find(group => group.id === 'concurrency-basics').title).toBe('Concurrency 101');
    expect(findLesson('introduction-to-concurrency').title).toBe('Introduction to Concurrency');
  });

  it('has stable unique IDs, valid groups, and prerequisites without self-dependencies', () => {
    expect(new Set(LESSONS.map(entry => entry.id)).size).toBe(LESSONS.length);
    for (const entry of LESSONS) {
      expect(entry.id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(CURRICULUM_GROUPS.some(group => group.id === entry.group)).toBe(true);
      expect(entry.prerequisites).not.toContain(entry.id);
      for (const prerequisite of entry.prerequisites) expect(findLesson(prerequisite)).toBeDefined();
    }
  });

  it('publishes content only when a matching lazy-loaded file exists', async () => {
    const files = Object.keys(import.meta.glob('../learning/lessons/*.js'));
    expect(files.sort()).toEqual(PUBLISHED_LESSONS.map(entry => `../learning/lessons/${entry.id}.js`).sort());
    expect(PUBLISHED_LESSONS).toHaveLength(69);
    expect(LESSONS.filter(entry => entry.status === 'planned')).toHaveLength(0);
    expect(PUBLISHED_LESSONS.map(entry => entry.id)).toEqual(['how-to-learn-lld', 'classes-and-objects', 'constructors', 'access-modifiers', 'enums', 'interfaces', 'encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'overloading-and-overriding', 'static-and-instance', 'association', 'aggregation', 'composition', 'dependency', 'oop-overview', 'class-diagram', 'use-case-diagram', 'dry', 'yagni', 'kiss', 'solid-pictures', 'solid-code', 'sequence-diagram', 'activity-diagram', 'state-machine-diagram', 'singleton', 'factory-method', 'abstract-factory', 'builder', 'prototype', 'adapter', 'bridge', 'composite', 'decorator', 'facade', 'flyweight', 'proxy', 'iterator', 'observer', 'strategy', 'command', 'state', 'template-method', 'visitor', 'mediator', 'memento', 'chain-of-responsibility', 'interpreter', 'introduction-to-concurrency', 'concurrency-vs-parallelism', 'processes-vs-threads', 'thread-lifecycle', 'race-conditions', 'mutex', 'semaphores', 'condition-variables', 'locking-granularity', 'reentrant-locks', 'deadlock', 'livelock', 'timed-locking', 'compare-and-swap', 'signaling', 'producer-consumer', 'thread-pool-pattern', 'reader-writer', 'answering-lld-interviews']);
    expect((await loadLesson(PUBLISHED_LESSONS[0].id)).id).toBe('how-to-learn-lld');
    expect(lesson.quiz.options.filter(option => option.correct)).toHaveLength(1);
    expect((await loadLesson('classes-and-objects')).id).toBe('classes-and-objects');
    expect((await loadLesson('enums')).id).toBe('enums');
    expect((await loadLesson('interfaces')).id).toBe('interfaces');
    for (const id of ['abstraction', 'inheritance', 'polymorphism', 'association', 'aggregation', 'composition', 'dependency', 'overloading-and-overriding', 'static-and-instance', 'dry', 'yagni', 'kiss', 'solid-pictures', 'solid-code', 'sequence-diagram', 'activity-diagram', 'state-machine-diagram', 'singleton', 'factory-method', 'abstract-factory', 'builder', 'prototype', 'adapter', 'bridge', 'composite', 'decorator', 'facade', 'flyweight', 'proxy', 'iterator', 'observer', 'strategy', 'command', 'state', 'template-method', 'visitor', 'mediator', 'memento', 'chain-of-responsibility', 'interpreter']) expect((await loadLesson(id)).id).toBe(id);
    expect((await loadLesson('answering-lld-interviews')).id).toBe('answering-lld-interviews');
    await expect(loadLesson('not-a-curriculum-topic')).rejects.toThrow('no published content');
  });

  it('publishes the structural block with its authored reading estimates', () => {
    const structural = ['adapter', 'bridge', 'composite', 'decorator', 'facade', 'flyweight', 'proxy'];
    expect(PUBLISHED_LESSONS.slice(PUBLISHED_LESSONS.findIndex(entry => entry.id === 'prototype'), PUBLISHED_LESSONS.findIndex(entry => entry.id === 'prototype') + 8).map(entry => entry.id)).toEqual(['prototype', ...structural]);
    expect(LESSONS.filter(entry => entry.group === 'structural').map(entry => entry.id)).toEqual(structural);
    expect(structural.map(id => findLesson(id).duration)).toEqual([
      '35–45 minutes', '35–45 minutes', '40–50 minutes', '35–45 minutes',
      '30–40 minutes', '30–40 minutes', '35–45 minutes',
    ]);
    expect(LESSONS.find(entry => entry.status === 'planned'
      && entry.prerequisites.every(id => findLesson(id).status === 'published'))).toBeUndefined();
    expect(findLesson('introduction-to-concurrency')).toMatchObject({ status: 'published', duration: '30–40 minutes' });
    expect(LESSONS.filter(entry => entry.group === 'behavioral').every(entry => entry.status === 'published')).toBe(true);
  });

  it('continues through all eleven behavioral patterns before concurrency', () => {
    expect(PUBLISHED_LESSONS.slice(39, 50).map(entry => entry.id)).toEqual(['iterator', 'observer', 'strategy', 'command', 'state', 'template-method', 'visitor', 'mediator', 'memento', 'chain-of-responsibility', 'interpreter']);
    for (const id of ['iterator', 'observer', 'strategy', 'command', 'state', 'template-method', 'visitor', 'mediator', 'memento', 'chain-of-responsibility', 'interpreter']) expect(findLesson(id).duration).toMatch(/minutes$/);
    expect(findLesson('interpreter')).toMatchObject({ proposed: true, status: 'published' });
  });

  it('publishes eighteen concurrency topics before the terminal interview lesson', async () => {
    const expected = ["introduction-to-concurrency", "concurrency-vs-parallelism", "processes-vs-threads", "thread-lifecycle", "race-conditions", "mutex", "semaphores", "condition-variables", "locking-granularity", "reentrant-locks", "deadlock", "livelock", "timed-locking", "compare-and-swap", "signaling", "producer-consumer", "thread-pool-pattern", "reader-writer"];
    expect(PUBLISHED_LESSONS.slice(-19, -1).map(entry => entry.id)).toEqual(expected);
    expect(LESSONS.filter(entry => entry.status === 'planned')).toEqual([]);
    expect(PUBLISHED_LESSONS.at(-1).id).toBe('answering-lld-interviews');
    expect(findLesson('answering-lld-interviews')).toMatchObject({ status: 'published', duration: '45–60 minutes',
      prerequisites: ['how-to-learn-lld', 'solid-code', 'class-diagram', 'sequence-diagram', 'race-conditions'] });
    for (const id of expected) expect((await loadLesson(id)).id).toBe(id);
    expect(PUBLISHED_LESSONS.findIndex(entry => entry.id === 'deadlock')).toBeLessThan(PUBLISHED_LESSONS.findIndex(entry => entry.id === 'timed-locking'));
    expect(PUBLISHED_LESSONS.findIndex(entry => entry.id === 'producer-consumer')).toBeLessThan(PUBLISHED_LESSONS.findIndex(entry => entry.id === 'thread-pool-pattern'));
  });

  it('uses the actual Java files and pins output and visual data to the Java contract tests', () => {
    for (const block of lesson.code) {
      const actual = fs.readFileSync(new URL(`../learning/examples/${block.filename}`, import.meta.url), 'utf8');
      expect(block.source).toBe(actual);
    }
    expect(lesson.output).toContain('first: Objects, reviews=2');
    expect(lesson.visual.snapshots[2].items[0].fields.find(field => field.name === 'reviewCount').value).toBe(2);
    for (const path of lesson.module.sources) expect(fs.existsSync(new URL(`../../../${path}`, import.meta.url))).toBe(true);
    expect(fs.readFileSync(new URL('../../../backend/src/test/java/com/lld/learning/ClassesAndObjectsExampleTest.java', import.meta.url), 'utf8')).toContain('illustrationSnapshotsMatchTheActualJavaStates');
  });

  it.each(PUBLISHED_LESSONS.map(entry => entry.id))('keeps %s self-contained with canonical Java and readable illustration fields', async id => {
    const content = await loadLesson(id);
    expect(content.id).toBe(id);
    for (const block of content.code) {
      expect(block.source).toBe(fs.readFileSync(new URL(`../learning/examples/${block.filename}`, import.meta.url), 'utf8'));
      expect(content.run).toContain(block.filename);
    }
    expect(content.quiz.options.filter(option => option.correct)).toHaveLength(1);
    for (const snapshot of content.visual.snapshots) {
      expect(snapshot.items.length).toBeGreaterThan(0);
      expect(new Set(snapshot.items.map(item => item.label)).size).toBe(snapshot.items.length);
      // JSON null records an absent holder; it is a scalar, not a nested view.
      for (const item of snapshot.items) {
        expect(item.typeLabel || content.visual.typeLabel).toBeTruthy();
        expect(item.fields.length).toBeGreaterThan(0);
        expect(new Set(item.fields.map(field => field.name)).size).toBe(item.fields.length);
        expect(item.fields.every(field => field.value === null || ['string', 'number', 'boolean'].includes(typeof field.value))).toBe(true);
      }
    }
    for (const source of content.module.sources) expect(fs.existsSync(new URL(`../../../${source}`, import.meta.url))).toBe(true);
  });

  it('orders published prerequisites before dependents and keeps duration in the manifest', async () => {
    expect(PUBLISHED_LESSONS).toHaveLength(LESSONS.filter(entry => entry.status === 'published').length);
    for (const [index, entry] of PUBLISHED_LESSONS.entries()) {
      expect(entry.outcome).toEqual(expect.any(String));
      expect(entry.outcome.length).toBeGreaterThan(20);
      expect(entry.duration).toMatch(/^\d+–\d+ minutes$/);
      expect((await loadLesson(entry.id)).duration).toBeUndefined();
      for (const prerequisite of entry.prerequisites) {
        const earlier = PUBLISHED_LESSONS.findIndex(lesson => lesson.id === prerequisite);
        expect(earlier).toBeGreaterThanOrEqual(0);
        expect(earlier).toBeLessThan(index);
      }
    }
  });

  it('registers the catalog and lesson routes lazily and makes learning discoverable', () => {
    const app = fs.readFileSync(new URL('../App.jsx', import.meta.url), 'utf8');
    expect(app).toMatch(/lazy\(\(\) => import\('\.\/pages\/Learn'\)\)/);
    expect(app).toMatch(/lazy\(\(\) => import\('\.\/pages\/Lesson'\)\)/);
    expect(app).toContain('path="/learn"');
    expect(app).toContain('path="/learn/:lessonId"');
    expect(app).toContain('<PageErrorBoundary key={pathname}>');
    for (const page of ['Home', 'LearningPath']) {
      expect(fs.readFileSync(new URL(`../pages/${page}.jsx`, import.meta.url), 'utf8')).toContain('to="/learn"');
    }
  });
});
