/**
 * Generates a unique identifier string with a given prefix.
 * Uses the browser's crypto.randomUUID() when available. Falls back to a
 * timestamp + random hex string when crypto is not supported (e.g. older
 * browsers or test environments).
 *
 * @param {string} prefix - A short label like 'book', 'arc', 'ch', or 'page'
 *                          prepended to the UUID for human readability.
 * @returns {string} A unique ID in the format "prefix_uuid".
 */
function id(prefix) {
  const uuid = window.crypto?.randomUUID?.();
  return uuid ? `${prefix}_${uuid}` : `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

/**
 * Walks the state tree and returns the IDs of the very first book, arc,
 * chapter, and page. Used as a fallback when no selection exists yet
 * (e.g. on first load) so the UI always has something highlighted.
 *
 * @param {Object} state - The full writer state object.
 * @returns {Object} An object with bookId, arcId, chapterId, pageId (any may be null).
 */
export function pickFirstSelection(state) {
  const book = state.books[0];
  const arc = book?.arcs?.[0];
  const chapter = arc?.chapters?.[0];
  const page = chapter?.pages?.[0];

  return {
    bookId: book?.id ?? null,
    arcId: arc?.id ?? null,
    chapterId: chapter?.id ?? null,
    pageId: page?.id ?? null
  };
}

/**
 * Resolves the current selection into actual book/arc/chapter/page objects
 * by looking up each ID in the state tree. If the selected page can't be
 * found, it falls back to the first page of the selected chapter.
 *
 * This is the primary read path -- every component that needs to know
 * "what is the user looking at right now" calls this.
 *
 * @param {Object} state - The full writer state object.
 * @returns {Object} { sel, book, arc, chapter, page } where each is the
 *                   resolved object or null if not found.
 */
export function getSelected(state) {
  const sel = state.selection;
  if (!sel) return { sel: null, book: null, arc: null, chapter: null, page: null };

  const book = state.books.find((b) => b.id === sel.bookId) ?? null;
  const arc = book?.arcs?.find((a) => a.id === sel.arcId) ?? null;
  const chapter = arc?.chapters?.find((c) => c.id === sel.chapterId) ?? null;
  const page = chapter?.pages?.find((p) => p.id === sel.pageId) ?? chapter?.pages?.[0] ?? null;

  return { sel, book, arc, chapter, page };
}

/**
 * Merges a partial selection into the state. The merge order is:
 *   1. pickFirstSelection (safe defaults)
 *   2. existing state.selection (preserve what was already selected)
 *   3. partialSel (override with the new value)
 *
 * This layered merge means you can call setSelection with just
 * { chapterId: 'ch_123' } and the bookId/arcId/pageId fields stay intact.
 *
 * @param {Object} state      - The full writer state object.
 * @param {Object} partialSel - An object with one or more of bookId, arcId,
 *                               chapterId, pageId to update.
 * @returns {Object} A new state with the updated selection.
 */
export function setSelection(state, partialSel) {
  return {
    ...state,
    selection: {
      ...pickFirstSelection(state),
      ...(state.selection ?? {}),
      ...partialSel
    }
  };
}

/**
 * Creates a brand new book and prepends it to the books array.
 * Every new book is scaffolded with one arc, one chapter, and one empty page
 * so the user can immediately start writing.
 *
 * After creation the selection is moved to the new book's first page.
 *
 * @param {Object} state           - The full writer state object.
 * @param {Object} options
 * @param {string} [options.title]  - Book title. Defaults to 'Untitled Book'.
 * @returns {Object} New state with the book added and selection updated.
 */
export function addBook(state, { title }) {
  const bookId = id('book');
  const arcId = id('arc');
  const chapterId = id('ch');
  const pageId = id('page');

  const book = {
    id: bookId,
    title: title || 'Untitled Book',
    blurb: '',
    bible: emptyBible(),
    arcs: [
      {
        id: arcId,
        title: 'Arc I',
        summary: '',
        chapters: [
          {
            id: chapterId,
            title: 'Chapter 1',
            order: 1,
            pages: [{ id: pageId, title: 'Draft', content: '', updatedAt: Date.now() }]
          }
        ]
      }
    ]
  };

  const next = {
    ...state,
    books: [book, ...state.books]
  };

  return setSelection(next, { bookId, arcId, chapterId, pageId });
}

/**
 * Renames whichever entity is currently selected at the given level.
 * Uses structuredClone to avoid mutating the previous state (important
 * for React to detect changes correctly).
 *
 * @param {Object} state           - The full writer state object.
 * @param {Object} options
 * @param {string} options.level   - One of 'book', 'arc', 'chapter', 'page'.
 * @param {string} options.title   - The new title string.
 * @returns {Object} New state with the renamed entity.
 */
export function renameSelected(state, { level, title }) {
  const next = structuredClone(state);
  const { book, arc, chapter, page } = getSelected(next);

  if (level === 'book' && book) book.title = title;
  if (level === 'arc' && arc) arc.title = title;
  if (level === 'chapter' && chapter) chapter.title = title;
  if (level === 'page' && page) page.title = title;

  return next;
}

/**
 * Replaces the content (HTML string) of the currently selected page
 * and stamps it with the current timestamp. This is called on every
 * keystroke from the editor (debounced by the context provider).
 *
 * @param {Object} state   - The full writer state object.
 * @param {string} content - The new HTML content for the selected page.
 * @returns {Object} New state with the updated page content.
 */
export function updateSelectedPageContent(state, content) {
  const next = structuredClone(state);
  const { page } = getSelected(next);
  if (!page) return state;
  page.content = content;
  page.updatedAt = Date.now();
  return next;
}

/**
 * Adds a new arc to the currently selected book. Each arc starts with one
 * chapter and one blank page. The new arc is prepended (unshift) so it
 * appears at the top of the sidebar list.
 *
 * @param {Object} state           - The full writer state object.
 * @param {Object} options
 * @param {string} [options.title]  - Arc title. Auto-generates 'Arc N' if empty.
 * @returns {Object} New state with the arc added.
 */
export function addArc(state, { title }) {
  const next = structuredClone(state);
  const { book } = getSelected(next);
  if (!book) return state;

  const arcId = id('arc');
  const chapterId = id('ch');
  const pageId = id('page');

  book.arcs.unshift({
    id: arcId,
    title: title || `Arc ${book.arcs.length + 1}`,
    summary: '',
    chapters: [
      {
        id: chapterId,
        title: 'Chapter 1',
        order: 1,
        pages: [{ id: pageId, title: 'Draft', content: '', updatedAt: Date.now() }]
      }
    ]
  });

  return setSelection(next, { arcId, chapterId, pageId });
}

/**
 * Adds a new chapter to the currently selected arc. The chapter's order
 * number is computed as max(existing orders) + 1. It is prepended to the
 * chapters array.
 *
 * @param {Object} state           - The full writer state object.
 * @param {Object} options
 * @param {string} [options.title]  - Chapter title. Auto-generates 'Chapter N'.
 * @returns {Object} New state with the chapter added.
 */
export function addChapter(state, { title }) {
  const next = structuredClone(state);
  const { arc } = getSelected(next);
  if (!arc) return state;

  const chapterId = id('ch');
  const pageId = id('page');
  const order = (arc.chapters?.reduce((m, c) => Math.max(m, c.order ?? 0), 0) ?? 0) + 1;

  arc.chapters.unshift({
    id: chapterId,
    title: title || `Chapter ${order}`,
    order,
    pages: [{ id: pageId, title: 'Draft', content: '', updatedAt: Date.now() }]
  });

  return setSelection(next, { chapterId, pageId });
}

/**
 * Appends a new blank page to the currently selected chapter.
 * Unlike the other add functions, pages are appended (push) rather than
 * prepended, because reading order matters within a chapter.
 *
 * @param {Object} state           - The full writer state object.
 * @param {Object} [options]
 * @param {string} [options.title]  - Page title. Auto-generates 'Page N'.
 * @returns {Object} New state with the page added.
 */
export function addPage(state, { title } = {}) {
  const next = structuredClone(state);
  const { chapter } = getSelected(next);
  if (!chapter) return state;

  const pageId = id('page');
  const pageNum = (chapter.pages?.length ?? 0) + 1;
  if (!chapter.pages) chapter.pages = [];
  chapter.pages.push({
    id: pageId,
    title: title || `Page ${pageNum}`,
    content: '',
    updatedAt: Date.now()
  });

  return setSelection(next, { pageId });
}

/**
 * Deletes the currently selected entity at the specified level.
 *
 * Deletion rules:
 * - page: If multiple pages exist, removes the page and selects the nearest
 *         sibling. If it's the last page, the content is cleared instead.
 * - chapter: Removes the chapter. If it was the last one, a fresh Chapter 1
 *            is created in its place.
 * - arc: Removes the arc. If it was the last one, a fresh Arc I is created.
 * - book: Removes the book. If no books remain, selection becomes null.
 *
 * These "last item" guards ensure the user always has a place to write.
 *
 * @param {Object} state          - The full writer state object.
 * @param {Object} options
 * @param {string} options.level  - One of 'page', 'chapter', 'arc', 'book'.
 * @returns {Object} New state with the entity removed.
 */
export function deleteSelected(state, { level }) {
  const next = structuredClone(state);
  const { sel } = getSelected(next);
  if (!sel) return state;

  if (level === 'page') {
    const { chapter } = getSelected(next);
    if (!chapter) return state;

    if (chapter.pages && chapter.pages.length > 1) {
      const idx = chapter.pages.findIndex((p) => p.id === sel.pageId);
      chapter.pages = chapter.pages.filter((p) => p.id !== sel.pageId);
      const nextPage = chapter.pages[Math.min(idx, chapter.pages.length - 1)];
      return setSelection(next, { pageId: nextPage.id });
    }

    // Last page — clear content instead of deleting
    const pg = chapter.pages?.[0] ?? { id: id('page'), title: 'Page 1', content: '', updatedAt: Date.now() };
    chapter.pages = [{ ...pg, title: 'Page 1', content: '', updatedAt: Date.now() }];
    return setSelection(next, { pageId: chapter.pages[0].id });
  }

  if (level === 'chapter') {
    const { arc } = getSelected(next);
    if (!arc) return state;
    arc.chapters = arc.chapters.filter((c) => c.id !== sel.chapterId);
    if (arc.chapters.length === 0) {
      arc.chapters.push({
        id: id('ch'),
        title: 'Chapter 1',
        order: 1,
        pages: [{ id: id('page'), title: 'Draft', content: '', updatedAt: Date.now() }]
      });
    }
    const first = arc.chapters[0];
    return setSelection(next, { chapterId: first.id, pageId: first.pages[0].id });
  }

  if (level === 'arc') {
    const { book } = getSelected(next);
    if (!book) return state;
    book.arcs = book.arcs.filter((a) => a.id !== sel.arcId);
    if (book.arcs.length === 0) {
      book.arcs.push({
        id: id('arc'),
        title: 'Arc I',
        summary: '',
        chapters: [
          {
            id: id('ch'),
            title: 'Chapter 1',
            order: 1,
            pages: [{ id: id('page'), title: 'Draft', content: '', updatedAt: Date.now() }]
          }
        ]
      });
    }
    const firstArc = book.arcs[0];
    const firstChapter = firstArc.chapters[0];
    return setSelection(next, {
      arcId: firstArc.id,
      chapterId: firstChapter.id,
      pageId: firstChapter.pages[0].id
    });
  }

  if (level === 'book') {
    next.books = next.books.filter((b) => b.id !== sel.bookId);
    if (next.books.length === 0) {
      return {
        ...state,
        books: [],
        selection: null
      };
    }
    const firstBook = next.books[0];
    const firstArc = firstBook.arcs?.[0];
    const firstChapter = firstArc?.chapters?.[0];
    const firstPage = firstChapter?.pages?.[0];
    return {
      ...next,
      selection: {
        bookId: firstBook.id,
        arcId: firstArc?.id ?? null,
        chapterId: firstChapter?.id ?? null,
        pageId: firstPage?.id ?? null
      }
    };
  }

  return state;
}

// ─── Story Bible (per-book) ──────────────────────────────────────────────

/**
 * All supported bible categories. Each book has a `bible` object
 * whose keys match these strings. The values are arrays of entry objects.
 */
export const BIBLE_CATEGORIES = [
  'characters',
  'city',
  'neighborhoods',
  'storylines',
  'timeline',
  'factions',
  'artifacts',
  'glossary',
  'tensions',
];

/**
 * Returns an empty bible object with every category initialized to [].
 * Used when creating a new book so the Story Bible panel has something
 * to render immediately.
 *
 * @returns {Object} { characters: [], city: [], ... }
 */
export function emptyBible() {
  const bible = {};
  BIBLE_CATEGORIES.forEach((cat) => { bible[cat] = []; });
  return bible;
}

/**
 * Ensures a book has a `bible` property. If missing, adds an empty one.
 * Called defensively when reading so older saved data still works.
 *
 * @param {Object} book - A book object from state.books[].
 * @returns {Object} The bible object (possibly freshly created).
 */
export function ensureBible(book) {
  if (!book.bible) book.bible = emptyBible();
  BIBLE_CATEGORIES.forEach((cat) => {
    if (!Array.isArray(book.bible[cat])) book.bible[cat] = [];
  });
  return book.bible;
}

/**
 * Adds a new entry to a bible category on the currently selected book.
 *
 * Each entry gets a unique ID prefixed with "bib" and is prepended to the
 * category array so it appears at the top of the list.
 *
 * @param {Object} state             - The full writer state.
 * @param {Object} options
 * @param {string} options.category  - One of BIBLE_CATEGORIES (e.g. 'characters').
 * @param {Object} options.entry     - The entry data (name, summary, etc.).
 * @returns {Object} New state with the entry added.
 */
export function addBibleEntry(state, { category, entry }) {
  const next = structuredClone(state);
  const { book } = getSelected(next);
  if (!book) return state;
  ensureBible(book);
  const newEntry = { id: id('bib'), ...entry };
  book.bible[category].unshift(newEntry);
  return next;
}

/**
 * Updates an existing bible entry by its ID within a category.
 * Merges the provided fields into the existing entry object.
 *
 * @param {Object} state             - The full writer state.
 * @param {Object} options
 * @param {string} options.category  - The bible category.
 * @param {string} options.entryId   - The ID of the entry to update.
 * @param {Object} options.fields    - Key/value pairs to merge into the entry.
 * @returns {Object} New state with the entry updated.
 */
export function updateBibleEntry(state, { category, entryId, fields }) {
  const next = structuredClone(state);
  const { book } = getSelected(next);
  if (!book) return state;
  ensureBible(book);
  const arr = book.bible[category];
  const idx = arr.findIndex((e) => e.id === entryId);
  if (idx === -1) return state;
  arr[idx] = { ...arr[idx], ...fields };
  return next;
}

/**
 * Removes a bible entry by ID from a category on the selected book.
 *
 * @param {Object} state             - The full writer state.
 * @param {Object} options
 * @param {string} options.category  - The bible category.
 * @param {string} options.entryId   - The ID of the entry to remove.
 * @returns {Object} New state with the entry removed.
 */
export function deleteBibleEntry(state, { category, entryId }) {
  const next = structuredClone(state);
  const { book } = getSelected(next);
  if (!book) return state;
  ensureBible(book);
  book.bible[category] = book.bible[category].filter((e) => e.id !== entryId);
  return next;
}
