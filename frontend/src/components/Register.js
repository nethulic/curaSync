// src/components/Register.js
import React, { useMemo, useState } from 'react';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    gender: 'Male',
    dob: '',
    emergencyContact: { name: '', phone: '' },
  });
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false); // used to trigger red outlines

  // compute password issue from current value (no unused helpers)
  const passwordIssue = useMemo(() => {
    const pw = formData.password || '';
    if (pw.length < 6) return 'At least 6 characters';
    if (!/[A-Z]/.test(pw)) return 'Add an uppercase letter';
    if (!/[0-9]/.test(pw)) return 'Add a number';
    if (!/[!@#$%^&*]/.test(pw)) return 'Add a special character (!@#$%^&*)';
    return null;
  }, [formData.password]);

  // simple strength score (for bars) 0..4
  const strength = useMemo(() => {
    const p = formData.password || '';
    let s = 0;
    if (p.length >= 6) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[!@#$%^&*]/.test(p)) s++;
    return s;
  }, [formData.password]);

  const passwordsMatch = formData.password && formData.password === formData.confirmPassword;

  // all required fields filled?
  const allFilled =
    formData.fullName &&
    formData.email &&
    formData.password &&
    formData.confirmPassword &&
    formData.phone &&
    formData.gender &&
    formData.dob &&
    formData.emergencyContact.name &&
    formData.emergencyContact.phone;

  const canSubmit = allFilled && !passwordIssue && passwordsMatch;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('emergencyContact.')) {
      const key = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        emergencyContact: { ...prev.emergencyContact, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setMessage('');

    if (!canSubmit) {
      if (passwordIssue) setMessage('Password issue: ' + passwordIssue);
      else if (!passwordsMatch) setMessage('Passwords do not match ❌');
      else setMessage('Please fill all required fields');
      return;
    }

    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', formData);
      if (data?.user?.patientId) localStorage.setItem('patientId', data.user.patientId);
      setMessage('Registration successful! ✅');
    } catch (err) {
      setMessage('Error: ' + (err?.response?.data?.message || err.message));
    }
  };

  return (
    <section className="auth-page">
      <div className="card">
        <h2 className="card-title">Patient Registration</h2>

        <form onSubmit={handleSubmit} className={`form-grid ${submitted ? 'was-submitted' : ''}`}>
          <div className="field">
            <label>Full Name</label>
            <input name="fullName" value={formData.fullName} onChange={handleChange} required />
          </div>

          <div className="field">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="field">
            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                aria-invalid={!!passwordIssue}
                placeholder="Min 6 chars, A-Z, number, symbol"
              />
              <button
                type="button"
                className="eye-icon"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {/* strength bars */}
            <div className="strength">
              <div className={`bar b1 ${strength >= 1 ? 'on' : ''}`} />
              <div className={`bar b2 ${strength >= 2 ? 'on' : ''}`} />
              <div className={`bar b3 ${strength >= 3 ? 'on' : ''}`} />
              <div className={`bar b4 ${strength >= 4 ? 'on' : ''}`} />
            </div>

            {formData.password && passwordIssue && (
              <small className="error-text">Password: {passwordIssue}</small>
            )}
          </div>

          <div className="field">
            <label>Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              aria-invalid={!!formData.confirmPassword && !passwordsMatch}
            />
            {formData.confirmPassword && !passwordsMatch && (
              <small className="error-text">Passwords do not match</small>
            )}
          </div>

          <div className="field">
            <label>Phone Number</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              pattern="^\d{10}$"
              title="Enter a 10-digit phone number"
            />
          </div>

          <div className="field">
            <label>Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          <div className="field">
            <label>Date of Birth</label>
            <input type="date" name="dob" value={formData.dob} onChange={handleChange} required />
          </div>

          <div className="field">
            <label>Emergency Contact Name</label>
            <input
              name="emergencyContact.name"
              value={formData.emergencyContact.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label>Emergency Contact Phone</label>
            <input
              name="emergencyContact.phone"
              value={formData.emergencyContact.phone}
              onChange={handleChange}
              required
              pattern="^\d{10}$"
              title="Enter a 10-digit phone number"
            />
          </div>

          <div className="actions">
            <button type="submit" className="btn-primary" disabled={!canSubmit}>
              Register
            </button>
          </div>
        </form>

        {message && (
          <p className={`message ${message.startsWith('Error') ? 'error' : 'ok'}`}>{message}</p>
        )}
      </div>
    </section>
  );
};

export default Register;
