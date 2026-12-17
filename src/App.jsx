import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import CookieBanner from './components/CookieBanner';
import { initGA, trackPageView } from './lib/analytics';

// Eagerly import core content pages so crawlers and visitors never see a blank Loading screen
import Home from './pages/Home';
import Guide from './pages/Guide';
import Register from './pages/Register';
import Tools from './pages/Tools';
import Blog from './pages/Resources/Blog';
import BlogPost from './pages/Resources/BlogPost';
import About from './pages/About';
import Contact from './pages/Contact';
import PrivacyPolicy from './pages/Legal/Privacy';
import TermsOfService from './pages/Legal/Terms';
import Disclaimer from './pages/Legal/Disclaimer';
import NotFound from './pages/NotFound';

// Keep the heavy interactive games bundle code-split
const Games = lazy(() => import('./pages/Games'));

function RouteTracker() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
    trackPageView(pathname);
  }, [pathname, hash]);

  return null;
}

function LegacyBlogPostRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/blog/${slug}`} replace />;
}

function PageLoader() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        color: 'var(--text-muted)',
        fontSize: '0.95rem',
      }}
    >
      Loading interactive learning hub...
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isLearnRoute = pathname.startsWith('/learn') || pathname.startsWith('/games');

  return (
    <>
      <RouteTracker />
      {!isLearnRoute && <Navbar />}

      <main style={{ marginTop: isLearnRoute ? 0 : 'var(--header-height)' }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/how-it-works" element={<Navigate to="/guide" replace />} />
            <Route path="/support" element={<Navigate to="/guide" replace />} />

            {/* Free Teacher & Student Calculators */}
            <Route path="/tools" element={<Tools />} />

            {/* School Registration */}
            <Route path="/register" element={<Register />} />
            <Route path="/download" element={<Navigate to="/register" replace />} />

            {/* Interactive Learning Hub */}
            <Route path="/learn" element={<Games />} />
            <Route path="/games" element={<Navigate to="/learn" replace />} />

            {/* Blog */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resources/blog" element={<Navigate to="/blog" replace />} />
            <Route path="/resources/blog/:slug" element={<LegacyBlogPostRedirect />} />

            {/* Company & Legal (Required for AdSense) */}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/disclaimer" element={<Disclaimer />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      {!isLearnRoute && <FloatingWhatsApp />}
      <CookieBanner />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
