import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

const GHANA_REGIONS = [
  'Ahafo',
  'Ashanti',
  'Bono',
  'Bono East',
  'Central',
  'Eastern',
  'Greater Accra',
  'North East',
  'Northern',
  'Oti',
  'Savannah',
  'Upper East',
  'Upper West',
  'Volta',
  'Western',
  'Western North',
];

const INITIAL_VALUES = {
  fullName: '',
  role: 'Headteacher',
  phone: '',
  email: '',
  schoolName: '',
  region: '',
  town: '',
  schoolLevel: 'Basic School (KG - JHS)',
  learnerCount: '',
  device: 'Android Phone & Laptop',
};

export default function Register() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!values.phone.trim()) {
      nextErrors.phone = 'Please enter your WhatsApp or phone number.';
    } else if (!/^\+?[0-9\s-]{9,15}$/.test(values.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number (e.g. 024 566 0622).';
    }
    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/\S+@\S+\.\S+/.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!values.schoolName.trim()) nextErrors.schoolName = 'Please enter your school name.';
    if (!values.region) nextErrors.region = 'Please select your region.';
    if (!values.town.trim()) nextErrors.town = 'Please enter your town or city.';
    if (!values.learnerCount) nextErrors.learnerCount = 'Please select approximate learner count.';
    return nextErrors;
  };

  const buildWhatsappUrl = (data) => {
    const text = `Hello Labour Edu! I have registered my school to download and start using the report card system.\n\n- Name: ${data.fullName} (${data.role})\n- Phone: ${data.phone}\n- Email: ${data.email}\n- School: ${data.schoolName}\n- Location: ${data.town}, ${data.region} Region\n- Level: ${data.schoolLevel}\n- Learners: ${data.learnerCount}\n- Device: ${data.device}`;
    return `https://wa.me/233245660622?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await fetch('https://formsubmit.co/ajax/labourgroupofcompanies@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New School Registration: ${values.schoolName}`,
          'Full Name': values.fullName,
          Role: values.role,
          'Phone / WhatsApp': values.phone,
          Email: values.email,
          'School Name': values.schoolName,
          Region: values.region,
          'Town / City': values.town,
          'School Level': values.schoolLevel,
          'Learner Count': values.learnerCount,
          'Preferred Device': values.device,
        }),
      });
    } catch {
      // Proceed cleanly even if FormSubmit is blocked offline; WhatsApp link still carries all details
    } finally {
      setSubmitting(false);
      setSubmittedData({ ...values });
    }
  };

  return (
    <section className="section" style={{ paddingTop: '3.5rem', paddingBottom: '4.5rem' }}>
      <SEO pageKey="register" />
      <div className="container" style={{ maxWidth: '960px' }}>
        <div style={{ maxWidth: '660px', marginBottom: '2.5rem' }}>
          <span className="badge">School Registration &amp; Download</span>
          <h1 style={{ marginBottom: '0.6rem' }}>Register your school &amp; get the app</h1>
          <p className="lead" style={{ marginBottom: 0 }}>
            Fill in your details below to receive your school account, download link, and setup help.
          </p>
        </div>

        <div className="register-split-grid">
          {/* Left: Registration Form or Confirmation */}
          <div
            className="card"
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid var(--border-light)',
              borderRadius: '10px',
              padding: '2rem',
            }}
          >
            {submittedData ? (
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: 'var(--success)',
                    fontWeight: 700,
                    marginBottom: '0.75rem',
                  }}
                >
                  <CheckCircle2 size={22} /> Registration Received
                </div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>
                  Thank you, {submittedData.fullName}!
                </h2>
                <p>
                  We have received the registration details for{' '}
                  <strong>{submittedData.schoolName}</strong>. Click the button below to message our
                  onboarding team on WhatsApp so we can send your download link and login details right
                  away.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <a
                    href={buildWhatsappUrl(submittedData)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{
                      backgroundColor: '#16a34a',
                      color: '#ffffff',
                      fontWeight: 600,
                      width: '100%',
                    }}
                  >
                    <MessageCircle size={17} />
                    <span>Get Download Link on WhatsApp</span>
                  </a>

                  <Link to="/guide" className="btn btn-secondary" style={{ width: '100%' }}>
                    <span>Read Step 3: How to Set Up Your School</span>
                    <ArrowRight size={15} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setValues(INITIAL_VALUES);
                    }}
                    className="btn-link"
                    style={{ marginTop: '0.5rem', fontSize: '0.88rem', cursor: 'pointer', alignSelf: 'flex-start' }}
                  >
                    Register another school
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem' }}>Personal &amp; School Details</h3>

                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">Your Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className="form-control"
                    value={values.fullName}
                    onChange={handleChange}
                    aria-invalid={!!errors.fullName}
                    placeholder="e.g. Samuel Boateng"
                  />
                  {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                </div>

                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="role">Your Role *</label>
                    <select
                      id="role"
                      name="role"
                      className="form-control"
                      value={values.role}
                      onChange={handleChange}
                    >
                      <option value="Headteacher">Headteacher</option>
                      <option value="Proprietor / Director">Proprietor / Director</option>
                      <option value="Assistant Headteacher">Assistant Headteacher</option>
                      <option value="SBA / Academic Coordinator">SBA / Academic Coordinator</option>
                      <option value="Teacher">Teacher</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">Phone / WhatsApp Number *</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="form-control"
                      value={values.phone}
                      onChange={handleChange}
                      aria-invalid={!!errors.phone}
                      placeholder="e.g. 024 566 0622"
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={values.email}
                    onChange={handleChange}
                    aria-invalid={!!errors.email}
                    placeholder="e.g. headteacher@school.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="schoolName">School Name *</label>
                  <input
                    id="schoolName"
                    name="schoolName"
                    type="text"
                    className="form-control"
                    value={values.schoolName}
                    onChange={handleChange}
                    aria-invalid={!!errors.schoolName}
                    placeholder="e.g. Kadjebi Model Basic School"
                  />
                  {errors.schoolName && <span className="form-error">{errors.schoolName}</span>}
                </div>

                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="region">Region *</label>
                    <select
                      id="region"
                      name="region"
                      className="form-control"
                      value={values.region}
                      onChange={handleChange}
                      aria-invalid={!!errors.region}
                    >
                      <option value="">Select Region...</option>
                      {GHANA_REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    {errors.region && <span className="form-error">{errors.region}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="town">Town / City *</label>
                    <input
                      id="town"
                      name="town"
                      type="text"
                      className="form-control"
                      value={values.town}
                      onChange={handleChange}
                      aria-invalid={!!errors.town}
                      placeholder="e.g. Kadjebi"
                    />
                    {errors.town && <span className="form-error">{errors.town}</span>}
                  </div>
                </div>

                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="schoolLevel">School Level</label>
                    <select
                      id="schoolLevel"
                      name="schoolLevel"
                      className="form-control"
                      value={values.schoolLevel}
                      onChange={handleChange}
                    >
                      <option value="Basic School (KG - JHS)">Basic School (KG - JHS)</option>
                      <option value="Primary School Only">Primary School Only</option>
                      <option value="Junior High School Only">Junior High School Only</option>
                      <option value="Senior High School">Senior High School</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="learnerCount">Number of Learners *</label>
                    <select
                      id="learnerCount"
                      name="learnerCount"
                      className="form-control"
                      value={values.learnerCount}
                      onChange={handleChange}
                      aria-invalid={!!errors.learnerCount}
                    >
                      <option value="">Select range...</option>
                      <option value="Under 150">Under 150 learners</option>
                      <option value="150 - 350">150 – 350 learners</option>
                      <option value="350 - 700">350 – 700 learners</option>
                      <option value="700+">700+ learners</option>
                    </select>
                    {errors.learnerCount && <span className="form-error">{errors.learnerCount}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="device">Primary Device</label>
                  <select
                    id="device"
                    name="device"
                    className="form-control"
                    value={values.device}
                    onChange={handleChange}
                  >
                    <option value="Android Phone & Laptop">Android Phone &amp; Laptop</option>
                    <option value="Android Phone Only">Android Phone Only</option>
                    <option value="Windows Laptop / Desktop">Windows Laptop / Desktop</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ width: '100%', padding: '0.9rem' }}
                >
                  {submitting ? 'Submitting registration...' : 'Register School & Get Download Link'}
                </button>

                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.85rem', marginBottom: 0 }}>
                  By registering, you agree to our{' '}
                  <Link to="/terms" style={{ textDecoration: 'underline' }}>Terms of Service</Link> and{' '}
                  <Link to="/privacy" style={{ textDecoration: 'underline' }}>Privacy Policy</Link>.
                </p>
              </form>
            )}
          </div>

          {/* Right: What happens next */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div
              style={{
                backgroundColor: 'var(--bg-light)',
                border: '1px solid var(--border-light)',
                borderRadius: '10px',
                padding: '1.5rem',
              }}
            >
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>What happens next</h3>
              <ol style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <li style={{ marginBottom: '0.4rem' }}>We send your school account &amp; download link.</li>
                <li style={{ marginBottom: '0.4rem' }}>Add your classes, subjects, and learners.</li>
                <li style={{ marginBottom: '0.4rem' }}>Invite teachers with their own logins.</li>
                <li>Get free WhatsApp support anytime.</li>
              </ol>
            </div>

            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-light)',
                borderRadius: '10px',
                padding: '1.5rem',
              }}
            >
              <h4 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Prefer to talk first?</h4>
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                Chat directly with our team on WhatsApp or call us Monday to Friday, 8:00 AM – 5:00 PM.
              </p>
              <a
                href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20would%20like%20to%20register%20my%20school."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <MessageCircle size={16} />
                <span>WhatsApp +233 24 566 0622</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
