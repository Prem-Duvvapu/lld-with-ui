// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import LessonStateMachineDiagram from '../learning/diagrams/LessonStateMachineDiagram';
import reservation from '../learning/diagrams/state-machine-diagram';
import { validateStateMachineModel } from '../learning/diagrams/stateMachineModel';

const approval = {
  kind: 'state-machine', title: 'A different approval lifecycle', summary: 'A synthetic renderer fixture with no reservation clock.', width: 600, height: 300,
  nodes: [
    { id: 'start', kind: 'initial', label: 'Start', x: 30, y: 60, radius: 10, description: 'Entry.', source: 'synthetic fixture' },
    { id: 'pending', kind: 'state', label: 'REQUESTED', x: 80, y: 30, width: 160, height: 80, description: 'Await approval.', source: 'synthetic fixture' },
    { id: 'approved', kind: 'state', label: 'APPROVED', x: 340, y: 30, width: 160, height: 80, description: 'Approval retained.', source: 'synthetic fixture' },
    { id: 'end', kind: 'final', label: 'Complete', x: 560, y: 70, radius: 18, description: 'Completion.', source: 'synthetic fixture' },
  ],
  transitions: [
    { id: 'initialize', kind: 'initial', from: 'start', to: 'pending', event: '', guard: '', effect: '', points: [[40, 60], [80, 60]], labelLines: [], description: 'Initialize request.', source: 'synthetic fixture' },
    { id: 'approve', kind: 'external', from: 'pending', to: 'approved', event: 'approve', guard: 'allowed', effect: 'record approval', points: [[240, 70], [340, 70]], labelLines: ['approve [allowed]'], labelPosition: { x: 290, y: 150 }, description: 'Record approval after its guard.', source: 'synthetic fixture' },
    { id: 'complete', kind: 'completion', from: 'approved', to: 'end', event: '', guard: '', effect: '', points: [[500, 70], [542, 70]], labelLines: [], description: 'Complete.', source: 'synthetic fixture' },
  ],
  definitions: ['The fixture does not model timed events.'],
};
afterEach(cleanup);
const legend = () => {
  const summary = screen.getByText('Diagram legend', { selector: 'summary' });
  fireEvent.click(summary);
  return summary.parentElement;
};

describe('State-machine legends belong to their authored domain', () => {
  it('keeps the reservation lesson’s existing legend in its own model', () => {
    render(<LessonStateMachineDiagram model={reservation} />);
    const content = legend();
    for (const line of reservation.legend) expect(content).toHaveTextContent(line);
    expect(content).toHaveTextContent('DRAFT');
    expect(content).toHaveTextContent('inspect is internal text inside HELD');
  });

  it('uses neutral notation when a different domain supplies no custom legend', () => {
    render(<LessonStateMachineDiagram model={approval} />);
    const content = legend();
    expect(content).toHaveTextContent('Rounded rectangles are states');
    expect(content).not.toHaveTextContent(/DRAFT|HELD|renew|inspect|logical minutes/);
    fireEvent.change(screen.getByRole('combobox', { name: 'State machine transition' }), { target: { value: 'approve' } });
    expect(document.querySelectorAll('[data-node]')).toHaveLength(4);
    expect(content).not.toHaveTextContent('HELD');
  });

  it('replaces a custom legend and selected transition when the model changes', () => {
    const custom = { ...approval, legend: ['Approval requires this domain’s explicit allowed guard.'] };
    const { rerender } = render(<LessonStateMachineDiagram model={custom} />);
    expect(legend()).toHaveTextContent(custom.legend[0]);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'approve' } });
    rerender(<LessonStateMachineDiagram model={reservation} />);
    expect(screen.getByRole('combobox')).toHaveValue('all');
    const content = screen.getByText('Diagram legend', { selector: 'summary' }).parentElement;
    expect(content).not.toHaveTextContent(custom.legend[0]);
    expect(content).toHaveTextContent(reservation.legend[0]);
  });

  it.each([[], [''], [null], 'custom text', {}].map(value => [value]))('rejects an invalid supplied legend: %j', supplied => {
    expect(() => validateStateMachineModel({ ...approval, legend: supplied })).toThrow('invalid legend');
  });
});
