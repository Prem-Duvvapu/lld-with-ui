// @vitest-environment happy-dom
import '@testing-library/jest-dom/vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import UmlReview, { UML_DRAFT_LIMIT } from '../pages/UmlReview';
import { classModel, diagrams, useCaseModel, sequenceModel, activityModel, stateMachineModel } from '../learning/uml-review/models';
import { sources, output, snapshots, run, perspectives, predictions, transfer, rubric } from '../learning/uml-review/practice';
import { validateUseCaseModel } from '../learning/diagrams/useCaseModel';
import { validateStateMachineModel } from '../learning/diagrams/stateMachineModel';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const ready = async () => {
  render(<UmlReview />, { wrapper: MemoryRouter });
  for (const title of [classModel.title, ...diagrams.map(model => model.title)])
    await screen.findByRole('heading', { name: title, exact: true }, { timeout: 10000 });
};
const section = title => screen.getByRole('heading', { name: title, exact: true }).closest('section');

describe('Standalone recurring-domain UML comparison/application', () => {
  it('shows only canonical Java 17 sources and the checked output/scalar fixtures', () => {
    expect(sources.map(block => block.filename)).toEqual(['Member', 'ReservationState', 'Outcome', 'Reservation', 'ReservationClient', 'UmlReviewDemo'].map(name => `umlreview/${name}.java`));
    for (const block of sources) {
      expect(block.source).toBe(read(`frontend/src/learning/examples/${block.filename}`));
      expect(run).toContain(block.filename);
    }
    expect(run).toContain('javac --release 17 -d out');
    expect(run).toContain('com.lld.learning.examples.umlreview.UmlReviewDemo');
    expect(output).toBe(read('frontend/src/learning/examples/umlreview-output.txt'));
    expect(snapshots).toEqual(JSON.parse(read('frontend/src/learning/examples/umlreview-snapshots.json')));
    expect(snapshots).toHaveLength(6);
    expect(read('frontend/src/learning/uml-review/practice.js').match(/\.java\?raw'/g)).toHaveLength(6);
  });

  it('curates actual declarations, full compartments and honest typed relationships', () => {
    expect(classModel.classes.map(type => type.name)).toEqual(['Reservation', 'Member', 'ReservationState', 'Outcome', 'ReservationClient']);
    for (const type of classModel.classes) {
      const source = sources.find(block => block.filename === type.source).source;
      expect(source).toContain(`public ${type.kind.replace('public ', '')} ${type.name}`);
      expect(type.description.length).toBeGreaterThan(45);
      expect(type.fields.length).toBeGreaterThan(0);
      if (type.name !== 'ReservationState') expect(type.methods.length).toBeGreaterThan(1);
    }
    expect(classModel.classes[0].methods).toContain('+ request(attendees: int): Outcome');
    expect(classModel.classes[0].methods).toContain('- rejected(reason: String): Outcome');
    for (const relationship of classModel.relationships) {
      expect(classModel.classes.some(type => type.name === relationship.from)).toBe(true);
      expect(classModel.classes.some(type => type.name === relationship.to)).toBe(true);
      expect(['Association', 'Dependency']).toContain(relationship.kind);
      expect(relationship.multiplicity.length).toBeGreaterThan(20);
      expect(relationship.navigation.length).toBeGreaterThan(20);
    }
    expect(classModel.relationships[0].multiplicity).toContain('0..*');
    expect(classModel.relationships[0].navigation).toContain('no reverse');
    expect(classModel.relationships.find(link => link.from === 'Outcome').multiplicity).toContain('0..1');
    expect(classModel.notes.join(' ')).toContain('Two different reservations can both be approved');
  });

  it('reconciles every recorded accepted/rejected command with object messages and lifecycle arrows', () => {
    expect(sequenceModel.data.flows).toHaveLength(1);
    const flow = sequenceModel.data.flows[0];
    expect(flow.participants.map(participant => participant.name)).toEqual(['client : ReservationClient', 'reservation : Reservation']);
    expect(flow.steps).toHaveLength(10);
    const states = snapshots.map(snapshot => Object.fromEntries(snapshot.items[0].fields.map(field => [field.name, field.value])));
    const outcomes = snapshots.map(snapshot => Object.fromEntries(snapshot.items[1].fields.map(field => [field.name, field.value])));
    expect(states.map(value => value.state)).toEqual(['DRAFT', 'DRAFT', 'REQUESTED', 'APPROVED', 'CANCELLED', 'CANCELLED']);
    expect(states.map(value => value.attendees)).toEqual([0, 0, 2, 2, 2, 2]);
    for (let step = 1; step < snapshots.length; step++) {
      const call = flow.steps[(step - 1) * 2], reply = flow.steps[(step - 1) * 2 + 1];
      expect(call.from).toBe('client'); expect(call.to).toBe('reservation'); expect(call.activate).toBe('reservation');
      expect(call.text).toBe(snapshots[step].title.replace(' after cancel', ''));
      expect(reply.type).toBe('return'); expect(reply.from).toBe(call.to); expect(reply.to).toBe(call.from);
      expect(reply.deactivate).toBe('reservation'); expect(reply.detail).toContain(states[step].state);
      expect(reply.text).toContain(outcomes[step].accepted ? '; accepted' : '; rejected');
      if (!outcomes[step].accepted) expect(states[step]).toEqual(states[step - 1]);
      else {
        const from = states[step - 1].state.toLowerCase(), to = states[step].state.toLowerCase();
        expect(stateMachineModel.transitions.some(edge => edge.from === from && edge.to === to && edge.event.split('(')[0] === call.text.split('(')[0])).toBe(true);
      }
    }
    expect(outcomes[1].rejection).toBe('Attendees must be 1..4');
    expect(outcomes[5].rejection).toBe('Approve requires REQUESTED');
    expect(states[3].complete).toBe(false); expect(states[4].complete).toBe(true);
    expect(stateMachineModel.transitions.filter(edge => edge.kind === 'completion').map(edge => edge.from)).toEqual(['cancelled']);
    expect(stateMachineModel.transitions.some(edge => edge.from === 'cancelled' && edge.kind !== 'completion')).toBe(false);
  });

  it('uses valid subject/actor geometry and explicit source-first guarded activity alternatives', () => {
    expect(validateUseCaseModel(useCaseModel).size).toBe(5);
    expect(validateStateMachineModel(stateMachineModel).size).toBe(6);
    expect(useCaseModel.actors.map(actor => actor.label)).toEqual(['Member', 'Coordinator']);
    expect(useCaseModel.relationships.every(edge => edge.kind === 'association')).toBe(true);
    expect(useCaseModel.actors[1].description).toContain('not a Java subclass');
    expect(useCaseModel.boundary.description).toContain('authentication');
    expect(activityModel.edges.filter(edge => edge.from === 'source').map(edge => edge.guard)).toEqual(['not DRAFT', 'DRAFT']);
    expect(activityModel.edges.filter(edge => edge.from === 'input').map(edge => edge.guard)).toEqual(['outside 1..4', 'within 1..4']);
    expect(activityModel.edges.find(edge => edge.from === 'reject-source').to).toBe('merge');
    expect(activityModel.nodes.filter(node => node.kind === 'merge')).toHaveLength(1);
    expect(activityModel.nodes.some(node => ['fork', 'join'].includes(node.kind))).toBe(false);
    expect(stateMachineModel.legend.join(' ')).toContain('Only CANCELLED');
    expect(stateMachineModel.legend.join(' ')).toContain('no timer');
    expect(perspectives.map(row => row[0])).toEqual(['Class', 'Use case', 'Sequence', 'Activity', 'State machine']);
  });

  it('renders all five real lazy variants with complete text independent of selection', async () => {
    await ready();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByText(/browser does not execute Java/)).toBeVisible();
    const classSection = section(classModel.title);
    fireEvent.change(within(classSection).getByRole('combobox', { name: 'Class model view' }), { target: { value: '0' } });
    expect(classSection.querySelector('[data-kind="Association"]')).toBeTruthy();
    const transcriptDetails = within(classSection).getByText('Text explanation').closest('details');
    transcriptDetails.open = true;
    expect(within(transcriptDetails).getByRole('heading', { name: 'ReservationClient — public final class' })).toBeVisible();
    for (const type of classModel.classes) expect(transcriptDetails.textContent).toContain(type.methods.join('; '));
    for (const model of diagrams) {
      const diagramSection = section(model.title);
      for (const summary of within(diagramSection).queryAllByText('Text explanation')) summary.closest('details').open = true;
      if (model.kind === 'use-case') {
        const before = diagramSection.querySelectorAll('[data-node]').length;
        fireEvent.change(within(diagramSection).getByRole('combobox'), { target: { value: model.relationships[0].id } });
        expect(diagramSection.querySelectorAll('[data-node]').length).toBe(before);
        for (const entry of [...model.actors, ...model.useCases, ...model.relationships]) expect(diagramSection.textContent).toContain(entry.description);
      } else if (model.kind === 'sequence') {
        const transcript = within(diagramSection).getByRole('heading', { name: 'All flows at reading size' }).closest('section');
        for (const step of model.data.flows[0].steps) expect(transcript.textContent).toContain(step.detail);
        expect(within(transcript).getAllByText(/\(synchronous call\)$/)).toHaveLength(5);
        expect(within(transcript).getAllByText(/\(reply\)/)).toHaveLength(5);
      } else {
        const before = diagramSection.querySelectorAll('[data-node]').length;
        const edgeList = model.edges || model.transitions;
        fireEvent.change(within(diagramSection).getByRole('combobox'), { target: { value: edgeList[1].id } });
        expect(diagramSection.querySelectorAll('[data-node]').length).toBe(before);
        for (const entry of [...model.nodes, ...edgeList]) expect(diagramSection.textContent).toContain(entry.description);
      }
    }
    expect(screen.getAllByRole('heading', { name: /^(initial|request\(0\)|request\(2\)|approve\(\)|cancel\(\)|approve\(\) after cancel)$/ })).toHaveLength(6);
    expect(screen.getByRole('region', { name: 'Reservation command contract' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('region', { name: 'Compare five UML views' })).toHaveAttribute('tabindex', '0');
  });

  it('checks mismatch predictions with independent feedback and clears stale explanation on change', async () => {
    await ready();
    for (const question of predictions) {
      const form = screen.getByRole('group', { name: question.prompt }).closest('form');
      fireEvent.submit(form);
      expect(within(form).getByRole('status')).toHaveTextContent('Choose a prediction');
      for (const option of question.options) {
        const input = within(form).getByRole('radio', { name: option.text });
        input.focus(); fireEvent.click(input);
        expect(input).toHaveFocus(); expect(input).toBeChecked();
        expect(within(form).getByRole('status')).toBeEmptyDOMElement();
        fireEvent.submit(form);
        expect(within(form).getByRole('status')).toHaveTextContent(option.feedback);
        expect(within(form).getByRole('status').textContent).not.toMatch(/mastered|score|passed/i);
      }
    }
  });

  it('preserves native selector focus, complete diagrams and fullscreen Escape focus restoration', async () => {
    await ready();
    for (const model of [classModel, useCaseModel, activityModel, stateMachineModel]) {
      const scope = section(model.title);
      const selector = within(scope).getByRole('combobox');
      selector.focus();
      const next = model === classModel ? '0' : (model.relationships || model.edges || model.transitions)[0].id;
      fireEvent.change(selector, { target: { value: next } });
      expect(selector).toHaveFocus(); expect(selector).toHaveValue(next);
      const viewport = within(scope).getByRole('region', { name: /scrollable diagram/ });
      expect(viewport).toHaveAttribute('tabindex', '0');
      fireEvent.click(within(scope).getByRole('button', { name: 'Fullscreen', exact: true }));
      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('button', { name: 'Exit fullscreen' })).toHaveFocus();
      expect(dialog.querySelector('svg')).toBeTruthy();
      fireEvent(dialog, new Event('cancel', { cancelable: true }));
      expect(within(scope).getByRole('button', { name: 'Fullscreen', exact: true })).toHaveFocus();
      expect(selector).toHaveValue(next);
      const ids = [...document.querySelectorAll('marker')].map(marker => marker.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const sequence = section(sequenceModel.title);
    const viewport = within(sequence).getByRole('region', { name: /scrollable diagram/ });
    expect(viewport).toHaveAttribute('tabindex', '0');
    fireEvent.click(within(sequence).getByRole('button', { name: 'Fullscreen', exact: true }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Exit fullscreen' })).toHaveFocus();
    expect(dialog.textContent).toContain(sequenceModel.data.flows[0].participants[0].name);
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(within(sequence).getByRole('button', { name: 'Fullscreen', exact: true })).toHaveFocus();
  });

  it('bounds local drafts and reflection and prepares a focused selectable export snapshot', async () => {
    await ready();
    const draft = screen.getByRole('textbox', { name: 'Your five-view model and predicted trace' });
    const reflection = screen.getByRole('textbox', { name: /Reflection: which mismatch/ });
    const prepared = screen.getByRole('textbox', { name: /Prepared text export/ });
    fireEvent.change(draft, { target: { value: 'x'.repeat(UML_DRAFT_LIMIT + 200) } });
    expect(draft.value).toHaveLength(UML_DRAFT_LIMIT);
    fireEvent.change(reflection, { target: { value: 'y'.repeat(2200) } });
    expect(reflection.value).toHaveLength(2000);
    fireEvent.change(draft, { target: { value: 'Class: Application → Applicant\nSequence: submit(0) returns DRAFT rejection\n  preserve spaces' } });
    fireEvent.change(reflection, { target: { value: 'APPROVED stays open for withdraw.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Prepare text export' }));
    expect(prepared).toHaveFocus(); expect(prepared).toHaveAttribute('readonly');
    expect(prepared.value).toContain(draft.value); expect(prepared.value).toContain(reflection.value);
    expect(prepared.selectionStart).toBe(0); expect(prepared.selectionEnd).toBe(prepared.value.length);
    const prior = prepared.value;
    fireEvent.change(draft, { target: { value: 'revised five-view model' } });
    expect(prepared.value).toBe(prior);
    fireEvent.click(screen.getByRole('button', { name: 'Prepare text export' }));
    expect(prepared.value).toContain('revised five-view model');
    expect(screen.getByText(/Drafts stay in this tab/)).toHaveTextContent('a reload or close clears them');
    expect(screen.getByText(/no file is saved automatically/)).toBeVisible();
  });

  it('keeps draft state isolated to one mount and provides a genuine all-five transfer rubric', async () => {
    const view = render(<UmlReview />, { wrapper: MemoryRouter });
    const draft = await screen.findByRole('textbox', { name: 'Your five-view model and predicted trace' });
    fireEvent.change(draft, { target: { value: 'private scratch thought' } });
    view.unmount();
    await ready();
    expect(screen.getByRole('textbox', { name: 'Your five-view model and predicted trace' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /Prepared text export/ })).toHaveValue('');
    expect(transfer).toContain('all five mutually consistent views');
    expect(transfer).toContain('submit(0), submit(2), approve(), withdraw(), approve(), then submit(0)');
    const details = screen.getByText('Acceptance rubric and reasoning examples').closest('details');
    details.open = true;
    for (const item of rubric) expect(details.textContent).toContain(item);
    for (const name of ['Class view:', 'Use-case view:', 'Sequence view:', 'Activity view:', 'State view:', 'Reconciliation and evidence:']) expect(details.textContent).toContain(name);
    expect(within(details).getByText(/^Weak:/)).toBeVisible();
    expect(within(details).getByText(/^Strong:/)).toBeVisible();
    expect(details).toHaveTextContent('does not grade diagrams or award mastery');
  });
});
