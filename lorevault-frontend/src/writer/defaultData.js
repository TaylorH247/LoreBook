function id(prefix) {
  const uuid = window.crypto?.randomUUID?.();
  return uuid ? `${prefix}_${uuid}` : `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function createDefaultWriterState() {
  const page1Id = id('page');
  const chapter1Id = id('ch');
  const arc1Id = id('arc');
  const book1Id = id('book');

  return {
    version: 1,
    updatedAt: Date.now(),
    books: [
      {
        id: book1Id,
        title: 'Book One (Demo)',
        blurb: 'A short demo book for your expo. Rename or delete me anytime.',
        arcs: [
          {
            id: arc1Id,
            title: 'Arc I — The Spark',
            summary: 'Inciting incidents, promises, and first complications.',
            chapters: [
              {
                id: chapter1Id,
                title: 'Chapter 1 — Lantern Row',
                order: 1,
                pages: [
                  {
                    id: page1Id,
                    title: 'Draft',
                    content:
                      'Start writing this chapter here.\n\nWorkflow reminder:\n- 1 page per chapter\n- 3–5 chapters per arc\n- 3–5 arcs per book\n\nScene prompts:\n- What does the scene smell/sound like?\n- Who wants what?\n- What changes by the end?\n',
                    updatedAt: Date.now()
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    selection: {
      bookId: book1Id,
      arcId: arc1Id,
      chapterId: chapter1Id,
      pageId: page1Id
    }
  };
}
