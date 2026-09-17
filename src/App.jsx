import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

// Layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import StickyMobileBar from './components/StickyMobileBar';
import { initGA, trackPageView } from './lib/analytics';

// Scroll to top helper & Google Analytics SPA Page View Tracker
function RouteTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageView(pathname);
  }, [pathname]);

  return null;
}

// Lazy loaded page components for optimal production bundle size and code-splitting
const Home = lazy(() => import('./pages/Home'));
const ProductsOverview = lazy(() => import('./pages/Products/Products'));
const StandardEdition = lazy(() => import('./pages/Products/Standard'));
const EnterpriseEdition = lazy(() => import('./pages/Products/Enterprise'));


const Features = lazy(() => import('./pages/Features'));
const Pricing = lazy(() => import('./pages/Pricing'));
const CustomerStories = lazy(() => import('./pages/CustomerStories'));

// Resources subpages
const ResourcesDirectory = lazy(() => import('./pages/Resources/Resources'));
const HelpCenter = lazy(() => import('./pages/Resources/HelpCenter'));
const FAQ = lazy(() => import('./pages/Resources/FAQ'));
const Blog = lazy(() => import('./pages/Resources/Blog'));
const BlogPost = lazy(() => import('./pages/Resources/BlogPost'));
const Documentation = lazy(() => import('./pages/Resources/Documentation'));
const ReleaseNotes = lazy(() => import('./pages/Resources/ReleaseNotes'));

const Security = lazy(() => import('./pages/Security'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const BookDemo = lazy(() => import('./pages/BookDemo'));
const InteractiveDemo = lazy(() => import('./pages/InteractiveDemo'));

// Legal pages
const PrivacyPolicy = lazy(() => import('./pages/Legal/Privacy'));
const TermsOfService = lazy(() => import('./pages/Legal/Terms'));

// 404 Page
const NotFound = lazy(() => import('./pages/NotFound'));

// Loading fallback component
function PageLoader() {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      width: '100%',
      backgroundColor: 'var(--bg-light)',
      fontFamily: "'Poppins', sans-serif",
      color: 'var(--primary-blue)',
      fontSize: '1.25rem'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid var(--border-light)',
          borderTopColor: 'var(--primary-blue)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} className="spinner" />
        <span>Loading Labour OS...</span>
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteTracker />
      
      {/* Sticky header navigation */}
      <Navbar />

      <main style={{ marginTop: 'var(--header-height)' }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* Products nested layouts */}
            <Route path="/products" element={<ProductsOverview />} />
            <Route path="/products/standard" element={<StandardEdition />} />
            <Route path="/products/enterprise" element={<EnterpriseEdition />} />


            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/stories" element={<CustomerStories />} />

            {/* Blog & Educational Directives Portal */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resources/blog" element={<Blog />} />
            <Route path="/resources/blog/:slug" element={<BlogPost />} />

            {/* Resources directory & subpages */}
            <Route path="/resources" element={<ResourcesDirectory />} />
            <Route path="/resources/help" element={<HelpCenter />} />
            <Route path="/resources/faq" element={<FAQ />} />
            <Route path="/resources/documentation" element={<Documentation />} />
            <Route path="/resources/changelog" element={<ReleaseNotes />} />

            <Route path="/security" element={<Security />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/book-demo" element={<BookDemo />} />
            <Route path="/demo" element={<BookDemo />} />

            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {/* Corporate footer */}
      <Footer />

      {/* Persistent high-converting floating WhatsApp widget */}
      <FloatingWhatsApp />

      {/* Sticky conversion bar for mobile viewports */}
      <StickyMobileBar />
    </BrowserRouter>
  );
}
