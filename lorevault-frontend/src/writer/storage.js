import { createDefaultWriterState } from './defaultData';

const STORAGE_KEY = 'lorevault.writer.v1';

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

export function saveWriterState(state) {
  const payload = {
    ...state,
    version: 1,
    updatedAt: Date.now()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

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

export async function readJsonFile(file) {
  const text = await file.text();
  return JSON.parse(text);
}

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
