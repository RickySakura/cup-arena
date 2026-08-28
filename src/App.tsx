import { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import Home from './pages/Home';
import CupDetail from './pages/CupDetail';
import History from './pages/History';

// 后台只在群主打开时才加载，不占用群友的首屏体积
const Admin = lazy(() => import('./pages/Admin'));

function PageLoader() {
  // 占位高度贴近真实页面，避免懒加载期间页面高度骤变
  return (
    <div className="mx-auto max-w-6xl px-2 pt-16">
      <div className="glass h-64 animate-pulse" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass h-52 animate-pulse" />
        <div className="glass h-52 animate-pulse" />
        <div className="glass h-52 animate-pulse" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <div className="relative flex min-h-screen flex-col">
        <Nav />
        <main className="flex-1 px-3 sm:px-5">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cup/:id" element={<CupDetail />} />
              <Route path="/history" element={<History />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}
