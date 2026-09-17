import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion';
import SEO from '../components/SEO';

export default function Pricing() {
  const navigate = useNavigate();
  const [students, setStudents] = useState(250);

  // Pricing constants (Termly student rates in GHS)
  const STANDARD_RATE = 1;
  const ENTERPRISE_RATE = 1.5;

  const calculateCost = (rate) => {
    return (students * rate).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const pricingFaq = [
    {
      question: "Are there onboarding setup fees or license activation costs?",
      answer: "No. Student database configuration, teacher accounts setup, and GES grading template customization are completely free of charge. You never pay any setup fees."
    },
    {
      question: "What payment methods are accepted in Ghana?",
      answer: "We support all major Ghanaian payment methods including MTN Mobile Money, Telecel Cash, AT Money, and direct Bank Wire transfers. Invoices and receipts are generated automatically for your school records."
    },
    {
      question: "How does the 'First Full Term Free' trial transition into regular billing?",
      answer: "During your free term, your school enjoys full unrestricted access. Near the end of the term, our team checks in with your headteacher. If you decide to continue, you are invoiced at the standard rate of GHS 6 per student for the following term. There is zero lock-in or cancellation penalty."
    },
    {
      question: "How are student count changes handled if enrollment increases mid-term?",
      answer: "We reconcile billing based on the active student count at the end of Week 4 of each academic term. Any students newly enrolled later in the term are simply carried over to the subsequent term's invoice."
    },
    {
      question: "How does the GHS 20 School Referral Bonus work?",
      answer: "When you refer another basic or private school to Labour Edu App, your school earns a GHS 20 credit or direct cash payout for every referred school that completes onboarding. There is no cap on referral earnings."
    },
    {
      question: "Can we switch to the VINE Edition when it officially launches?",
      answer: "Yes. AYAN schools will be able to upgrade directly to the VINE Edition with 1 click. All existing student dossiers, class lists, and academic histories will seamlessly migrate to the complete accounting suite."
    }
  ];

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="pricing" />
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '3rem', maxWidth: '600px' }}>
          <span className="badge">Transparent SaaS Plans</span>
          <h2>Simple, volume-based pricing.</h2>
          <p>
            No hidden setup fees, no license overhead. Select your edition, enter your student count, and estimate your termly operations cost.
          </p>
        </div>

        {/* Free First Term Banner */}
        <div style={{
          background: 'var(--dark-navy)',
          borderRadius: 'var(--radius-md)',
          padding: '1.5rem 2.5rem',
          marginBottom: '4rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🎉</span>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                Your First Term is Completely Free
              </div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
                Get started with AYAN or VINE at no cost for your first full academic term — no credit card required.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => navigate('/book-demo')}
            style={{ background: '#ffffff', color: 'var(--dark-navy)', fontWeight: 700, whiteSpace: 'nowrap', padding: '0.6rem 1.5rem' }}
          >
            Claim Free Term
          </button>
        </div>

        {/* Volume Calculator Slider */}
        <div className="card text-center mb-12" style={{ maxWidth: '650px', margin: '0 auto 5rem', padding: '2.5rem 3rem', background: 'var(--white)' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Estimate your student count</h3>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', marginBottom: '1.5rem' }} className="slider-flex">
            <input 
              type="range" 
              min="50" 
              max="2000" 
              step="10"
              value={students} 
              onChange={(e) => setStudents(parseInt(e.target.value))}
              style={{ flex: 1, height: '4px', background: 'var(--border-light)', borderRadius: '4px', outline: 'none', cursor: 'pointer' }}
            />
            <span style={{
              fontSize: '1.4rem', 
              fontWeight: '700', 
              color: 'var(--dark-navy)',
              background: 'var(--bg-light)',
              padding: '0.5rem 1.25rem',
              borderRadius: '6px',
              minWidth: '110px',
              border: '1px solid var(--border-light)'
            }}>{students} Students</span>
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Adjust the slider to preview your school's estimated termly software cost.</span>
        </div>

        {/* Price Cards Split */}
        <div className="grid grid-2 mb-12" style={{ gap: '3rem', marginBottom: '6rem' }}>
          
          {/* Card 1: Standard Edition */}
          <div className="card flex-column" style={{ justifyContent: 'space-between', background: 'var(--white)' }}>
            <div>
              <span className="text-xs" style={{ color: 'var(--text-light)', fontWeight: 600 }}>Edition One</span>
              <h3 style={{ marginTop: '0.5rem', fontSize: '1.5rem', marginBottom: '1rem' }}>AYAN</h3>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem' }}>Built for schools that only need a system for report cards. Teachers can enter marks and remarks from their portals, and headteachers can compile report cards, print hard copies, and send them to parents with a single click.</p>
              
              <div style={{ margin: '2rem 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--dark-navy)' }}>GHS {STANDARD_RATE}</span>
                <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}> / student / term</span>
                <div style={{ marginTop: '0.5rem', color: 'var(--accent-color)', fontWeight: '600', fontSize: '0.95rem' }}>
                  ~ GHS {calculateCost(STANDARD_RATE)} / Term
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '2.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Teacher portal for marks and remarks</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Compile student report cards</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Print hard copies & send reports</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Student records kept safe for over 30 years</li>
              </ul>
            </div>

            <button type="button" className="btn btn-secondary w-full" onClick={() => navigate('/book-demo')}>Book Trial</button>
          </div>

          {/* Card 2: Enterprise Edition */}
          <div className="card flex-column" style={{ justifyContent: 'space-between', background: 'var(--white)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-xs" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>Edition Two</span>
                <span style={{ fontSize: '0.68rem', background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>Coming Soon</span>
              </div>
              <h3 style={{ marginTop: '0.5rem', fontSize: '1.5rem', marginBottom: '1rem' }}>VINE</h3>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '2rem' }}>Built for schools that need the app to cover every department. It includes AYAN's report card features plus a complete accounting section to manage school fees, with all records synced to parent portals.</p>
              
              <div style={{ margin: '2rem 0' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--dark-navy)' }}>GHS {ENTERPRISE_RATE}</span>
                <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}> / student / term</span>
                <div style={{ marginTop: '0.5rem', color: 'var(--accent-color)', fontWeight: '600', fontSize: '0.95rem' }}>
                  ~ GHS {calculateCost(ENTERPRISE_RATE)} / Term
                </div>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '2.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center', fontWeight: '500', color: 'var(--dark-navy)' }}><Check size={14} color="var(--accent-color)" /> All AYAN features included</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Accountant section for school fees and bills</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Automatic updates on the parents' portals</li>
                <li style={{ display: 'flex', gap: '10px', alignItems: 'center' }}><Check size={14} color="var(--accent-color)" /> Student records kept safe for over 30 years</li>
              </ul>
            </div>

            <button type="button" className="btn btn-primary w-full" onClick={() => navigate('/products/enterprise')}>Join VINE Waitlist <ArrowRight size={16} /></button>
          </div>

        </div>

        {/* Local Payment Methods & Trust Guarantees Strip */}
        <div style={{
          background: 'linear-gradient(135deg, #F8FAFC 0%, #FFFFFF 100%)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem 2.5rem',
          marginBottom: '5rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-blue)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Convenient Local Billing
              </span>
              <h3 style={{ fontSize: '1.25rem', margin: '0.35rem 0 0.5rem 0', color: 'var(--dark-navy)' }}>
                Flexible Payment Channels Across Ghana
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                Pay termly through your preferred channel. We support direct Mobile Money, bank account transfers, and official school receipt reconciliation.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ background: '#FEF08A', color: '#854D0E', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
                  MTN MoMo
                </span>
                <span style={{ background: '#FEE2E2', color: '#991B1B', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
                  Telecel Cash
                </span>
                <span style={{ background: '#E0E7FF', color: '#3730A3', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
                  AT Money
                </span>
                <span style={{ background: '#F1F5F9', color: 'var(--dark-navy)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>
                  Direct Bank Wire
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                ✓ Invoiced at end of Week 4 • ✓ First term completely free • ✓ Official tax VAT/GRA receipts
              </div>
            </div>
          </div>
        </div>

        {/* Detailed feature matrix comparison table */}
        <h3 className="text-center" style={{ marginBottom: '2.5rem', fontSize: '1.5rem', fontWeight: 600 }}>Feature Comparison</h3>
        <div className="table-container mb-12" style={{ border: '1px solid var(--border-light)', boxShadow: 'none', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '6rem' }}>
          <table className="pricing-table">
            <thead>
              <tr>
                <th style={{ padding: '1.25rem 2rem', fontSize: '0.95rem' }}>Operational Module</th>
                <th style={{ padding: '1.25rem 2rem', fontSize: '0.95rem' }}>AYAN</th>
                <th style={{ padding: '1.25rem 2rem', fontSize: '0.95rem' }}>VINE</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: "SBA grades records & remarks portal", std: true, ent: true },
                { name: "Offline-First database backups", std: true, ent: true },
                { name: "Student enrollment directories", std: true, ent: true },
                { name: "Report cards physical PDF printing", std: true, ent: true },
                { name: "School fees & payment logging", std: false, ent: true },
                { name: "Parent portal records sync", std: true, ent: true },
                { name: "Multi-accountant sub-ledgers", std: false, ent: true },
                { name: "School Referral Bonus (GHS 20 per referred school)", std: true, ent: true },
                { name: "Accountant access controls and permission levels", std: false, ent: true }
              ].map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: '500', padding: '1.25rem 2rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{row.name}</td>
                  <td style={{ padding: '1.25rem 2rem' }}>{row.std ? <Check size={16} color="var(--accent-color)" /> : <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>—</span>}</td>
                  <td style={{ padding: '1.25rem 2rem' }}>{row.ent ? <Check size={16} color="var(--accent-color)" /> : <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FAQ Preview */}
        <h3 className="text-center" style={{ marginBottom: '3rem', fontSize: '1.5rem', fontWeight: 600 }}>Frequently Asked Questions</h3>
        <div style={{ maxWidth: '750px', margin: '0 auto 4rem' }}>
          <FaqAccordion items={pricingFaq} />
        </div>

      </div>
    </div>
  );
}
