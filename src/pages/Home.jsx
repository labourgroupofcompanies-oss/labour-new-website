import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  ArrowRight,
  FileText,
  Users,
  Calculator,
  MessageCircle,
  BookOpen,
  Gamepad2,
  Maximize2,
  ExternalLink,
  Gift,
  Share2,
  Wallet,
} from 'lucide-react';
import SEO from '../components/SEO';
import FaqAccordion from '../components/FaqAccordion';
import ReportCardModal from '../components/ReportCardModal';
import AdSlot from '../components/AdSlot';

const CUSTOMER_JOURNEY = [
  {
    step: '01',
    title: 'Register Your School',
    description: 'Fill a quick form with your details to get your school account and download link.',
  },
  {
    step: '02',
    title: 'Set Up the School',
    description: 'Add your classes, subjects, teachers, and learners in minutes.',
  },
  {
    step: '03',
    title: 'Invite Teachers',
    description: 'Share each teacher’s login details so they enter scores for their own subjects.',
  },
  {
    step: '04',
    title: 'Start Using Labour Edu',
    description: 'Enter scores once. Totals, grades, positions, and PDF report cards generate automatically.',
  },
  {
    step: '05',
    title: 'Get Remote Assistance',
    description: 'Fast WhatsApp support and short video guides whenever your staff need help.',
  },
];

const HOME_FAQS = [
  {
    question: 'How do I download Labour Edu?',
    answer:
      'Click Download, fill in your personal and school details, and we will send your school account and download link immediately.',
  },
  {
    question: 'Does it follow the GES SBA 50:50 system?',
    answer:
      'Yes. Class scores and exam marks are scaled automatically to compute totals, grades, remarks, and positions.',
  },
  {
    question: 'Can teachers enter scores on their own?',
    answer:
      'Yes. Every teacher gets their own login and only enters marks for the classes and subjects assigned to them.',
  },
  {
    question: 'Do we get help with setup?',
    answer:
      'Yes. We provide direct WhatsApp remote assistance (+233 24 566 0622) and short step-by-step tutorials.',
  },
  {
    question: 'How does the Labour Edu referral program work?',
    answer:
      'Sign up on the Agent Portal (portal.labouredu.com/agent) and refer schools to Labour Edu. You earn 50% commission on every school you refer as soon as that school completes its first subscription.',
  },
];

const REFERRAL_STEPS = [
  {
    step: '01',
    title: 'Join the Agent Portal',
    description: 'Create your agent account at portal.labouredu.com/agent in minutes.',
  },
  {
    step: '02',
    title: 'Refer Any School',
    description: 'Introduce Labour Edu to headteachers or school owners and submit your referrals.',
  },
  {
    step: '03',
    title: 'Earn 50% Commission',
    description: 'Receive 50% of the first subscription fee for every school you refer once they subscribe.',
  },
];

export default function Home() {
  const [showSampleModal, setShowSampleModal] = useState(false);

  return (
    <div>
      <SEO pageKey="home" />

      {/* 1. HERO — Discover Labour Edu */}
      <section className="section" style={{ paddingTop: '2.75rem', paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="hero-split-grid">
            <div>
              <span className="badge">Report Card System for Schools</span>
              <h1 style={{ marginBottom: '0.85rem' }}>
                Print accurate report cards in minutes.
              </h1>
              <p className="lead" style={{ marginBottom: '1.5rem' }}>
                Teachers enter scores. Labour Edu calculates grades, positions, and prints clean
                GES report cards automatically—no more late nights or manual errors.
              </p>

              <div className="hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.35rem' }}>
                <Link to="/register" className="btn btn-primary" style={{ padding: '0.85rem 1.4rem' }}>
                  <Download size={17} />
                  <span>Download &amp; Register School</span>
                </Link>
                <Link to="/guide" className="btn btn-secondary" style={{ padding: '0.85rem 1.35rem' }}>
                  <span>How It Works</span>
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.1rem',
                  fontSize: '0.86rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--success)" /> GES SBA ready
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--success)" /> Teacher logins
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--success)" /> WhatsApp support
                </span>
              </div>
            </div>

            {/* Embedded PDF Viewer — Sample Terminal Report Cards */}
            <div
              style={{
                backgroundColor: 'var(--bg-light)',
                border: '1px solid var(--border-light)',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  padding: '0.8rem 1rem',
                  borderBottom: '1px solid var(--border-light)',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={15} color="var(--primary-blue)" />
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--dark-navy)' }}>
                    Sample Report Cards (PDF)
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowSampleModal(true)}
                    className="btn-link"
                    style={{ fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    <Maximize2 size={13} /> Full screen
                  </button>
                  <a
                    href="/assets/sample-report-card.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-link"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <ExternalLink size={13} /> Open PDF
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
                      <p style={{ marginBottom: '1rem', fontSize: '0.92rem' }}>
                        Tap below to view the sample report card PDF.
                      </p>
                      <a
                        href="/assets/sample-report-card.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <Download size={15} /> Open Sample PDF
                      </a>
                    </div>
                  </iframe>
                </object>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KEY BENEFITS */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.25rem' }}>
            <h2>End report card stress for good</h2>
            <p>One simple system built to make vacation week effortless.</p>
          </div>

          <div className="grid grid-3">
            <div className="card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--primary-blue-light)',
                  color: 'var(--primary-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '0.85rem',
                }}
              >
                <Calculator size={19} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Zero Calculation Errors</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Totals, grades, positions, and averages are computed automatically.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--primary-blue-light)',
                  color: 'var(--primary-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '0.85rem',
                }}
              >
                <Users size={19} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Teachers Enter Directly</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Every teacher logs in and enters marks for their assigned subjects only.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--primary-blue-light)',
                  color: 'var(--primary-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '0.85rem',
                }}
              >
                <FileText size={19} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>Print-Ready PDFs</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Generate clean terminal report cards with your school header in one click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE 5-STEP CUSTOMER JOURNEY */}
      <section className="section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.25rem' }}>
            <h2>Get started in 5 simple steps</h2>
            <p>From registration to printing your first report cards.</p>
          </div>

          <div className="journey-cards-wrap">
            {CUSTOMER_JOURNEY.map((item) => (
              <div key={item.step} className="journey-card">
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--primary-blue)',
                    backgroundColor: 'var(--primary-blue-light)',
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    marginBottom: '0.65rem',
                  }}
                >
                  Step {item.step}
                </div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55 }}>{item.description}</p>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '2rem',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '0.85rem',
            }}
          >
            <Link to="/register" className="btn btn-primary">
              <Download size={16} />
              <span>Register Your School</span>
            </Link>
            <Link to="/guide" className="btn btn-secondary">
              <span>View Setup Guide</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="container">
        <AdSlot slot="home-middle" />
      </div>

      {/* 4. REFERRAL & AGENT PROGRAM */}
      <section
        id="referral"
        className="section"
        style={{
          scrollMarginTop: 'var(--header-height)',
          background: 'linear-gradient(135deg, #0f172a 0%, #172554 60%, #1e3a8a 100%)',
          color: '#ffffff',
        }}
      >
        <div className="container">
          <div className="referral-split-grid">
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '0.35rem 0.85rem',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(251, 191, 36, 0.14)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                  color: '#fcd34d',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  marginBottom: '1rem',
                }}
              >
                <Gift size={14} /> Referral &amp; Agent Program
              </span>

              <h2 style={{ color: '#ffffff', marginBottom: '0.85rem' }}>
                Refer schools and earn <span style={{ color: '#fcd34d' }}>50% commission</span>
              </h2>

              <p
                style={{
                  color: '#cbd5e1',
                  fontSize: '1rem',
                  lineHeight: 1.65,
                  marginBottom: '1.35rem',
                  maxWidth: '540px',
                }}
              >
                Know schools, headteachers, or proprietors looking for a faster way to print GES
                report cards? Refer them to Labour Edu and get <strong style={{ color: '#ffffff' }}>50% on every school you refer</strong> upon
                that school’s first subscription.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  marginBottom: '1.75rem',
                  fontSize: '0.92rem',
                  color: '#e2e8f0',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="#4ade80" style={{ flexShrink: 0 }} />
                  <span>50% payout on every referred school’s first subscription</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="#4ade80" style={{ flexShrink: 0 }} />
                  <span>No cap—earn on all schools you refer</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="#4ade80" style={{ flexShrink: 0 }} />
                  <span>Track referrals and payouts directly in the Agent Portal</span>
                </span>
              </div>

              <div className="hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <a
                  href="https://portal.labouredu.com/agent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                    fontWeight: 700,
                    padding: '0.85rem 1.45rem',
                  }}
                >
                  <Share2 size={16} />
                  <span>Open Agent Portal</span>
                  <ExternalLink size={15} />
                </a>
                <a
                  href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20would%20like%20to%20join%20the%20school%20referral%20program."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    color: '#ffffff',
                    fontWeight: 600,
                    padding: '0.85rem 1.35rem',
                  }}
                >
                  <MessageCircle size={16} />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right Card — Commission Highlight + 3 Steps */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: '14px',
                padding: '1.75rem',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  paddingBottom: '1.25rem',
                  marginBottom: '1.25rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#93c5fd', fontWeight: 600 }}>
                    Referral Commission
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, color: '#fcd34d', marginTop: '0.2rem' }}>
                    50%
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                    Per school, on their first subscription
                  </div>
                </div>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(251, 191, 36, 0.15)',
                    color: '#fcd34d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Wallet size={24} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {REFERRAL_STEPS.map((item) => (
                  <div key={item.step} style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        backgroundColor: '#fcd34d',
                        borderRadius: '6px',
                        padding: '0.22rem 0.5rem',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.96rem', color: '#ffffff', marginBottom: '0.15rem' }}>
                        {item.title}
                      </div>
                      <p style={{ margin: 0, fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BLOG & GAMES */}
      <section className="section section-muted">
        <div className="container">
          <div className="grid grid-2">
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', color: 'var(--primary-blue)', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <BookOpen size={17} /> Education Blog
                </div>
                <h3 style={{ marginBottom: '0.45rem' }}>GES SBA &amp; School Guides</h3>
                <p style={{ fontSize: '0.92rem', marginBottom: '1.15rem' }}>
                  Practical tips on continuous assessment, BECE grading, and faster report preparation.
                </p>
              </div>
              <div>
                <Link to="/blog" className="btn btn-secondary">
                  Read Blog <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', color: 'var(--primary-blue)', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <Gamepad2 size={17} /> Educational Games
                </div>
                <h3 style={{ marginBottom: '0.45rem' }}>Free Student Brain Games</h3>
                <p style={{ fontSize: '0.92rem', marginBottom: '1.15rem' }}>
                  Mental Math, Spelling Bee, Ghana Quiz, and Memory Match—playable right in the browser.
                </p>
              </div>
              <div>
                <Link to="/games" className="btn btn-secondary">
                  Play Games <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="section">
        <div className="container" style={{ maxWidth: '780px' }}>
          <div className="section-header" style={{ marginBottom: '1.75rem' }}>
            <h2>Quick Answers</h2>
          </div>
          <FaqAccordion items={HOME_FAQS} />
        </div>
      </section>

      {/* 6. BOTTOM CTA */}
      <section
        style={{
          backgroundColor: '#f8fafc',
          borderTop: '1px solid var(--border-light)',
          padding: '3rem 0',
        }}
      >
        <div className="container text-center" style={{ maxWidth: '620px' }}>
          <h2 style={{ marginBottom: '0.6rem' }}>Ready for faster report cards this term?</h2>
          <p style={{ marginBottom: '1.5rem' }}>
            Register your school to get the app, or message us on WhatsApp.
          </p>
          <div className="hero-actions" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/register" className="btn btn-primary">
              <Download size={16} />
              <span>Download &amp; Register</span>
            </Link>
            <a
              href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20would%20like%20to%20register%20my%20school%20for%20the%20report%20card%20system."
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 600 }}
            >
              <MessageCircle size={16} />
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
