import { createDefaultWriterState } from './defaultData';

/** The localStorage key under which the entire writer state is persisted. */
const STORAGE_KEY = 'lorevault.writer.v1';

/**
 * Loads the writer state from localStorage.
 *
 * Performs several safety checks on the stored data:
 *   1. Is there anything stored at all?
 *   2. Does it parse as valid JSON?
 *   3. Is version === 1? (Future-proofing for schema migrations.)
 *   4. Does it have a books array and a selection object?
 *
 * If any check fails, returns a fresh default state instead of crashing.
 *
 * @returns {Object} The writer state object.
 */
export function loadWriterState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultWriterState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createDefaultWriterState();
    if (parsed.version !== 1) return createDefaultWriterState();
    if (!Array.isArray(parsed.books)) return createDefaultWriterState();
    if (!parsed.selection) return createDefaultWriterState();
    return parsed;
  } catch {
    return createDefaultWriterState();
  }
}

/**
 * Persists the writer state to localStorage.
 * Stamps the payload with version: 1 and the current timestamp before saving.
 * Called by the ProjectContext auto-save timer (every 400ms after a change).
 *
 * @param {Object} state - The writer state to save.
 */
export function saveWriterState(state) {
  const payload = {
    ...state,
    version: 1,
    updatedAt: Date.now()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/**
 * Triggers a browser download of the given data serialized as pretty-printed JSON.
 * Creates a temporary <a> element, clicks it, then cleans up.
 *
 * @param {string} filename - The suggested file name (e.g. 'lorebook-1713276000000.json').
 * @param {Object} data     - Any JSON-serializable object.
 */
export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Reads a File object (from an <input type="file">) and parses it as JSON.
 *
 * @param {File} file - A browser File reference.
 * @returns {Promise<Object>} The parsed JSON content.
 * @throws {SyntaxError} If the file isn't valid JSON.
 */
export async function readJsonFile(file) {
  const text = await file.text();
  return JSON.parse(text);
}

/**
 * Validates an imported JSON object to make sure it has the required shape.
 * Normalizes missing fields so the rest of the app can trust the structure.
 *
 * @param {*} maybeState - The raw parsed JSON from an import file.
 * @returns {Object} A normalized writer state object.
 * @throws {Error} If the input isn't an object or is missing books[].
 */
export function ensureValidImport(maybeState) {
  if (!maybeState || typeof maybeState !== 'object') {
    throw new Error('Invalid JSON: expected an object');
  }
  if (!Array.isArray(maybeState.books)) {
    throw new Error('Invalid JSON: missing books[]');
  }
  return {
    version: 1,
    updatedAt: Date.now(),
    books: maybeState.books,
    selection: maybeState.selection ?? null
  };
}
