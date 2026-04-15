import './App.css';

import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';

import Home from './pages/home';
import City from './pages/city';
import Characters from './pages/characters';
import Storylines from './pages/storylines';
import Timeline from './pages/timeline';
import Neighborhoods from './pages/neiborhoods';
import Extras from './pages/extras';
import Links from './pages/links';
import Writer from './pages/writer';
import NotFound from './pages/notfound';

function App() {
  return (
    <HashRouter>
      <div className="appShell">
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/city" element={<City />} />
            <Route path="/characters" element={<Characters />} />
            <Route path="/storylines" element={<Storylines />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/neighborhoods" element={<Neighborhoods />} />
            <Route path="/extras" element={<Extras />} />
            <Route path="/links" element={<Links />} />
            <Route path="/writer" element={<Writer />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container footerInner">
            <div className="muted">LoreVault • Built for a Tech Expo demo</div>
            <div className="muted">Edit your lore in <span className="mono">src/data</span></div>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}

export default App;
