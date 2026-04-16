import React, { useState } from 'react';
import './App.css';
import { ProjectProvider, useProject } from './context/ProjectContext';
import Sidebar from './components/Sidebar';
import PaperEditor from './components/PaperEditor';
import StoryBible from './components/StoryBible';
import AiPanel from './components/AiPanel';

/**
 * TopBar -- the fixed header at the top of the application.
 *
 * Contains:
 *   - A hamburger button to toggle the left sidebar on/off.
 *   - The LoreVault brand name.
 *   - A "Story Bible" toggle button for the right panel.
 *
 * Reads and writes the sidebar/storyBible visibility flags from ProjectContext.
 */
function TopBar({ aiOpen, setAiOpen }) {
  const { sidebarOpen, setSidebarOpen, storyBibleOpen, setStoryBibleOpen } = useProject();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="topbar-btn icon-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title="Toggle sidebar"
        >
          &#9776;
        </button>
        <div className="topbar-brand">
          <span>LoreVault</span>
        </div>
      </div>
      <div className="topbar-right">
        <button
          className={`topbar-btn ${aiOpen ? 'active' : ''}`}
          onClick={() => setAiOpen(!aiOpen)}
        >
          AI Assistant
        </button>
        <button
          className={`topbar-btn ${storyBibleOpen ? 'active' : ''}`}
          onClick={() => setStoryBibleOpen(!storyBibleOpen)}
        >
          Story Bible
        </button>
      </div>
    </header>
  );
}

/**
 * AppShell -- the main layout container that composes all three panels.\n *
 * Layout:
 *   TopBar (full width, fixed height)
 *   +-----------+----------------+-----------+
 *   | Sidebar   | PaperEditor    | StoryBible|
 *   | (left)    | (center, flex) | (right)   |
 *   +-----------+----------------+-----------+
 *
 * The sidebar and story bible can each be independently hidden via toggles
 * in the top bar. The editor always fills the remaining horizontal space.
 */
function AppShell() {
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <div className="app-layout">
      <TopBar aiOpen={aiOpen} setAiOpen={setAiOpen} />
      <div className="main-content">
        <Sidebar />
        <PaperEditor />
        <StoryBible />
        <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} />
      </div>
    </div>
  );
}

/**
 * App -- the root component.\n *
 * Wraps the entire application in ProjectProvider so every descendant can
 * access the shared writer state via the useProject() hook.
 */
function App() {
  return (
    <ProjectProvider>
      <AppShell />
    </ProjectProvider>
  );
}

export default App;
