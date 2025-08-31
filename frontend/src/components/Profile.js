import React, { useEffect, useState } from 'react';
import axios from 'axios';

const calcAge = (dob) => {
  if (!dob) return '';
  const t = new Date(), b = new Date(dob);
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
};

const Profile = () => {
  const [patientId] = useState(localStorage.getItem('patientId') || '');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    gender: 'Male',
    dob: '',
    emergencyContact: { name: '', phone: '' },
  });
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/patients/${patientId}`);
        setForm({
          fullName: data.user.fullName,
          email: data.user.email,
          phone: data.user.phone,
          gender: data.user.gender,
          dob: data.user.dob?.slice(0,10) || '',
          emergencyContact: data.user.emergencyContact || { name: '', phone: '' },
        });
      } catch (e) {
        setMsg('Failed to load profile');
      }
    };
    if (patientId) load();
  }, [patientId]);

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('emergencyContact.')) {
      const key = name.split('.')[1];
      setForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, [key]: value } }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const save = async () => {
    try {
      const { data } = await axios.put(`http://localhost:5000/api/patients/${patientId}`, form);
      setMsg('Profile updated ✅');
      setEdit(false);
      // refresh with normalized values
      setForm({
        fullName: data.user.fullName,
        email: data.user.email,
        phone: data.user.phone,
        gender: data.user.gender,
        dob: data.user.dob?.slice(0,10) || form.dob,
        emergencyContact: data.user.emergencyContact,
      });
    } catch (e) {
      setMsg('Update failed: ' + (e?.response?.data?.message || e.message));
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return;
    try {
      await axios.delete(`http://localhost:5000/api/patients/${patientId}`);
      localStorage.removeItem('patientId');
      setMsg('Account deleted');
      // redirect if you have routing
    } catch (e) {
      setMsg('Delete failed: ' + (e?.response?.data?.message || e.message));
    }
  };

  return (
    <section className="auth-page">
      <div className="card">
        <h2 className="card-title">My Profile</h2>

        <div style={{ marginBottom: 10, textAlign: 'center' }}>
          <strong>Patient ID:</strong> <span style={{ color: '#0b63ff' }}>{patientId}</span>
          {form.dob && (
            <span style={{ marginLeft: 12 }}>
              <strong>Age:</strong> {calcAge(form.dob)}
            </span>
          )}
        </div>

        <div className="form-grid">
          <div className="field">
            <label>Full Name</label>
            <input name="fullName" value={form.fullName} onChange={onChange} disabled={!edit} />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={onChange} disabled={!edit} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={onChange} disabled={!edit} />
          </div>
          <div className="field">
            <label>Gender</label>
            <select name="gender" value={form.gender} onChange={onChange} disabled={!edit}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="field">
            <label>Date of Birth</label>
            <input type="date" name="dob" value={form.dob} onChange={onChange} disabled={!edit} />
          </div>
          <div className="field">
            <label>Emergency Contact Name</label>
            <input
              name="emergencyContact.name"
              value={form.emergencyContact.name}
              onChange={onChange}
              disabled={!edit}
            />
          </div>
          <div className="field">
            <label>Emergency Contact Phone</label>
            <input
              name="emergencyContact.phone"
              value={form.emergencyContact.phone}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="actions">
            {!edit ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-primary" type="button" onClick={() => setEdit(true)}>Edit</button>
                <button className="btn-danger" type="button" onClick={remove}>Delete Account</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-primary" type="button" onClick={save}>Save</button>
                <button className="btn-muted" type="button" onClick={() => setEdit(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>

        {msg && <p className={`message ${msg.startsWith('Update failed') || msg.startsWith('Delete failed') ? 'error' : 'ok'}`}>{msg}</p>}
      </div>
    </section>
  );
};

export default Profile;
