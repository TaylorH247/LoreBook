import React, { useState, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { downloadJson, readJsonFile, ensureValidImport } from '../writer/storage';

/**
 * Sidebar -- the left panel showing the manuscript tree.
 *
 * Displays a hierarchical list: Books > Arcs > Chapters > Pages.
 * Each level supports:
 *   - Expand/collapse (tracked in local `expanded` state)
 *   - Inline rename (double-purpose via a pencil button)
 *   - Add child (+ button)
 *   - Delete (x button, with confirmation prompt on books)
 *
 * The sidebar also has:
 *   - An "+ Book" button at the top to create new manuscripts
 *   - Export/Import buttons at the bottom for JSON backup
 *
 * The tree state (which nodes are expanded) is local to this component.
 * Selection state lives in ProjectContext and is shared with the rest of the app.
 *
 * @returns {JSX.Element|null} Returns null when the sidebar is toggled closed.
 */
export default function Sidebar() {
  const { state, selected, dispatch, sidebarOpen } = useProject();

  /**
   * Tracks which tree nodes are expanded. Initialized with everything open
   * so the user sees the full tree on first load. Keys are entity IDs,
   * values are booleans.
   */
  const [expanded, setExpanded] = useState(() => {
    const map = {};
    state.books.forEach((b) => {
      map[b.id] = true;
      b.arcs?.forEach((a) => {
        map[a.id] = true;
        a.chapters?.forEach((c) => {
          map[c.id] = true;
        });
      });
    });
    return map;
  });

  /**
   * When non-null, an inline rename is in progress.
   * Shape: { id: string, level: 'book'|'arc'|'chapter'|'page' }
   */
  const [renaming, setRenaming] = useState(null);
  /** The current value of the rename text input. */
  const [renameValue, setRenameValue] = useState('');
  /** Hidden file input ref used to trigger the import file dialog. */
  const importRef = useRef(null);

  if (!sidebarOpen) return null;

  /** Toggles a tree node between expanded and collapsed. */
  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  /**
   * Starts an inline rename by selecting the target entity in the global state
   * and switching the tree item's label to a text input.
   *
   * @param {Event} e              - Click event (stopped to prevent toggle).
   * @param {string} id            - The entity's unique ID.
   * @param {string} level         - 'book', 'arc', 'chapter', or 'page'.
   * @param {string} currentTitle  - The current title to prefill in the input.
   * @param {Object} selectPayload - Partial selection to set before renaming.
   */
  const startRename = (e, id, level, currentTitle, selectPayload) => {
    e.stopPropagation();
    dispatch({ type: 'SELECT', payload: selectPayload });
    setRenaming({ id, level });
    setRenameValue(currentTitle);
  };

  /**
   * Saves the rename and clears the renaming state.
   * Only dispatches if the new title is not empty.
   */
  const commitRename = () => {
    if (renaming && renameValue.trim()) {
      dispatch({ type: 'RENAME', payload: { level: renaming.level, title: renameValue.trim() } });
    }
    setRenaming(null);
  };

  /** Keyboard handler for the rename input: Enter to save, Escape to cancel. */
  const handleRenameKey = (e) => {
    if (e.key === 'Enter') commitRename();
    if (e.key === 'Escape') setRenaming(null);
  };

  /**
   * Deletes an entity. First selects it (so the model knows which one to
   * delete), then dispatches the DELETE action.
   */
  const handleDelete = (e, level, selectPayload) => {
    e.stopPropagation();
    dispatch({ type: 'SELECT', payload: selectPayload });
    dispatch({ type: 'DELETE', payload: { level } });
  };

  /** Exports the full project state as a downloadable JSON file. */
  const handleExport = () => {
    downloadJson(`lorebook-${Date.now()}.json`, state);
  };

  /**
   * Handles the file input change event for importing. Reads the file,
   * validates it, and replaces the entire state.
   */
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await readJsonFile(file);
      const validated = ensureValidImport(raw);
      dispatch({ type: 'IMPORT', payload: validated });
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
    e.target.value = '';
  };

  const { sel } = selected;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Manuscripts</h3>
        <button
          className="sidebar-add-btn"
          onClick={() => dispatch({ type: 'ADD_BOOK', payload: {} })}
        >
          + Book
        </button>
      </div>

      <nav className="sidebar-tree">
        {state.books.map((book) => (
          <div key={book.id}>
            {/* ── Book ── */}
            <div
              className={`tree-item tree-book ${sel?.bookId === book.id ? 'active' : ''}`}
              onClick={() => {
                toggle(book.id);
                dispatch({ type: 'SELECT', payload: { bookId: book.id } });
              }}
            >
              <span className={`tree-icon ${expanded[book.id] ? 'expanded' : ''}`}>&#9654;</span>
              {renaming?.id === book.id ? (
                <input
                  className="rename-input"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={handleRenameKey}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="tree-label">{book.title}</span>
              )}
              <div className="tree-actions">
                <button
                  className="tree-action-btn"
                  onClick={(e) => startRename(e, book.id, 'book', book.title, { bookId: book.id })}
                  title="Rename"
                >
                  &#9998;
                </button>
                <button
                  className="tree-action-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch({ type: 'SELECT', payload: { bookId: book.id } });
                    dispatch({ type: 'ADD_ARC', payload: {} });
                  }}
                  title="Add Arc"
                >
                  +
                </button>
                <button
                  className="tree-action-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
                      handleDelete(e, 'book', { bookId: book.id });
                    }
                  }}
                  title="Delete Book"
                >
                  &#10005;
                </button>
              </div>
            </div>

            {/* ── Arcs ── */}
            {expanded[book.id] &&
              book.arcs?.map((arc) => (
                <div key={arc.id}>
                  <div
                    className={`tree-item tree-arc ${sel?.arcId === arc.id ? 'active' : ''}`}
                    onClick={() => {
                      toggle(arc.id);
                      dispatch({ type: 'SELECT', payload: { bookId: book.id, arcId: arc.id } });
                    }}
                  >
                    <span className={`tree-icon ${expanded[arc.id] ? 'expanded' : ''}`}>&#9654;</span>
                    {renaming?.id === arc.id ? (
                      <input
                        className="rename-input"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={commitRename}
                        onKeyDown={handleRenameKey}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="tree-label">{arc.title}</span>
                    )}
                    <div className="tree-actions">
                      <button
                        className="tree-action-btn"
                        onClick={(e) =>
                          startRename(e, arc.id, 'arc', arc.title, {
                            bookId: book.id,
                            arcId: arc.id,
                          })
                        }
                        title="Rename"
                      >
                        &#9998;
                      </button>
                      <button
                        className="tree-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch({
                            type: 'SELECT',
                            payload: { bookId: book.id, arcId: arc.id },
                          });
                          dispatch({ type: 'ADD_CHAPTER', payload: {} });
                        }}
                        title="Add Chapter"
                      >
                        +
                      </button>
                      <button
                        className="tree-action-btn"
                        onClick={(e) =>
                          handleDelete(e, 'arc', { bookId: book.id, arcId: arc.id })
                        }
                        title="Delete Arc"
                      >
                        &#10005;
                      </button>
                    </div>
                  </div>

                  {/* ── Chapters (sorted by order) ── */}
                  {expanded[arc.id] &&
                    arc.chapters?.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((ch) => (
                      <div key={ch.id}>
                        <div
                          className={`tree-item tree-chapter ${sel?.chapterId === ch.id ? 'active' : ''}`}
                          onClick={() => {
                            toggle(ch.id);
                            dispatch({
                              type: 'SELECT',
                              payload: {
                                bookId: book.id,
                                arcId: arc.id,
                                chapterId: ch.id,
                                pageId: ch.pages?.[0]?.id,
                              },
                            });
                          }}
                        >
                          <span
                            className={`tree-icon ${expanded[ch.id] ? 'expanded' : ''}`}
                            style={{ visibility: ch.pages?.length > 1 ? 'visible' : 'hidden' }}
                          >
                            &#9654;
                          </span>
                          {renaming?.id === ch.id ? (
                            <input
                              className="rename-input"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onBlur={commitRename}
                              onKeyDown={handleRenameKey}
                              autoFocus
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <span className="tree-label">{ch.title}</span>
                          )}
                          <div className="tree-actions">
                            <button
                              className="tree-action-btn"
                              onClick={(e) =>
                                startRename(e, ch.id, 'chapter', ch.title, {
                                  bookId: book.id,
                                  arcId: arc.id,
                                  chapterId: ch.id,
                                })
                              }
                              title="Rename"
                            >
                              &#9998;
                            </button>
                            <button
                              className="tree-action-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                dispatch({
                                  type: 'SELECT',
                                  payload: {
                                    bookId: book.id,
                                    arcId: arc.id,
                                    chapterId: ch.id,
                                  },
                                });
                                dispatch({ type: 'ADD_PAGE' });
                              }}
                              title="Add Page"
                            >
                              +
                            </button>
                            <button
                              className="tree-action-btn"
                              onClick={(e) =>
                                handleDelete(e, 'chapter', {
                                  bookId: book.id,
                                  arcId: arc.id,
                                  chapterId: ch.id,
                                })
                              }
                              title="Delete Chapter"
                            >
                              &#10005;
                            </button>
                          </div>
                        </div>

                        {/* ── Pages (only shown if > 1) ── */}
                        {expanded[ch.id] &&
                          ch.pages?.length > 1 &&
                          ch.pages.map((pg, i) => (
                            <div
                              key={pg.id}
                              className={`tree-item tree-page ${sel?.pageId === pg.id ? 'active' : ''}`}
                              onClick={() =>
                                dispatch({
                                  type: 'SELECT',
                                  payload: {
                                    bookId: book.id,
                                    arcId: arc.id,
                                    chapterId: ch.id,
                                    pageId: pg.id,
                                  },
                                })
                              }
                            >
                              <span className="tree-icon" />
                              <span className="tree-label">
                                {pg.title || `Page ${i + 1}`}
                              </span>
                              <div className="tree-actions">
                                <button
                                  className="tree-action-btn"
                                  onClick={(e) =>
                                    handleDelete(e, 'page', {
                                      bookId: book.id,
                                      arcId: arc.id,
                                      chapterId: ch.id,
                                      pageId: pg.id,
                                    })
                                  }
                                  title="Delete Page"
                                >
                                  &#10005;
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    ))}
                </div>
              ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-footer-btn" onClick={handleExport} title="Export project as JSON">
          Export
        </button>
        <button
          className="sidebar-footer-btn"
          onClick={() => importRef.current?.click()}
          title="Import project from JSON"
        >
          Import
        </button>
        <input
          ref={importRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
      </div>
    </aside>
  );
}
