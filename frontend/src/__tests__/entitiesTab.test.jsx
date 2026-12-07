// @vitest-environment happy-dom
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';
import EntitiesTab from '../components/design/EntitiesTab';
import parking from '../data/design/parking';
import h2o from '../data/design/h2o';

const entities = [
  {
    name: 'Ledger',
    description: 'Owns recorded balances.',
    fields: [{ name: 'balance', type: 'long', description: '  before\n  after  ' }],
    methods: [{ name: 'credit(amount)', returns: 'Receipt', description: 'Returns the recorded change.' }],
  },
  { name: 'Receipt', description: 'An immutable result.', fields: [], methods: [] },
];

function disclosure(name) {
  return within(screen.getByRole('heading', { name: new RegExp('^' + name), level: 4 })).getByRole('button');
}
function panel(button) {
  return document.getElementById(button.getAttribute('aria-controls'));
}

describe('shared entity disclosures', () => {
  it('uses named native buttons, h4/h5 hierarchy and existing controlled panels', () => {
    const { container } = render(<section><h3>Module design</h3><EntitiesTab entities={entities} /></section>);
    const ledger = disclosure('Ledger');
    expect(ledger.tagName).toBe('BUTTON');
    expect(ledger).toHaveAttribute('type', 'button');
    expect(ledger).toHaveAttribute('aria-expanded', 'false');
    expect(panel(ledger)).toHaveAttribute('hidden');
    expect(panel(ledger)).toHaveAttribute('aria-labelledby', ledger.id);
    expect(ledger.querySelector('div, p, h4, h5, a, button, input, [tabindex]')).toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
    fireEvent.click(ledger);
    expect(panel(ledger)).not.toHaveAttribute('hidden');
    expect(within(panel(ledger)).getAllByRole('heading').map(heading => heading.tagName)).toEqual(['H5', 'H5']);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Module design');
  });

  it('toggles each header independently and preserves the activating button and focus', () => {
    render(<EntitiesTab entities={entities} />);
    const ledger = disclosure('Ledger');
    const receipt = disclosure('Receipt');
    const originalId = ledger.id;
    ledger.focus();
    fireEvent.click(ledger);
    expect(ledger).toHaveFocus();
    expect(ledger).toHaveAttribute('aria-expanded', 'true');
    expect(receipt).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(ledger);
    expect(ledger).toHaveFocus();
    expect(ledger).toHaveAttribute('id', originalId);
    expect(ledger).toHaveAttribute('aria-expanded', 'false');
    receipt.focus();
    fireEvent.click(receipt);
    expect(receipt).toHaveFocus();
    expect(receipt).toHaveAttribute('aria-expanded', 'true');
    expect(ledger).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands all from mixed state, collapses all, then re-expands all without moving focus', () => {
    render(<EntitiesTab entities={entities} />);
    fireEvent.click(disclosure('Ledger'));
    const all = screen.getByRole('button', { name: 'Expand All', exact: true });
    all.focus();
    fireEvent.click(all);
    expect(all).toHaveFocus();
    expect(all).toHaveTextContent('Collapse All');
    for (const name of ['Ledger', 'Receipt']) expect(disclosure(name)).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(all);
    expect(all).toHaveFocus();
    expect(all).toHaveTextContent('Expand All');
    for (const name of ['Ledger', 'Receipt']) expect(panel(disclosure(name))).toHaveAttribute('hidden');
    fireEvent.click(disclosure('Receipt'));
    fireEvent.click(all);
    expect(disclosure('Ledger')).toHaveAttribute('aria-expanded', 'true');
    expect(disclosure('Receipt')).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps all fields, methods, counts and significant values exactly as authored', () => {
    render(<EntitiesTab entities={entities} />);
    expect(screen.getByText('2 Key Entities Defined')).toBeVisible();
    expect(disclosure('Ledger')).toHaveTextContent('1 Fields');
    expect(disclosure('Ledger')).toHaveTextContent('1 Methods');
    fireEvent.click(disclosure('Ledger'));
    const tables = within(panel(disclosure('Ledger'))).getAllByRole('table');
    expect(within(tables[0]).getAllByRole('columnheader').map(cell => cell.textContent)).toEqual(['Field', 'Type', 'Description']);
    expect(within(tables[0]).getAllByRole('cell').map(cell => cell.textContent)).toEqual(['balance', 'long', '  before\n  after  ']);
    expect(within(tables[1]).getAllByRole('cell').map(cell => cell.textContent)).toEqual(['credit(amount)', 'Receipt', 'Returns the recorded change.']);
    expect(tables.every(table => table.parentElement.classList.contains('ui-table-container'))).toBe(true);
  });

  it('does not submit an enclosing form from any disclosure control', () => {
    const submit = vi.fn(event => event.preventDefault());
    render(<form onSubmit={submit}><EntitiesTab entities={entities} /></form>);
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('type', 'button');
      fireEvent.click(button);
    }
    expect(submit).not.toHaveBeenCalled();
  });

  it('uses unique stable linked IDs across two mounted viewers', () => {
    const { rerender, container } = render(<><EntitiesTab entities={entities} /><EntitiesTab entities={entities} /></>);
    const buttons = [...container.querySelectorAll('button[aria-controls]')];
    const ids = [...container.querySelectorAll('[id]')].map(element => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const button of buttons) {
      expect(panel(button)).toHaveAttribute('aria-labelledby', button.id);
      expect(panel(button)).toHaveAttribute('hidden');
    }
    fireEvent.click(buttons[0]);
    expect(panel(buttons[0])).not.toHaveAttribute('hidden');
    expect(panel(buttons[2])).toHaveAttribute('hidden');
    rerender(<><EntitiesTab entities={entities} /><EntitiesTab entities={entities} /></>);
    expect([...container.querySelectorAll('[id]')].map(element => element.id)).toEqual(ids);
  });

  it('renders empty and omitted entity lists without misleading Collapse All or tables', () => {
    const { rerender } = render(<EntitiesTab />);
    expect(screen.getByText('0 Key Entities Defined')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Expand All' })).toBeDisabled();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    rerender(<EntitiesTab entities={[]} />);
    expect(screen.getByRole('button', { name: 'Expand All' })).toBeDisabled();
  });

  it('supports entities with absent or empty fields and methods and repeated names independently', () => {
    render(<EntitiesTab entities={[{ name: 'Same', description: 'First' }, { name: 'Same', fields: [], methods: [] }]} />);
    const headers = screen.getAllByRole('heading', { level: 4 }).map(heading => within(heading).getByRole('button'));
    fireEvent.click(headers[0]);
    expect(headers[0]).toHaveAttribute('aria-expanded', 'true');
    expect(headers[1]).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(headers[1]);
    expect(headers[1]).toHaveTextContent('0 Fields');
    expect(headers[1]).toHaveTextContent('0 Methods');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('retains long names and types as readable text without injecting authored markup', () => {
    const name = 'VeryLongEntityName'.repeat(12);
    const type = 'Map<ReservationIdentifier, ImmutableReservationSnapshot>';
    render(<EntitiesTab entities={[{ name, description: '<script>unsafe()</script>  preserved', fields: [{ name: 'entries', type, description: '  value  ' }] }]} />);
    const button = disclosure('VeryLongEntityName');
    expect(button).toHaveTextContent(name);
    fireEvent.click(button);
    expect(within(panel(button)).getByRole('cell', { name: type })).toHaveTextContent(type);
    expect(button.querySelector('script')).toBeNull();
    expect(button.textContent).toContain('<script>unsafe()</script>  preserved');
  });

  it.each([['Parking', parking], ['H2O', h2o]])('preserves every authored %s entity and table row through all toggles', (_name, model) => {
    const { container } = render(<EntitiesTab entities={model.entities} />);
    const headers = screen.getAllByRole('heading', { level: 4 });
    expect(headers).toHaveLength(model.entities.length);
    fireEvent.click(screen.getByRole('button', { name: 'Expand All' }));
    model.entities.forEach((entity, index) => {
      const button = within(headers[index]).getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(button.textContent).toContain(entity.name);
      expect(button.textContent).toContain(entity.description);
      expect(within(panel(button)).queryAllByRole('row')).toHaveLength(
        (entity.fields?.length ? entity.fields.length + 1 : 0) +
        (entity.methods?.length ? entity.methods.length + 1 : 0),
      );
    });
    const expectedCells = model.entities.flatMap(entity => [
      ...(entity.fields || []).flatMap(field => [field.name, field.type, field.description]),
      ...(entity.methods || []).flatMap(method => [method.name, method.returns, method.description]),
    ]).map(value => value ?? '');
    expect([...container.querySelectorAll('td')].map(cell => cell.textContent)).toEqual(expectedCells);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse All' }));
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
