import React, { useState, useEffect } from 'react';
import FaqAccordion from '../../components/FaqAccordion';
import ReusableForm from '../../components/ReusableForm';
import SEO from '../../components/SEO';
import { HelpCircle, Plus, Lock, Unlock, Trash2, X } from 'lucide-react';
import { faqApi, isSupabaseConfigured } from '../../lib/supabase';

// SHA-256 Hash of 'labourPNow' — One-way cryptographic security hash.
const PASSCODE_HASH = "93fdc3900cb359b9145f8edcdaf2ea9efa69303be0767ea615ba0ec60084be20";

const DEFAULT_FAQ_ITEMS = [
  {
    id: 1,
    question: "How does the 'First Full Term Free' trial guarantee work?",
    answer: "New schools receive 100% free, unrestricted access to AYAN for an entire academic term. Our team onboards your student lists, configures your classes, and trains your teachers at no charge. There are no upfront fees, credit card requirements, or cancellation penalties."
  },
  {
    id: 2,
    question: "Does Labour Edu App work during power outages (dumsor) and network blackouts?",
    answer: "Yes. Labour Edu is built on an Offline-First engine. Teachers can enter continuous assessment scores, remarks, and attendance offline. All records are saved securely on the device and automatically sync to cloud servers once an internet connection returns."
  },
  {
    id: 3,
    question: "Do teachers need computers, or can they enter scores on their mobile phones?",
    answer: "Teachers do not need computers. The teacher portal is optimized for smartphones (Android & iPhone), tablets, and laptops alike. Mark entry is fast, touch-friendly, and requires less than 5 minutes of initial training."
  },
  {
    id: 4,
    question: "Does the terminal report card match the Ghana Education Service (GES) SBA format?",
    answer: "Yes. AYAN automatically calculates Continuous Assessment (50% Class Score) and End-of-Term Exams (50%) according to official GES standards for Kindergarten, Primary (Basic 1–6), and JHS 1–3, with grade bands (1–9), automated positions, and 1-click batch PDF printing on standard A4 paper."
  },
  {
    id: 5,
    question: "Can we print hard-copy report cards as well as send digital copies to parents?",
    answer: "Yes. Headteachers can generate high-resolution print-ready PDFs for physical distribution on speech and prize-giving days, or allow parents to log into their digital portal to review their ward's terminal performance and attendance."
  },
  {
    id: 6,
    question: "Can we migrate our existing school records from Excel spreadsheets?",
    answer: "Yes! Our onboarding team provides 100% free data migration. Simply send us your student registers, parent phone numbers, and class lists in Excel, CSV, or paper scans, and we will configure your entire school account in under 24 hours."
  },
  {
    id: 7,
    question: "How does the school fee accounting and receipt logging work (VINE Edition)?",
    answer: "School bursars and accountants log cash, Mobile Money, and bank wire payments directly into their dedicated ledger. The system instantly generates a numbered electronic receipt, updates the student's arrears balance, and synchronizes the transaction with the parent's mobile portal."
  },
  {
    id: 8,
    question: "Are there setup fees, renewal surcharges, or hidden maintenance costs?",
    answer: "No. Student database setup, teacher roster configuration, and grading template customizations are completely free. Standard AYAN is billed at a flat GHS 6 per student per term, with no hidden maintenance fees or annual license surcharges."
  },
  {
    id: 9,
    question: "What payment methods are supported for Ghanaian schools?",
    answer: "We support MTN Mobile Money, Telecel Cash, AT Money, and direct commercial bank wire transfers. Official receipts and tax invoices are automatically generated for school audit records."
  },
  {
    id: 10,
    question: "Is student data compliant with the Ghana Data Protection Act 2012 (Act 843)?",
    answer: "Yes. Labour Edu App is fully compliant with Act 843. All student dossiers, academic records, and financial books are encrypted in transit and at rest with strict role-based access keys, guaranteeing over 30 years of secure digital archival."
  },
  {
    id: 11,
    question: "Can parents see other students' marks or fee balances?",
    answer: "No. Each parent or guardian receives isolated, secure access linked strictly to their registered mobile phone number, allowing them to view only their own child's performance and fee history."
  },
  {
    id: 12,
    question: "How does the GHS 20 School Referral Rewards Program work?",
    answer: "When your school recommends Labour Edu App to another basic or private school, you earn GHS 20 in direct cash or termly software credits for every verified school that registers and completes setup. There is no limit on referral earnings."
  }
];

// SHA-256 helper
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function FAQ() {
  const [faqItems, setFaqItems] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLockedOut, setIsLockedOut] = useState(false);

  // FAQ Add/Edit Modal State
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });

  // Load FAQ items from Supabase or localStorage fallback
  useEffect(() => {
    async function loadData() {
      if (isSupabaseConfigured()) {
        try {
          const dbFaqs = await faqApi.getAll();
          if (dbFaqs && dbFaqs.length > 0) {
            setFaqItems(dbFaqs);
            localStorage.setItem('labour_faq_items', JSON.stringify(dbFaqs));
            return;
          }
        } catch (err) {
          console.warn('Supabase FAQ fetch failed, falling back to local storage:', err);
        }
      }

      // Local storage fallback
      const saved = localStorage.getItem('labour_faq_items');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length >= DEFAULT_FAQ_ITEMS.length) {
            setFaqItems(parsed);
          } else {
            setFaqItems(DEFAULT_FAQ_ITEMS);
            localStorage.setItem('labour_faq_items', JSON.stringify(DEFAULT_FAQ_ITEMS));
          }
        } catch (e) {
          setFaqItems(DEFAULT_FAQ_ITEMS);
          localStorage.setItem('labour_faq_items', JSON.stringify(DEFAULT_FAQ_ITEMS));
        }
      } else {
        setFaqItems(DEFAULT_FAQ_ITEMS);
        localStorage.setItem('labour_faq_items', JSON.stringify(DEFAULT_FAQ_ITEMS));
      }
    }

    loadData();

    if (sessionStorage.getItem('labour_blog_admin_token') === PASSCODE_HASH) {
      setIsAdmin(true);
    }
  }, []);

  // Keyboard shortcut listener for Stealth Admin access: Ctrl + Shift + F or Ctrl + Shift + L
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key.toLowerCase() === 'f' || e.key.toLowerCase() === 'l')) {
        e.preventDefault();
        setShowLoginModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save FAQs helper
  const saveFaqsToStorage = (updated) => {
    setFaqItems(updated);
    localStorage.setItem('labour_faq_items', JSON.stringify(updated));
  };

  // Cryptographic Admin Login Check
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (isLockedOut) {
      setLoginError('Too many failed attempts. Access temporarily locked.');
      return;
    }

    const hashedInput = await sha256(adminPasscode);
    if (hashedInput === PASSCODE_HASH) {
      setIsAdmin(true);
      sessionStorage.setItem('labour_blog_admin_token', PASSCODE_HASH);
      setShowLoginModal(false);
      setAdminPasscode('');
      setLoginError('');
      setFailedAttempts(0);
    } else {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      if (nextCount >= 3) {
        setIsLockedOut(true);
        setLoginError('Security lockout: 3 failed attempts. Try again later.');
        setTimeout(() => {
          setIsLockedOut(false);
          setFailedAttempts(0);
        }, 300000);
      } else {
        setLoginError(`Incorrect passcode. (${3 - nextCount} attempt left)`);
      }
    }
  };

  // Handle Logout
  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('labour_blog_admin_token');
  };

  // Open Create FAQ Modal
  const openCreateModal = () => {
    setEditingFaqId(null);
    setFaqForm({ question: '', answer: '' });
    setShowFaqModal(true);
  };

  // Open Edit FAQ Modal
  const openEditModal = (item) => {
    setEditingFaqId(item.id || item.question);
    setFaqForm({ question: item.question, answer: item.answer });
    setShowFaqModal(true);
  };

  // Save FAQ Item (Create or Edit)
  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) return;

    if (editingFaqId) {
      if (isSupabaseConfigured()) {
        try {
          await faqApi.update(editingFaqId, faqForm);
        } catch (err) {
          console.warn('Supabase FAQ update failed:', err);
        }
      }
      const updated = faqItems.map(item => (item.id === editingFaqId || item.question === editingFaqId) ? {
        ...item,
        question: faqForm.question,
        answer: faqForm.answer
      } : item);
      saveFaqsToStorage(updated);
    } else {
      let createdId = Date.now();
      if (isSupabaseConfigured()) {
        try {
          const res = await faqApi.create(faqForm);
          if (res && res.id) createdId = res.id;
        } catch (err) {
          console.warn('Supabase FAQ create failed:', err);
        }
      }
      const newItem = {
        id: createdId,
        question: faqForm.question,
        answer: faqForm.answer
      };
      saveFaqsToStorage([...faqItems, newItem]);
    }

    setShowFaqModal(false);
  };

  // Delete FAQ Item
  const handleDeleteFaq = async (target) => {
    if (window.confirm(`Delete this FAQ question?\n"${target.question}"`)) {
      if (isSupabaseConfigured() && target.id) {
        try {
          await faqApi.delete(target.id);
        } catch (err) {
          console.warn('Supabase FAQ delete failed:', err);
        }
      }
      const filtered = faqItems.filter(item => (item.id ? item.id !== target.id : item.question !== target.question));
      saveFaqsToStorage(filtered);
    }
  };

  // User Inquiry Form state
  const initialValues = {
    name: '',
    email: '',
    schoolName: '',
    question: ''
  };

  const validate = (values) => {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Your name is required';
    if (!values.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!values.question.trim()) {
      errors.question = 'Please type your question';
    }
    return errors;
  };

  const handleSubmitInquiry = async (values) => {
    try {
      await fetch("https://formsubmit.co/ajax/labourgroupofcompanies@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `New FAQ Question from ${values.name} (${values.schoolName || 'Visitor'})`,
          "Visitor Name": values.name,
          "Visitor Email": values.email,
          "School / Institution": values.schoolName || 'Not specified',
          "Question Details": values.question
        })
      });
    } catch (e) {
      console.warn("FormSubmit fetch failed, launching mailto fallback:", e);
      const subject = `FAQ Question from ${values.name}`;
      const bodyText = `Name: ${values.name}\nEmail: ${values.email}\nSchool: ${values.schoolName}\nQuestion: ${values.question}`;
      window.location.href = `mailto:labourgroupofcompanies@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    }
  };

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="faq" />
      <div className="container" style={{ maxWidth: '850px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '3.5rem' }}>
          <div className="section-header" style={{ marginBottom: 0, textAlign: 'left', maxWidth: '600px' }}>
            <span style={{
              fontSize: '0.85rem',
              color: 'var(--primary-blue)',
              fontWeight: '700',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              display: 'inline-block',
              marginBottom: '0.75rem'
            }}>Immediate Platform Q&amp;A</span>
            <h2
              onClick={() => setShowLoginModal(true)}
              title="Click or press Ctrl+Shift+F to access FAQ Admin Manager"
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              Frequently Asked Questions
            </h2>
            <p>
              Quick answers to common questions about offline capability, fee logging, pricing, data privacy, and referral bonuses.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isAdmin && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openCreateModal}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.65rem 1.25rem' }}
                >
                  <Plus size={18} /> Add New FAQ
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAdminLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                >
                  <Unlock size={16} color="var(--primary-blue)" /> Exit Admin
                </button>
              </>
            )}
          </div>
        </div>

        {/* Collapsible FAQ Accordion with Admin Edit/Delete overlays */}
        <div className="card animate-slide-up" style={{ padding: '2rem', marginBottom: '5rem', position: 'relative' }}>
          <FaqAccordion items={faqItems} />

          {/* Admin Management Controls List */}
          {isAdmin && (
            <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '2px dashed var(--border-light)' }}>
              <h4 style={{ fontSize: '1rem', color: 'var(--primary-blue)', marginBottom: '1rem' }}>
                ⚙️ Admin FAQ Manager Controls ({faqItems.length} published questions):
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {faqItems.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#FAFAFA', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--dark-navy)', fontWeight: 500, maxWidth: '80%' }}>
                      <strong>Q{i+1}:</strong> {item.question}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(item)}
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ASK A QUESTION FORM CARD */}
        <div className="card animate-slide-up" style={{ padding: '3rem', background: 'var(--white)', borderTop: '4px solid var(--primary-blue)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', padding: '0.75rem', borderRadius: '12px' }}>
              <HelpCircle size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.4rem', color: 'var(--dark-navy)' }}>Have a Question Not Listed Above?</h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ask us directly and our support team will email you back.</span>
            </div>
          </div>

          <ReusableForm
            initialValues={initialValues}
            validate={validate}
            onSubmit={handleSubmitInquiry}
            submitButtonText="Send Question to Support"
            successMessage="Thank you! Your question has been prepared for email submission. Our support team will respond to your email address shortly."
          >
            {({ values, errors, handleChange, handleBlur, disabled }) => (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="faq-name">Your Full Name *</label>
                    <input
                      id="faq-name"
                      type="text"
                      name="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.name}
                      placeholder="e.g. Mr. Emmanuel Ofori"
                    />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="faq-email">Your Email Address *</label>
                    <input
                      id="faq-email"
                      type="email"
                      name="email"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.email}
                      placeholder="e.g. emmanuel@school.edu.gh"
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="faq-schoolName">School Name / Location (Optional)</label>
                  <input
                    id="faq-schoolName"
                    type="text"
                    name="schoolName"
                    value={values.schoolName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    className="form-control"
                    placeholder="e.g. Grace Preparatory School, Ho"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="faq-question">Type Your Question Details *</label>
                  <textarea
                    id="faq-question"
                    name="question"
                    rows="4"
                    value={values.question}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    className="form-control"
                    aria-invalid={!!errors.question}
                    placeholder="Ask any question about Labour Edu features, pricing, setup, or support..."
                    style={{ resize: 'vertical' }}
                  />
                  {errors.question && <span className="form-error">{errors.question}</span>}
                </div>
              </>
            )}
          </ReusableForm>
        </div>

      </div>

      {/* 1. CRYPTOGRAPHIC ADMIN LOGIN MODAL */}
      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.75)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '420px', background: 'var(--white)', padding: '2.5rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => { setShowLoginModal(false); setLoginError(''); }}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Lock size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', margin: '0 0 0.5rem', color: 'var(--dark-navy)' }}>FAQ Admin Passcode</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Enter passcode to unlock FAQ management controls.</p>
            </div>

            <form onSubmit={handleAdminLogin}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Passcode</label>
                <input
                  type="password"
                  disabled={isLockedOut}
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className="form-control"
                  autoFocus
                />
                {loginError && <span className="form-error">{loginError}</span>}
              </div>

              <button type="submit" disabled={isLockedOut} className="btn btn-primary w-full" style={{ padding: '0.75rem' }}>
                Authenticate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD / EDIT FAQ MODAL */}
      {showFaqModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.75)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflowY: 'auto'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '600px', background: 'var(--white)', padding: '2.5rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowFaqModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'var(--dark-navy)' }}>
              {editingFaqId ? 'Edit FAQ Item' : 'Add New FAQ Question'}
            </h3>

            <form onSubmit={handleSaveFaq}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Question Text *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Can teachers log marks on mobile phones?"
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Answer Explanation *</label>
                <textarea
                  rows="5"
                  required
                  placeholder="Clear explanation answering the question..."
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  className="form-control"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowFaqModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
                  {editingFaqId ? 'Update FAQ' : 'Publish FAQ Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
