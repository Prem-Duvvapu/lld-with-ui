// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import Learn from '../pages/Learn';
import Lesson from '../pages/Lesson';
import { LESSONS, PUBLISHED_LESSONS } from '../learning/curriculum';
import { LESSON_STORAGE_KEY, useLessonProgress } from '../learning/useLessonProgress';
import { loadLesson } from '../learning/lessonLoader';
import { rememberCatalog } from '../learning/catalogNavigation';

vi.mock('../learning/lessonLoader', () => ({ loadLesson: vi.fn() }));

function renderCatalog(path = '/learn', previous = []) {
  const router = createMemoryRouter([
    { path: '/learn', element: <Learn /> },
    { path: '/learn/:lessonId', element: <Lesson /> },
    { path: '/before', element: <h1>Before catalog</h1> },
  ], { initialEntries: [...previous, path], initialIndex: previous.length });
  render(<RouterProvider router={router} />);
  return router;
}

function saveProgress(lessons, lastLessonId = null) {
  localStorage.setItem(LESSON_STORAGE_KEY, JSON.stringify({ lessons, lastLessonId }));
}

function cardTitles() {
  return screen.queryAllByRole('article').map(card => within(card).getByRole('heading').textContent);
}

function change(name, value) {
  fireEvent.change(screen.getByRole(name === 'Search lessons' ? 'searchbox' : 'combobox', { name }), { target: { value } });
}

function expectCount(count) {
  expect(screen.getByRole('status')).toHaveTextContent(`${count} available lessons`);
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  loadLesson.mockReset().mockImplementation(() => new Promise(() => {}));
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(cleanup);

describe('Learning catalog discovery', () => {
  it('starts with published lessons in prerequisite order and a clearly named start action', () => {
    renderCatalog();
    expect(screen.getByRole('button', { name: 'Available lessons (69)' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Full curriculum (69)' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('link', { name: 'Start learning →' })).toHaveAttribute('href', '/learn/how-to-learn-lld');
    expect(screen.getByText(/0 of 69 available lessons marked reviewed/)).toBeVisible();
    expectCount(69);
    expect(cardTitles()).toEqual(PUBLISHED_LESSONS.map(lesson => lesson.title));
    for (const lesson of PUBLISHED_LESSONS) {
      const card = screen.getByRole('article', { name: lesson.title });
      expect(within(card).getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', `/learn/${lesson.id}`);
      expect(within(card).getByText(lesson.duration, { exact: false })).toBeVisible();
      expect(within(card).getByRole('button', { name: `Bookmark ${lesson.title}` }).closest('a')).toBeNull();
    }
    expect(screen.getByRole('link', { name: 'DRY Principle', exact: true })).toHaveAttribute('href', '/learn/dry');
    expect(screen.getByRole('link', { name: 'YAGNI Principle', exact: true })).toHaveAttribute('href', '/learn/yagni');
    expect(screen.getByRole('link', { name: 'KISS Principle', exact: true })).toHaveAttribute('href', '/learn/kiss');
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('combines section, review and bookmark filters and clears an empty result without losing search focus', () => {
    saveProgress({
      enums: { reviewed: true, bookmarked: true },
      interfaces: { reviewed: false, bookmarked: true },
      association: { reviewed: true, bookmarked: true },
    });
    renderCatalog();
    change('Section', 'oop');
    change('Review status', 'reviewed');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Bookmarked only' }));
    expect(cardTitles()).toEqual(['Enums']);
    expectCount(1);
    expect(within(screen.getByRole('article', { name: 'Enums' })).getByText(/^(?:✓ )?Reviewed$/)).toBeVisible();
    change('Review status', 'unreviewed');
    expect(cardTitles()).toEqual(['Interfaces']);
    const search = screen.getByRole('searchbox', { name: 'Search lessons' });
    search.focus();
    change('Search lessons', 'nothing matches this');
    expect(search).toHaveFocus();
    expectCount(0);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Clear lesson filters' }));
    expect(search).toHaveValue('');
    expect(screen.getByRole('combobox', { name: 'Review status' })).toHaveValue('all');
    expect(screen.getByRole('checkbox', { name: 'Bookmarked only' })).not.toBeChecked();
    expectCount(69);
  });

  it('searches section metadata and lesson outcomes as well as titles', () => {
    renderCatalog();
    change('Search lessons', 'Class relationships');
    expect(cardTitles()).toEqual(['Association', 'Aggregation', 'Composition', 'Dependency', 'Class Diagram']);
    const lesson = PUBLISHED_LESSONS.find(entry => entry.id === 'encapsulation');
    expect(lesson.outcome).toEqual(expect.any(String));
    expect(lesson.outcome.length).toBeGreaterThan(20);
    change('Search lessons', lesson.outcome);
    expect(screen.getByRole('article', { name: 'Encapsulation' })).toBeVisible();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('sorts alphabetically and restores the canonical recommended sequence', () => {
    const router = renderCatalog();
    change('Sort lessons', 'alphabetical');
    expect(cardTitles()).toEqual(PUBLISHED_LESSONS.map(lesson => lesson.title).sort((a, b) => a.localeCompare(b)));
    expect(new URLSearchParams(router.state.location.search).get('sort')).toBe('alphabetical');
    change('Sort lessons', 'recommended');
    expect(cardTitles()).toEqual(PUBLISHED_LESSONS.map(lesson => lesson.title));
    expect(new URLSearchParams(router.state.location.search).has('sort')).toBe(false);
  });

  it('offers the published interview card lazily in both views without a planned-only CTA', () => {
    const router = renderCatalog('/learn?section=interview&q=interview');
    const title = 'How to Answer a LLD Interview Problem';
    const checkCard = () => {
      expectCount(1);
      expect(cardTitles()).toEqual([title]);
      const card = screen.getByRole('article', { name: title });
      expect(within(card).getByRole('link', { name: title, exact: true })).toHaveAttribute('href', '/learn/answering-lld-interviews');
      expect(card).toHaveTextContent('45–60 minutes');
      expect(within(card).getByText('Available', { exact: true })).toBeVisible();
      expect(screen.queryByRole('button', { name: 'View matching roadmap topics' })).not.toBeInTheDocument();
      expect(screen.queryByText(/planned.*not published|no available lessons match/i)).not.toBeInTheDocument();
      expect(loadLesson).not.toHaveBeenCalled();
    };
    checkCard();
    fireEvent.click(screen.getByRole('button', { name: 'Full curriculum (69)' }));
    expect(screen.getByRole('button', { name: 'Full curriculum (69)' })).toHaveAttribute('aria-pressed', 'true');
    expect(new URLSearchParams(router.state.location.search).get('view')).toBe('roadmap');
    expect(new URLSearchParams(router.state.location.search).get('section')).toBe('interview');
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('interview');
    expect(screen.getByRole('status')).toHaveTextContent('1 available lessons · 0 planned topics · Interview preparation');
    checkCard();
  });

  it('preserves the old full-roadmap URL with all 69 real cards and five proposed-addition labels', () => {
    renderCatalog('/learn?view=roadmap');
    expect(screen.getByRole('button', { name: 'Full curriculum (69)' })).toHaveAttribute('aria-pressed', 'true');
    expectCount(69);
    expect(new Set(cardTitles())).toEqual(new Set(PUBLISHED_LESSONS.map(entry => entry.title)));
    expect(screen.getAllByRole('article')).toHaveLength(69);
    expect(screen.getAllByText('Proposed addition', { exact: true })).toHaveLength(5);
    for (const entry of PUBLISHED_LESSONS)
      expect(within(screen.getByRole('article', { name: entry.title })).getByRole('link', { name: entry.title, exact: true })).toHaveAttribute('href', '/learn/' + entry.id);
    expect(screen.queryByText(/planned topics — not published|topics remain planned/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('About this curriculum & your saved progress', { selector: 'summary' }));
    expect(screen.getByText(/69 lessons are available now\. All curriculum topics have published lessons/)).toBeVisible();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it.each([
    ['concurrency-basics', 5], ['synchronization', 7],
    ['concurrency-challenges', 2], ['concurrency-patterns', 4],
  ])('offers %s as published lazy links', (section, count) => {
    renderCatalog('/learn?section=' + section);
    expectCount(count);
    const lessons = PUBLISHED_LESSONS.filter(entry => entry.group === section);
    expect(cardTitles()).toEqual(lessons.map(entry => entry.title));
    for (const lesson of lessons)
      expect(screen.getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', '/learn/' + lesson.id);
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('moves keyboard focus to search when clearing filters removes the clear button', () => {
    renderCatalog('/learn?q=no-matching-title');
    const clear = screen.getByRole('button', { name: 'Clear lesson filters' });
    clear.focus();
    fireEvent.click(clear);
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveFocus();
    expectCount(69);
  });

  it('preserves the interview and filter context when switching an old roadmap URL to available lessons', () => {
    const router = renderCatalog('/learn?view=roadmap&section=interview&q=interview&sort=alphabetical');
    fireEvent.click(screen.getByRole('button', { name: 'Available lessons (69)' }));
    expect(screen.getByRole('combobox', { name: 'Section' })).toHaveValue('interview');
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('interview');
    expect(screen.getByRole('combobox', { name: 'Sort lessons' })).toHaveValue('alphabetical');
    expectCount(1);
    expect(cardTitles()).toEqual(['How to Answer a LLD Interview Problem']);
    expect(new URLSearchParams(router.state.location.search).get('section')).toBe('interview');
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('interview');
    expect(new URLSearchParams(router.state.location.search).has('view')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Clear lesson filters' }));
    expect(screen.getByRole('combobox', { name: 'Section' })).toHaveValue('');
    expectCount(69);
    expect(router.state.location.search).toBe('');
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('offers all five creational lessons as real links without importing their content', () => {
    renderCatalog('/learn?section=creational');
    expect(cardTitles()).toEqual(['Singleton', 'Factory Method', 'Abstract Factory', 'Builder', 'Prototype']);
    expectCount(5);
    for (const lesson of PUBLISHED_LESSONS.filter(entry => entry.group === 'creational'))
      expect(screen.getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', `/learn/${lesson.id}`);
    expect(screen.queryByText(/planned.*not published/i)).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('offers all seven structural lessons as published links in guided order without importing content', () => {
    renderCatalog('/learn?section=structural');
    expect(cardTitles()).toEqual(['Adapter', 'Bridge', 'Composite', 'Decorator', 'Facade', 'Flyweight', 'Proxy']);
    expectCount(7);
    expect(screen.getByRole('status')).toHaveTextContent('7 available lessons · Structural patterns');
    for (const lesson of PUBLISHED_LESSONS.filter(entry => entry.group === 'structural')) {
      expect(screen.getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', `/learn/${lesson.id}`);
      expect(screen.getByRole('article', { name: lesson.title })).toHaveTextContent(lesson.duration);
    }
    expect(screen.queryByText(/planned.*not published/i)).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('shows all five principles as published and searches SOLID without importing content', () => {
    const router = renderCatalog('/learn?section=principles');
    const principles = [['dry', 'DRY Principle'], ['yagni', 'YAGNI Principle'], ['kiss', 'KISS Principle'],
      ['solid-pictures', 'SOLID Principles with Pictures'], ['solid-code', 'SOLID Principles with Code']];
    expect(cardTitles()).toEqual(principles.map(([, title]) => title));
    expectCount(5);
    for (const [id, title] of principles)
      expect(screen.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', `/learn/${id}`);
    change('Search lessons', 'duplicated domain knowledge');
    expect(cardTitles()).toEqual(['DRY Principle']);
    change('Search lessons', 'SOLID');
    expect(cardTitles()).toEqual(['SOLID Principles with Pictures', 'SOLID Principles with Code']);
    expectCount(2);
    change('Search lessons', '');
    fireEvent.click(screen.getByRole('button', { name: 'Full curriculum (69)' }));
    expect(screen.getByRole('combobox', { name: 'Section' })).toHaveValue('principles');
    expect(new URLSearchParams(router.state.location.search).get('section')).toBe('principles');
    expect(screen.getByRole('status')).toHaveTextContent('5 available lessons · 0 planned topics');
    for (const [id, title] of principles)
      expect(screen.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', `/learn/${id}`);
    expect(screen.queryByText(/planned.*not published/i)).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('offers eleven behavioral lessons as lazy catalog links, retaining Interpreter’s proposed label', () => {
    renderCatalog('/learn?section=behavioral');
    expectCount(11);
    expect(cardTitles()).toEqual(['Iterator', 'Observer', 'Strategy', 'Command', 'State', 'Template Method', 'Visitor', 'Mediator', 'Memento', 'Chain of Responsibility', 'Interpreter']);
    for (const lesson of PUBLISHED_LESSONS.filter(entry => entry.group === 'behavioral'))
      expect(screen.getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', `/learn/${lesson.id}`);
    expect(within(screen.getByRole('article', { name: 'Interpreter' })).getByText('Proposed addition')).toBeVisible();
    expect(screen.queryByText(/planned.*not published/i)).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('offers all five UML lessons without planned placeholders or content imports', () => {
    renderCatalog('/learn?section=uml');
    const titles = ['Class Diagram', 'Use Case Diagram', 'Sequence Diagram', 'Activity Diagram', 'State Machine Diagram'];
    expect(cardTitles()).toEqual(titles);
    expectCount(5);
    for (const title of titles) expect(screen.getByRole('link', { name: title, exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Full curriculum (69)' }));
    expect(screen.getByRole('status')).toHaveTextContent('5 available lessons · 0 planned topics · UML');
    expect(screen.queryByText(/planned.*not published/i)).not.toBeInTheDocument();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('preserves proposed-addition labels when the Interpreter topic becomes available', () => {
    renderCatalog('/learn?view=roadmap&q=constructors');
    const card = screen.getByRole('article', { name: 'Constructors and Initialization' });
    expect(within(card).getByText('Proposed addition')).toBeVisible();
    expect(within(card).getByText('Available', { exact: true })).toBeVisible();
    change('Search lessons', 'Interpreter');
    expect(screen.getByText('Interpreter', { exact: true })).toBeVisible();
    expect(screen.getByText('Proposed addition')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Interpreter', exact: true })).toHaveAttribute('href', '/learn/interpreter');
    expect(loadLesson).not.toHaveBeenCalled();
  });
});

describe('Learning catalog continuity', () => {
  it('hydrates all shareable filters from the URL and replaces history when editing them', async () => {
    saveProgress({ enums: { reviewed: true, bookmarked: true } });
    const router = renderCatalog('/learn?q=enum&section=oop&review=reviewed&bookmarked=1&sort=alphabetical', ['/before']);
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('enum');
    expect(screen.getByRole('combobox', { name: 'Section' })).toHaveValue('oop');
    expect(screen.getByRole('combobox', { name: 'Review status' })).toHaveValue('reviewed');
    expect(screen.getByRole('checkbox', { name: 'Bookmarked only' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Sort lessons' })).toHaveValue('alphabetical');
    expect(cardTitles()).toEqual(['Enums']);
    change('Search lessons', 'interfaces');
    expect(router.state.historyAction).toBe('REPLACE');
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('interfaces');
    fireEvent.click(screen.getByRole('button', { name: 'Clear lesson filters' }));
    expect(router.state.location.search).toBe('');
    expectCount(69);
    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { name: 'Before catalog' });
  });

  it('bookmarks in place while preserving notes, reviewed marks, resume and module progress', () => {
    const saved = { notes: 'private notes: keep & preserve', reviewed: true, bookmarked: false };
    saveProgress({ enums: saved, association: { notes: 'Other lesson notes', reviewed: false, bookmarked: true } }, 'association');
    localStorage.setItem('lld-progress-v1', JSON.stringify({ parking: 123 }));
    const router = renderCatalog('/learn?q=enum');
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark Enums' }));
    let stored = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY));
    expect(stored.lessons.enums).toEqual({ ...saved, bookmarked: true });
    expect(stored.lessons.association.notes).toBe('Other lesson notes');
    expect(stored.lastLessonId).toBe('association');
    expect(router.state.location.pathname).toBe('/learn');
    expect(router.state.location.search).toBe('?q=enum');
    fireEvent.click(screen.getByRole('button', { name: 'Remove bookmark for Enums' }));
    stored = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY));
    expect(stored.lessons.enums).toEqual(saved);
    expect(JSON.parse(localStorage.getItem('lld-progress-v1'))).toEqual({ parking: 123 });
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('preserves notes saved by another tab immediately before a catalog bookmark', () => {
    saveProgress({ enums: { notes: 'Original', reviewed: false } });
    renderCatalog('/learn?q=enum');
    // No storage event has reached this tab yet: the action must merge the latest saved record.
    saveProgress({ enums: { notes: 'Newer notes', reviewed: true }, association: { notes: 'Also new' } }, 'association');
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark Enums' }));
    const stored = JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY));
    expect(stored.lessons.enums).toEqual({ notes: 'Newer notes', reviewed: true, bookmarked: true });
    expect(stored.lessons.association.notes).toBe('Also new');
    expect(stored.lastLessonId).toBe('association');
  });

  it('returns focus to the bookmark filter when removing its last visible bookmarked card', () => {
    saveProgress({ enums: { bookmarked: true } });
    renderCatalog('/learn?bookmarked=1');
    const remove = screen.getByRole('button', { name: 'Remove bookmark for Enums' });
    remove.focus();
    fireEvent.click(remove);
    expect(screen.queryByRole('article', { name: 'Enums' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Bookmarked only' })).toHaveFocus();
    expectCount(0);
  });

  it('preserves unsaved notes and their warning when another tab emits a storage event', () => {
    const stale = JSON.stringify({ lessons: { enums: { notes: 'Old saved notes' } } });
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue({
      getItem: () => stale,
      setItem: () => { throw new Error('quota'); },
    });
    const { result } = renderHook(() => useLessonProgress());
    act(() => result.current.updateLesson('enums', { notes: 'Unsaved draft to preserve' }));
    fireEvent(window, new StorageEvent('storage', { key: LESSON_STORAGE_KEY, newValue: stale }));
    expect(result.current.progress.lessons.enums.notes).toBe('Unsaved draft to preserve');
    expect(result.current.notice).toMatch(/not saved|unsaved/i);
  });

  it('keeps bookmark feedback usable and exposes a failed save', () => {
    renderCatalog('/learn?q=enum');
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue({
      getItem: () => null,
      setItem: () => { throw new Error('quota'); },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark Enums' }));
    expect(screen.getByRole('button', { name: 'Remove bookmark for Enums' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Browser storage is unavailable/)).toBeVisible();
    expect(loadLesson).not.toHaveBeenCalled();
  });

  it('retains unsaved session notes when bookmarking after a failed write and a successful stale read', () => {
    const stale = JSON.stringify({ lessons: { enums: { notes: 'Old saved notes', reviewed: true } }, lastLessonId: 'enums' });
    const write = vi.fn().mockImplementationOnce(() => { throw new Error('quota'); });
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue({ getItem: () => stale, setItem: write });
    const { result } = renderHook(() => useLessonProgress());
    act(() => result.current.updateLesson('enums', { notes: 'New unsaved notes' }));
    expect(result.current.notice).toMatch(/Browser storage is unavailable/);
    act(() => result.current.updateLesson('enums', { bookmarked: true }));
    expect(result.current.progress.lessons.enums).toEqual({ notes: 'New unsaved notes', reviewed: true, bookmarked: true });
    expect(JSON.parse(write.mock.lastCall[1]).lessons.enums.notes).toBe('New unsaved notes');
    expect(result.current.notice).toBe('');
  });

  it('names the last visited lesson and offers continuation even when all published lessons are reviewed', () => {
    saveProgress(Object.fromEntries(PUBLISHED_LESSONS.map(lesson => [lesson.id, { reviewed: true }])), 'interfaces');
    renderCatalog();
    const resume = screen.getByRole('link', { name: 'Continue learning →' });
    expect(resume).toHaveAttribute('href', '/learn/interfaces');
    expect(screen.getAllByText('Interfaces', { exact: true }).length).toBeGreaterThan(1);
    expect(screen.getByText(/69 of 69 available lessons marked reviewed/)).toBeVisible();
    expect(screen.queryByRole('link', { name: /Next unreviewed/ })).not.toBeInTheDocument();
    expect(cardTitles()).toHaveLength(PUBLISHED_LESSONS.length);
    expect(screen.queryByText(/curriculum complete|mastered all|mastery achieved/i)).not.toBeInTheDocument();
  });

  it.each(['breadcrumb', 'browser Back'])('restores catalog query, scroll and focus using %s', async returnMethod => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(420);
    const query = '?q=enum&section=oop&sort=alphabetical';
    const router = renderCatalog(`/learn${query}`);
    fireEvent.click(screen.getByRole('link', { name: 'Enums', exact: true }));
    expect(router.state.location.state.learnCatalog).toEqual({ search: query, lessonId: 'enums', key: expect.any(String) });
    expect(loadLesson).toHaveBeenCalledWith('enums');
    if (returnMethod === 'breadcrumb') fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    else await act(() => router.navigate(-1));
    expect(router.state.location.search).toBe(query);
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('enum');
    expect(cardTitles()).toEqual(['Enums']);
    await waitFor(() => expect(screen.getByRole('link', { name: 'Enums', exact: true })).toHaveFocus());
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 420 }));
  });

  it('recovers the originating lesson when transient catalog positions are unavailable', async () => {
    const query = '?q=enum&section=oop&sort=alphabetical';
    const router = renderCatalog(`/learn${query}`);
    fireEvent.click(screen.getByRole('link', { name: 'Enums', exact: true }));
    // A reload clears the module map. Eviction reaches the same public fallback
    // without remounting the router or adding a test-only reset API.
    for (let index = 0; index < 31; index++) rememberCatalog(`other-entry-${index}`, 'classes-and-objects');
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    expect(router.state.location.search).toBe(query);
    await waitFor(() => expect(screen.getByRole('link', { name: 'Enums', exact: true })).toHaveFocus());
    expect(cardTitles()).toEqual(['Enums']);
  });

  it.each(['primary', 'next'])('restores the originating %s hero action instead of an offscreen lesson card', async action => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);
    if (action === 'next') saveProgress({}, 'enums');
    renderCatalog();
    const source = () => action === 'primary'
      ? screen.getByRole('link', { name: 'Start learning →' })
      : within(screen.getByRole('complementary', { name: 'Continue learning' })).getByRole('link', { name: 'How to Learn LLD', exact: true });
    fireEvent.click(source());
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    await waitFor(() => expect(source()).toHaveFocus());
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 0 }));
  });

  it.each([
    ['last unreviewed', 'oop-overview', 'dependency', true, 'breadcrumb'],
    ['last unreviewed', 'oop-overview', 'dependency', true, 'browser Back'],
    ['more unreviewed', 'how-to-learn-lld', 'enums', false, 'breadcrumb'],
    ['more unreviewed', 'how-to-learn-lld', 'enums', false, 'browser Back'],
  ])('keeps focus on the visited suggestion when it becomes Continue: %s / %s / %s / %s / %s', async (_case, id, lastId, reviewedOthers, returnMethod) => {
    const content = id === 'oop-overview'
      ? await import('../learning/lessons/oop-overview')
      : await import('../learning/lessons/how-to-learn-lld');
    loadLesson.mockResolvedValue(content.default);
    saveProgress(Object.fromEntries(PUBLISHED_LESSONS.filter(lesson => lesson.id !== id)
      .map(lesson => [lesson.id, { reviewed: reviewedOthers, notes: `Retain ${lesson.id}` }])), lastId);
    const router = renderCatalog();
    const title = PUBLISHED_LESSONS.find(lesson => lesson.id === id).title;
    fireEvent.click(within(screen.getByRole('complementary', { name: 'Continue learning' }))
      .getByRole('link', { name: title, exact: true }));
    await screen.findByRole('heading', { name: title, level: 1 });
    await waitFor(() => expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lastLessonId).toBe(id));
    if (returnMethod === 'breadcrumb') fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    else await act(() => router.navigate(-1));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Continue learning →' })).toHaveFocus());
    expect(screen.getByRole('link', { name: 'Continue learning →' })).toHaveAttribute('href', `/learn/${id}`);
    expect(JSON.parse(localStorage.getItem(LESSON_STORAGE_KEY)).lessons[lastId].notes).toBe(`Retain ${lastId}`);
  });

  it('restores the latest departure after a breadcrumb return followed by browser Back', async () => {
    const scroll = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(120);
    const router = renderCatalog();
    fireEvent.click(within(screen.getByRole('article', { name: 'Enums' })).getByRole('link', { name: 'Enums' }));
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Enums', exact: true })).toHaveFocus());
    scroll.mockReturnValue(880);
    fireEvent.click(within(screen.getByRole('article', { name: 'Association' })).getByRole('link', { name: 'Association' }));
    window.scrollTo.mockClear();
    await act(() => router.navigate(-1));
    await waitFor(() => expect(screen.getByRole('link', { name: 'Association', exact: true })).toHaveFocus());
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 880 }));
  });

  it('keeps the original catalog context through next and prerequisite reading links', async () => {
    loadLesson.mockImplementation(id => {
      if (id === 'classes-and-objects') return import('../learning/lessons/classes-and-objects').then(module => module.default);
      if (id === 'constructors') return import('../learning/lessons/constructors').then(module => module.default);
      throw new Error(`Unexpected lesson: ${id}`);
    });
    const query = '?q=objects&section=oop';
    const router = renderCatalog(`/learn${query}`);
    fireEvent.click(within(screen.getByRole('article', { name: 'Classes and Objects' })).getByRole('link', { name: 'Classes and Objects' }));
    const context = router.state.location.state.learnCatalog;
    await screen.findByRole('heading', { name: 'Classes and Objects', level: 1 });
    fireEvent.click(screen.getByRole('link', { name: 'Next: Constructors and Initialization →' }));
    await screen.findByRole('heading', { name: 'Constructors and Initialization', level: 1 });
    expect(router.state.location.state.learnCatalog).toEqual(context);
    fireEvent.click(screen.getByRole('link', { name: 'Review Classes and Objects' }));
    await screen.findByRole('heading', { name: 'Classes and Objects', level: 1 });
    expect(router.state.location.state.learnCatalog).toEqual(context);
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    expect(router.state.location.search).toBe(query);
    await waitFor(() => expect(within(screen.getByRole('article', { name: 'Classes and Objects' })).getByRole('link', { name: 'Classes and Objects' })).toHaveFocus());
  });

  it('does not load any lesson content while browsing the full roadmap and changing filters', () => {
    renderCatalog();
    fireEvent.click(screen.getByRole('button', { name: `Full curriculum (${LESSONS.length})` }));
    change('Search lessons', 'concurrency');
    change('Section', 'concurrency-basics');
    change('Sort lessons', 'alphabetical');
    fireEvent.click(screen.getByRole('button', { name: 'Clear lesson filters' }));
    expect(loadLesson).not.toHaveBeenCalled();
  });
});
