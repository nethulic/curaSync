import React, { useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    gender: 'Male',
    dob: '',
    emergencyContact: { name: '', phone: '' },
  });
  const [msg, setMsg] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const passwordIssue = useMemo(() => {
    const p = form.password || '';
    if (p.length < 6) return 'At least 6 characters';
    if (!/[A-Z]/.test(p)) return 'Add an uppercase letter';
    if (!/[0-9]/.test(p)) return 'Add a number';
    if (!/[!@#$%^&*]/.test(p)) return 'Add a special character (!@#$%^&*)';
    return null;
  }, [form.password]);

  const strength = useMemo(() => {
    const p = form.password || '';
    let s = 0;
    if (p.length >= 6) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[!@#$%^&*]/.test(p)) s++;
    return s;
  }, [form.password]);

  const match = form.password && form.password === form.confirmPassword;

  const allFilled =
    form.fullName &&
    form.email &&
    form.password &&
    form.confirmPassword &&
    form.phone &&
    form.gender &&
    form.dob &&
    form.emergencyContact.name &&
    form.emergencyContact.phone;

  const canSubmit = allFilled && !passwordIssue && match;

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('emergencyContact.')) {
      const key = name.split('.')[1];
      setForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, [key]: value } }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setMsg('');
    if (!canSubmit) {
      if (passwordIssue) setMsg('Password issue: ' + passwordIssue);
      else if (!match) setMsg('Passwords do not match');
      else setMsg('Please complete all required fields');
      return;
    }
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', form);
      if (data?.user?.patientId) localStorage.setItem('patientId', data.user.patientId);
      // show success popup
      setShowModal(true);
    } catch (err) {
      setMsg('Error: ' + (err?.response?.data?.message || err.message));
    }
  };

  return (
    <>
      <main className="page">
        <div className="card">
          <h2 className="card-title">Patient Registration</h2>

          <form onSubmit={onSubmit} className={`form ${submitted ? 'was-submitted' : ''}`}>
            <div className="field wide">
              <label className="label">Full Name</label>
              <input className="input" name="fullName" value={form.fullName} onChange={onChange} required />
            </div>

            <div className="field wide">
              <label className="label">Email</label>
              <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
            </div>

            <div className="field wide">
              <label className="label">Password</label>
              <div className="password-wrap">
                <input
                  className="input"
                  type={showPwd ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  required
                  aria-invalid={!!passwordIssue}
                />
                <button
                  type="button"
                  className="eye"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label="Toggle password"
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
              <div className="strength">
                <div className={`bar b1 ${strength >= 1 ? 'on' : ''}`} />
                <div className={`bar b2 ${strength >= 2 ? 'on' : ''}`} />
                <div className={`bar b3 ${strength >= 3 ? 'on' : ''}`} />
                <div className={`bar b4 ${strength >= 4 ? 'on' : ''}`} />
              </div>
              {form.password && passwordIssue && (
                <small className="message error" style={{ textAlign: 'left', marginTop: 6 }}>
                  Password: {passwordIssue}
                </small>
              )}
            </div>

            <div className="field wide">
              <label className="label">Confirm Password</label>
              <input
                className="input"
                type={showPwd ? 'text' : 'password'}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={onChange}
                required
                aria-invalid={!!form.confirmPassword && !match}
              />
              {form.confirmPassword && !match && (
                <small className="message error" style={{ textAlign: 'left', marginTop: 6 }}>
                  Passwords do not match
                </small>
              )}
            </div>

            <div className="field">
              <label className="label">Phone Number</label>
              <input
                className="input"
                name="phone"
                value={form.phone}
                onChange={onChange}
                required
                pattern="^\d{10}$"
                title="Enter a 10-digit phone number"
              />
            </div>

            <div className="field">
              <label className="label">Gender</label>
              <select className="select" name="gender" value={form.gender} onChange={onChange} required>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Date of Birth</label>
              <input className="input" type="date" name="dob" value={form.dob} onChange={onChange} required />
            </div>

            <div className="field">
              <label className="label">Emergency Contact Name</label>
              <input className="input" name="emergencyContact.name" value={form.emergencyContact.name} onChange={onChange} required />
            </div>

            <div className="field wide">
              <label className="label">Emergency Contact Phone</label>
              <input
                className="input"
                name="emergencyContact.phone"
                value={form.emergencyContact.phone}
                onChange={onChange}
                required
                pattern="^\d{10}$"
                title="Enter a 10-digit phone number"
              />
            </div>

            <div className="actions">
              <button className="btn btn-solid-green btn-submit" type="submit" disabled={!canSubmit}>
                Create account
              </button>
            </div>
          </form>

          {msg && <p className={`message ${msg.startsWith('Error') ? 'error' : 'ok'}`}>{msg}</p>}
        </div>
      </main>

      {/* Success Modal */}
      {showModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h3 className="modal-title">Account created 🎉</h3>
            <p className="modal-text">
              Your patient account was created successfully. You can now sign in to continue.
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline-pink" onClick={() => setShowModal(false)}>
                Close
              </button>
              <button
                className="btn btn-solid-green"
                onClick={() => {
                  setShowModal(false);
                  navigate('/login');
                }}
              >
                Sign in
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Register;
