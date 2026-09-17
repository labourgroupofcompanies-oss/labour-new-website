import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, 
  BookOpen, 
  Users, 
  Mail, 
  Database, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  FileSpreadsheet,
  CheckCircle2,
  Smartphone,
  Eye,
  FileText
} from 'lucide-react';
import SEO from '../../components/SEO';
import ReportCardModal from '../../components/ReportCardModal';

export default function StandardEdition() {
  const navigate = useNavigate();
  const [showReportCardModal, setShowReportCardModal] = useState(false);

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="standard" />
      <div className="container">
        
        {/* Hero Section */}
        <div style={{ maxWidth: '850px', marginBottom: '3.5rem' }} className="animate-slide-up">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', padding: '0.4rem 1rem', borderRadius: '50px', fontSize: '0.85rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            <Sparkles size={16} />
            <span>Standard Edition • AYAN OS</span>
          </div>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3.2rem', lineHeight: '1.1' }}>
            AYAN: Mobile-First Report &amp; Academic Management
          </h1>
          <p className="lead" style={{ maxWidth: '680px', fontSize: '1.2rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Streamline mark entry, automated GES SBA terminal report card compilation, PDF printing, and direct parent delivery — built for seamless mobile use across Ghana.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')} style={{ padding: '0.85rem 1.8rem', fontSize: '0.95rem' }}>
              Book AYAN Live Demo <ArrowRight size={16} />
            </button>
            <button type="button" className="btn" onClick={() => setShowReportCardModal(true)} style={{ padding: '0.85rem 1.8rem', fontSize: '0.95rem', background: '#eff6ff', color: 'var(--primary-blue)', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, borderRadius: '8px' }}>
              <Eye size={16} /> Preview Sample Report Card
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/pricing')} style={{ padding: '0.85rem 1.8rem', fontSize: '0.95rem' }}>
              View Standard Pricing
            </button>
          </div>
        </div>

        {/* Highlighted Value Strip */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.5rem', 
          marginBottom: '5rem',
          padding: '1.75rem',
          background: 'var(--white)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#eff6ff', color: '#2563eb' }}>
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--dark-navy)' }}>GES SBA Engine</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Auto-calculated grading</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#f0fdf4', color: '#16a34a' }}>
              <CheckCircle2 size={22} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--dark-navy)' }}>1-Click Approval</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Headteacher sign-off</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#fef3c7', color: '#d97706' }}>
              <Smartphone size={22} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--dark-navy)' }}>3 Mobile Portals</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dedicated role views</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#fae8ff', color: '#c026d3' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--dark-navy)' }}>Offline Sync</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dumsor-proof database</span>
            </div>
          </div>
        </div>

        {/* Ideal School Environment Card */}
        <div style={{ marginBottom: '6rem' }}>
          <div className="card" style={{ background: 'var(--white)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', maxWidth: '900px', margin: '0 auto' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem', marginBottom: '1.5rem', fontSize: '1.3rem', fontWeight: 700, color: 'var(--dark-navy)' }}>
              Ideal School Environment
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.95rem', margin: 0, color: 'var(--text-primary)' }}>
              <li style={{ display: 'flex', gap: '12px' }}>
                <Check size={18} color="var(--primary-blue)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Academic Oversight:</strong> Designed for headteachers and academic directors who manage grading templates, teacher remarks, and report distribution.</span>
              </li>
              <li style={{ display: 'flex', gap: '12px' }}>
                <Check size={18} color="var(--primary-blue)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Time-Saving Automation:</strong> Saves over 80+ administrative hours per term by replacing manual arithmetic with automatic GES grading schemes.</span>
              </li>
              <li style={{ display: 'flex', gap: '12px' }}>
                <Check size={18} color="var(--primary-blue)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Flexible Device Access:</strong> Teachers submit Continuous Assessment (CA) scores directly on smartphones or laptops without needing complex training.</span>
              </li>
            </ul>
          </div>
        </div>


        {/* Triple Mobile Version Showcase Section */}
        <div style={{ marginTop: '4rem', paddingTop: '4rem', borderTop: '1px solid var(--border-light)' }}>
          <div className="section-header" style={{ marginBottom: '3rem', textAlign: 'center', maxWidth: '650px', margin: '0 auto 3rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Smartphone size={14} /> Mobile Workspaces
            </span>
            <h2 style={{ fontSize: '2.5rem', letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              AYAN Mobile Portals
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Role-tailored mobile interfaces for Headteachers, Subject Teachers, and Parents.
            </p>
          </div>

          {/* 3-Column Mobile Phone Frames */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '2rem',
            justifyContent: 'center',
            maxWidth: '1100px',
            margin: '0 auto 4rem'
          }}>
            
            {/* Mobile Card 1: Headteacher Portal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                maxWidth: '340px',
                width: '100%',
                background: '#ffffff',
                borderRadius: '28px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 25px 60px -15px rgba(0,0,0,0.12)',
                overflow: 'hidden',
                padding: '12px',
                marginBottom: '1.25rem'
              }}>
                <img 
                  src="/assets/zion/zion-mobile.png" 
                  alt="AYAN Headteacher Mobile Portal"
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: '20px',
                    display: 'block'
                  }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--dark-navy)', marginBottom: '0.35rem' }}>
                  Headteacher Portal
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                  Real-time school statistics, enrollment volume, staff tracking, and score sync readiness.
                </p>
              </div>
            </div>

            {/* Mobile Card 2: Teacher Score Entry Portal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                maxWidth: '340px',
                width: '100%',
                background: '#ffffff',
                borderRadius: '28px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 25px 60px -15px rgba(0,0,0,0.12)',
                overflow: 'hidden',
                padding: '12px',
                marginBottom: '1.25rem'
              }}>
                <img 
                  src="/assets/zion/zion-teacher-mobile.png" 
                  alt="AYAN Teacher Score Entry Mobile Portal"
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: '20px',
                    display: 'block'
                  }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--dark-navy)', marginBottom: '0.35rem' }}>
                  Teacher Score Entry
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                  Assigned class rosters, score progress tracking, and 1-tap mark entry.
                </p>
              </div>
            </div>

            {/* Mobile Card 3: Parent & Student Portal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                maxWidth: '340px',
                width: '100%',
                background: '#ffffff',
                borderRadius: '28px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 25px 60px -15px rgba(0,0,0,0.12)',
                overflow: 'hidden',
                padding: '12px',
                marginBottom: '1.25rem'
              }}>
                <img 
                  src="/assets/zion/zion-parent-mobile.png" 
                  alt="AYAN Parent &amp; Student Mobile Portal"
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: '20px',
                    display: 'block'
                  }}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--dark-navy)', marginBottom: '0.35rem' }}>
                  Parent &amp; Student Portal
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                  Digital student ID card, term average performance score, and attendance records.
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* CTA Banner */}
        <div 
          className="card text-center animate-slide-up" 
          style={{ 
            borderColor: 'var(--primary-blue-border)', 
            background: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)', 
            color: '#fff',
            padding: '4rem 2rem',
            marginTop: '4rem',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div style={{ maxWidth: '650px', margin: '0 auto' }}>
            <span style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '0.8rem', color: '#93c5fd', fontWeight: 700, display: 'block', marginBottom: '1rem' }}>
              Deploy AYAN in Your School
            </span>
            <h2 style={{ color: '#fff', fontSize: '2.4rem', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
              Eliminate Report Card Delays Forever
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', margin: '0 auto 2.5rem', lineHeight: '1.6' }}>
              Set up your AYAN workspace in less than 24 hours. Our team provides complete data onboarding for all student lists and teacher accounts.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={() => navigate('/book-demo')}
                style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }}
              >
                Schedule AYAN Demonstration <ArrowRight size={16} />
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => navigate('/contact')}
                style={{ padding: '0.85rem 2rem', fontSize: '0.95rem', background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Talk to Product Expert
              </button>
            </div>
          </div>
        </div>

        {/* Report Card Sample & Upload Modal */}
        <ReportCardModal 
          isOpen={showReportCardModal} 
          onClose={() => setShowReportCardModal(false)} 
        />

      </div>
    </div>
  );
}
