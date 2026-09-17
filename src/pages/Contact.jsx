import React from 'react';
import { Mail, Phone, MessageSquare, Clock } from 'lucide-react';
import ReusableForm from '../components/ReusableForm';
import SEO from '../components/SEO';

export default function Contact() {
  const initialValues = {
    name: '',
    email: '',
    phone: '',
    message: ''
  };

  const validate = (values) => {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Your name is required';
    if (!values.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!values.phone.trim()) {
      errors.phone = 'Phone number is required';
    }
    if (!values.message.trim()) {
      errors.message = 'Inquiry message is required';
    }
    return errors;
  };

  const handleSubmit = async (values) => {
    try {
      await fetch("https://formsubmit.co/ajax/labourgroupofcompanies@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `Website Inquiry from ${values.name}`,
          "Name": values.name,
          "Email Address": values.email,
          "Phone Number": values.phone,
          "Inquiry Message": values.message
        })
      });
    } catch (e) {
      console.warn("FormSubmit fetch failed, launching mailto fallback:", e);
      const subject = `Website Inquiry from ${values.name}`;
      const bodyText = `Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone}\nMessage: ${values.message}`;
      window.location.href = `mailto:labourgroupofcompanies@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    }
  };

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="contact" />
      <div className="container">
        
        {/* Page Header */}
        <div className="section-header">
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>Contact Us</span>
          <h2>Connect with Our Team</h2>
          <p>
            Have questions about Labour Edu App? Reach out directly via email, phone, or live WhatsApp chat, or send us an inquiry below.
          </p>
        </div>

        {/* Split view: Contacts left, Form right */}
        <div className="grid grid-2">
          
          {/* Left: Communication cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Card 1: WhatsApp */}
            <div className="card flex-align-center" style={{ gap: '1.5rem', padding: '1.5rem' }}>
              <div style={{ background: '#10B981', color: 'white', padding: '0.75rem', borderRadius: '12px' }}>
                <MessageSquare size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Instant WhatsApp Support</h4>
                <a href="https://wa.me/233245660622" target="_blank" rel="noopener noreferrer" style={{ fontWeight: '600', color: '#10B981' }}>
                  +233 (0) 24 566 0622
                </a>
              </div>
            </div>

            {/* Card 2: Phone */}
            <div className="card flex-align-center" style={{ gap: '1.5rem', padding: '1.5rem' }}>
              <div style={{ background: 'var(--primary-blue)', color: 'white', padding: '0.75rem', borderRadius: '12px' }}>
                <Phone size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>General Support Hotline</h4>
                <a href="tel:+233245660622" style={{ fontWeight: '600', color: 'var(--primary-blue)' }}>
                  +233 (0) 24 566 0622
                </a>
              </div>
            </div>

            {/* Card 3: Mail */}
            <div className="card flex-align-center" style={{ gap: '1.5rem', padding: '1.5rem' }}>
              <div style={{ background: 'var(--dark-navy)', color: 'white', padding: '0.75rem', borderRadius: '12px' }}>
                <Mail size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Official Email Address</h4>
                <a href="mailto:labourgroupofcompanies@gmail.com" style={{ fontWeight: '600', color: 'var(--dark-navy)', wordBreak: 'break-all' }}>
                  labourgroupofcompanies@gmail.com
                </a>
              </div>
            </div>

            {/* Card 4: Hours & Location */}
            <div className="card flex-align-center" style={{ gap: '1.5rem', padding: '1.5rem' }}>
              <div style={{ background: 'var(--gold-accent)', color: 'var(--dark-navy)', padding: '0.75rem', borderRadius: '12px' }}>
                <Clock size={24} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Location & Hours</h4>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                  Oti Kadjebi, Ghana
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>
                  Monday - Friday • 8:00 AM - 5:00 PM (GMT)
                </span>
              </div>
            </div>

          </div>

          {/* Right: Contact Form */}
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Send Us an Inquiry</h3>
            <ReusableForm
              initialValues={initialValues}
              validate={validate}
              onSubmit={handleSubmit}
              submitButtonText="Send Message"
              successMessage="Thank you for reaching out. We have logged your request and our support coordinators will get back to you shortly."
            >
              {({ values, errors, handleChange, handleBlur, disabled }) => (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="name">Your Name</label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.name}
                      placeholder="e.g. Kwame Mensah"
                    />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="email">Email Address</label>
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
                      placeholder="e.g. kwame@example.com"
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">Phone Number</label>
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
                    <label className="form-label" htmlFor="message">Message / Inquiry Details</label>
                    <textarea
                      id="message"
                      name="message"
                      rows="4"
                      value={values.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={disabled}
                      className="form-control"
                      aria-invalid={!!errors.message}
                      placeholder="How can our school operations team assist you?"
                      style={{ resize: 'vertical' }}
                    />
                    {errors.message && <span className="form-error">{errors.message}</span>}
                  </div>
                </>
              )}
            </ReusableForm>
          </div>

        </div>

      </div>
    </div>
  );
}
