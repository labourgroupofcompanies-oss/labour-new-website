import React from 'react';
import { MessageCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import ReusableForm from '../components/ReusableForm';
import SEO from '../components/SEO';

export default function BookDemo() {
  const initialValues = {
    schoolName: '',
    contactName: '',
    phone: '',
    email: '',
    students: '',
    edition: '',
    date: ''
  };

  const validate = (values) => {
    const errors = {};
    if (!values.schoolName.trim()) {
      errors.schoolName = 'School name is required';
    }
    if (!values.contactName.trim()) {
      errors.contactName = 'Headteacher / Representative name is required';
    }
    if (!values.phone.trim()) {
      errors.phone = 'Contact phone number is required';
    } else if (!/^\+?[0-9\s-]{9,15}$/.test(values.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }
    // Email is optional, but if entered, validate format
    if (values.email.trim() && !/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!values.students) {
      errors.students = 'Please select the approximate student count';
    }
    if (!values.edition) {
      errors.edition = 'Please select standard or enterprise edition';
    }
    return errors;
  };

  const handleSubmit = async (values) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const editionName = values.edition === 'standard' ? 'AYAN (Report Cards Only)' : values.edition === 'enterprise' ? 'VINE (Complete School System)' : 'Not Sure';
        const preferredDate = values.date ? values.date : 'Earliest Available';
        const emailStr = values.email ? values.email : 'Not provided';
        const messageText = `Hello! I would like to book a guided demo for my school.\n\n- School Name: ${values.schoolName}\n- Representative: ${values.contactName}\n- Phone Number: ${values.phone}\n- Email: ${emailStr}\n- Student Count: ${values.students}\n- Edition: ${editionName}\n- Preferred Date: ${preferredDate}`;
        const url = `https://wa.me/233245660622?text=${encodeURIComponent(messageText)}`;
        window.open(url, '_blank');
        resolve();
      }, 800);
    });
  };

  const quickWhatsappBookingUrl = `https://wa.me/233245660622?text=${encodeURIComponent("Hello Labour Edu team! I want to book a free guided demo and claim the First Term Free for my school.")}`;

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="book" />
      <div className="container" style={{ maxWidth: '640px' }}>
        
        <div className="section-header" style={{ marginBottom: '2.5rem' }}>
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>Enterprise Booking Portal</span>
          <h2>Book a Guided Demo</h2>
          <p>
            Schedule a virtual walkthrough or request an on-site consultation at your school campus.
          </p>
        </div>

        {/* 1-Click WhatsApp Quick Action Card */}
        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '1px solid #bbf7d0',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          boxShadow: '0 4px 12px rgba(22, 163, 74, 0.08)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#166534', fontSize: '0.95rem', marginBottom: '2px' }}>
              <Sparkles size={16} /> Need a quick setup without filling forms?
            </div>
            <div style={{ fontSize: '0.8rem', color: '#15803d' }}>
              Chat directly with our Labour Edu team on WhatsApp for instant onboarding.
            </div>
          </div>
          <a
            href={quickWhatsappBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{
              backgroundColor: '#25D366',
              color: '#ffffff',
              padding: '0.55rem 1.25rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(37, 211, 102, 0.3)'
            }}
          >
            <MessageCircle size={16} fill="#ffffff" color="#25D366" /> 1-Click WhatsApp Booking
          </a>
        </div>

        <div className="card animate-slide-up" style={{ padding: '2.5rem' }}>
          <ReusableForm
            initialValues={initialValues}
            validate={validate}
            onSubmit={handleSubmit}
            submitButtonText="Schedule My Free Demonstration"
            successMessage="We have received your demo request! Our Labour Edu specialist will call your phone number within 24 hours to confirm your consultation details."
          >
            {({ values, errors, handleChange, handleBlur, disabled }) => (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="schoolName">School / Institution Name</label>
                  <input
                    id="schoolName"
                    type="text"
                    name="schoolName"
                    value={values.schoolName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    className="form-control"
                    aria-invalid={!!errors.schoolName}
                    placeholder="e.g. Labour Education Academy"
                  />
                  {errors.schoolName && <span className="form-error">{errors.schoolName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contactName">Representative Name & Title</label>
                  <input
                    id="contactName"
                    type="text"
                    name="contactName"
                    value={values.contactName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    className="form-control"
                    aria-invalid={!!errors.contactName}
                    placeholder="e.g. Dr. Kojo Mensah (Headteacher)"
                  />
                  {errors.contactName && <span className="form-error">{errors.contactName}</span>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">Phone Number (WhatsApp / SMS)</label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={values.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.phone}
                      placeholder="e.g. +233 24 566 0622"
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="email">
                      Official Email Address <span style={{ color: 'var(--text-light)', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.email}
                      placeholder="e.g. admin@school.edu.gh"
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="students">Approximate Student Count</label>
                    <select
                      id="students"
                      name="students"
                      value={values.students}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.students}
                    >
                      <option value="">Select Volume...</option>
                      <option value="1-200">1 - 200 Students</option>
                      <option value="201-500">201 - 500 Students</option>
                      <option value="501-1000">501 - 1,000 Students</option>
                      <option value="1000+">1,000+ Students</option>
                    </select>
                    {errors.students && <span className="form-error">{errors.students}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edition">Edition Interested In</label>
                    <select
                      id="edition"
                      name="edition"
                      value={values.edition}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.edition}
                    >
                      <option value="">Select Edition...</option>
                      <option value="standard">AYAN Edition (Report Cards Only)</option>
                      <option value="enterprise">VINE Edition (Complete School System)</option>
                      <option value="not_sure">Not Sure (Help Me Choose)</option>
                    </select>
                    {errors.edition && <span className="form-error">{errors.edition}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="date">
                    Preferred Demonstration Date <span style={{ color: 'var(--text-light)', fontWeight: 400 }}>(Optional - Defaults to earliest)</span>
                  </label>
                  <input
                    id="date"
                    type="date"
                    name="date"
                    value={values.date}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    className="form-control"
                    aria-invalid={!!errors.date}
                  />
                  {errors.date && <span className="form-error">{errors.date}</span>}
                </div>
              </>
            )}
          </ReusableForm>
        </div>

      </div>
    </div>
  );
}
