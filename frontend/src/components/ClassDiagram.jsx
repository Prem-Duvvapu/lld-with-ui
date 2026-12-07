import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import classDiagrams from '../data/classDiagrams';
import { useModuleData } from '../hooks/useModuleData';
import ModuleDataState from './ModuleDataState';
import DiagramViewer from './DiagramViewer';

const EMPTY = [];

// Identity colors belong to borders/markers; filled headers need darker hues for white text.
const COLORS = [
  { identity: '#2563eb', header: '#1d4ed8' },
  { identity: '#dc2626', header: '#b91c1c' },
  { identity: '#0284c7', header: '#0369a1' },
  { identity: '#16a34a', header: '#15803d' },
  { identity: '#7c3aed', header: '#6d28d9' },
  { identity: '#db2777', header: '#be185d' },
  { identity: '#059669', header: '#047857' },
  { identity: '#d97706', header: '#b45309' },
  { identity: '#4f46e5', header: '#4338ca' },
  { identity: '#9333ea', header: '#7e22ce' },
];

export default function ClassDiagram({ module, customData }) {
  const { status, data } = useModuleData(classDiagrams, module, customData, 'classDiagrams');

  const containerRef = useRef(null);
  const titleRef = useRef(null);
  const markerId = useId();
  const [hoveredClass, setHoveredClass] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [viewMode, setViewMode] = useState('graph'); // 'graph' or 'list'
  const [lineCoords, setLineCoords] = useState([]);

  const classes = data?.classes || EMPTY;
  const relationships = data?.relationships || EMPTY;

  const updateLineCoords = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const scale = cRect.width / container.offsetWidth || 1;
    const localRect = element => {
      const rect = element.getBoundingClientRect();
      return {
        left: (rect.left - cRect.left) / scale, right: (rect.right - cRect.left) / scale,
        top: (rect.top - cRect.top) / scale, bottom: (rect.bottom - cRect.top) / scale,
        width: rect.width / scale, height: rect.height / scale,
      };
    };

    const newCoords = relationships.map((rel) => {
      const fromEl = container.querySelector(`[data-class="${rel.from}"]`);
      const toEl = container.querySelector(`[data-class="${rel.to}"]`);
      if (!fromEl || !toEl) return null;

      const fRect = localRect(fromEl);
      const tRect = localRect(toEl);

      const fCenter = { x: fRect.left + fRect.width / 2, y: fRect.top + fRect.height / 2 };
      const tCenter = { x: tRect.left + tRect.width / 2, y: tRect.top + tRect.height / 2 };

      const dx = tCenter.x - fCenter.x;
      const dy = tCenter.y - fCenter.y;

      let x1, y1, x2, y2;

      if (Math.abs(dx) > Math.abs(dy) * 1.1) {
        // Horizontal connection (same row or adjacent columns)
        if (dx > 0) {
          x1 = fRect.right;
          y1 = fCenter.y;
          x2 = tRect.left;
          y2 = tCenter.y;
        } else {
          x1 = fRect.left;
          y1 = fCenter.y;
          x2 = tRect.right;
          y2 = tCenter.y;
        }
      } else {
        // Vertical connection (different rows)
        if (dy > 0) {
          x1 = fCenter.x;
          y1 = fRect.bottom;
          x2 = tCenter.x;
          y2 = tRect.top;
        } else {
          x1 = fCenter.x;
          y1 = fRect.top;
          x2 = tCenter.x;
          y2 = tRect.bottom;
        }
      }

      return { rel, x1, y1, x2, y2 };
    }).filter(Boolean);

    setLineCoords(newCoords);
  }, [relationships]);

  useEffect(() => {
    const timer = setTimeout(() => {
      updateLineCoords();
    }, 120);

    const observer = new ResizeObserver(() => {
      updateLineCoords();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    window.addEventListener('resize', updateLineCoords);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', updateLineCoords);
    };
  }, [module, viewMode, updateLineCoords]);

  if (status !== 'ready') {
    return <ModuleDataState status={status} label="Class diagram" />;
  }

  const title = data.title || `${module} Class Diagram`;
  const classColors = {};
  classes.forEach((c, i) => { classColors[c.name] = COLORS[i % COLORS.length]; });

  const activeTarget = selectedClass || hoveredClass;

  const isClassHighlighted = (className) => {
    if (!activeTarget) return true;
    if (activeTarget === className) return true;
    return relationships.some(r => (r.from === activeTarget && r.to === className) || (r.to === activeTarget && r.from === className));
  };

  const isRelHighlighted = (rel) => {
    if (!activeTarget) return true;
    return rel.from === activeTarget || rel.to === activeTarget;
  };

  const handleClassClick = (className) => {
    if (selectedClass === className) {
      setSelectedClass(null);
    } else {
      setSelectedClass(className);
    }
  };

  const clearSelection = () => {
    const selectedCard = [...(containerRef.current?.querySelectorAll('[data-class]') || [])]
      .find(card => card.dataset.class === selectedClass);
    setSelectedClass(null);
    // Clear removes its own button; keep keyboard focus in the diagram's stable content.
    (selectedCard || titleRef.current)?.focus();
  };

  return (
    <div className="class-diagram-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h3 ref={titleRef} tabIndex={-1} className="cd-title" style={{ margin: 0 }}>{title}</h3>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <span><strong style={{ color: 'var(--accent)' }}>───▶</strong> Association</span>
            <span><strong style={{ color: 'var(--accent)' }}>- - ▶</strong> Extends / Implements</span>
          </div>
        </div>

        <div className="cd-toolbar-actions">
          {selectedClass && (
            <button
              onClick={clearSelection}
              style={{
                padding: '8px 12px', minHeight: 44, borderRadius: 12, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                border: '1px solid var(--accent)', background: 'var(--bg-tertiary)', color: 'var(--accent)'
              }}
            >
              Selected: <strong>{selectedClass}</strong> ✖ Clear
            </button>
          )}
          <button
            onClick={() => setViewMode('graph')}
            aria-pressed={viewMode === 'graph'}
            style={{
              padding: '6px 14px', minHeight: 44, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: viewMode === 'graph' ? '1px solid var(--accent)' : '1px solid var(--border-primary)',
              background: viewMode === 'graph' ? 'var(--accent-solid)' : 'var(--bg-tertiary)',
              color: viewMode === 'graph' ? 'var(--on-accent-solid)' : 'var(--text-primary)'
            }}
          >
            📐 Graph View
          </button>
          <button
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            style={{
              padding: '6px 14px', minHeight: 44, borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: viewMode === 'list' ? '1px solid var(--accent)' : '1px solid var(--border-primary)',
              background: viewMode === 'list' ? 'var(--accent-solid)' : 'var(--bg-tertiary)',
              color: viewMode === 'list' ? 'var(--on-accent-solid)' : 'var(--text-primary)'
            }}
          >
            📋 Relationships List ({relationships.length})
          </button>
        </div>
      </div>

      <p style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 20 }}>
        Select a class with a click, Enter, or Space to highlight its connections. The text explanation includes every field, method, and relationship.
      </p>

      <DiagramViewer key={`${module}-${viewMode}`} title={title} width={1100} onLayout={updateLineCoords}
        legend={<ul><li>Solid arrows represent associations; dashed arrows represent extends / implements in this diagram.</li><li>Arrow direction runs from the source class to its target. Labels describe the relationship.</li><li>Colors identify classes, not severity. Selecting a class dims unrelated connections.</li><li>Class boxes list the name, fields, then methods. Where shown, + means public, − means private, and # means protected.</li></ul>}
        transcript={<div>
          <p>{classes.length} classes and {relationships.length} relationships.</p>
          <h5>Classes</h5>
          <ul>{classes.map(cls => <li key={cls.name}><strong>{cls.name}</strong>{cls.stereotype ? ` (${cls.stereotype})` : ''}
            <p>Fields: {Array.isArray(cls.fields) && cls.fields.length ? cls.fields.join('; ') : 'None listed.'}</p>
            <p>Methods: {Array.isArray(cls.methods) && cls.methods.length ? cls.methods.join('; ') : 'None listed.'}</p>
          </li>)}</ul>
          <h5>Relationships</h5>
          {relationships.length ? <ul>{relationships.map((rel, index) => <li key={index}>{rel.from} → {rel.to}: {rel.label || 'uses'} ({rel.dashed ? 'extends / implements' : 'association'}).</li>)}</ul> : <p>No relationships listed.</p>}
        </div>}>
      {viewMode === 'list' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14, marginTop: 16 }}>
          {relationships.map((rel, idx) => (
            <div key={idx} className="cd-relationship-card" style={{
              padding: 14, borderRadius: 8, border: '1px solid var(--border-primary)',
              background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 13
            }}>
              <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span className="cd-relationship-class" style={{ borderLeftColor: classColors[rel.from]?.identity || 'var(--accent)' }}>{rel.from}</span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: 'var(--bg-tertiary)', border: '1px solid var(--border-secondary)', color: 'var(--text-secondary)' }}>
                  {rel.dashed ? 'extends / implements' : 'associates'}
                </span>
                <span className="cd-relationship-class" style={{ borderLeftColor: classColors[rel.to]?.identity || 'var(--accent)' }}>{rel.to}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700 }}>
                Relationship: "{rel.label || 'uses'}"
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div ref={containerRef} className="cd-container" style={{ position: 'relative', minHeight: 520, padding: '24px 30px' }}>
          {/* SVG Overlay placed at zIndex: 10 so relationship line badges ALWAYS sit ON TOP of class cards */}
          <svg className="cd-lines" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10 }}>
            <defs>
              <marker id={`${markerId}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
              </marker>
              <filter id={`${markerId}-glow`} x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.25)" />
              </filter>
            </defs>

            {lineCoords.map(({ rel, x1, y1, x2, y2 }, i) => {
              const highlighted = isRelHighlighted(rel);
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const labelText = rel.label || 'uses';
              const labelWidth = Math.max(labelText.length * 7 + 16, 50);

              return (
                <g key={i}>
                  <path
                    style={{ opacity: highlighted ? 1 : 0.08, transition: 'opacity 0.2s ease' }}
                    d={`M${x1},${y1} Q${midX},${midY} ${x2},${y2}`}
                    fill="none"
                    stroke={highlighted ? (activeTarget ? 'var(--accent)' : 'var(--border-primary)') : 'var(--border-primary)'}
                    strokeWidth={highlighted ? (activeTarget ? '3' : '1.8') : '1.2'}
                    strokeDasharray={rel.dashed ? '6,4' : 'none'}
                    markerEnd={`url(#${markerId}-arrow)`}
                  />
                  {labelText && (
                    <g transform={`translate(${midX}, ${midY})`} filter={`url(#${markerId}-glow)`}>
                      <rect
                        x={-labelWidth / 2}
                        y="-11"
                        width={labelWidth}
                        height="22"
                        rx="11"
                        fill="var(--bg-card)"
                        stroke={highlighted && activeTarget ? 'var(--accent)' : 'var(--border-primary)'}
                        strokeWidth="1.5"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11"
                        fontWeight="800"
                      >
                        {labelText}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Class Cards Grid placed at zIndex: 2 */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexWrap: 'wrap', gap: '40px 50px', justifyContent: 'center', padding: '20px 0' }}>
            {classes.map((cls) => {
              const fields = Array.isArray(cls.fields) ? cls.fields : [];
              const methods = Array.isArray(cls.methods) ? cls.methods : [];
              const highlighted = isClassHighlighted(cls.name);
              const isSelected = selectedClass === cls.name;
              const isHovered = hoveredClass === cls.name;

              return (
                <div
                  key={cls.name}
                  data-class={cls.name}
                  role="button"
                  tabIndex={0}
                  aria-label={`Highlight ${cls.name} connections`}
                  aria-pressed={isSelected}
                  className={`cd-class-box ${highlighted ? 'highlighted' : 'dimmed'}`}
                  style={{
                    borderTopColor: highlighted ? classColors[cls.name].identity : 'var(--border-primary)',
                    boxShadow: (isSelected || isHovered)
                      ? `0 0 18px ${classColors[cls.name].identity}`
                      : 'var(--shadow-md)',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseEnter={() => setHoveredClass(cls.name)}
                  onMouseLeave={() => setHoveredClass(null)}
                  onClick={() => handleClassClick(cls.name)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleClassClick(cls.name); }
                  }}
                >
                  <div className="cd-class-header" style={{ background: classColors[cls.name].header }}>
                    {cls.stereotype && <span className="cd-stereotype">&lt;&lt;{cls.stereotype}&gt;&gt;</span>}
                    <span className="cd-class-name">{cls.name}</span>
                  </div>
                  <div className="cd-class-section">
                    {fields.map((f, i) => <div key={i} className="cd-field">{f}</div>)}
                    {fields.length === 0 && <div className="cd-empty">—</div>}
                  </div>
                  <div className="cd-class-section">
                    {methods.map((m, i) => <div key={i} className="cd-method">{m}</div>)}
                    {methods.length === 0 && <div className="cd-empty">—</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      </DiagramViewer>

      <style>{cdStyles}</style>
    </div>
  );
}

const cdStyles = `
.class-diagram-section { margin: 32px 0; padding: 24px; background: var(--bg-primary); border-radius: 12px; border: 1px solid var(--border-primary); overflow: hidden; }
.cd-toolbar-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; min-width: 0; max-width: 100%; }
.cd-toolbar-actions > button { min-width: 0; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
.cd-relationship-class { color: var(--text-primary); border-left: 4px solid; padding-left: 6px; overflow-wrap: anywhere; min-width: 0; }
.class-diagram-section :is(.cd-title, .cd-toolbar-actions > button):focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.cd-title { overflow-wrap: anywhere; font-size: 17px; color: var(--info); font-weight: 800; letter-spacing: 0.5px; }
.cd-class-box { width: 235px; margin: 10px; border-radius: 10px; overflow: hidden; border: 1px solid var(--border-primary); border-top: 5px solid; background: var(--bg-card); box-shadow: var(--shadow-md); cursor: pointer; user-select: none; }
.cd-class-box.highlighted { box-shadow: 0 0 14px var(--focus-ring, rgba(37,99,235,0.4)); }
.cd-class-header { padding: 10px 12px; color: #ffffff; text-align: center; font-weight: 800; font-size: 14px; }
.cd-stereotype { display: block; font-size: 10px; font-weight: 400; font-style: italic; letter-spacing: 0.5px; }
.cd-class-section { padding: 10px 12px; border-top: 1px solid var(--border-primary); font-size: 11px; color: var(--text-primary); }
.cd-field { font-family: var(--code-font); padding: 3px 0; color: var(--code-field); font-size: 11px; font-weight: 600; }
.cd-method { font-family: var(--code-font); padding: 3px 0; color: var(--code-method); font-size: 11px; font-weight: 600; }
.cd-empty { color: var(--text-muted); font-style: italic; font-size: 10px; text-align: center; }
`;
