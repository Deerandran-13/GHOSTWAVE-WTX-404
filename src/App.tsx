import { ArchivePage } from './pages/ArchivePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StationHomePage } from './pages/StationHomePage';
import './App.css';

declare global {
  interface Window {
    __FORCE_404__?: boolean;
  }
}

export function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const force404 = typeof window !== 'undefined' && Boolean(window.__FORCE_404__);

  if (!force404) {
    if (pathname === '/' || pathname === '/index.html') {
      return <StationHomePage />;
    }
    if (pathname === '/archive' || pathname === '/archive/') {
      return <ArchivePage />;
    }
  }

  return <NotFoundPage requestedPath={pathname} />;
}

export default App;
