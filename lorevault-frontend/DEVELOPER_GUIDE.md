# LoreVault Frontend -- Developer Guide

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Folder Structure](#folder-structure)
4. [How to Run](#how-to-run)
5. [Data Model](#data-model)
6. [File-by-File Reference](#file-by-file-reference)
7. [How to Edit & Extend](#how-to-edit--extend)
8. [CSS Architecture](#css-architecture)

---

## Project Overview

LoreVault is a browser-based writing application built with React. It combines:

- **A page-by-page chapter editor** with a paper-like writing surface (center panel).
- **A manuscript sidebar** for organizing Books, Arcs, Chapters, and Pages (left panel).
- **A Story Bible reference panel** showing your world-building data: characters, city, districts, storylines, timeline, factions, artifacts, glossary, and tensions (right panel).

All writing data is saved to the browser's localStorage and can be exported/imported as JSON.

---

## Architecture

The app follows a **three-panel layout** with a shared state managed through React Context:

```
+------------------------------------------------------------------+
|                          TopBar                                   |
|  [Hamburger]  LoreVault                       [Story Bible]      |
+------------------------------------------------------------------+
|  Sidebar      |        PaperEditor           |    StoryBible     |
|  (280px)      |     (flex, fills center)      |    (340px)        |
|               |                               |                   |
|  Books        |   +--- Format Bar ---+        |   [C] Characters  |
|    Arcs       |   |  B I U S H1 ...  |        |   [City] City     |
|      Chapters |   +------------------+        |   [S] Storylines  |
|        Pages  |                               |   [T] Timeline    |
|               |   +----- Paper ------+        |   [F] Factions    |
|               |   | Chapter Title    |        |   [A] Artifacts   |
|               |   |                  |        |   [G] Glossary    |
|               |   | Your writing ... |        |   [!] Tensions    |
|               |   +------------------+        |                   |
|               |                               |                   |
|  [Export]     |  42 words | Page 1/1 | Saved  |                   |
|  [Import]     |                               |                   |
+------------------------------------------------------------------+
```

### State Flow

```
User action (click, type, etc.)
    |
    v
Component calls dispatch({ type: 'ACTION', payload: {...} })
    |
    v
ProjectContext switch statement routes to the correct model.js function
    |
    v
model.js returns a NEW state object (immutable -- never mutates in place)
    |
    v
React re-renders all subscribed components
    |
    v
Auto-save timer fires after 400ms of inactivity, writes to localStorage
```

### Why This Order?

The codebase is organized **bottom-up by dependency**:

1. **`writer/model.js`** -- Pure functions that transform state. No React, no side effects. This is the foundation everything else builds on. It's first because it has zero dependencies on the rest of the app.

2. **`writer/storage.js`** -- Persistence layer (localStorage read/write, JSON export/import). Depends only on `defaultData.js`. Sits between the model and the UI.

3. **`writer/defaultData.js`** -- The initial demo content. Depends on nothing. Called by `storage.js` when there's no saved data.

4. **`context/ProjectContext.jsx`** -- The central state container. Imports `model.js` and `storage.js`, wires them into React state + Context. Every component below depends on this.

5. **`components/FormatBar.jsx`** -- Standalone formatting toolbar. No dependencies on state (it uses `document.execCommand` which targets whatever contentEditable element has focus).

6. **`components/PaperEditor.jsx`** -- The writing surface. Depends on `ProjectContext` (reads selected page, dispatches content updates) and `FormatBar`.

7. **`components/Sidebar.jsx`** -- The manuscript tree. Depends on `ProjectContext` (reads book/arc/chapter tree, dispatches add/delete/rename/select) and `storage.js` (for export/import).

8. **`components/StoryBible.jsx`** -- The reference panel. Depends on `ProjectContext` (for the open/close toggle) and `data/content.js` (the static world-building data).

9. **`App.js`** -- Composes everything: wraps in `ProjectProvider`, renders `TopBar` + `Sidebar` + `PaperEditor` + `StoryBible`.

---

## Folder Structure

```
lorevault-frontend/src/
|
|-- App.js                    Root component. Composes the layout.
|-- App.css                   All application styles (single file).
|-- index.js                  React entry point. Renders <App />.
|-- index.css                 Global resets, fonts, scrollbar styles.
|
|-- context/
|   |-- ProjectContext.jsx    React Context + Provider for shared state.
|
|-- components/
|   |-- FormatBar.jsx         Rich-text toolbar (bold, italic, headings, etc.)
|   |-- PaperEditor.jsx       The paper writing surface + status bar.
|   |-- Sidebar.jsx           Manuscript tree (books/arcs/chapters/pages).
|   |-- StoryBible.jsx        World-building reference panel.
|   |
|   |-- Navbar.jsx            (Legacy -- no longer used by the new layout)
|   |-- card.jsx              (Legacy -- no longer used by the new layout)
|   |-- ui/                   (Legacy -- no longer used by the new layout)
|
|-- writer/
|   |-- model.js              Pure state transformation functions.
|   |-- storage.js            localStorage persistence + JSON export/import.
|   |-- defaultData.js        Initial demo data for first launch.
|   |-- api.js                (Optional) Cloud sync to backend server.
|
|-- data/
|   |-- content.js            Aggregates all world-building data files.
|   |-- characters.js         Character definitions.
|   |-- city.js               City overview, districts, landmarks, tensions.
|   |-- storylines.js         Plot threads with beats.
|   |-- timeline.js           Historical events.
|   |-- neighborhoods.js      Neighborhood descriptions.
|   |-- extras.js             Factions, artifacts, glossary.
|   |-- links.js              External reference links.
|
|-- pages/                    (Legacy -- old multi-page routing pages)
|-- utils/                    (Legacy -- utility functions)
```

---

## How to Run

From the repository root (`LoreBook/`):

```bash
# Install all dependencies (frontend + backend)
npm run install:all
npm install

# Start both frontend and backend together
npm start

# Or start just the frontend
npm run start:frontend

# Or start just the backend
npm run start:backend
```

The frontend runs on `http://localhost:3000` by default.

To get a fresh start with the demo content, open browser DevTools console and run:
```js
localStorage.removeItem('lorevault.writer.v1');
```
Then refresh the page.

---

## Data Model

### Writer State Shape

This is the object stored in localStorage and managed by `ProjectContext`:

```js
{
  version: 1,                    // Schema version (for future migrations)
  updatedAt: 1713276000000,      // Last save timestamp (ms)
  books: [
    {
      id: "book_abc123",
      title: "My Novel",
      blurb: "A short description",
      arcs: [
        {
          id: "arc_def456",
          title: "Arc I",
          summary: "What this arc covers",
          chapters: [
            {
              id: "ch_ghi789",
              title: "Chapter 1",
              order: 1,              // Display order within the arc
              pages: [
                {
                  id: "page_jkl012",
                  title: "Page 1",
                  content: "<p>Your HTML content...</p>",  // Rich text as HTML
                  updatedAt: 1713276000000
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  selection: {                   // Tracks what the user is looking at
    bookId: "book_abc123",
    arcId: "arc_def456",
    chapterId: "ch_ghi789",
    pageId: "page_jkl012"
  }
}
```

### Entity Hierarchy

```
Book
 +-- Arc (a story arc or section)
      +-- Chapter
           +-- Page (the actual writing content)
```

### World-Building Data (Static)

The Story Bible data lives in `src/data/` as plain JavaScript arrays/objects. It is imported at build time and rendered read-only in the Story Bible panel.

---

## File-by-File Reference

### `writer/model.js` -- State Transformation Functions

Every function in this file is **pure**: it takes the current state + arguments, and returns a brand-new state object. None of them modify the input. This is critical for React's change detection.

| Function | Purpose |
|---|---|
| `id(prefix)` | Generates unique IDs like `book_a1b2c3`. Uses `crypto.randomUUID()` with a timestamp fallback. |
| `pickFirstSelection(state)` | Returns the IDs of the first book/arc/chapter/page. Used as a safe default when no selection exists. |
| `getSelected(state)` | Looks up the current selection and returns the actual objects `{ sel, book, arc, chapter, page }`. This is the primary read path. |
| `setSelection(state, partialSel)` | Merges a partial selection (e.g. just `{ chapterId }`) into the existing selection with safe defaults. |
| `addBook(state, { title })` | Creates a new book scaffolded with one arc, one chapter, one page. Prepends to the books array. |
| `addArc(state, { title })` | Creates a new arc in the selected book. Prepends to the arcs array. |
| `addChapter(state, { title })` | Creates a new chapter in the selected arc. Auto-numbers based on existing chapters. |
| `addPage(state, { title })` | Appends a new blank page to the selected chapter. |
| `renameSelected(state, { level, title })` | Renames the selected entity at the given level (book/arc/chapter/page). |
| `updateSelectedPageContent(state, content)` | Replaces the HTML content of the selected page. Called on every editor keystroke. |
| `deleteSelected(state, { level })` | Removes the selected entity. Has safety guards: deleting the last chapter creates a fresh one, deleting the last page clears it instead. |

### `writer/storage.js` -- Persistence

| Function | Purpose |
|---|---|
| `loadWriterState()` | Reads from `localStorage['lorevault.writer.v1']`. Validates the structure and falls back to default demo data if anything is wrong. |
| `saveWriterState(state)` | Writes state to localStorage. Called by the auto-save timer. |
| `downloadJson(filename, data)` | Triggers a browser download of the project as a `.json` file. |
| `readJsonFile(file)` | Reads a `File` object from a file input and parses it as JSON. |
| `ensureValidImport(maybeState)` | Validates an imported JSON object has a `books[]` array. Normalizes missing fields. |

### `writer/defaultData.js` -- Demo Content

| Function | Purpose |
|---|---|
| `createDefaultWriterState()` | Returns a complete state object with one demo book, two chapters, and sample prose. Called when there is no saved data in localStorage. |

### `context/ProjectContext.jsx` -- State Management

| Export | Purpose |
|---|---|
| `ProjectProvider` | React component that wraps the app. Manages state, auto-save timer, UI toggles, and the dispatch function. |
| `useProject()` | Hook that returns the full context: `{ state, selected, dispatch, storyBibleOpen, setStoryBibleOpen, sidebarOpen, setSidebarOpen, savedAt }`. |

### `components/FormatBar.jsx` -- Toolbar

A row of buttons that call `document.execCommand()` to format text in the contentEditable editor. Each button targets the active selection in the browser.

| Button | Command | What It Does |
|---|---|---|
| B | `bold` | Toggles bold on selected text |
| I | `italic` | Toggles italic |
| U | `underline` | Toggles underline |
| S | `strikeThrough` | Toggles strikethrough |
| H1/H2/H3 | `formatBlock` | Wraps selection in a heading tag |
| Aa | `formatBlock <p>` | Converts back to normal paragraph |
| Bullet | `insertUnorderedList` | Toggles a bullet list |
| 1. | `insertOrderedList` | Toggles a numbered list |
| Quote | `formatBlock <blockquote>` | Wraps in a blockquote |

### `components/PaperEditor.jsx` -- Writing Surface

| Function/Component | Purpose |
|---|---|
| `countWords(html)` | Strips HTML tags and counts whitespace-separated words. Used for the status bar. |
| `EditorContent` | Inner component: a contentEditable div keyed by `page.id`. Remounts when you switch pages so the DOM content resets. Fires `onChange` on every input. |
| `PaperEditor` | Outer component: composes FormatBar + page tabs + paper surface + status bar. |

### `components/Sidebar.jsx` -- Manuscript Navigation

The sidebar builds the tree by mapping over `state.books` and nesting arcs, chapters, and pages. Each level:
- Shows an expand/collapse arrow
- Shows the entity title (or a rename input when editing)
- Shows hover-revealed action buttons (rename, add child, delete)

Key local state:
- `expanded` -- object mapping IDs to open/closed booleans
- `renaming` -- the entity currently being renamed (or null)

### `components/StoryBible.jsx` -- Reference Panel

| Component | Purpose |
|---|---|
| `Section` | A collapsible group with a text label and arrow. |
| `Entry` | A single item that toggles between a compact view and an expanded detail view. |
| `StoryBible` | Reads static data from `src/data/content.js` and renders sections for each category. |

### `App.js` -- Root Composition

| Component | Purpose |
|---|---|
| `TopBar` | The header bar with sidebar toggle and Story Bible toggle. |
| `AppShell` | The three-column layout: Sidebar + PaperEditor + StoryBible. |
| `App` | Wraps everything in `<ProjectProvider>`. |

---

## How to Edit & Extend

### Adding a new character

Open `src/data/characters.js` and add an object to the array:

```js
{
  id: 'unique-slug',
  name: 'Character Name',
  role: 'Their role in the story',
  affiliation: 'Group or faction (optional)',
  tags: ['tag1', 'tag2'],
  bio: 'A paragraph about them.',
  quote: 'A memorable quote (optional)'
}
```

Save the file. The Story Bible panel will show the new character automatically.

### Adding a new city district

Open `src/data/city.js` and add to the `districts` array:

```js
{
  id: 'district-slug',
  name: 'District Name',
  summary: 'What this district is known for.'
}
```

### Adding a new storyline

Open `src/data/storylines.js` and add:

```js
{
  id: 'storyline-slug',
  title: 'Story Title',
  logline: 'One-sentence summary',
  status: 'in-progress',
  themes: ['theme1', 'theme2'],
  keyCharacters: ['Character A', 'Character B'],
  beats: [
    { title: 'Beat 1', summary: 'What happens' },
    { title: 'Beat 2', summary: 'What happens next' }
  ]
}
```

### Adding a new data category to the Story Bible

1. Create a new data file in `src/data/` (e.g. `magic.js`).
2. Export your data array/object from it.
3. Import it in `src/data/content.js` and add it to the `content` object.
4. In `src/components/StoryBible.jsx`, add a new `<Section>` block with `<Entry>` components mapping over your data.

### Changing the paper appearance

All styles are in `src/App.css`. Key classes:

- `.paper` -- The paper container (background color, shadow, border-radius)
- `.paper-inner` -- Padding inside the paper
- `.paper-content` -- The editable area (font-family, font-size, line-height, color)
- `.chapter-title` -- The chapter heading style

### Changing the color scheme

The app uses a dark purple/lavender theme. The main background gradient is in `.app-layout`. Panel backgrounds use transparent rgba values with the base color `#1a1625`.

### Adding a new dispatch action

1. Write a pure function in `writer/model.js` that takes `(state, payload)` and returns a new state.
2. Add a new `case` in the `dispatch` switch statement in `context/ProjectContext.jsx`.
3. Call `dispatch({ type: 'YOUR_ACTION', payload: {...} })` from any component.

---

## CSS Architecture

All styles live in two files:

- **`index.css`** -- Global resets, font imports (Google Fonts: Lora + Inter), scrollbar styling.
- **`App.css`** -- All component styles using flat CSS classes (no CSS modules, no CSS-in-JS).

The naming convention is descriptive and flat:
- Layout: `.app-layout`, `.main-content`, `.topbar`
- Sidebar: `.sidebar`, `.sidebar-header`, `.tree-item`, `.tree-book`, `.tree-arc`
- Editor: `.editor-panel`, `.format-bar`, `.paper`, `.paper-content`
- Story Bible: `.storybible`, `.bible-section`, `.bible-entry`

Responsive breakpoints:
- `1200px` -- Story Bible narrows, paper padding reduces
- `900px` -- Story Bible hides, sidebar narrows
- `680px` -- Sidebar becomes a fixed overlay
