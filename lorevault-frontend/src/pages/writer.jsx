import { useEffect, useMemo, useRef, useState } from 'react';
import Card, { Pill } from '../components/card';
import EmptyState from '../components/ui/EmptyState';
import SearchInput from '../components/ui/SearchInput';

import {
  addArc,
  addBook,
  addChapter,
  deleteSelected,
  getSelected,
  pickFirstSelection,
  renameSelected,
  setSelection,
  updateSelectedPageContent
} from '../writer/model';
import {
  downloadJson,
  ensureValidImport,
  loadWriterState,
  readJsonFile,
  saveWriterState
} from '../writer/storage';

import { loadWriterStateFromServer, saveWriterStateToServer } from '../writer/api';
import { characters } from '../data/characters';

function wordCount(text) {
  const t = String(text || '').trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isMentioned(text, phrase) {
  const t = String(text || '');
  const p = String(phrase || '').trim();
  if (!t || !p) return false;
  const re = new RegExp(`(^|\\W)${escapeRegExp(p)}(\\W|$)`, 'i');
  return re.test(t);
}

export default function Writer() {
  const [state, setState] = useState(() => loadWriterState());
  const [sceneQuery, setSceneQuery] = useState('');
  const [lastLocalSavedAt, setLastLocalSavedAt] = useState(null);
  const fileInputRef = useRef(null);

  const selected = useMemo(() => getSelected(state), [state]);

  // Auto-select if selection got cleared or invalid.
  useEffect(() => {
    if (state.selection) return;
    if (!state.books.length) return;
    setState((s) => ({ ...s, selection: pickFirstSelection(s) }));
  }, [state.selection, state.books.length]);

  // Autosave (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      saveWriterState(state);
      setLastLocalSavedAt(Date.now());
    }, 350);
    return () => clearTimeout(t);
  }, [state]);

  const onNewBook = () => {
    const title = window.prompt('Book title?', 'Untitled Book');
    if (title === null) return;
    setState((s) => addBook(s, { title }));
  };

  const onNewArc = () => {
    const title = window.prompt('Arc title?', 'Arc I');
    if (title === null) return;
    setState((s) => addArc(s, { title }));
  };

  const onNewChapter = () => {
    const title = window.prompt('Chapter title?', 'Chapter 1');
    if (title === null) return;
    setState((s) => addChapter(s, { title }));
  };

  const onClearDraft = () => {
    if (!selected.page) return;
    const ok = window.confirm('Clear this chapter draft?');
    if (!ok) return;
    setState((s) => updateSelectedPageContent(s, ''));
  };

  const onRename = (level) => {
    const current =
      level === 'book'
        ? selected.book?.title
        : level === 'arc'
          ? selected.arc?.title
          : level === 'chapter'
            ? selected.chapter?.title
            : selected.page?.title;

    const title = window.prompt(`Rename ${level}:`, current || '');
    if (title === null) return;
    setState((s) => renameSelected(s, { level, title }));
  };

  const onDelete = (level) => {
    const ok = window.confirm(`Delete this ${level}?`);
    if (!ok) return;
    setState((s) => deleteSelected(s, { level }));
  };

  const onExport = () => {
    downloadJson(`lorevault-writer-${new Date().toISOString().slice(0, 10)}.json`, state);
  };

  const onCloudLoad = async () => {
    try {
      const loaded = await loadWriterStateFromServer({ userId: 'demo' });
      setState(loaded);
    } catch (err) {
      window.alert(err?.message || 'Cloud load failed');
    }
  };

  const onCloudSave = async () => {
    try {
      await saveWriterStateToServer(state, { userId: 'demo' });
      window.alert('Saved to server');
    } catch (err) {
      window.alert(err?.message || 'Cloud save failed');
    }
  };

  const onImportPick = () => fileInputRef.current?.click();

  const onImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await readJsonFile(file);
      const imported = ensureValidImport(parsed);
      setState((s) => {
        const next = {
          ...s,
          books: imported.books,
          selection: imported.selection || null
        };
        return next;
      });
    } catch (err) {
      window.alert(err?.message || 'Import failed');
    } finally {
      e.target.value = '';
    }
  };

  const onSelect = (partial) => {
    setState((s) => setSelection(s, partial));
  };

  const onPickBook = (bookId) => {
    const b = state.books.find((x) => x.id === bookId);
    const firstArc = b?.arcs?.[0] ?? null;
    const firstChapter = firstArc?.chapters?.[0] ?? null;
    const firstPage = firstChapter?.pages?.[0] ?? null;
    onSelect({
      bookId,
      arcId: firstArc?.id ?? null,
      chapterId: firstChapter?.id ?? null,
      pageId: firstPage?.id ?? null
    });
  };

  const onPickArc = (arcId) => {
    const a = selected.book?.arcs?.find((x) => x.id === arcId);
    const firstChapter = a?.chapters?.[0] ?? null;
    const firstPage = firstChapter?.pages?.[0] ?? null;
    onSelect({
      bookId: selected.book?.id ?? null,
      arcId,
      chapterId: firstChapter?.id ?? null,
      pageId: firstPage?.id ?? null
    });
  };

  const onPickChapter = (chapterId) => {
    const c = selected.arc?.chapters?.find((x) => x.id === chapterId);
    const firstPage = c?.pages?.[0] ?? null;
    onSelect({
      bookId: selected.book?.id ?? null,
      arcId: selected.arc?.id ?? null,
      chapterId,
      pageId: firstPage?.id ?? null
    });
  };

  const content = selected.page?.content ?? '';
  const wc = wordCount(content);

  const arcOptions = selected.book?.arcs || [];
  const chapterOptions = selected.arc?.chapters || [];

  const visibleChapters = useMemo(() => {
    if (!sceneQuery.trim()) return chapterOptions;
    const q = sceneQuery.toLowerCase();
    return chapterOptions.filter((c) => {
      const draft = c.pages?.[0]?.content ?? '';
      return `${c.title} ${draft}`.toLowerCase().includes(q);
    });
  }, [chapterOptions, sceneQuery]);

  const relatedCharacters = useMemo(() => {
    if (!content.trim()) return [];
    return characters.filter((ch) => isMentioned(content, ch.name)).slice(0, 6);
  }, [content]);

  const saveText = lastLocalSavedAt
    ? `Saved ${new Date(lastLocalSavedAt).toLocaleTimeString()}`
    : 'Autosave enabled';

  return (
    <div className="writerWorkspace">
      <header className="pageHeader">
        <h1 className="pageTitle">Writer</h1>
        <p className="pageSubtitle">
          3–5 chapters per arc, 3–5 arcs per book. One draft per chapter. (This page is styled as a 3‑pane “scene list + editor + related info” layout.)
        </p>
      </header>

      <div className="writerToolbar">
        <div className="writerToolbarLeft">
          <div className="writerBreadcrumb">
            {selected.book?.title || 'No book'}
            <span className="writerCrumbSep">/</span>
            {selected.arc?.title || 'No arc'}
          </div>
          <div className="writerDocTitle">{selected.chapter?.title || 'Select a chapter'}</div>
        </div>

        <div className="writerToolbarCenter">
          <span className="writerDot" aria-hidden="true" />
          <span className="muted">{saveText}</span>
          <Pill>{wc} words</Pill>
        </div>

        <div className="writerToolbarRight">
          <button className="btn writerBtnSm" onClick={onNewBook}>
            + Book
          </button>
          <button className="btn writerBtnSm" onClick={onNewArc} disabled={!selected.book}>
            + Arc
          </button>
          <button className="btn writerBtnSm" onClick={onNewChapter} disabled={!selected.arc}>
            + Scene
          </button>

          <div className="writerToolbarDivider" />

          <button className="btn writerBtnSm" onClick={onCloudLoad}>
            Cloud Load
          </button>
          <button className="btn writerBtnSm" onClick={onCloudSave}>
            Cloud Save
          </button>
          <button className="btn writerBtnSm" onClick={onExport}>
            Export
          </button>
          <button className="btn writerBtnSm" onClick={onImportPick}>
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={onImportFile}
          />
        </div>
      </div>

      <div className="writerPanes">
        <aside className="writerPane writerPaneLeft">
          <div className="writerPaneHeader">
            <div className="writerPaneTitle">Scene List</div>
            <div className="row" style={{ gap: 8 }}>
              <span className="pill">1 page/chapter</span>
            </div>
          </div>

          <div className="writerPaneBody">
            <div className="writerSelectGrid">
              <div className="writerSelectLabel">Book</div>
              <select
                className="input writerSelect"
                value={selected.book?.id ?? ''}
                onChange={(e) => onPickBook(e.target.value)}
                disabled={!state.books.length}
              >
                {!state.books.length ? <option value="">No books</option> : null}
                {state.books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>

              <div className="writerSelectLabel">Arc</div>
              <select
                className="input writerSelect"
                value={selected.arc?.id ?? ''}
                onChange={(e) => onPickArc(e.target.value)}
                disabled={!selected.book || !arcOptions.length}
              >
                {!selected.book ? <option value="">Select a book</option> : null}
                {selected.book && !arcOptions.length ? <option value="">No arcs</option> : null}
                {arcOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ height: 10 }} />
            <SearchInput value={sceneQuery} onChange={setSceneQuery} placeholder="Filter scenes…" />
            <div style={{ height: 12 }} />

            {selected.arc ? (
              visibleChapters.length ? (
                <div className="writerSceneList" role="list">
                  {visibleChapters.map((c, idx) => (
                    <div
                      key={c.id}
                      role="listitem"
                      className={
                        'writerSceneItem' +
                        (selected.chapter?.id === c.id ? ' writerSceneItemActive' : '')
                      }
                      onClick={() => onPickChapter(c.id)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onPickChapter(c.id);
                      }}
                    >
                      <div className="writerSceneIndex">{idx + 1}</div>
                      <div className="writerSceneMain">
                        <div className="writerSceneTitle">{c.title}</div>
                        <div className="writerSceneMeta">
                          {wordCount(c.pages?.[0]?.content ?? '')} words
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState subtitle="No scenes match your filter." />
              )
            ) : (
              <EmptyState title="Pick an arc" subtitle="Choose a book + arc to see its scene list." />
            )}

            <div style={{ height: 14 }} />

            <Card title="Structure" subtitle="Rename or delete containers." >
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn writerBtnSm" onClick={() => onRename('chapter')} disabled={!selected.chapter}>
                  Rename Chapter
                </button>
                <button className="btn writerBtnSm" onClick={() => onDelete('chapter')} disabled={!selected.chapter}>
                  Delete Chapter
                </button>
                <button className="btn writerBtnSm" onClick={() => onRename('arc')} disabled={!selected.arc}>
                  Rename Arc
                </button>
                <button className="btn writerBtnSm" onClick={() => onDelete('arc')} disabled={!selected.arc}>
                  Delete Arc
                </button>
                <button className="btn writerBtnSm" onClick={() => onRename('book')} disabled={!selected.book}>
                  Rename Book
                </button>
                <button className="btn writerBtnSm" onClick={() => onDelete('book')} disabled={!selected.book}>
                  Delete Book
                </button>
              </div>
            </Card>
          </div>
        </aside>

        <main className="writerPane writerPaneCenter">
          <div className="writerPaneHeader">
            <div className="writerPaneTitle">Draft</div>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn writerBtnSm" onClick={() => onRename('chapter')} disabled={!selected.chapter}>
                Rename
              </button>
              <button className="btn writerBtnSm" onClick={onClearDraft} disabled={!selected.page}>
                Clear
              </button>
            </div>
          </div>

          <div className="writerPaneBody writerCenterBody">
            {selected.page ? (
              <div className="writerEditorCanvas">
                <textarea
                  className="writerEditorTextarea"
                  value={content}
                  onChange={(e) => setState((s) => updateSelectedPageContent(s, e.target.value))}
                  placeholder="Write your draft…"
                />
              </div>
            ) : (
              <EmptyState title="No chapter selected" subtitle="Create a book → arc → chapter, then pick a scene." />
            )}
          </div>
        </main>

        <aside className="writerPane writerPaneRight">
          <div className="writerPaneHeader">
            <div className="writerPaneTitle">Related Info</div>
            <div className="muted" style={{ fontSize: 12 }}>
              Auto
            </div>
          </div>

          <div className="writerPaneBody">
            <div className="muted" style={{ marginBottom: 12 }}>
              Tip: mention a character by name (ex: “Mara Vel”) and they’ll appear here.
            </div>

            {relatedCharacters.length ? (
              <div className="writerRelatedList">
                {relatedCharacters.map((ch) => (
                  <div key={ch.id} className="writerRelatedCard">
                    <div className="writerRelatedName">{ch.name}</div>
                    {ch.role ? <div className="writerRelatedRole">{ch.role}</div> : null}
                    {ch.bio ? <div className="writerRelatedBio">{ch.bio}</div> : null}
                    <div className="writerRelatedPills">
                      {(ch.affiliation || []).slice(0, 2).map((a) => (
                        <span key={a} className="pill">
                          {a}
                        </span>
                      ))}
                      {(ch.tags || []).slice(0, 2).map((t) => (
                        <span key={t} className="pill">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Nothing linked yet" subtitle="Start writing and the sidebar will populate." />
            )}

            <div style={{ height: 14 }} />

            <Card title="Expo-safe backup" subtitle="This Writer saves to localStorage; export a JSON backup before the expo." >
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn writerBtnSm" onClick={onExport}>
                  Export
                </button>
                <button className="btn writerBtnSm" onClick={onImportPick}>
                  Import
                </button>
              </div>
            </Card>
          </div>
        </aside>
      </div>

      <div style={{ height: 14 }} />

      <div className="muted">
        Tip: if you want this to feel even closer to your screenshot, tell me whether you want a light theme (white UI) or to keep the current dark theme with a white “page” editor.
      </div>
    </div>
  );
}
