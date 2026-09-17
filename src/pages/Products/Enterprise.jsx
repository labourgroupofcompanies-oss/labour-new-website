import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, Check, Wallet, Users, Key, ShieldCheck, 
  ArrowRight, Clock, Bell, MessageSquare, FileText, Landmark
} from 'lucide-react';
import SEO from '../../components/SEO';

export default function EnterpriseEdition() {
  const navigate = useNavigate();

  const whatsappWaitlistUrl = `https://wa.me/233245660622?text=${encodeURIComponent("Hello Labour Edu! I want to join the Priority Waitlist for the VINE Edition (Complete School System & Fee Accounting).")}`;

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="enterprise" />
      <div className="container">
        
        {/* Hero Section */}
        <div style={{ maxWidth: '850px', marginBottom: '4rem' }} className="animate-slide-up">
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            background: '#fef3c7', 
            color: '#b45309', 
            padding: '0.4rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.85rem', 
            fontWeight: '700', 
            marginBottom: '1.25rem' 
          }}>
            <Clock size={16} />
            <span>Coming Soon • Enterprise Rollout</span>
          </div>

          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3.2rem', lineHeight: '1.1' }}>
            VINE: Complete School Management &amp; Fee Ledger
          </h1>

          <p className="lead" style={{ maxWidth: '700px', fontSize: '1.2rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            We are finalizing the <strong>VINE Edition</strong> for Ghanaian schools that require an all-in-one platform covering bursar fee collection, accountant ledgers, parent billing, and academic reporting.
          </p>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <a 
              href={whatsappWaitlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary" 
              style={{ padding: '0.85rem 1.8rem', fontSize: '0.95rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              Join Priority Waitlist <ArrowRight size={16} />
            </a>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/products/standard')} 
              style={{ padding: '0.85rem 1.8rem', fontSize: '0.95rem' }}
            >
              Explore AYAN Edition (Available Now)
            </button>
          </div>
        </div>

        {/* Coming Soon Notice Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem 3rem',
          marginBottom: '5rem',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '2rem'
        }}>
          <div style={{ maxWidth: '580px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#93c5fd', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Sparkles size={18} /> In Active Co-Design with Leading Schools
            </div>
            <h3 style={{ color: '#ffffff', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 0.75rem 0' }}>
              Be the First School to Access VINE
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '0.95rem', margin: 0, lineHeight: '1.6' }}>
              Early pilot schools receive free priority onboarding, direct feedback implementation with our development team, and guaranteed grandfathered termly pricing.
            </p>
          </div>
          <div>
            <button 
              type="button" 
              className="btn" 
              onClick={() => navigate('/book-demo')}
              style={{ background: '#ffffff', color: 'var(--dark-navy)', fontWeight: 700, padding: '0.85rem 1.75rem', fontSize: '0.95rem' }}
            >
              Request Pilot Demo
            </button>
          </div>
        </div>

        {/* What VINE Will Include Grid */}
        <div style={{ marginBottom: '5rem' }}>
          <div className="section-header" style={{ marginBottom: '3rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Upcoming Capabilities</span>
            <h2 style={{ fontSize: '2.2rem', letterSpacing: '-0.02em' }}>
              What to Expect in the VINE Edition
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Engineered to replace fragmented bookkeeping software, physical receipt books, and disconnected spreadsheets.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            
            {/* Feature 1 */}
            <div className="card" style={{ background: 'var(--white)', padding: '2rem' }}>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}>
                <Wallet size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--dark-navy)', marginBottom: '0.75rem' }}>
                Accountant &amp; Bursar Workspace
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
                Manually record fee installments, generate numbered electronic receipts on the spot, and keep a transparent history of every cedi collected.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card" style={{ background: 'var(--white)', padding: '2rem' }}>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}>
                <Users size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--dark-navy)', marginBottom: '0.75rem' }}>
                Instant Parent Billing Sync
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
                Guardians access their student's ledger directly on their mobile phone. Outstanding balances and payment receipts update in real-time.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card" style={{ background: 'var(--white)', padding: '2rem' }}>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}>
                <FileText size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--dark-navy)', marginBottom: '0.75rem' }}>
                All AYAN Academic Tools Included
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
                Everything in the AYAN edition — teacher mark submissions, GES SBA grading, remarks, and PDF report cards — comes fully built into VINE.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="card" style={{ background: 'var(--white)', padding: '2rem' }}>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}>
                <ShieldCheck size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--dark-navy)', marginBottom: '0.75rem' }}>
                Audit Trails &amp; Role-Based Security
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
                Headteachers and proprietors maintain full control with tamper-proof audit trails, permission keys, and 30-year active archive protection.
              </p>
            </div>

          </div>
        </div>

        {/* Current Alternative: Start with AYAN */}
        <div className="card text-center animate-slide-up" style={{ 
          background: 'var(--bg-light)', 
          border: '1px solid var(--border-light)', 
          padding: '4rem 2rem', 
          borderRadius: 'var(--radius-lg)' 
        }}>
          <div style={{ maxWidth: '650px', margin: '0 auto' }}>
            <span style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', color: 'var(--primary-blue)', fontWeight: 700, display: 'block', marginBottom: '0.75rem' }}>
              Need Report Cards This Term?
            </span>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '1rem', letterSpacing: '-0.02em', color: 'var(--dark-navy)' }}>
              Start with AYAN Edition Today
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', margin: '0 auto 2.5rem', lineHeight: '1.6' }}>
              You don't need to wait for VINE to modernize your school! Set up your AYAN workspace in 24 hours to generate and print GES SBA terminal report cards with your first term 100% free.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={() => navigate('/products/standard')}
                style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }}
              >
                Explore AYAN Edition <ArrowRight size={16} />
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => navigate('/book-demo')}
                style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }}
              >
                Book Guided Demonstration
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
