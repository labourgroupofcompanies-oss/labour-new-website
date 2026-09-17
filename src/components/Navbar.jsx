import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  Menu, X, ChevronDown, ChevronRight, ArrowRight, 
  Layers, ShieldCheck, HelpCircle, FileText, Phone, Sparkles, BookOpen 
} from 'lucide-react';
import Logo from './Logo';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); // 'products' | 'resources' | null
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  // Scroll detection for glassmorphism header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Screen resize listener & Body scroll lock when mobile drawer is active
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const toggleDropdown = (name) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const closeAllMenus = () => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="container navbar-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Ant Logo for Header Brand Link */}
        <Link 
          to="/" 
          className="navbar-brand" 
          onClick={closeAllMenus} 
          aria-label="Labour Edu Home"
          style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', gap: '8px' }}
        >
          <img 
            src="/assets/ant_logo.png" 
            alt="Labour Edu Logo" 
            style={{
              height: '42px',
              width: '42px',
              borderRadius: '11px',
              objectFit: 'cover',
              boxShadow: '0 4px 14px rgba(0, 82, 255, 0.22)',
              transition: 'transform 0.25s ease',
            }}
            className="brand-ant-logo"
          />
        </Link>

        {/* Desktop Navigation Links (Visible on screens > 1024px) */}
        <ul className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', listStyle: 'none', margin: 0, padding: 0 }}>
          
          {/* Products Desktop Dropdown */}
          <li className="nav-item" style={{ position: 'relative' }}
              onMouseEnter={() => setActiveDropdown('products')}
              onMouseLeave={() => setActiveDropdown(null)}>
            <button 
              type="button" 
              className={`nav-link btn-link ${activeDropdown === 'products' ? 'active' : ''}`}
              onClick={() => toggleDropdown('products')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--dark-navy)',
                padding: '0.4rem 0.65rem',
                borderRadius: '6px'
              }}
            >
              Products <ChevronDown size={13} />
            </button>
            
            {activeDropdown === 'products' && (
              <div className="animate-slide-down" style={{
                position: 'absolute', top: '100%', left: '0', background: 'white', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', width: '260px', boxShadow: '0 12px 35px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', gap: '0.65rem', zIndex: 100
              }}>
                <Link to="/products/standard" className="nav-link" onClick={closeAllMenus} style={{ padding: '0.6rem', borderRadius: '8px', display: 'block' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.9rem' }}>AYAN Edition</div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>Report cards &amp; assessment suite</span>
                </Link>
                <Link to="/products/enterprise" className="nav-link" onClick={closeAllMenus} style={{ padding: '0.6rem', borderRadius: '8px', display: 'block' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.9rem' }}>VINE Edition</span>
                    <span style={{ fontSize: '0.65rem', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '10px', fontWeight: 700 }}>Soon</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>Complete school system &amp; fee ledger</span>
                </Link>
              </div>
            )}
          </li>

          <li>
            <NavLink to="/features" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              Features
            </NavLink>
          </li>
          <li>
            <NavLink to="/pricing" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              Pricing
            </NavLink>
          </li>
          <li>
            <NavLink to="/stories" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              Stories
            </NavLink>
          </li>
          <li>
            <NavLink to="/security" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              Security
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              About
            </NavLink>
          </li>

          {/* Resources Desktop Dropdown */}
          <li className="nav-item" style={{ position: 'relative' }}
              onMouseEnter={() => setActiveDropdown('resources')}
              onMouseLeave={() => setActiveDropdown(null)}>
            <button 
              type="button" 
              className={`nav-link btn-link ${activeDropdown === 'resources' ? 'active' : ''}`}
              onClick={() => toggleDropdown('resources')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--dark-navy)',
                padding: '0.4rem 0.65rem',
                borderRadius: '6px'
              }}
            >
              Resources <ChevronDown size={13} />
            </button>
            
            {activeDropdown === 'resources' && (
              <div className="animate-slide-down" style={{
                position: 'absolute', top: '100%', right: '0', background: 'white', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0.85rem', width: '210px', boxShadow: '0 12px 35px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', gap: '0.65rem', zIndex: 100
              }}>
                <Link to="/resources/help" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.85rem' }}>Help Center</Link>
                <Link to="/resources/faq" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.85rem' }}>FAQ</Link>
                <Link to="/resources/blog" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.85rem' }}>Blog</Link>
                <Link to="/resources/documentation" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.85rem' }}>Documentation</Link>
                <Link to="/resources/changelog" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.85rem' }}>Release Notes</Link>
              </div>
            )}
          </li>

          <li>
            <NavLink to="/contact" className="nav-link" onClick={closeAllMenus} style={{ fontSize: '0.875rem', padding: '0.4rem 0.65rem' }}>
              Contact
            </NavLink>
          </li>
        </ul>

        {/* CTA Actions & Hamburger Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="nav-actions">
          <button 
            type="button" 
            className="btn btn-primary nav-cta-btn" 
            onClick={() => navigate('/book-demo')}
            style={{ padding: '0.45rem 1.15rem', fontSize: '0.85rem', fontWeight: 600, borderRadius: '8px' }}
          >
            Book Demo
          </button>

          {/* Premium Hamburger Mobile Menu Toggle Button */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            style={{
              display: 'none',
              background: mobileMenuOpen ? 'var(--primary-blue-light)' : 'rgba(0, 82, 255, 0.06)',
              border: '1px solid rgba(0, 82, 255, 0.15)',
              color: 'var(--primary-blue)',
              cursor: 'pointer',
              padding: '0.5rem',
              borderRadius: '10px',
              transition: 'all 0.2s ease',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

      </div>

      {/* ULTRA-PREMIUM MOBILE DRAWER OVERLAY PANEL */}
      {mobileMenuOpen && (
        <div 
          className="mobile-drawer-overlay animate-fade-in"
          style={{
            position: 'fixed',
            top: 'var(--header-height)',
            left: 0,
            width: '100%',
            height: 'calc(100vh - var(--header-height))',
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            zIndex: 9999,
            padding: '1.25rem 1.25rem 2.5rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            

            {/* 1. PRODUCTS ACCORDION BLOCK */}
            <div style={{ borderRadius: '10px', overflow: 'hidden', background: mobileProductsOpen ? 'var(--bg-light)' : 'transparent', transition: 'background 0.2s ease' }}>
              <button
                type="button"
                onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 0.75rem',
                  background: 'none',
                  border: 'none',
                  fontFamily: 'inherit',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  color: 'var(--dark-navy)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Layers size={18} />
                  </div>
                  <span>Products</span>
                </div>
                <ChevronDown size={18} style={{ transform: mobileProductsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', color: 'var(--text-muted)' }} />
              </button>

              {mobileProductsOpen && (
                <div style={{ padding: '0 0.75rem 0.85rem 3.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Link to="/products/standard" onClick={closeAllMenus} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.95rem' }}>AYAN Edition</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Report cards &amp; assessment suite</span>
                  </Link>
                  <Link to="/products/enterprise" onClick={closeAllMenus} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary-blue)', fontSize: '0.95rem' }}>VINE Edition</span>
                      <span style={{ fontSize: '0.65rem', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '10px', fontWeight: 700 }}>Coming Soon</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Complete school system &amp; fee ledger</span>
                  </Link>
                </div>
              )}
            </div>

            {/* DIRECT LINKS WITH ICONS */}
            <Link 
              to="/features" 
              onClick={closeAllMenus}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0.75rem', textDecoration: 'none', color: 'var(--dark-navy)', fontWeight: 600, fontSize: '1.05rem', borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(9, 9, 11, 0.04)', color: 'var(--dark-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={18} />
                </div>
                <span>Features</span>
              </div>
              <ChevronRight size={16} color="var(--text-light)" />
            </Link>

            <Link 
              to="/pricing" 
              onClick={closeAllMenus}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0.75rem', textDecoration: 'none', color: 'var(--dark-navy)', fontWeight: 600, fontSize: '1.05rem', borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(9, 9, 11, 0.04)', color: 'var(--dark-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookOpen size={18} />
                </div>
                <span>Pricing</span>
              </div>
              <ChevronRight size={16} color="var(--text-light)" />
            </Link>

            <Link 
              to="/stories" 
              onClick={closeAllMenus}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0.75rem', textDecoration: 'none', color: 'var(--dark-navy)', fontWeight: 600, fontSize: '1.05rem', borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(9, 9, 11, 0.04)', color: 'var(--dark-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={18} />
                </div>
                <span>Customer Stories</span>
              </div>
              <ChevronRight size={16} color="var(--text-light)" />
            </Link>

            <Link 
              to="/security" 
              onClick={closeAllMenus}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0.75rem', textDecoration: 'none', color: 'var(--dark-navy)', fontWeight: 600, fontSize: '1.05rem', borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(9, 9, 11, 0.04)', color: 'var(--dark-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={18} />
                </div>
                <span>Security &amp; Privacy</span>
              </div>
              <ChevronRight size={16} color="var(--text-light)" />
            </Link>

            {/* 2. RESOURCES ACCORDION BLOCK */}
            <div style={{ borderRadius: '10px', overflow: 'hidden', background: mobileResourcesOpen ? 'var(--bg-light)' : 'transparent', transition: 'background 0.2s ease' }}>
              <button
                type="button"
                onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 0.75rem',
                  background: 'none',
                  border: 'none',
                  fontFamily: 'inherit',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  color: 'var(--dark-navy)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HelpCircle size={18} />
                  </div>
                  <span>Resources &amp; Support</span>
                </div>
                <ChevronDown size={18} style={{ transform: mobileResourcesOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', color: 'var(--text-muted)' }} />
              </button>

              {mobileResourcesOpen && (
                <div style={{ padding: '0 0.75rem 0.85rem 3.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <Link to="/resources/help" onClick={closeAllMenus} style={{ textDecoration: 'none', color: 'var(--dark-navy)', fontSize: '0.9rem', fontWeight: 500 }}>Help Center</Link>
                  <Link to="/resources/faq" onClick={closeAllMenus} style={{ textDecoration: 'none', color: 'var(--dark-navy)', fontSize: '0.9rem', fontWeight: 500 }}>FAQ</Link>
                  <Link to="/resources/blog" onClick={closeAllMenus} style={{ textDecoration: 'none', color: 'var(--dark-navy)', fontSize: '0.9rem', fontWeight: 500 }}>Blog</Link>
                  <Link to="/resources/documentation" onClick={closeAllMenus} style={{ textDecoration: 'none', color: 'var(--dark-navy)', fontSize: '0.9rem', fontWeight: 500 }}>Documentation</Link>
                  <Link to="/resources/changelog" onClick={closeAllMenus} style={{ textDecoration: 'none', color: 'var(--dark-navy)', fontSize: '0.9rem', fontWeight: 500 }}>Release Notes</Link>
                </div>
              )}
            </div>

            <Link 
              to="/contact" 
              onClick={closeAllMenus}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0.75rem', textDecoration: 'none', color: 'var(--dark-navy)', fontWeight: 600, fontSize: '1.05rem', borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(9, 9, 11, 0.04)', color: 'var(--dark-navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Phone size={18} />
                </div>
                <span>Contact Us</span>
              </div>
              <ChevronRight size={16} color="var(--text-light)" />
            </Link>

          </div>

          {/* ULTRA-PREMIUM ACTION CARD AT BOTTOM OF DRAWER */}
          <div style={{
            marginTop: '1.5rem',
            padding: '1.25rem',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--dark-navy) 0%, #1e293b 100%)',
            color: 'white',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold-accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Transform Your School
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Ready to digitize report cards &amp; fee tracking?
              </div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                Get a personalized demo for your school setup.
              </div>
            </div>

            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => { closeAllMenus(); navigate('/book-demo'); }}
              style={{
                width: '100%',
                padding: '0.85rem',
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              Book a Demo Consultation <ArrowRight size={16} />
            </button>
          </div>

        </div>
      )}
    </nav>
  );
}
