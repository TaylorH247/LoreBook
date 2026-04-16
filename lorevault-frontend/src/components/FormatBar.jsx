import React, { useCallback } from 'react';

/**
 * FormatBar -- the rich-text formatting toolbar that sits above the paper editor.
 *
 * Renders a row of buttons for common formatting commands: undo/redo, bold,
 * italic, underline, strikethrough, headings (H1-H3), normal text, bullet list,
 * numbered list, and block quote.
 *
 * Each button calls document.execCommand() which modifies the currently focused
 * contentEditable element (the PaperEditor's writing area). This is the
 * simplest way to get rich text editing without a heavy library.
 *
 * The buttons use HTML entities and plain text for their labels -- no emoji.
 *
 * @returns {JSX.Element}
 */
export default function FormatBar() {
  /**
   * Wrapper around document.execCommand. Memoized with useCallback so the
   * function reference stays stable and doesn't cause button re-renders.
   *
   * @param {string} command - The execCommand name (e.g. 'bold', 'formatBlock').
   * @param {string|null} value - Optional value for the command (e.g. '<h1>').
   */
  const exec = useCallback((command, value = null) => {
    document.execCommand(command, false, value);
  }, []);

  return (
    <div className="format-bar">
      <button className="format-btn" onClick={() => exec('undo')} title="Undo">&larr;</button>
      <button className="format-btn" onClick={() => exec('redo')} title="Redo">&rarr;</button>
      <span className="format-divider" />
      <button className="format-btn" onClick={() => exec('bold')} title="Bold (Ctrl+B)"><strong>B</strong></button>
      <button className="format-btn" onClick={() => exec('italic')} title="Italic (Ctrl+I)"><em>I</em></button>
      <button className="format-btn" onClick={() => exec('underline')} title="Underline (Ctrl+U)"><u>U</u></button>
      <button className="format-btn" onClick={() => exec('strikeThrough')} title="Strikethrough"><s>S</s></button>
      <span className="format-divider" />
      <button className="format-btn fmt-heading" onClick={() => exec('formatBlock', '<h1>')} title="Heading 1">H<sub>1</sub></button>
      <button className="format-btn fmt-heading" onClick={() => exec('formatBlock', '<h2>')} title="Heading 2">H<sub>2</sub></button>
      <button className="format-btn fmt-heading" onClick={() => exec('formatBlock', '<h3>')} title="Heading 3">H<sub>3</sub></button>
      <button className="format-btn" onClick={() => exec('formatBlock', '<p>')} title="Normal text">Aa</button>
      <span className="format-divider" />
      <button className="format-btn" onClick={() => exec('insertUnorderedList')} title="Bullet List">&bull;</button>
      <button className="format-btn" onClick={() => exec('insertOrderedList')} title="Numbered List">1.</button>
      <button className="format-btn" onClick={() => exec('formatBlock', '<blockquote>')} title="Block Quote">&ldquo;</button>
    </div>
  );
}
