import React, { useState, useRef } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function ReusableForm({
  initialValues = {},
  validate = () => ({}),
  onSubmit = async () => {},
  submitButtonText = 'Submit',
  successMessage = 'Your request has been submitted successfully!',
  children
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('IDLE'); // 'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'
  const [errorMessage, setErrorMessage] = useState('');
  
  // Honeypot state for bot prevention
  const [honeypot, setHoneypot] = useState('');
  
  const formRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear validation error when field changes
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const validationErrors = validate(values);
    if (validationErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: validationErrors[name]
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Spam protection check (Honeypot)
    if (honeypot) {
      console.warn('Bot detected.');
      setStatus('SUCCESS'); // Mimic success without doing anything
      return;
    }

    // Run dynamic validations
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      
      // Auto-focus the first invalid element for accessibility
      const firstInvalidField = formRef.current?.querySelector('[aria-invalid="true"]');
      if (firstInvalidField) {
        firstInvalidField.focus();
      }
      return;
    }

    setStatus('SUBMITTING');
    setErrorMessage('');

    try {
      await onSubmit(values);
      setStatus('SUCCESS');
      setValues(initialValues);
    } catch (err) {
      console.error(err);
      setStatus('ERROR');
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="form-wrapper">
      {status === 'SUCCESS' ? (
        <div className="card text-center animate-slide-up" style={{ borderColor: 'var(--success)' }}>
          <div className="flex-center mb-4">
            <CheckCircle size={48} color="var(--success)" />
          </div>
          <h3 className="text-success">Submission Successful</h3>
          <p>{successMessage}</p>
          <button 
            type="button" 
            className="btn btn-secondary mt-4" 
            onClick={() => setStatus('IDLE')}
          >
            Submit Another Form
          </button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="form-element">
          
          {/* Honeypot field (hidden from keyboard and screen readers) */}
          <div style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor="user_nickname">Leave this field blank</label>
            <input
              id="user_nickname"
              type="text"
              name="user_nickname"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex="-1"
              autoComplete="off"
            />
          </div>

          {/* Render children inputs via React Context/Clone or pass handlers as render props */}
          {children({
            values,
            errors,
            handleChange,
            handleBlur,
            disabled: status === 'SUBMITTING'
          })}

          {/* Display general submission error */}
          {status === 'ERROR' && (
            <div className="flex-align-center mt-4 p-3 bg-error-light rounded" style={{
              backgroundColor: 'var(--error-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              gap: '0.5rem',
              color: 'var(--error)'
            }}>
              <AlertTriangle size={18} />
              <span className="text-sm">{errorMessage}</span>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            className={`btn btn-primary mt-6 w-full ${status === 'SUBMITTING' ? 'submitting' : ''}`}
            disabled={status === 'SUBMITTING'}
          >
            {status === 'SUBMITTING' ? 'Please wait...' : submitButtonText}
          </button>
        </form>
      )}
    </div>
  );
}
