import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import DashboardMockup from '../components/DashboardMockup';
import SEO from '../components/SEO';

export default function InteractiveDemo() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const demoSteps = [
    {
      id: 1,
      title: "Explore the School Wallet",
      instruction: "Under the 'Wallet' tab in the mockup below, check the Balance and parent settlements.",
      tip: "Reconciles instantly to your verified bank account."
    },
    {
      id: 2,
      title: "Log Class Marks in JHS 2",
      instruction: "Select the 'Academic Gradebook' view. Observe how teachers record raw scores offline.",
      tip: "Grades reconcile based on the official GES SBA ratios."
    },
    {
      id: 3,
      title: "Compile Termly Dossiers",
      instruction: "Select the 'Terminal Reports' tab. Run the compiler tool to batch-generate standardized GES PDF dossiers.",
      tip: "Automating compilations saves school offices up to 80 hours of manual record-entry."
    }
  ];

  const handleNextStep = () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      navigate('/book-demo');
    }
  };

  const currentStepInfo = demoSteps[step - 1];

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="demo" />
      <div className="container">
        
        {/* Top Header */}
        <div className="section-header" style={{ marginBottom: '4rem', maxWidth: '600px' }}>
          <span className="badge">Interactive Sandbox</span>
          <h2>Explore the workspace.</h2>
          <p>
            Experience how Labour Edu App manages fee collections, grading registers, and standardized reporting from a clean desktop interface.
          </p>
        </div>

        {/* Step Progress Board */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-light)',
          marginBottom: '3rem',
          gap: '2rem'
        }} className="demo-steps-nav">
          {demoSteps.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              style={{
                background: 'none',
                border: 'none',
                padding: '1rem 0',
                borderBottom: step === s.id ? '2px solid var(--accent-color)' : '2px solid transparent',
                fontWeight: 600,
                fontSize: '0.95rem',
                color: step === s.id ? 'var(--dark-navy)' : 'var(--text-light)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              0{s.id}. {s.title}
            </button>
          ))}
        </div>

        {/* Guide Board */}
        <div className="card" style={{ background: 'var(--white)', padding: '2.5rem', marginBottom: '4rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '3rem', alignItems: 'center' }} className="demo-guide-grid">
            
            {/* Guide Text */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem' }}>
                <span className="text-xs" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>Active Step</span>
                <Sparkles size={14} color="var(--accent-color)" />
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.75rem', fontWeight: 600 }}>{currentStepInfo.title}</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
                {currentStepInfo.instruction}
              </p>
              <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: 500 }}>
                <strong>Tip:</strong> {currentStepInfo.tip}
              </div>
            </div>

            {/* Next Action Button */}
            <div>
              <button type="button" className="btn btn-primary" onClick={handleNextStep} style={{ minWidth: '180px' }}>
                {step === 3 ? "Book Trial" : "Next Step"} <ArrowRight size={16} />
              </button>
            </div>

          </div>
        </div>

        {/* Full-width Mockup Simulation Workspace */}
        <div style={{
          width: '100%',
          border: '1px solid rgba(9, 9, 11, 0.05)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden'
        }}>
          <DashboardMockup />
        </div>

      </div>
    </div>
  );
}
