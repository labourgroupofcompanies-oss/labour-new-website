import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, ShieldCheck, Database, Sparkles, Check, 
  FileText, CreditCard, RefreshCw, CheckCircle2, Award, Users, Play, Eye
} from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion';
import AnimatedCounter from '../components/AnimatedCounter';
import SEO from '../components/SEO';
import ReportCardModal from '../components/ReportCardModal';

export default function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'fees' | 'offline'
  const [showReportCardModal, setShowReportCardModal] = useState(false);

  const homeFaq = [
    {
      question: "How do we register our school and get started?",
      answer: "Registration takes 3 simple steps: (1) Click 'Book a Guided Demo' or message us directly on WhatsApp (+233 24 566 0622). (2) Share your student class lists or Excel sheets with our onboarding specialist. (3) Within 24 hours, your school workspace and teacher accounts are fully configured and ready to use — with your first full academic term 100% free!"
    },
    {
      question: "How does the Offline capability work during power outages (dumsor) or network cuts?",
      answer: "Labour Edu App operates on a native Offline-First engine. Teachers can enter marks and remarks, and headteachers can compile report cards completely offline without internet. All records are securely saved on your device and automatically sync to the cloud database the moment connection is restored."
    },
    {
      question: "What portals are included for school staff, headteachers, and parents?",
      answer: "Labour Edu provides 4 dedicated, role-tailored portals: (1) Headteacher Portal — real-time school statistics, grade approvals, and batch report card printing; (2) Teacher Portal — mobile-friendly 1-tap score and remark entry; (3) Parent & Student Portal — digital report card access, attendance, and fee status; and (4) Bursar/Accountant Portal (VINE Edition) — fee logging and instant receipts."
    },
    {
      question: "Do teachers need laptops, or can they enter scores on their mobile phones?",
      answer: "Teachers do not need laptops or desktop computers. The teacher portal is built specifically for smartphones (Android & iPhone). Teachers simply tap to select their class and enter marks in seconds, requiring zero complex software training."
    },
    {
      question: "Does the terminal report card conform to the official Ghana Education Service (GES) SBA standard?",
      answer: "Yes. AYAN automatically calculates Continuous Assessment (50% Class SBA) and End-of-Term Exams (50%) matching official GES grading bands (1–9), class positions, and remarks for Kindergarten, Primary (Basic 1–6), and JHS 1–3, with 1-click batch PDF printing on standard A4 paper."
    },
    {
      question: "How does the 'First Full Term Free' guarantee work?",
      answer: "Your school gets complete, unrestricted access to the software for an entire academic term at zero cost. We onboard all your classes, import student registers, and train your staff for free. There are no credit cards, contracts, or upfront fees required."
    }
  ];

  return (
    <div className="home-page">
      <SEO pageKey="home" />

      {/* 1. ULTRA-HIGH CONVERTING HERO SECTION */}
      <section className="section" style={{ paddingTop: '5.5rem', paddingBottom: '5rem', background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          
          {/* Social Proof Trust Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--primary-blue-light)',
            border: '1px solid var(--primary-blue-border)',
            padding: '6px 16px',
            borderRadius: '30px',
            marginBottom: '1.75rem',
            boxShadow: '0 2px 8px rgba(0, 82, 255, 0.08)'
          }}>
            <Sparkles size={15} color="var(--primary-blue)" />
            <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--primary-blue)', letterSpacing: '0.04em' }}>
              Trusted by 120+ Schools across Ghana
            </span>
          </div>

          {/* Main Converting Headline */}
          <h1 style={{ 
            fontSize: '3.75rem', 
            fontWeight: 800, 
            lineHeight: 1.12, 
            letterSpacing: '-0.035em', 
            marginBottom: '1.5rem', 
            maxWidth: '920px',
            color: 'var(--dark-navy)'
          }}>
            From Mark Entry to Report Cards &amp; Fee Receipts &mdash; <span style={{ background: 'linear-gradient(135deg, var(--primary-blue) 0%, #1e40af 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Done in Minutes.</span>
          </h1>

          {/* Value Subheadline */}
          <p className="lead" style={{ 
            fontSize: '1.25rem', 
            lineHeight: 1.65, 
            color: 'var(--text-muted)', 
            maxWidth: '680px', 
            marginBottom: '2.5rem' 
          }}>
            The premier school management platform built for Ghanaian educators. Compile terminal report cards, track student fees, and issue instant receipts &mdash; even without internet.
          </p>

          {/* Primary Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '2rem' }}>
            <button 
              type="button" 
              className="btn btn-primary" 
              onClick={() => navigate('/book-demo')}
              style={{ padding: '0.9rem 2rem', fontSize: '1rem', fontWeight: 700, borderRadius: '10px', boxShadow: '0 6px 20px rgba(0, 82, 255, 0.28)' }}
            >
              Book a Guided Demo <ArrowRight size={18} />
            </button>
            <button 
              type="button" 
              className="btn" 
              onClick={() => setShowReportCardModal(true)}
              style={{ padding: '0.9rem 1.75rem', fontSize: '1rem', fontWeight: 600, borderRadius: '10px', background: '#eff6ff', color: 'var(--primary-blue)', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Eye size={18} /> Preview Sample Report Card
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/pricing')}
              style={{ padding: '0.9rem 1.75rem', fontSize: '1rem', fontWeight: 600, borderRadius: '10px' }}
            >
              View Pricing &amp; Plans
            </button>
          </div>

          {/* Micro-Trust Guarantees */}
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={16} color="var(--primary-blue)" /> First Term Free for New Schools</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={16} color="var(--primary-blue)" /> 100% Offline-First Ready</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={16} color="var(--primary-blue)" /> DPA Act 843 Compliant</span>
          </div>

        </div>
      </section>


      {/* 2. SCALE BANNER */}
      <section className="scale-banner-section" style={{
        padding: '3.5rem 0',
        background: 'var(--dark-navy)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
        <div className="container">
          <div className="scale-banner-grid">
            {[
              { value: 120, suffix: '+', label: 'Schools in Ghana' },
              { value: 45000, suffix: '+', label: 'Active Learners' },
              { value: 2500, suffix: '+', label: 'Onboarded Teachers' },
              { value: 180000, suffix: '+', label: 'Report Cards Generated' },
            ].map((stat, idx) => (
              <div key={idx} className="scale-banner-item">
                <div className="scale-banner-number">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <span className="scale-banner-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PRODUCT EDITIONS OVERVIEW */}
      <section className="section bg-light" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '4.5rem' }}>
            <span className="badge" style={{
              background: 'var(--primary-blue-light)',
              color: 'var(--primary-blue)',
              fontSize: '0.8rem',
              fontWeight: '700',
              letterSpacing: '0.1em',
              padding: '4px 10px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
              display: 'inline-block'
            }}>Two Editions</span>
            <h2>Select your school edition.</h2>
            <p>Purpose-built for every type of school &mdash; whether you need report cards only or a full system that handles academics, school fees, and parent communication.</p>
          </div>

          <div className="grid grid-2">
            
            {/* AYAN Card */}
            <div className="card flex-column" style={{ justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 700, textTransform: 'uppercase' }}>Edition 01</span>
                <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                  <strong style={{ color: 'var(--primary-blue)' }}>AYAN</strong> — Report Cards Edition
                </h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                  Built to empower schools with a focused, efficient reporting system. Teachers submit continuous assessment scores and remarks through their designated portals, and school administrators generate, print, and distribute polished report cards to parents with ease.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '3rem' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Teacher portal for marks and remarks
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Compile and print report cards (PDF)
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Send report cards directly to parents
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <button type="button" className="btn btn-secondary w-full" onClick={() => setShowReportCardModal(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Eye size={15} /> Preview Sample Report Card
                </button>
                <button type="button" className="btn btn-primary w-full" onClick={() => navigate('/products/standard')}>
                  Explore AYAN Details
                </button>
              </div>
            </div>

            {/* VINE Card */}
            <div className="card flex-column" style={{ justifyContent: 'space-between', borderColor: 'var(--primary-blue)' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--primary-blue)', fontWeight: 700, textTransform: 'uppercase' }}>Edition 02</span>
                  <span style={{ fontSize: '0.68rem', background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>Coming Soon</span>
                </div>
                <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                  <strong style={{ color: 'var(--primary-blue)' }}>VINE</strong> — Complete School System
                </h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                  Designed for schools that need more than report cards. VINE gives your teachers, accountants, and headteacher each their own section &mdash; with all records connected and visible to parents through their portal.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '3rem' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Everything in AYAN, plus accounting
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Accountant section for school fees and bills
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '0.9rem' }}>
                    <Check size={16} color="var(--primary-blue)" /> Parent portal with fee balance and reports
                  </div>
                </div>
              </div>
              <button type="button" className="btn btn-primary w-full" onClick={() => navigate('/products/enterprise')}>
                Explore VINE Details
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 4. INFRASTRUCTURE & TRUST PILLARS */}
      <section className="section bg-white" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '4.5rem' }}>
            <span className="badge" style={{
              background: 'var(--primary-blue-light)',
              color: 'var(--primary-blue)',
              fontSize: '0.8rem',
              fontWeight: '700',
              letterSpacing: '0.1em',
              padding: '4px 10px',
              borderRadius: '4px',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
              display: 'inline-block'
            }}>Built for Ghana</span>
            <h2>Architected for school operations in Ghana</h2>
            <p>We solve the real-world operational, power, and compliance challenges of Ghanaian school management.</p>
          </div>

          <div className="grid grid-3" style={{ gap: '3rem' }}>
            <div>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}><Database size={28} /></div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 700 }}>Offline-First Sync</h3>
              <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.65', color: 'var(--text-muted)' }}>
                Student marks and school records save directly to your device. Everything automatically updates to the cloud once internet connection returns.
              </p>
            </div>

            <div>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}><ShieldCheck size={28} /></div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 700 }}>DPA Act 843 Compliance</h3>
              <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.65', color: 'var(--text-muted)' }}>
                Your data is protected under the Ghana Data Protection Act rules. Role-based permission controls block unauthorized grade changes.
              </p>
            </div>

            <div>
              <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}><Sparkles size={28} /></div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 700 }}>Simple Interface</h3>
              <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.65', color: 'var(--text-muted)' }}>
                Designed for everyone. Teachers, headteachers, and accountants can manage their tasks quickly without needing advanced computer training.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DIRECTOR REVIEW */}
      <section className="section bg-light" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '850px', textAlign: 'center' }}>
          <span className="badge" style={{
            background: 'var(--primary-blue-light)',
            color: 'var(--primary-blue)',
            fontSize: '0.8rem',
            fontWeight: '700',
            letterSpacing: '0.1em',
            padding: '4px 10px',
            borderRadius: '4px',
            textTransform: 'uppercase',
            marginBottom: '1.5rem',
            display: 'inline-block'
          }}>Director Review</span>
          
          <blockquote style={{ 
            fontSize: '1.6rem', 
            fontWeight: 300, 
            color: 'var(--dark-navy)', 
            lineHeight: '1.6', 
            margin: '0 0 2.5rem 0',
            letterSpacing: '-0.02em',
            fontStyle: 'italic'
          }}>
            &ldquo;With Labour Edu App, our teachers compile and print report cards in a fraction of the time, and our accounting logs school fees with total clarity. The offline reliability ensures our school operations never stop, even during network outages.&rdquo;
          </blockquote>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <strong style={{ fontSize: '1rem', color: 'var(--dark-navy)' }}>Mr. Ayanuvi Godsway</strong>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Director, Labour Education Academy</span>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="section bg-white" style={{ borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '750px' }}>
          <div className="section-header" style={{ marginBottom: '4rem', textAlign: 'center' }}>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="card" style={{ padding: '2rem' }}>
            <FaqAccordion items={homeFaq} />
          </div>
        </div>
      </section>

      {/* 7. CONVERSION BANNER */}
      <section className="section bg-light">
        <div className="container text-center" style={{ maxWidth: '600px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.03em' }}>
            Ready to upgrade school operations?
          </h2>
          <p style={{ margin: '0 auto 2.5rem', color: 'var(--text-muted)' }}>
            Schedule a virtual presentation or explore <strong>AYAN</strong> and <strong>VINE</strong> features with a Labour Edu specialist.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>
              Book a Guided Demo
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/pricing')}>
              View Pricing <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Report Card Sample & Upload Modal */}
      <ReportCardModal 
        isOpen={showReportCardModal} 
        onClose={() => setShowReportCardModal(false)} 
      />

    </div>
  );
}
