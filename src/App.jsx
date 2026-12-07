import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import CookieBanner from './components/CookieBanner';
import { initGA, trackPageView } from './lib/analytics';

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

const Home = lazy(() => import('./pages/Home'));
const Guide = lazy(() => import('./pages/Guide'));
const Register = lazy(() => import('./pages/Register'));
const Games = lazy(() => import('./pages/Games'));
const Blog = lazy(() => import('./pages/Resources/Blog'));
const BlogPost = lazy(() => import('./pages/Resources/BlogPost'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/Legal/Privacy'));
const TermsOfService = lazy(() => import('./pages/Legal/Terms'));
const Disclaimer = lazy(() => import('./pages/Legal/Disclaimer'));
const NotFound = lazy(() => import('./pages/NotFound'));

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
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteTracker />
      <Navbar />

      <main style={{ marginTop: 'var(--header-height)' }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/how-it-works" element={<Guide />} />
            <Route path="/support" element={<Guide />} />

            {/* Download & School Registration both point to the Registration Form */}
            <Route path="/register" element={<Register />} />
            <Route path="/download" element={<Register />} />

            {/* Educational Games */}
            <Route path="/games" element={<Games />} />

            {/* Blog */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resources/blog" element={<Blog />} />
            <Route path="/resources/blog/:slug" element={<BlogPost />} />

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
      <FloatingWhatsApp />
      <CookieBanner />
    </BrowserRouter>
  );
}
