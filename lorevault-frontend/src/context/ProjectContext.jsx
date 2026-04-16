import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { loadWriterState, saveWriterState } from '../writer/storage';
import * as model from '../writer/model';

/**
 * React Context that holds the entire application state.
 * Created with null as default -- the ProjectProvider below supplies the
 * real value. Any component calling useProject() outside of the provider
 * will get an error.
 */
const ProjectContext = createContext(null);

/**
 * ProjectProvider -- the top-level state manager for the writing app.
 *
 * Responsibilities:
 *   1. Loads saved state from localStorage on mount.
 *   2. Auto-saves state to localStorage 400ms after the last change (debounced).
 *   3. Provides a `dispatch` function that routes action objects to the
 *      appropriate pure functions in writer/model.js.
 *   4. Tracks UI toggles (sidebar open, story bible open).
 *
 * This component wraps the entire app in App.js. Every child component can
 * call useProject() to read or modify the state.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components to render inside the provider.
 */
export function ProjectProvider({ children }) {
  /**
   * The primary writer state: { version, updatedAt, books[], selection }.
   * Initialized lazily from localStorage via loadWriterState().
   */
  const [state, setState] = useState(() => {
    const loaded = loadWriterState();
    if (!loaded.selection) {
      return model.setSelection(loaded, model.pickFirstSelection(loaded));
    }
    return loaded;
  });

  /** Whether the Story Bible right panel is visible. */
  const [storyBibleOpen, setStoryBibleOpen] = useState(true);
  /** Whether the manuscript sidebar left panel is visible. */
  const [sidebarOpen, setSidebarOpen] = useState(true);
  /** Timestamp of the last successful save -- displayed in the status bar. */
  const [savedAt, setSavedAt] = useState(Date.now());

  /**
   * Auto-save effect. Every time `state` changes, a 400ms timer starts.
   * If state changes again before the timer fires, the old timer is cleared
   * and a new one starts. This "debounce" pattern prevents saving on every
   * single keystroke and protects localStorage from excessive writes.
   */
  const saveTimer = useRef(null);
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveWriterState(state);
      setSavedAt(Date.now());
    }, 400);
    return () => clearTimeout(saveTimer.current);
  }, [state]);

  /**
   * Resolves the current selection IDs into actual objects.
   * Recalculated on every render so components always see fresh data.
   */
  const selected = model.getSelected(state);

  /**
   * The central dispatch function -- the only way to modify state.
   *
   * Components call: dispatch({ type: 'ACTION_NAME', payload: {...} })
   *
   * Supported actions:
   *   SELECT         - Change which book/arc/chapter/page is active.
   *   UPDATE_CONTENT - Update the HTML content of the active page.
   *   ADD_BOOK       - Create a new book (with scaffolded arc/chapter/page).
   *   ADD_ARC        - Create a new arc in the selected book.
   *   ADD_CHAPTER    - Create a new chapter in the selected arc.
   *   ADD_PAGE       - Create a new page in the selected chapter.
   *   DELETE         - Delete the selected entity at a given level.
   *   RENAME         - Rename the selected entity at a given level.
   *   IMPORT         - Replace the entire state with an imported file.
   *
   * Uses useCallback with an empty dependency array so the function
   * reference never changes -- prevents unnecessary re-renders in children.
   */
  const dispatch = useCallback((action) => {
    setState((prev) => {
      switch (action.type) {
        case 'SELECT':
          return model.setSelection(prev, action.payload);
        case 'UPDATE_CONTENT':
          return model.updateSelectedPageContent(prev, action.payload);
        case 'ADD_BOOK':
          return model.addBook(prev, action.payload || {});
        case 'ADD_ARC':
          return model.addArc(prev, action.payload || {});
        case 'ADD_CHAPTER':
          return model.addChapter(prev, action.payload || {});
        case 'ADD_PAGE':
          return model.addPage(prev, action.payload || {});
        case 'DELETE':
          return model.deleteSelected(prev, action.payload);
        case 'RENAME':
          return model.renameSelected(prev, action.payload);
        case 'ADD_BIBLE_ENTRY':
          return model.addBibleEntry(prev, action.payload);
        case 'UPDATE_BIBLE_ENTRY':
          return model.updateBibleEntry(prev, action.payload);
        case 'DELETE_BIBLE_ENTRY':
          return model.deleteBibleEntry(prev, action.payload);
        case 'IMPORT':
          return action.payload;
        default:
          return prev;
      }
    });
  }, []);

  return (
    <ProjectContext.Provider
      value={{
        state,
        selected,
        dispatch,
        storyBibleOpen,
        setStoryBibleOpen,
        sidebarOpen,
        setSidebarOpen,
        savedAt,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

/**
 * Custom hook to consume the ProjectContext.
 * Must be called inside a component wrapped by <ProjectProvider>.
 *
 * Returns: { state, selected, dispatch, storyBibleOpen, setStoryBibleOpen,
 *            sidebarOpen, setSidebarOpen, savedAt }
 *
 * @returns {Object} The full context value.
 */
export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used within ProjectProvider');
  return ctx;
}
