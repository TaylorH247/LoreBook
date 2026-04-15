function id(prefix) {
  const uuid = window.crypto?.randomUUID?.();
  return uuid ? `${prefix}_${uuid}` : `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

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

export function getSelected(state) {
  const sel = state.selection;
  if (!sel) return { sel: null, book: null, arc: null, chapter: null, page: null };

  const book = state.books.find((b) => b.id === sel.bookId) ?? null;
  const arc = book?.arcs?.find((a) => a.id === sel.arcId) ?? null;
  const chapter = arc?.chapters?.find((c) => c.id === sel.chapterId) ?? null;
  const page = chapter?.pages?.find((p) => p.id === sel.pageId) ?? chapter?.pages?.[0] ?? null;

  return { sel, book, arc, chapter, page };
}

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

export function addBook(state, { title }) {
  const bookId = id('book');
  const arcId = id('arc');
  const chapterId = id('ch');
  const pageId = id('page');

  const book = {
    id: bookId,
    title: title || 'Untitled Book',
    blurb: '',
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

export function renameSelected(state, { level, title }) {
  const next = structuredClone(state);
  const { book, arc, chapter, page } = getSelected(next);

  if (level === 'book' && book) book.title = title;
  if (level === 'arc' && arc) arc.title = title;
  if (level === 'chapter' && chapter) chapter.title = title;
  if (level === 'page' && page) page.title = title;

  return next;
}

export function updateSelectedPageContent(state, content) {
  const next = structuredClone(state);
  const { page } = getSelected(next);
  if (!page) return state;
  page.content = content;
  page.updatedAt = Date.now();
  return next;
}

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

export function addPage(state) {
  const next = structuredClone(state);
  const { chapter } = getSelected(next);
  if (!chapter) return state;

  // One page per chapter in this workflow.
  const existing = chapter.pages?.[0];
  if (existing) {
    return setSelection(next, { pageId: existing.id });
  }

  const pageId = id('page');
  chapter.pages = [{ id: pageId, title: 'Draft', content: '', updatedAt: Date.now() }];
  return setSelection(next, { pageId });
}

export function deleteSelected(state, { level }) {
  const next = structuredClone(state);
  const { sel } = getSelected(next);
  if (!sel) return state;

  if (level === 'page') {
    const { chapter } = getSelected(next);
    if (!chapter) return state;

    const first = chapter.pages?.[0] ?? { id: id('page'), title: 'Draft', content: '', updatedAt: Date.now() };
    chapter.pages = [
      {
        ...first,
        title: 'Draft',
        content: '',
        updatedAt: Date.now()
      }
    ];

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
