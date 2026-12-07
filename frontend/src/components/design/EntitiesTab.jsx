import React, { useId, useState } from 'react';
import Badge from '../ui/Badge';
import { Table } from '../ui/Table';
import './EntitiesTab.css';

export default function EntitiesTab({ entities = [] }) {
  const [expanded, setExpanded] = useState({});
  const viewerId = useId();
  const allExpanded = entities.length > 0 && entities.every((_, index) => expanded[index]);

  const toggleAll = () => {
    setExpanded((previous) => {
      const nextExpanded = !entities.every((_, index) => previous[index]);
      return Object.fromEntries(entities.map((_, index) => [index, nextExpanded]));
    });
  };

  return (
    <div className="design-entities">
      <div className="design-entities__toolbar">
        <span>{entities.length} Key Entities Defined</span>
        <button
          type="button"
          className="design-entities__all"
          disabled={entities.length === 0}
          onClick={toggleAll}
        >
          {allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      {entities.map((entity, index) => {
        const isExpanded = Boolean(expanded[index]);
        const headerId = viewerId + '-entity-' + index + '-heading';
        const panelId = viewerId + '-entity-' + index + '-panel';

        return (
          <div className="design-entities__card" key={index + "-" + entity.name}>
            <h4 className="design-entities__heading">
              <button
                type="button"
                id={headerId}
                className="design-entities__disclosure"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => setExpanded((previous) => ({ ...previous, [index]: !previous[index] }))}
              >
                <span className="design-entities__summary">
                  <span className="design-entities__labels">
                    <span className="design-entities__name">{entity.name}</span>
                    {entity.fields && <Badge variant="neutral" size="sm">{entity.fields.length} Fields</Badge>}
                    {entity.methods && <Badge variant="neutral" size="sm">{entity.methods.length} Methods</Badge>}
                  </span>
                  <span className="design-entities__description">{entity.description}</span>
                </span>
                <span className="design-entities__arrow" aria-hidden="true">{isExpanded ? '▼' : '▶'}</span>
              </button>
            </h4>

            <div id={panelId} hidden={!isExpanded} className="design-entities__panel" aria-labelledby={headerId}>
              {entity.fields && entity.fields.length > 0 && (
                <div className="design-entities__fields">
                  <h5 className="design-entities__subheading">Fields &amp; Properties</h5>
                  <Table
                    headers={['Field', 'Type', 'Description']}
                    data={entity.fields}
                    renderRow={(field, fieldIndex) => (
                      <tr key={fieldIndex}>
                        <td className="design-entities__field">{field.name}</td>
                        <td className="design-entities__method">{field.type}</td>
                        <td>{field.description}</td>
                      </tr>
                    )}
                  />
                </div>
              )}

              {entity.methods && entity.methods.length > 0 && (
                <div>
                  <h5 className="design-entities__subheading">Methods &amp; Behavior</h5>
                  <Table
                    headers={['Method', 'Returns', 'Description']}
                    data={entity.methods}
                    renderRow={(method, methodIndex) => (
                      <tr key={methodIndex}>
                        <td className="design-entities__method">{method.name}</td>
                        <td className="design-entities__field">{method.returns}</td>
                        <td>{method.description}</td>
                      </tr>
                    )}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
