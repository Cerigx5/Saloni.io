import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { InkCursor, Preloader } from './components/Common';
import { GlassDock, MenuOverlay, TopHeader } from './components/Navigation';
import { HomePage } from './pages/HomePage';
import { CaseStudyPage } from './pages/CaseStudyPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isSubpage = location.pathname !== '/';
  const isWorkRoute = location.pathname.startsWith('/work/');

  const [motionOff, setMotionOff] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('still', motionOff);
  }, [motionOff]);

  useEffect(() => {
    document.documentElement.classList.toggle('work-route', isWorkRoute);
  }, [isWorkRoute]);

  useEffect(() => {
    if (motionOff) {
      document.documentElement.classList.remove('lenis');
      (window as unknown as { __lenis?: Lenis }).__lenis = undefined;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    document.documentElement.classList.add('lenis');
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    let raf = 0;
    const rafLoop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(rafLoop);
    };
    raf = requestAnimationFrame(rafLoop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      document.documentElement.classList.remove('lenis');
      (window as unknown as { __lenis?: Lenis }).__lenis = undefined;
    };
  }, [motionOff]);

  const toggleMotion = () => setMotionOff((prev) => !prev);

  return (
    <>
      {!loaded && <Preloader onDone={() => setLoaded(true)} />}
      <InkCursor motionOff={motionOff} />

      <TopHeader
        motionOff={motionOff}
        onToggleMotion={toggleMotion}
        subpage={isSubpage}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <GlassDock onOpenMenu={() => setMenuOpen(true)} isSubpage={isSubpage} />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        motionOff={motionOff}
        onToggleMotion={toggleMotion}
      />

      <Routes>
        <Route path="/" element={<HomePage motionOff={motionOff} />} />
        <Route path="/work/:slug" element={<CaseStudyPage motionOff={motionOff} />} />
        <Route path="*" element={<HomePage motionOff={motionOff} />} />
      </Routes>
    </>
  );
};

export const App: React.FC = () => {
  const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';
  return (
    <BrowserRouter basename={basename}>
      <AppShell />
    </BrowserRouter>
  );
};

export default App;
