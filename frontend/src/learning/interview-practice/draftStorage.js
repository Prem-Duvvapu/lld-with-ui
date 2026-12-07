export const STORAGE_KEY = 'lld-interview-practice-v1';
export const NOTE_LIMIT = 6000;
export const REVIEW_VALUES = ['unreviewed', 'needs-work', 'evidence-ready'];

function emptyDraft(model) {
  return { version: 1, selected: model.cases[0].id,
    cases: Object.fromEntries(model.cases.map(entry => [entry.id, { notes: '', review: {} }])) };
}

// Each UTF-16 code unit can occupy six JSON characters after escaping.
// Include all known review keys/values and the longest selected ID as overhead.
function serializedLimit(model) {
  const longestReview = REVIEW_VALUES.reduce((a, b) => a.length > b.length ? a : b);
  const full = emptyDraft(model);
  full.selected = model.cases.reduce((a, b) => JSON.stringify(a.id).length > JSON.stringify(b.id).length ? a : b).id;
  for (const entry of model.cases)
    full.cases[entry.id].review = Object.fromEntries(model.steps.map(step => [step.id, longestReview]));
  return JSON.stringify(full).length + model.cases.length * NOTE_LIMIT * 6;
}

export function readDraft(model) {
  const draft = emptyDraft(model);
  try {
    const text = sessionStorage.getItem(STORAGE_KEY);
    if (text === null) return { draft, notice: '' };
    if (text.length > serializedLimit(model)) throw new Error('Oversized draft');
    const saved = JSON.parse(text);
    if (saved?.version !== 1) throw new Error('Unsupported draft');
    if (model.cases.some(entry => entry.id === saved.selected)) draft.selected = saved.selected;
    for (const entry of model.cases) {
      const value = saved.cases?.[entry.id];
      if (typeof value?.notes === 'string') draft.cases[entry.id].notes = value.notes.slice(0, NOTE_LIMIT);
      for (const step of model.steps)
        if (REVIEW_VALUES.includes(value?.review?.[step.id])) draft.cases[entry.id].review[step.id] = value.review[step.id];
    }
    return { draft, notice: '' };
  } catch {
    return { draft, notice: 'Saved practice could not be restored. The previous tab save has not been changed. New edits will attempt to replace it; export your current notes before leaving.' };
  }
}

export function writeDraft(model, draft) {
  const text = JSON.stringify(draft);
  if (text.length > serializedLimit(model)) throw new Error('Oversized draft');
  sessionStorage.setItem(STORAGE_KEY, text);
}
