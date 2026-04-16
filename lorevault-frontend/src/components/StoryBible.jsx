import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { ensureBible, BIBLE_CATEGORIES } from '../writer/model';

// ─── Field schemas per category ────────────────────────────────────────

/**
 * Describes the editable fields for each bible category.
 * `key` is the property name on the entry object.
 * `label` is shown in the form. `long` means render a textarea.
 * `list` means the value is stored as an array and displayed/edited
 * as a comma-separated string.
 */
const FIELDS = {
  characters: [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'affiliation', label: 'Affiliation', list: true },
    { key: 'tags', label: 'Tags', list: true },
    { key: 'bio', label: 'Bio', long: true },
    { key: 'quote', label: 'Quote' },
  ],
  city: [
    { key: 'name', label: 'Name' },
    { key: 'tagline', label: 'Tagline' },
    { key: 'overview', label: 'Overview', long: true },
    { key: 'population', label: 'Population' },
    { key: 'districts', label: 'Districts' },
    { key: 'knownFor', label: 'Known For' },
    { key: 'vibe', label: 'Vibe' },
  ],
  neighborhoods: [
    { key: 'name', label: 'Name' },
    { key: 'district', label: 'District' },
    { key: 'vibe', label: 'Vibe' },
    { key: 'knownFor', label: 'Known For', list: true },
  ],
  storylines: [
    { key: 'title', label: 'Title' },
    { key: 'logline', label: 'Logline', long: true },
    { key: 'status', label: 'Status' },
    { key: 'themes', label: 'Themes', list: true },
  ],
  timeline: [
    { key: 'year', label: 'Year' },
    { key: 'title', label: 'Title' },
    { key: 'summary', label: 'Summary', long: true },
  ],
  factions: [
    { key: 'name', label: 'Name' },
    { key: 'summary', label: 'Summary', long: true },
  ],
  artifacts: [
    { key: 'name', label: 'Name' },
    { key: 'summary', label: 'Summary', long: true },
  ],
  glossary: [
    { key: 'term', label: 'Term' },
    { key: 'definition', label: 'Definition', long: true },
  ],
  tensions: [
    { key: 'text', label: 'Tension', long: true },
  ],
};

/** Human-readable labels and prefix badges for each category. */
const SECTION_META = {
  characters:     { badge: '[C]',    label: 'Characters' },
  city:           { badge: '[City]', label: 'City' },
  neighborhoods:  { badge: '[N]',    label: 'Neighborhoods' },
  storylines:     { badge: '[S]',    label: 'Storylines' },
  timeline:       { badge: '[T]',    label: 'Timeline' },
  factions:       { badge: '[F]',    label: 'Factions' },
  artifacts:      { badge: '[A]',    label: 'Artifacts' },
  glossary:       { badge: '[G]',    label: 'Glossary' },
  tensions:       { badge: '[!]',    label: 'Tensions' },
};

// ─── Helper: primary display name for an entry ─────────────────────────

/**
 * Returns the best human-readable title for a bible entry,
 * checking name, title, term, then text in order.
 */
function displayName(entry) {
  return entry.name || entry.title || entry.term || entry.text || 'Untitled';
}

/**
 * Returns a short subtitle for a bible entry depending on available fields.
 */
function displayDetail(entry, category) {
  switch (category) {
    case 'characters':   return entry.role || '';
    case 'city':         return entry.tagline || '';
    case 'neighborhoods':return entry.district ? `${entry.district} · ${entry.vibe || ''}` : entry.vibe || '';
    case 'storylines':   return entry.logline || '';
    case 'timeline':     return entry.summary || '';
    case 'factions':
    case 'artifacts':    return entry.summary || '';
    case 'glossary':     return entry.definition || '';
    case 'tensions':     return '';
    default:             return '';
  }
}

// ─── Helper: convert between form string ↔ stored value ────────────────

function toFormValue(val, field) {
  if (field.list) return Array.isArray(val) ? val.join(', ') : val || '';
  return val ?? '';
}

function fromFormValue(str, field) {
  if (field.list) return str.split(',').map((s) => s.trim()).filter(Boolean);
  return str;
}

// ─── EntryForm ─────────────────────────────────────────────────────────

/**
 * Inline form for creating or editing a bible entry.
 * Renders one input/textarea per field from the category schema.
 *
 * @param {Object}   props
 * @param {string}   props.category  - Bible category key.
 * @param {Object}   [props.initial] - Pre-filled values (for editing).
 * @param {Function} props.onSave    - Called with the field map on submit.
 * @param {Function} props.onCancel  - Called when the user cancels.
 */
function EntryForm({ category, initial, onSave, onCancel }) {
  const fields = FIELDS[category] || [];
  const [values, setValues] = useState(() => {
    const v = {};
    fields.forEach((f) => { v[f.key] = initial ? toFormValue(initial[f.key], f) : ''; });
    return v;
  });

  const handleChange = (key, val) => setValues((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const out = {};
    fields.forEach((f) => { out[f.key] = fromFormValue(values[f.key], f); });
    onSave(out);
  };

  return (
    <form className="bible-entry-form" onSubmit={handleSubmit}>
      {fields.map((f) => (
        <label key={f.key} className="bible-form-label">
          <span>{f.label}</span>
          {f.long ? (
            <textarea
              className="bible-form-input bible-form-textarea"
              value={values[f.key]}
              onChange={(e) => handleChange(f.key, e.target.value)}
              rows={3}
            />
          ) : (
            <input
              className="bible-form-input"
              type="text"
              value={values[f.key]}
              onChange={(e) => handleChange(f.key, e.target.value)}
            />
          )}
        </label>
      ))}
      <div className="bible-form-buttons">
        <button type="submit" className="bible-btn bible-btn-save">Save</button>
        <button type="button" className="bible-btn bible-btn-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// ─── Entry ─────────────────────────────────────────────────────────────

/**
 * A single bible entry. Can toggle between collapsed view,
 * expanded detail view, and edit mode.
 *
 * @param {Object}   props
 * @param {Object}   props.entry     - The entry data object.
 * @param {string}   props.category  - Bible category key.
 * @param {Function} props.onUpdate  - Called with field updates on save.
 * @param {Function} props.onDelete  - Called when the user confirms delete.
 */
function Entry({ entry, category, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const fields = FIELDS[category] || [];

  if (editing) {
    return (
      <div className="bible-entry-expanded">
        <EntryForm
          category={category}
          initial={entry}
          onSave={(fields) => { onUpdate(fields); setEditing(false); }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  if (!expanded) {
    return (
      <div className="bible-entry" onClick={() => setExpanded(true)}>
        <div className="bible-entry-name">{displayName(entry)}</div>
        {displayDetail(entry, category) && (
          <div className="bible-entry-detail">{displayDetail(entry, category)}</div>
        )}
      </div>
    );
  }

  return (
    <div className="bible-entry-expanded">
      <div className="bible-entry-top-row">
        <div className="bible-entry-name">{displayName(entry)}</div>
        <div className="bible-entry-actions">
          <button className="bible-btn-icon" title="Edit" onClick={() => setEditing(true)}>&#9998;</button>
          <button className="bible-btn-icon bible-btn-delete" title="Delete" onClick={onDelete}>&times;</button>
        </div>
      </div>
      {fields.map((f) => {
        const val = entry[f.key];
        if (val == null || val === '' || (Array.isArray(val) && val.length === 0)) return null;
        return (
          <div key={f.key}>
            <div className="detail-label">{f.label}</div>
            <div className="detail-row">
              {Array.isArray(val) ? val.join(', ') : String(val)}
            </div>
          </div>
        );
      })}
      <div className="bible-entry-collapse" onClick={() => setExpanded(false)}>
        Collapse
      </div>
    </div>
  );
}

// ─── Section ───────────────────────────────────────────────────────────

/**
 * Collapsible section header with an "add" button.
 *
 * @param {Object}   props
 * @param {string}   props.badge     - Short badge like "[C]".
 * @param {string}   props.title     - Section title with count.
 * @param {boolean}  props.showAdd   - Whether to show the + button.
 * @param {Function} props.onAdd     - Called when + is clicked.
 * @param {React.ReactNode} props.children - Entries (shown when open).
 */
function Section({ badge, title, showAdd, onAdd, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bible-section">
      <div className="bible-section-header" onClick={() => setOpen(!open)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="bible-section-icon">{badge}</span>
          <span>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {showAdd && (
            <button
              className="bible-btn-icon bible-btn-add"
              title="Add entry"
              onClick={(e) => { e.stopPropagation(); onAdd(); }}
            >+</button>
          )}
          <span className={`bible-section-arrow ${open ? 'open' : ''}`}>&#9654;</span>
        </div>
      </div>
      {open && <div className="bible-section-content">{children}</div>}
    </div>
  );
}

// ─── StoryBible ────────────────────────────────────────────────────────

/**
 * StoryBible -- the right panel showing per-book world-building data.
 *
 * Reads from the currently selected book's `bible` property.
 * Each category is rendered as a collapsible Section with inline
 * create / edit / delete controls.
 *
 * Toggle via the "Story Bible" button in the top bar.
 */
export default function StoryBible() {
  const { storyBibleOpen, selected, dispatch } = useProject();
  const [addingTo, setAddingTo] = useState(null); // category key or null

  if (!storyBibleOpen) return null;

  const book = selected?.book;
  if (!book) {
    return (
      <aside className="storybible">
        <div className="storybible-header"><h3>Story Bible</h3></div>
        <div className="storybible-empty">Select a book to view its Story Bible.</div>
      </aside>
    );
  }

  const bible = ensureBible(book);

  return (
    <aside className="storybible">
      <div className="storybible-header">
        <h3>Story Bible</h3>
        <span className="storybible-book-title">{book.title}</span>
      </div>
      <div className="storybible-scroll">
        {BIBLE_CATEGORIES.map((cat) => {
          const entries = bible[cat] || [];
          const meta = SECTION_META[cat];
          return (
            <Section
              key={cat}
              badge={meta.badge}
              title={`${meta.label} (${entries.length})`}
              showAdd
              onAdd={() => setAddingTo(cat)}
            >
              {addingTo === cat && (
                <div className="bible-entry-expanded">
                  <EntryForm
                    category={cat}
                    onSave={(fields) => {
                      dispatch({ type: 'ADD_BIBLE_ENTRY', payload: { category: cat, entry: fields } });
                      setAddingTo(null);
                    }}
                    onCancel={() => setAddingTo(null)}
                  />
                </div>
              )}
              {entries.map((entry) => (
                <Entry
                  key={entry.id}
                  entry={entry}
                  category={cat}
                  onUpdate={(fields) =>
                    dispatch({ type: 'UPDATE_BIBLE_ENTRY', payload: { category: cat, entryId: entry.id, fields } })
                  }
                  onDelete={() =>
                    dispatch({ type: 'DELETE_BIBLE_ENTRY', payload: { category: cat, entryId: entry.id } })
                  }
                />
              ))}
              {entries.length === 0 && addingTo !== cat && (
                <div className="bible-empty-cat">No entries yet.</div>
              )}
            </Section>
          );
        })}
      </div>
    </aside>
  );
}
