import React from 'react';
import { Mail, Phone, MessageSquare, MapPin } from 'lucide-react';
import ReusableForm from '../components/ReusableForm';
import SEO from '../components/SEO';

export default function Contact() {
  const initialValues = {
    name: '',
    email: '',
    phone: '',
    message: '',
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
      errors.message = 'Please enter your message';
    }
    return errors;
  };

  const handleSubmit = async (values) => {
    try {
      await fetch('https://formsubmit.co/ajax/labourgroupofcompanies@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `Labour Edu Contact Inquiry from ${values.name}`,
          Name: values.name,
          'Email Address': values.email,
          'Phone Number': values.phone,
          Message: values.message,
        }),
      });
    } catch {
      const subject = `Labour Edu Contact Inquiry from ${values.name}`;
      const bodyText = `Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone}\nMessage: ${values.message}`;
      window.location.href = `mailto:labourgroupofcompanies@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    }
  };

  return (
    <div>
      <SEO pageKey="contact" />

      <section className="section section-muted" style={{ paddingTop: '3.5rem', paddingBottom: '2.5rem' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <span className="badge">Contact Us</span>
          <h1 style={{ marginBottom: '0.55rem' }}>Talk to our team</h1>
          <p className="lead" style={{ marginBottom: 0, maxWidth: '580px' }}>
            Need help registering or setting up your school? Reach us on WhatsApp, phone, or email.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '3rem' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div className="grid grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
            {/* Direct Channels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '0.7rem', borderRadius: '8px' }}>
                  <MessageSquare size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--dark-navy)' }}>WhatsApp Remote Support</div>
                  <a href="https://wa.me/233245660622" target="_blank" rel="noopener noreferrer" style={{ color: '#16a34a', fontWeight: 600 }}>
                    +233 (0) 24 566 0622
                  </a>
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', padding: '0.7rem', borderRadius: '8px' }}>
                  <Phone size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--dark-navy)' }}>Phone Hotline</div>
                  <a href="tel:+233245660622" style={{ fontWeight: 600 }}>
                    +233 (0) 24 566 0622
                  </a>
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--bg-subtle)', color: 'var(--dark-navy)', padding: '0.7rem', borderRadius: '8px' }}>
                  <Mail size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--dark-navy)' }}>Email</div>
                  <a href="mailto:labourgroupofcompanies@gmail.com" style={{ wordBreak: 'break-all' }}>
                    labourgroupofcompanies@gmail.com
                  </a>
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--bg-subtle)', color: 'var(--dark-navy)', padding: '0.7rem', borderRadius: '8px' }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--dark-navy)' }}>Office Location &amp; Hours</div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Oti Kadjebi, Ghana</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Monday – Friday, 8:00 AM – 5:00 PM (GMT)</div>
                </div>
              </div>
            </div>

            {/* Inquiry Form */}
            <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '1.75rem', backgroundColor: '#ffffff' }}>
              <h3 style={{ marginBottom: '1.25rem', fontSize: '1.15rem' }}>Send Us a Message</h3>
              <ReusableForm
                initialValues={initialValues}
                validate={validate}
                onSubmit={handleSubmit}
                submitButtonText="Send Message"
                successMessage="Thank you for contacting Labour Edu. Our team will respond to your message shortly."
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
                      <label className="form-label" htmlFor="phone">Phone / WhatsApp Number</label>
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
                        placeholder="e.g. 024 566 0622"
                      />
                      {errors.phone && <span className="form-error">{errors.phone}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="message">Message</label>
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
                        placeholder="How can we help your school?"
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
      </section>
    </div>
  );
}
