import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import FaqAccordion from '../components/FaqAccordion';
import ReportCardModal from '../components/ReportCardModal';
import AdSlot from '../components/AdSlot';

const BENEFITS = [
  {
    icon: 'fa-solid fa-calculator',
    title: 'Auto Calculations',
    description: 'Totals, grades, and positions computed automatically.',
  },
  {
    icon: 'fa-solid fa-chalkboard-user',
    title: 'Teacher Logins',
    description: 'Teachers enter marks directly for their assigned subjects.',
  },
  {
    icon: 'fa-solid fa-print',
    title: 'Print-Ready PDFs',
    description: 'Clean terminal report cards with your school header.',
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'fa-solid fa-school',
    title: 'Register',
    description: 'Submit school details to get your download link.',
  },
  {
    num: '02',
    icon: 'fa-solid fa-layer-group',
    title: 'Set Up',
    description: 'Add classes, subjects, and learners in minutes.',
  },
  {
    num: '03',
    icon: 'fa-solid fa-user-plus',
    title: 'Invite Staff',
    description: 'Share logins so teachers enter their own scores.',
  },
  {
    num: '04',
    icon: 'fa-solid fa-file-arrow-down',
    title: 'Print',
    description: 'Generate and print PDF report cards in one click.',
  },
];

const RESOURCES = [
  {
    icon: 'fa-solid fa-book-open-reader',
    title: 'Labour Learn',
    description: 'Free Basic 1–JHS 3 English & Phonics lessons.',
    to: '/learn',
    cta: 'Start Learning',
  },
  {
    icon: 'fa-solid fa-sliders',
    title: 'SBA & BECE Tools',
    description: 'Free 50:50 score and BECE aggregate calculators.',
    to: '/tools',
    cta: 'Open Tools',
  },
  {
    icon: 'fa-solid fa-newspaper',
    title: 'Education Blog',
    description: 'Short guides on GES SBA, grading, and school setup.',
    to: '/blog',
    cta: 'Read Blog',
  },
];

const HOME_FAQS = [
  {
    question: 'How do I download Labour Edu?',
    answer: 'Click Download & Register, fill in your school details, and receive your account and download link right away.',
  },
  {
    question: 'Does it follow the GES SBA 50:50 system?',
    answer: 'Yes. Class and exam scores scale automatically into totals, grades, remarks, and positions.',
  },
  {
    question: 'Can teachers enter scores on their own?',
    answer: 'Yes. Each teacher gets a personal login for their assigned classes and subjects only.',
  },
  {
    question: 'Do we get help with setup?',
    answer: 'Yes. Direct WhatsApp support (+233 24 566 0622) and short video guides are included.',
  },
];

export default function Home() {
  const [showSampleModal, setShowSampleModal] = useState(false);

  return (
    <div className="home-page">
      <SEO pageKey="home" />

      {/* 1. HERO */}
      <section className="home-hero">
        <div className="container">
          <div className="hero-split-grid">
            <div>
              <span className="home-pill">
                <i className="fa-solid fa-graduation-cap" aria-hidden="true" />
                GES Report Card System
              </span>
              <h1 className="home-hero-title">Report cards in minutes.</h1>
              <p className="home-hero-sub">
                Teachers enter scores once. Labour Edu calculates grades, positions, and prints clean GES PDFs.
              </p>

              <div className="home-hero-cta">
                <Link to="/register" className="btn btn-primary">
                  <i className="fa-solid fa-download" aria-hidden="true" />
                  <span>Download &amp; Register</span>
                </Link>
                <Link to="/guide" className="btn btn-secondary">
                  <span>How It Works</span>
                  <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>

              <div className="home-trust-row">
                <span className="home-trust-item">
                  <i className="fa-solid fa-circle-check" aria-hidden="true" /> GES SBA 50:50
                </span>
                <span className="home-trust-item">
                  <i className="fa-solid fa-circle-check" aria-hidden="true" /> Teacher Logins
                </span>
                <span className="home-trust-item">
                  <i className="fa-solid fa-circle-check" aria-hidden="true" /> WhatsApp Support
                </span>
              </div>
            </div>

            {/* Sample Report Card PDF */}
            <div className="home-pdf-card">
              <div className="home-pdf-bar">
                <span className="home-pdf-title">
                  <i className="fa-solid fa-file-pdf" aria-hidden="true" />
                  Sample Report Card
                </span>
                <div className="home-pdf-actions">
                  <button
                    type="button"
                    onClick={() => setShowSampleModal(true)}
                    className="home-pdf-action"
                  >
                    <i className="fa-solid fa-expand" aria-hidden="true" /> Full screen
                  </button>
                  <a
                    href="/assets/sample-report-card.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="home-pdf-action"
                  >
                    <i className="fa-solid fa-up-right-from-square" aria-hidden="true" /> Open PDF
                  </a>
                </div>
              </div>

              <div className="pdf-preview-frame">
                <object
                  data="/assets/sample-report-card.pdf#toolbar=1&navpanes=0&view=FitH"
                  type="application/pdf"
                  width="100%"
                  height="100%"
                  aria-label="Sample Terminal Report Cards PDF Viewer"
                  style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                >
                  <iframe
                    src="/assets/sample-report-card.pdf#toolbar=1&navpanes=0&view=FitH"
                    title="Sample Terminal Report Cards PDF Viewer"
                    width="100%"
                    height="100%"
                    style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                  >
                    <div style={{ padding: '2rem', textAlign: 'center' }}>
                      <a
                        href="/assets/sample-report-card.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <i className="fa-solid fa-download" aria-hidden="true" /> Open Sample PDF
                      </a>
                    </div>
                  </iframe>
                </object>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BENEFITS */}
      <section className="home-section">
        <div className="container">
          <div className="home-section-head">
            <h2>Built for stress-free vacation week</h2>
            <p>Everything your school needs in one simple platform.</p>
          </div>

          <div className="grid grid-3">
            {BENEFITS.map((item) => (
              <div key={item.title} className="home-feature-card">
                <div className="home-icon-box">
                  <i className={item.icon} aria-hidden="true" />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="home-section-alt">
        <div className="container">
          <div className="home-section-head">
            <h2>Get started in 4 steps</h2>
            <p>From registration to printing report cards.</p>
          </div>

          <div className="home-steps-grid">
            {STEPS.map((step) => (
              <div key={step.num} className="home-step-card">
                <div className="home-step-top">
                  <span className="home-step-num">{step.num}</span>
                  <i className={`${step.icon} home-step-icon`} aria-hidden="true" />
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/register" className="btn btn-primary">
              <i className="fa-solid fa-download" aria-hidden="true" />
              <span>Register School</span>
            </Link>
            <Link to="/guide" className="btn btn-secondary">
              <i className="fa-solid fa-book" aria-hidden="true" />
              <span>Setup Guide</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="container">
        <AdSlot slot="home-middle" />
      </div>

      {/* 4. REFERRAL */}
      <section id="referral" className="home-section" style={{ scrollMarginTop: 'var(--header-height)' }}>
        <div className="container">
          <div className="home-referral-card">
            <div style={{ flex: '1 1 320px' }}>
              <span className="home-referral-badge">
                <i className="fa-solid fa-gift" aria-hidden="true" />
                Referral Program
              </span>
              <h2>Refer schools &amp; earn 50%</h2>
              <p>Earn 50% commission on every school’s first subscription—no cap.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <a
                  href="https://portal.labouredu.com/agent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn home-btn-amber"
                >
                  <i className="fa-solid fa-share-nodes" aria-hidden="true" />
                  <span>Agent Portal</span>
                  <i className="fa-solid fa-up-right-from-square" aria-hidden="true" />
                </a>
                <a
                  href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20would%20like%20to%20join%20the%20school%20referral%20program."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn home-btn-ghost-dark"
                >
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="home-referral-stat">
              <div className="home-referral-pct">50%</div>
              <span>Per referred school</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FREE RESOURCES */}
      <section className="home-section-alt">
        <div className="container">
          <div className="home-section-head">
            <h2>Free resources</h2>
            <p>Tools, lessons, and guides for Ghanaian schools.</p>
          </div>

          <div className="grid grid-3">
            {RESOURCES.map((item) => (
              <div key={item.title} className="home-resource-card">
                <div>
                  <div className="home-icon-box">
                    <i className={item.icon} aria-hidden="true" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <Link to={item.to} className="home-resource-link">
                  <span>{item.cta}</span>
                  <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="home-section">
        <div className="container" style={{ maxWidth: '720px' }}>
          <div className="home-section-head">
            <h2>Quick answers</h2>
          </div>
          <FaqAccordion items={HOME_FAQS} />
        </div>
      </section>

      {/* 7. BOTTOM CTA */}
      <section className="home-bottom-cta">
        <div className="container" style={{ maxWidth: '540px' }}>
          <h2>Ready for faster report cards?</h2>
          <p>Register your school or chat with us on WhatsApp.</p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/register" className="btn btn-primary">
              <i className="fa-solid fa-download" aria-hidden="true" />
              <span>Download &amp; Register</span>
            </Link>
            <a
              href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20would%20like%20to%20register%20my%20school%20for%20the%20report%20card%20system."
              target="_blank"
              rel="noopener noreferrer"
              className="btn home-btn-whatsapp"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {showSampleModal && (
        <ReportCardModal isOpen={showSampleModal} onClose={() => setShowSampleModal(false)} />
      )}
    </div>
  );
}
