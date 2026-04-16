import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useProject } from '../context/ProjectContext';
import FormatBar from './FormatBar';

/**
 * Counts the number of words in an HTML string.
 * Strips all HTML tags and &nbsp; entities, then splits on whitespace.
 *
 * @param {string} html - The HTML content string.
 * @returns {number} The word count.
 */
function countWords(html) {
  if (!html) return 0;
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * EditorContent -- the actual contentEditable div where the user types.
 *
 * Mounted with a `key={page.id}` prop from the parent, which means React
 * destroys and recreates this component every time the user switches pages.
 * That's intentional: it guarantees the DOM content resets to the new page's
 * HTML without stale text from the previous page bleeding through.
 *
 * On mount, it sets the div's innerHTML to the initial content. After that,
 * every keystroke fires onInput which reads the div's current innerHTML and
 * passes it up via the onChange callback.
 *
 * @param {Object} props
 * @param {string} props.initialContent - The HTML to load into the editor.
 * @param {Function} props.onChange     - Called with the new HTML on each input event.
 */
function EditorContent({ initialContent, onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialContent || '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount — key={pageId} forces remount on page switch

  /**
   * Input handler -- reads the current innerHTML and sends it upstream.
   * Wrapped in useCallback so the reference is stable across renders.
   */
  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  return (
    <div
      ref={editorRef}
      className="paper-content"
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      spellCheck
    />
  );
}

/**
 * PaperEditor -- the center panel of the app that looks like a physical page.
 *
 * Layout (top to bottom):
 *   1. FormatBar       -- rich-text formatting buttons
 *   2. Page tabs       -- shown when a chapter has multiple pages
 *   3. Paper surface   -- cream-colored area with the chapter title + editor
 *   4. Status bar      -- word count, page number, save indicator
 *
 * The paper effect is achieved purely with CSS: a white/cream background,
 * box-shadow, max-width constraint, and serif typography (Lora font).
 *
 * @returns {JSX.Element}
 */
export default function PaperEditor() {
  const { selected, dispatch } = useProject();
  const { chapter, page } = selected;
  /** Live word count for the current page. */
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    setWordCount(countWords(page?.content || ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page?.id]);

  /**
   * Callback passed to EditorContent. Updates state and recalculates word count.
   * Memoized so the EditorContent component doesn't re-render unnecessarily.
   */
  const handleContentChange = useCallback(
    (html) => {
      dispatch({ type: 'UPDATE_CONTENT', payload: html });
      setWordCount(countWords(html));
    },
    [dispatch]
  );

  if (!chapter || !page) {
    return (
      <div className="editor-panel">
        <FormatBar />
        <div className="editor-scroll">
          <div className="paper">
            <div className="paper-inner">
              <div className="paper-empty">
                <h2>No chapter selected</h2>
                <p>Create a book and chapter from the sidebar to start writing.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pages = chapter.pages || [];
  const pageIndex = pages.findIndex((p) => p.id === page.id);

  return (
    <div className="editor-panel">
      <FormatBar />
      <div className="editor-scroll">
        <div className="paper">
          {pages.length > 1 && (
            <div className="page-tabs">
              {pages.map((p, i) => (
                <button
                  key={p.id}
                  className={`page-tab ${p.id === page.id ? 'active' : ''}`}
                  onClick={() => dispatch({ type: 'SELECT', payload: { pageId: p.id } })}
                >
                  {p.title || `Page ${i + 1}`}
                </button>
              ))}
              <button
                className="page-tab-add"
                onClick={() => dispatch({ type: 'ADD_PAGE' })}
                title="Add page"
              >
                +
              </button>
            </div>
          )}
          <div className="paper-inner">
            <h1 className="chapter-title">{chapter.title}</h1>
            <EditorContent
              key={page.id}
              initialContent={page.content}
              onChange={handleContentChange}
            />
          </div>
        </div>
      </div>
      <div className="editor-status">
        <div className="editor-status-left">
          <span className="status-item">{wordCount} words</span>
          <span className="status-item">
            Page {pageIndex + 1} of {pages.length}
          </span>
        </div>
        <div className="editor-status-right">
          <span className="status-item status-saved">&#10003; Saved</span>
        </div>
      </div>
    </div>
  );
}
