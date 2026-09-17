import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Wallet, Database, ArrowRight, Check, Gift, Clock, MessageCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';

export default function Features() {
  const navigate = useNavigate();

  const featurePillars = [
    {
      title: "Academic Suite",
      badge: "Core Feature",
      description: "A complete reporting system that helps teachers, headteachers, and administrators manage continuous assessment and compile terminal report cards with ease.",
      icon: <BookOpen size={24} />,
      points: [
        "Grades are automatically calculated based on GES SBA assessment weightings — set once and the system handles every calculation.",
        "Student records from KG to JHS 3 are securely stored in one place, covering personal details and academic progress.",
        "Terminal report cards compile with a single click and can be printed (A4 PDF) or sent directly to parents.",
        "Role-based access ensures only authorized staff can enter, review, or edit assessment marks."
      ]
    },
    {
      title: "Offline-First Engine",
      badge: "100% Reliable",
      description: "A resilient architecture engineered to keep your school operating seamlessly during power outages (dumsor) and network downtime.",
      icon: <Database size={24} />,
      points: [
        "Teachers can record raw scores and staff can log student records completely offline without internet.",
        "All records saved offline automatically sync to the cloud database the moment connection is restored.",
        "Student data is encrypted and stored securely on your local device at all times.",
        "Automatic cloud backups prevent any loss of school records, student rosters, or historical grades."
      ]
    },
    {
      title: "Parent & Student Communication",
      badge: "Portal Access",
      description: "Keep parents informed, engaged, and connected to their ward's academic journey with digital terminal report cards and mobile portal access.",
      icon: <MessageCircle size={24} />,
      points: [
        "Parents can access their child's digital terminal report card and academic performance directly from their smartphone.",
        "Direct communication channel between parents and school leadership for fast inquiries and feedback.",
        "Headteachers can broadcast school announcements, circulars, and term notices to parents with one tap."
      ]
    },
    {
      title: "School Referral Rewards",
      badge: "Earn Cash Bonuses",
      description: "Earn instant cash bonuses by recommending Labour Edu App to other school proprietors and headteachers in your district.",
      icon: <Gift size={24} />,
      points: [
        "Earn GHS 20 cash bonus for every verified school that signs up and configures their workspace.",
        "Track your referrals, pending verifications, and total payout balance right from your school dashboard.",
        "Unlimited referral earnings — invite as many private and public schools in your region as you wish.",
        "Instant payout processing via Mobile Money (MoMo) once the referred school completes setup."
      ]
    },
    {
      title: "Financial Records & Fee Ledger",
      tag: "VINE • Coming Soon",
      isComingSoon: true,
      badge: "Enterprise",
      description: "A straightforward accounting workspace that helps school bursars keep accurate fee records, issue instant receipts, and sync parent balance ledgers.",
      icon: <Wallet size={24} />,
      points: [
        "Log school fee collections manually or via MoMo as they are received, and issue printed or SMS receipts instantly.",
        "Track each student's outstanding tuition balance, payment history, and term bills in one place.",
        "Proprietors and headteachers can review full financial ledgers and historical audit trails at any time.",
        "All fee balances and payment histories are securely accessible to parents from their portal once VINE launches."
      ]
    }
  ];

  return (
    <div className="features-page-wrapper">
      <SEO pageKey="features" />
      
      {/* Scoped Responsive Styles for Mobile Excellence */}
      <style>{`
        .features-page-wrapper {
          padding: 7.5rem 0 5rem 0;
        }

        .features-hero-header {
          margin-bottom: 4.5rem;
          max-width: 650px;
        }

        .features-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 3rem 3.5rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          position: relative;
        }

        .features-card.coming-soon {
          border-color: #fde68a;
          background: linear-gradient(180deg, #ffffff 0%, #fffdfa 100%);
        }

        .features-grid-layout {
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 3.5rem;
          align-items: start;
        }

        .feature-icon-wrapper {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          background: var(--primary-blue-light);
          color: var(--primary-blue);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
        }

        .feature-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.25;
          margin: 0 0 0.85rem 0;
          letter-spacing: -0.02em;
        }

        .feature-desc {
          font-size: 0.95rem;
          color: #64748b;
          line-height: 1.65;
          margin: 0 0 1.5rem 0;
        }

        .feature-points-container {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .feature-point-item {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 1rem 1.15rem;
          transition: border-color 0.2s ease;
        }

        .feature-point-item:hover {
          border-color: #cbd5e1;
        }

        .feature-check-icon {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #dbeafe;
          color: #0052FF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .feature-point-text {
          font-size: 0.92rem;
          color: #334155;
          line-height: 1.6;
          font-weight: 500;
        }

        /* Mobile Screens Optimization (< 850px) */
        @media (max-width: 850px) {
          .features-page-wrapper {
            padding: 5.5rem 0 3.5rem 0;
          }
          .features-hero-header {
            margin-bottom: 3rem;
            text-align: left;
          }
          .features-card {
            padding: 1.5rem 1.25rem;
            border-radius: 14px;
          }
          .features-grid-layout {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .feature-icon-wrapper {
            width: 44px;
            height: 44px;
            border-radius: 10px;
            margin-bottom: 0.75rem;
          }
          .feature-title {
            font-size: 1.35rem;
            margin-bottom: 0.65rem;
          }
          .feature-desc {
            font-size: 0.9rem;
            line-height: 1.6;
            margin-bottom: 1.25rem;
          }
          .feature-point-item {
            padding: 0.85rem 0.95rem;
            gap: 10px;
            border-radius: 10px;
          }
          .feature-point-text {
            font-size: 0.88rem;
            line-height: 1.55;
          }
        }
      `}</style>

      <div className="container">
        
        {/* Header */}
        <div className="section-header features-hero-header">
          <span className="badge">Modules &amp; Architecture</span>
          <h2 style={{ letterSpacing: '-0.03em' }}>Designed for Ghanaian School Excellence.</h2>
          <p>
            An in-depth look at the technologies powering automated GES continuous assessment, terminal report compilation, offline sync, and financial auditing.
          </p>
        </div>

        {/* Feature Grid Categories */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '5rem' }}>
          {featurePillars.map((pillar, idx) => (
            <div 
              key={idx} 
              className={`features-card ${pillar.isComingSoon ? 'coming-soon' : ''}`}
            >
              <div className="features-grid-layout">
                
                {/* Left Info Column */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div className="feature-icon-wrapper">
                      {pillar.icon}
                    </div>

                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {pillar.tag && (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: '#fef3c7',
                          color: '#b45309',
                          border: '1px solid #fde68a',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: '20px'
                        }}>
                          <Clock size={11} /> {pillar.tag}
                        </span>
                      )}
                      {pillar.badge && !pillar.tag && (
                        <span style={{
                          background: '#eff6ff',
                          color: '#2563eb',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: '20px',
                          border: '1px solid #bfdbfe'
                        }}>
                          {pillar.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="feature-title">
                    {pillar.title}
                  </h3>
                  <p className="feature-desc">
                    {pillar.description}
                  </p>

                  {pillar.isComingSoon ? (
                    <button
                      type="button"
                      onClick={() => navigate('/products/enterprise')}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.82rem', padding: '0.5rem 1rem', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                    >
                      Join VINE Waitlist <ArrowRight size={14} />
                    </button>
                  ) : (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                      <CheckCircle2 size={15} color="#059669" />
                      <span>Active on AYAN Standard Edition</span>
                    </div>
                  )}
                </div>

                {/* Right Points Container */}
                <div className="feature-points-container">
                  {pillar.points.map((point, pIdx) => (
                    <div key={pIdx} className="feature-point-item">
                      <div className="feature-check-icon">
                        <Check size={13} strokeWidth={3} />
                      </div>
                      <span className="feature-point-text">{point}</span>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Call to Action Banner */}
        <div className="card text-center" style={{ border: 'none', background: 'var(--dark-navy)', color: 'var(--white)', padding: '3.5rem 2rem', borderRadius: '16px' }}>
          <span style={{ background: 'rgba(0, 82, 255, 0.2)', color: '#38bdf8', padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700, display: 'inline-block', marginBottom: '1rem' }}>
            Get Started Today
          </span>
          <h3 style={{ marginBottom: '1rem', color: 'var(--white)', fontSize: '2rem', fontWeight: 800 }}>Ready to configure Labour Edu App?</h3>
          <p style={{ maxWidth: '520px', margin: '0 auto 2.5rem', color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Book a virtual meeting or WhatsApp consultation to discuss your school setup and claim your first term free trial.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')} style={{ padding: '0.75rem 1.75rem' }}>
              Book Demo Walkthrough
            </button>
            <a 
              href="https://wa.me/233245660622?text=Hello%20Labour%20Edu!%20I'm%20exploring%20the%20Features%20page%20and%20want%20to%20set%20up%20my%20school."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary" 
              style={{ borderColor: '#334155', color: '#ffffff', background: '#1e293b', padding: '0.75rem 1.5rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              Chat on WhatsApp <ArrowRight size={15} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}

