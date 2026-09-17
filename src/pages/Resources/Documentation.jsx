import React, { useState } from 'react';
import { Terminal, BookOpen, Layers, Wallet, ArrowRight, X, Info, CheckCircle, FileText } from 'lucide-react';
import SEO from '../../components/SEO';

const MANUAL_SECTIONS = [
  {
    title: "1. Core System Onboarding",
    icon: <Terminal size={20} />,
    items: [
      {
        id: "onboard-1",
        name: "Setting up your School Profile & Academic Year",
        desc: "Configure school registration details, academic terms, and class segments.",
        overview: "The School Profile configuration is the foundation of your Labour Edu App environment. All school credentials entered here populate directly onto compiled student terminal report cards and official receipts.",
        prerequisites: "Access to Administrator / Proprietor account login.",
        steps: [
          "Navigate to Settings > School Profile from your administrator dashboard menu.",
          "Enter your school's full official name (e.g. Labour Education Academy), contact phone number, and location address.",
          "Upload your high-resolution school logo (PNG or JPEG format) for report card headers.",
          "Select the active academic term (Term 1, Term 2, or Term 3) and set school opening/vacation dates.",
          "Click 'Save Profile Settings' to lock in your active academic term."
        ],
        expectedResult: "Your school letterhead and term calendar will automatically brand every report card, receipt, and parent portal notification generated across the system.",
        proTip: "Ensure your school contact phone number includes the Ghana prefix (+233) so parents can contact your administration office easily from report cards."
      },
      {
        id: "onboard-2",
        name: "Creating Teacher & Staff Accounts",
        desc: "Assign roles to teachers, headteachers, and accountants with secure permissions.",
        overview: "Role-based access ensures that class teachers can only enter marks for their assigned classes, bursars handle financial logs, and headteachers review overall school performance.",
        prerequisites: "Completed School Profile setup.",
        steps: [
          "Go to Staff Directory > Add New Staff Member from the side navigation.",
          "Enter the teacher's full legal name, active mobile number, and email address.",
          "Assign their specific role: Class Teacher, Accountant/Bursar, or Headteacher.",
          "For Class Teachers, select their assigned class (e.g. Basic 4 or JHS 2).",
          "Click 'Generate Account Credentials'. The system issues a secure login PIN for the staff member."
        ],
        expectedResult: "Staff members receive dedicated login access restricted strictly to their assigned duties.",
        proTip: "Role-locked access prevents class teachers from accidentally modifying grade rosters belonging to other classes."
      }
    ]
  },
  {
    title: "2. Rosters & Student Registries",
    icon: <Layers size={20} />,
    items: [
      {
        id: "roster-1",
        name: "Importing Student Datasets via CSV Spreadsheets",
        desc: "Upload class rosters in bulk using standard Excel or CSV spreadsheet templates.",
        overview: "Instead of manually typing student lists one by one, Labour Edu App allows school administrators to upload full class rosters in seconds using standard Excel/CSV spreadsheets.",
        prerequisites: "A prepared class list spreadsheet with student names, gender, class, and guardian contacts.",
        steps: [
          "Navigate to Student Registry > Import Students.",
          "Click 'Download CSV Sample Template' to view the expected column format.",
          "Ensure your spreadsheet columns match: Full Name, Gender, Class, Guardian Phone, Guardian Email.",
          "Click 'Upload CSV Dataset' and select your spreadsheet file.",
          "Review the mapped columns and click 'Finalize Roster Import'."
        ],
        expectedResult: "All students are automatically created, assigned student index numbers, and enrolled into their respective class rosters.",
        proTip: "Double-check guardian WhatsApp phone numbers during import so parent portal accounts activate instantly."
      },
      {
        id: "roster-2",
        name: "Managing Student Profiles & Class Transfers",
        desc: "Update guardian contact details, track student movement, and promote classes termly.",
        overview: "Maintain comprehensive digital dossiers for every learner from Kindergarten (KG) to JHS 3, keeping biographical history and academic performance locked securely for over 30 years.",
        prerequisites: "Active student roster uploaded.",
        steps: [
          "Select Student Registry > All Learners to view your active school directory.",
          "Use the search bar or class filter to locate a specific student.",
          "Click on the student's name to view or edit their profile, emergency contacts, or historical reports.",
          "At the end of an academic year, use the 'Batch Class Promotion' tool to advance an entire class to the next grade level automatically."
        ],
        expectedResult: "Student records are updated seamlessly with full historical report card archives preserved.",
        proTip: "Archived student records remain accessible for over 30 years so former students can request certified transcripts anytime."
      }
    ]
  },
  {
    title: "3. Grading & Report Card Workflows",
    icon: <BookOpen size={20} />,
    items: [
      {
        id: "grading-1",
        name: "Configuring Assessment Weights & Grading Scales",
        desc: "Set continuous assessment and exam score weightings to match your school's standards.",
        overview: "Custom assessment weighting allows your school to define exact percentages for continuous class tests, homework, projects, and final end-of-term examinations.",
        prerequisites: "Headteacher or Administrator privileges.",
        steps: [
          "Navigate to Academics > Grading Settings.",
          "Define assessment weightings (e.g., 30% Continuous Assessment / Classwork and 70% Final Examination).",
          "Configure grade boundary thresholds (A: 80-100%, B: 70-79%, C: 60-69%, D: 50-59%, F: Below 50%).",
          "Set automated headteacher remark templates based on total percentage scores.",
          "Click 'Apply Weighting Rules' to lock in the grading scale."
        ],
        expectedResult: "All raw marks entered by teachers across all subjects automatically compute into exact final percentages, letter grades, and remarks.",
        proTip: "You only need to set assessment weightings once per academic year — the system enforces the calculation rules automatically across all classes."
      },
      {
        id: "grading-2",
        name: "Compiling & Printing Terminal Report Cards",
        desc: "Generate polished individual or bulk class PDF report cards in one click.",
        overview: "Eliminate manual report card writing. Compile full class terminal report cards into high-resolution, print-ready PDF files in less than 10 seconds per class.",
        prerequisites: "All subject teachers must complete mark inputs for the active term.",
        steps: [
          "Go to Report Cards > Compile Reports.",
          "Select your class (e.g., JHS 2) and term.",
          "Click 'Verify Mark Completion' to confirm all subject scores are submitted.",
          "Click 'Compile Full Class PDF' to generate the terminal report card document.",
          "Print hard copies directly to your office printer or push digital copies to the parent portal."
        ],
        expectedResult: "Polished, error-free terminal report cards formatted with school headers, grade breakdowns, attendance records, and headteacher signatures.",
        proTip: "Report cards compile in under 10 seconds even during network outages because Labour Edu processes data directly on your local device."
      }
    ]
  },
  {
    title: "4. School Fee Accounting & Fee Ledger",
    icon: <Wallet size={20} />,
    items: [
      {
        id: "finance-1",
        name: "Logging Fee Payments & Generating Instant Receipts",
        desc: "Record cash, bank deposits, or MoMo payments and issue official receipts.",
        overview: "Keep school fee collection transparent, eliminate paper receipt loss, and give school bursars an organized digital payment ledger.",
        prerequisites: "Bursar or Accountant user account.",
        steps: [
          "Navigate to Accounting > Log Fee Payment.",
          "Search for the student by name or index number.",
          "Enter the payment amount, date, and payment mode (Cash, Mobile Transfer, or Bank Deposit).",
          "Click 'Record Payment & Issue Receipt'.",
          "Print the physical paper receipt for the guardian or send a digital receipt notification instantly."
        ],
        expectedResult: "The student's fee ledger updates immediately, showing their remaining balance and complete payment history.",
        proTip: "Proprietors can view live daily and weekly collection summaries to track school revenue without disturbing the bursar's office."
      },
      {
        id: "finance-2",
        name: "Parent Portal Sync & Balance Notifications",
        desc: "Keep parents informed about fee balances and payment histories automatically.",
        overview: "VINE Edition seamlessly connects bursar fee records with the parent portal so guardians can check fee balances and payment history anytime from their phones.",
        prerequisites: "Active VINE Edition license and registered parent phone numbers.",
        steps: [
          "Ensure parent phone numbers are attached to student records in the registry.",
          "Whenever a bursar records a fee payment or issues a termly bill, the update syncs automatically.",
          "Parents log into their portal using their registered mobile number to view payment history and termly bills."
        ],
        expectedResult: "Parents enjoy 24/7 visibility into their child's fee balance, dramatically reducing fee disputes and improving on-time payments.",
        proTip: "Clear, transparent fee records build high trust between parents and school management."
      }
    ]
  }
];

export default function Documentation() {
  const [activeManual, setActiveManual] = useState(null);

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="documentation" />
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '4rem' }}>
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>System Manuals</span>
          <h2>Platform Documentation</h2>
          <p>
            Detailed step-by-step guides for school owners, headteachers, teachers, and accountants to set up and operate Labour Edu App.
          </p>
        </div>

        {/* Documentation Content Tree layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '3rem' }} className="grid-2">
          
          {/* Docs Sidebar Contents tree */}
          <div style={{ position: 'sticky', top: '100px' }} className="mockup-sidebar">
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-light)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '1rem' }}>Documentation Map</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <a href="#section-0" style={{ color: 'var(--dark-navy)', fontWeight: '600' }}>1. System Onboarding</a>
              <a href="#section-1" style={{ color: 'var(--text-muted)' }}>2. Student Registries</a>
              <a href="#section-2" style={{ color: 'var(--text-muted)' }}>3. Grading Workflows</a>
              <a href="#section-3" style={{ color: 'var(--text-muted)' }}>4. Fee Accounting</a>
            </div>
          </div>

          {/* Doc Guides */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            {MANUAL_SECTIONS.map((section, idx) => (
              <div key={idx} id={`section-${idx}`} className="animate-slide-up">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
                  <div style={{ color: 'var(--primary-blue)' }}>{section.icon}</div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--dark-navy)' }}>{section.title}</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {section.items.map((item) => (
                    <div key={item.id} className="card" style={{ padding: '1.75rem', background: 'var(--white)' }}>
                      <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', color: 'var(--dark-navy)' }}>{item.name}</h4>
                      <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', margin: '0 0 1.25rem', lineHeight: 1.6 }}>{item.desc}</p>
                      
                      <button 
                        type="button" 
                        className="btn btn-primary" 
                        onClick={() => setActiveManual(item)}
                        style={{ fontSize: '0.85rem', fontWeight: 600, padding: '0.5rem 1.25rem', width: 'fit-content', display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <FileText size={16} /> Read Guide Manual
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* FULL RICH GUIDE MANUAL MODAL */}
      {activeManual && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', overflowY: 'auto'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '750px', background: 'var(--white)', padding: '3rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button
              type="button"
              onClick={() => setActiveManual(null)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'var(--bg-light)', border: 'none', cursor: 'pointer', color: 'var(--dark-navy)', padding: '6px', borderRadius: '50%' }}
            >
              <X size={20} />
            </button>

            <span style={{
              fontSize: '0.75rem',
              color: 'var(--primary-blue)',
              fontWeight: '700',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              display: 'inline-block',
              marginBottom: '0.5rem'
            }}>Labour Edu Official Manual</span>

            <h2 style={{ fontSize: '1.85rem', marginBottom: '1rem', color: 'var(--dark-navy)', lineHeight: 1.3 }}>
              {activeManual.name}
            </h2>
            
            {/* Overview Box */}
            <div style={{ background: 'var(--bg-light)', padding: '1.25rem 1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
              <strong style={{ color: 'var(--dark-navy)', fontSize: '0.9rem', display: 'block', marginBottom: '6px' }}>Overview &amp; Purpose:</strong>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.65 }}>
                {activeManual.overview}
              </p>
              {activeManual.prerequisites && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--primary-blue)', fontWeight: 600 }}>
                  📋 Prerequisite: {activeManual.prerequisites}
                </div>
              )}
            </div>

            {/* Step-by-Step Instructions */}
            <h4 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', color: 'var(--dark-navy)' }}>Step-by-Step Execution Guide:</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
              {activeManual.steps.map((stepText, sIdx) => (
                <div key={sIdx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: '#FAFAFA', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'var(--primary-blue)',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {sIdx + 1}
                  </div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--dark-navy)', lineHeight: 1.6, paddingTop: '2px' }}>
                    {stepText}
                  </div>
                </div>
              ))}
            </div>

            {/* Expected Result */}
            {activeManual.expectedResult && (
              <div style={{ marginBottom: '2rem', background: 'rgba(16,185,129,0.08)', borderLeft: '4px solid #10B981', padding: '1rem 1.25rem', borderRadius: '0 8px 8px 0', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <CheckCircle size={20} color="#10B981" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.9rem', color: 'var(--dark-navy)', fontWeight: 500 }}>
                  <strong>Expected Result:</strong> {activeManual.expectedResult}
                </span>
              </div>
            )}

            {/* Pro Tip Callout Box */}
            {activeManual.proTip && (
              <div style={{
                background: 'var(--primary-blue-light)',
                borderLeft: '4px solid var(--primary-blue)',
                padding: '1.25rem 1.5rem',
                borderRadius: '0 8px 8px 0',
                marginBottom: '2rem',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start'
              }}>
                <Info size={20} color="var(--primary-blue)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: 'var(--primary-blue)', fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>Staff Pro Tip:</strong>
                  <span style={{ fontSize: '0.875rem', color: 'var(--dark-navy)', lineHeight: 1.6 }}>{activeManual.proTip}</span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)' }}>
              <button type="button" className="btn btn-primary" onClick={() => setActiveManual(null)} style={{ padding: '0.65rem 1.5rem' }}>
                Done Reading Manual
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
