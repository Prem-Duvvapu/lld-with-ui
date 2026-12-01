// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Link, Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import PatternReview from '../pages/PatternReview';
import Learn from '../pages/Learn';
import PatternReviewSession from '../learning/PatternReviewSession';
import { patternApplication, patternDecisions } from '../learning/patternDecisions';

function open(path = '/learn/pattern-review') {
  const router = createMemoryRouter([{
    element: <PatternReviewSession><Outlet /></PatternReviewSession>,
    children: [
      { path: '/learn', element: <Learn /> },
      { path: '/learn/pattern-review', element: <PatternReview /> },
      { path: '/learn/factory-method', element: <><h1>Factory Method reference</h1><Link to="/learn/pattern-review">Return to design practice</Link></> },
    ],
  }], { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Pattern decisions and independent application', () => {
  it('gives feedback without marking unselected work explored or treating prose as graded', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Compare reasoning' }));
    expect(screen.getByRole('status')).toHaveTextContent('Choose a proposed design');
    expect(screen.getByText('0 of 10 cases explored on this page.', { exact: false })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Design reasoning' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: patternDecisions[0].options[0][1] }));
    fireEvent.click(screen.getByRole('button', { name: 'Compare reasoning' }));
    expect(screen.getByRole('region', { name: 'Design reasoning' })).toHaveTextContent('Factory Method');
    expect(screen.getByLabelText('Defend your decision')).toHaveValue('');
    expect(screen.getByText('1 of 10 cases explored on this page.', { exact: false })).toBeVisible();
  });

  it('keeps each case answer and feedback separate, with stable keyboard navigation and editable bounded drafts', async () => {
    open();
    fireEvent.change(screen.getByLabelText('Defend your decision'), { target: { value: 'I retain the creator workflow.' } });
    fireEvent.click(screen.getByRole('radio', { name: patternDecisions[0].options[1][1] }));
    fireEvent.click(screen.getByRole('button', { name: 'Compare reasoning' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next case →' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: '2. Keep two supplied products compatible' })).toHaveFocus());
    expect(screen.getByLabelText('Defend your decision')).toHaveValue('');
    expect(screen.queryByRole('region', { name: 'Design reasoning' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Defend your decision'), { target: { value: 'A different family decision.' } });
    fireEvent.click(screen.getByRole('button', { name: '← Previous case' }));
    expect(screen.getByLabelText('Defend your decision')).toHaveValue('I retain the creator workflow.');
    expect(screen.getByRole('radio', { name: patternDecisions[0].options[1][1] })).toBeChecked();
    expect(screen.getByRole('region', { name: 'Design reasoning' })).toHaveTextContent(patternDecisions[0].options[1][2]);
    fireEvent.click(screen.getByRole('radio', { name: patternDecisions[0].options[0][1] }));
    expect(screen.queryByRole('region', { name: 'Design reasoning' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Defend your decision'), { target: { value: 'x'.repeat(2500) } });
    expect(screen.getByLabelText('Defend your decision').value).toHaveLength(2000);
  });

  it('preserves work through related-concept routes without writing lesson or module storage', async () => {
    localStorage.setItem('lld-lessons-v1', '{"lastLessonId":"builder"}');
    localStorage.setItem('lld-progress-v1', '{"parking":123}');
    const storage = { ...localStorage };
    const router = open();
    fireEvent.change(screen.getByLabelText('Defend your decision'), { target: { value: 'My decision survives a reference visit.' } });
    fireEvent.click(screen.getByRole('radio', { name: patternDecisions[0].options[0][1] }));
    fireEvent.click(screen.getByRole('button', { name: 'Compare reasoning' }));
    fireEvent.change(screen.getByLabelText('Your independent design'), { target: { value: 'The reservation owns its transition rules.' } });
    fireEvent.click(screen.getByRole('link', { name: 'Review Factory Method' }));
    await screen.findByRole('heading', { name: 'Factory Method reference' });
    fireEvent.click(screen.getByRole('link', { name: 'Return to design practice' }));
    await screen.findByRole('heading', { level: 1, name: 'Choose a design you can defend' });
    expect(screen.getByLabelText('Defend your decision')).toHaveValue('My decision survives a reference visit.');
    expect(screen.getByLabelText('Your independent design')).toHaveValue('The reservation owns its transition rules.');
    expect(screen.getByRole('region', { name: 'Design reasoning' })).toHaveTextContent('Factory Method');
    expect({ ...localStorage }).toEqual(storage);
    expect(sessionStorage.length).toBe(0);
    await act(() => router.navigate('/learn/pattern-review'));
    expect({ ...localStorage }).toEqual(storage);
  });

  it.each(patternDecisions)('offers distinct explanations and requirement checks for $title', async entry => {
    open();
    const nav = screen.getByRole('navigation', { name: 'Design cases' });
    const index = patternDecisions.indexOf(entry);
    fireEvent.click(within(nav).getByRole('button', { name: `${index + 1}. ${entry.title}` }));
    expect(screen.getByText(entry.problem)).toBeVisible();
    const feedback = new Set();
    for (const [, option, explanation] of entry.options) {
      fireEvent.click(screen.getByRole('radio', { name: option }));
      fireEvent.click(screen.getByRole('button', { name: 'Compare reasoning' }));
      const region = screen.getByRole('region', { name: 'Design reasoning' });
      expect(region).toHaveTextContent(explanation);
      for (const point of entry.checks) expect(region).toHaveTextContent(point);
      feedback.add(region.textContent);
    }
    expect(feedback.size).toBe(entry.options.length);
    expect(screen.getByText('1 of 10 cases explored on this page.', { exact: false })).toBeVisible();
    await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: `${index + 1}. ${entry.title}` })).toHaveFocus());
  });

  it('lets learners inspect the independent rubric, compare examples, and copy all of their work', () => {
    open();
    fireEvent.change(screen.getByLabelText('Defend your decision'), { target: { value: 'A narrow creation hook.' } });
    fireEvent.change(screen.getByLabelText('Your independent design'), { target: { value: 'My plain equipment model.' } });
    fireEvent.click(screen.getByText('Check the application rubric', { selector: 'summary' }));
    for (const point of patternApplication.rubric) expect(screen.getByText(point)).toBeVisible();
    fireEvent.click(screen.getByText('Compare weak and stronger reasoning', { selector: 'summary' }));
    expect(screen.getByText(patternApplication.weak)).toBeVisible();
    expect(screen.getByText(patternApplication.strong)).toBeVisible();
    fireEvent.click(screen.getByText('Take your responses with you', { selector: 'summary' }));
    const box = screen.getByLabelText('Responses to copy');
    expect(box).toHaveAttribute('readonly');
    expect(box.value).toContain('A narrow creation hook.');
    expect(box.value).toContain('My plain equipment model.');
    fireEvent.click(screen.getByRole('button', { name: 'Select all responses' }));
    expect(box).toHaveFocus();
    expect(box.selectionStart).toBe(0);
    expect(box.selectionEnd).toBe(box.value.length);
  });

  it('retains catalog filters and restores the practice entry focus on return', async () => {
    const router = open('/learn?section=creational&q=factory');
    const entry = screen.getByRole('link', { name: 'Choose a design you can defend →' });
    fireEvent.click(entry);
    await screen.findByRole('heading', { level: 1, name: 'Choose a design you can defend' });
    fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
    await screen.findByRole('heading', { level: 1, name: /Learn low-level/ });
    expect(router.state.location.search).toBe('?section=creational&q=factory');
    expect(screen.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('factory');
    await waitFor(() => expect(screen.getByRole('link', { name: 'Choose a design you can defend →' })).toHaveFocus());
  });
});
