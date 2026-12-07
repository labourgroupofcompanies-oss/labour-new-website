import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Check,
  Download,
  MessageCircle,
  PlayCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

const TUTORIALS = [
  {
    id: 'setup-school',
    title: '1. Registering Your School & Creating Classes',
    duration: '2 min walkthrough',
    summary: 'How to create your school profile, set the academic year and term, and add classes from KG1 to JHS3.',
    steps: [
      'Open Labour Edu using the download link sent after school registration.',
      'Sign in with your Headteacher account details.',
      'Go to School Setup → Classes and add each class (for example: Primary 1, Primary 2, JHS 1).',
      'Set the current Academic Year and Term so all report cards carry the right header automatically.',
    ],
  },
  {
    id: 'subjects-learners',
    title: '2. Adding Subjects & Enrolling Learners',
    duration: '3 min walkthrough',
    summary: 'Add subjects for each class and enter your learner names so teachers see their class list immediately.',
    steps: [
      'Open Subjects and select the subjects offered by each class (English, Mathematics, Science, Computing, etc.).',
      'Confirm your grading weight (default is GES 50% Class Score + 50% Exam Score).',
      'Open Learners, choose a class, and enter student names and gender.',
      'Review the class list—once saved, every assigned teacher can start entering marks immediately.',
    ],
  },
  {
    id: 'invite-teachers',
    title: '3. Inviting Teachers & Assigning Subjects',
    duration: '2 min walkthrough',
    summary: 'Create staff accounts so every subject teacher enters their own marks without touching other classes.',
    steps: [
      'Go to Teachers → Add Teacher and enter the teacher’s name and phone number.',
      'Assign the specific classes and subjects that teacher handles.',
      'Copy the teacher’s login details and send them via WhatsApp or SMS.',
      'Teachers log in from their own phone or laptop and only see the subjects assigned to them.',
    ],
  },
  {
    id: 'scores-reports',
    title: '4. Entering Scores & Printing Report Cards',
    duration: '3 min walkthrough',
    summary: 'Record SBA and exam marks, review class broadsheets, and generate clean PDF report cards.',
    steps: [
      'Teachers select their class and subject, then enter Class Score (out of 50) and Exam Score (out of 50).',
      'Labour Edu automatically calculates Total, Grade, Remark, and Subject Position.',
      'The class teacher adds attendance, conduct, attitude, and interest remarks.',
      'The headteacher reviews the broadsheet and clicks Generate Report Cards to print or save as PDF.',
    ],
  },
];

const TEACHER_INVITE_TEMPLATE = `Hello Teacher,

Our school is now using Labour Edu to prepare terminal report cards.
Please use your login details below to enter your class and exam scores:

1. Open the Labour Edu app
2. Sign in with your assigned username & password
3. Select your class and subject to enter scores

If you need help, watch the short guide at: https://labouredu.app/guide`;

export default function Guide() {
  const [openTutorial, setOpenTutorial] = useState(TUTORIALS[0].id);
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(TEACHER_INVITE_TEMPLATE).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div>
      <SEO pageKey="guide" />

      {/* Header */}
      <section className="section section-muted" style={{ paddingTop: '3.5rem', paddingBottom: '3rem' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          <span className="badge">Setup Guide</span>
          <h1 style={{ marginBottom: '0.65rem' }}>How Labour Edu Works</h1>
          <p className="lead" style={{ marginBottom: '1.25rem' }}>
            Register your school, add classes and learners, invite teachers, and print report cards—with WhatsApp help anytime.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/register" className="btn btn-primary">
              <Download size={16} />
              <span>Register School &amp; Download</span>
            </Link>
            <a
              href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20need%20remote%20assistance%20setting%20up%20my%20school."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <MessageCircle size={16} />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Walkthrough */}
      <section className="section">
        <div className="container" style={{ maxWidth: '820px' }}>
          {/* Step 1 & 2 */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: '0.35rem' }}>
              STEPS 1 &amp; 2
            </div>
            <h2>Discover &amp; Register Your School</h2>
            <p>
              Fill in our short registration form with your personal and school details. We set up
              your school account and send your download link immediately.
            </p>
            <Link to="/register" className="btn btn-secondary" style={{ marginTop: '0.25rem' }}>
              Go to School Registration Form
            </Link>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '2.5rem 0' }} />

          {/* Step 3: Set up the school */}
          <div id="setup" style={{ marginBottom: '3rem', scrollMarginTop: '90px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: '0.35rem' }}>
              STEP 3
            </div>
            <h2>Set Up Your School</h2>
            <p>
              Do this once—your setup carries over into future terms automatically.
            </p>

            <div className="grid grid-2" style={{ gap: '1.25rem', marginTop: '1.25rem' }}>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.4rem' }}>1. Add Classes</h4>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  Create your school&apos;s classes (e.g., KG 1, Primary 1–6, JHS 1–3) and set the active
                  academic year and term.
                </p>
              </div>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.4rem' }}>2. Add Subjects</h4>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  Assign the subjects taught in each class and confirm your assessment weighting
                  (such as 50% Class Score and 50% Exam Score).
                </p>
              </div>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.4rem' }}>3. Add Teachers</h4>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  Register your teaching staff and link each teacher to the classes or subjects they
                  are responsible for.
                </p>
              </div>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.4rem' }}>4. Add Learners</h4>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  Enter student names into their respective classes so teachers can immediately see
                  their class register when entering marks.
                </p>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '2.5rem 0' }} />

          {/* Step 4: Invite teachers */}
          <div id="teachers" style={{ marginBottom: '3rem', scrollMarginTop: '90px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: '0.35rem' }}>
              STEP 4
            </div>
            <h2>Invite Teachers</h2>
            <p>
              Give each teacher their own login. Copy and send these instructions on WhatsApp:
            </p>

            <div
              style={{
                backgroundColor: 'var(--bg-light)',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                padding: '1.25rem',
                marginTop: '1rem',
              }}
            >
              <pre
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  color: 'var(--navy-slate)',
                  lineHeight: 1.6,
                }}
              >
                {TEACHER_INVITE_TEMPLATE}
              </pre>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn btn-secondary"
                style={{ marginTop: '1rem', padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? 'Copied to clipboard' : 'Copy Teacher Instructions'}</span>
              </button>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '2.5rem 0' }} />

          {/* Step 5: Start using Labour Edu */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: '0.35rem' }}>
              STEP 5
            </div>
            <h2>Enter Scores &amp; Print Report Cards</h2>
            <p>
              Teachers enter class and exam scores. Labour Edu computes totals, grades, and positions,
              then exports printable PDF report cards in one click.
            </p>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
              <li>Automatic 50% Class Score + 50% Exam Score scaling</li>
              <li>Instant class position and subject ranking</li>
              <li>Editable attendance, conduct, and headteacher remarks</li>
              <li>Ready-to-print A4 report cards for every learner</li>
            </ul>
          </div>

          <AdSlot slot="guide-middle" />

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '2.5rem 0' }} />

          {/* Step 6: Remote Assistance & Short Tutorials */}
          <div id="tutorials" style={{ scrollMarginTop: '90px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-blue)', marginBottom: '0.35rem' }}>
              STEP 6
            </div>
            <h2>Remote Assistance &amp; Short Tutorials</h2>
            <p>
              Watch a quick guide below or message us on WhatsApp for live help.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1.25rem' }}>
              {TUTORIALS.map((tut) => {
                const isOpen = openTutorial === tut.id;
                return (
                  <div
                    key={tut.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenTutorial(isOpen ? null : tut.id)}
                      style={{
                        width: '100%',
                        padding: '1.1rem 1.25rem',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        textAlign: 'left',
                        gap: '1rem',
                        fontFamily: 'inherit',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <PlayCircle size={20} color="var(--primary-blue)" style={{ flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--dark-navy)', fontSize: '0.98rem' }}>
                            {tut.title}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {tut.duration} — {tut.summary}
                          </div>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp size={18} color="var(--text-muted)" />
                      ) : (
                        <ChevronDown size={18} color="var(--text-muted)" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="tutorial-steps-body">
                        <ol style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--navy-slate)', lineHeight: 1.75, fontSize: '0.92rem' }}>
                          {tut.steps.map((s, idx) => (
                            <li key={idx} style={{ marginBottom: '0.35rem' }}>
                              {s}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct WhatsApp Assistance Box */}
            <div
              style={{
                marginTop: '2rem',
                padding: '1.5rem',
                borderRadius: '10px',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <h4 style={{ margin: '0 0 0.25rem', color: '#14532d' }}>
                  Need live help setting up your school?
                </h4>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#166534' }}>
                  Message our support team on WhatsApp and we will walk you through setup step by step.
                </p>
              </div>
              <a
                href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20need%20remote%20support%20with%20setting%20up%20my%20school."
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 600 }}
              >
                <MessageCircle size={16} />
                <span>WhatsApp +233 24 566 0622</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
