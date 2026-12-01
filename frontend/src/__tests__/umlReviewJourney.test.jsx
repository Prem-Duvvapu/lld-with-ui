// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import Learn from '../pages/Learn';
import Lesson from '../pages/Lesson';
import UmlReview from '../pages/UmlReview';
import UmlReviewSession from '../learning/uml-review/UmlReviewSession';
import { stateMachineModel } from '../learning/uml-review/models';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.spyOn(window, 'scrollTo').mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('keeps five-view work and an export snapshot across a real concept visit and restores catalog entry focus', async () => {
  localStorage.setItem('lld-progress-v1', '{"parking":123}');
  const router = createMemoryRouter([{
    element: <UmlReviewSession><Outlet /></UmlReviewSession>,
    children: [
      { path: '/learn', element: <Learn /> },
      { path: '/learn/uml-review', element: <UmlReview /> },
      { path: '/learn/:lessonId', element: <Lesson /> },
    ],
  }], { initialEntries: ['/learn?section=uml'] });
  render(<RouterProvider router={router} />);
  fireEvent.click(screen.getByRole('link', { name: 'Reconcile five UML views →' }));
  await screen.findByRole('heading', { name: 'Reconcile five views of one reservation', level: 1 });
  fireEvent.change(screen.getByLabelText('Your five-view model and predicted trace'), { target: { value: 'My consistent projector design.' } });
  fireEvent.change(screen.getByLabelText(/Reflection: which mismatch/), { target: { value: 'I repaired the rejection return.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Prepare text export' }));
  const exported = screen.getByLabelText(/Prepared text export/).value;
  fireEvent.click(screen.getByRole('link', { name: 'Review Class Diagram', exact: true }));
  await screen.findByRole('heading', { name: 'Class Diagram', level: 1 });
  await act(() => router.navigate(-1));
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Reconcile five views of one reservation', level: 1 })).toHaveFocus());
  expect(screen.getByLabelText('Your five-view model and predicted trace')).toHaveValue('My consistent projector design.');
  expect(screen.getByLabelText(/Reflection: which mismatch/)).toHaveValue('I repaired the rejection return.');
  expect(screen.getByLabelText(/Prepared text export/)).toHaveValue(exported);
  expect(localStorage.getItem('lld-progress-v1')).toBe('{"parking":123}');
  const saved = JSON.parse(localStorage.getItem('lld-lessons-v1'));
  expect(saved.lastLessonId).toBe('class-diagram');
  expect(saved.lessons['class-diagram']?.reviewed).not.toBe(true);
  expect(saved.lessons).not.toHaveProperty('uml-review');

  const stateHeading = await screen.findByRole('heading', { name: stateMachineModel.title, exact: true }, { timeout: 10000 });
  const stateView = stateHeading.closest('section');
  fireEvent.click(within(stateView).getByText('Diagram legend', { selector: 'summary' }));
  const legend = within(stateView).getByText('Diagram legend', { selector: 'summary' }).parentElement;
  expect([...legend.querySelectorAll('p')].map(line => line.textContent)).toEqual(stateMachineModel.legend);

  fireEvent.click(screen.getByText('umlreview/Member.java', { selector: 'summary' }));
  const source = screen.getByRole('region', { name: 'umlreview/Member.java source' });
  expect(source).toHaveAttribute('tabindex', '0');
  source.focus();
  expect(source).toHaveFocus();
  fireEvent.click(screen.getByRole('link', { name: '← All lessons' }));
  await waitFor(() => expect(screen.getByRole('link', { name: 'Reconcile five UML views →' })).toHaveFocus());
  expect(router.state.location.search).toBe('?section=uml');
}, 15000);
