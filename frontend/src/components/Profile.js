import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const ageFromDob = (dob) => {
  if (!dob) return '';
  const t = new Date(), b = new Date(dob);
  let a = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--;
  return a;
};

const Profile = () => {
  const navigate = useNavigate();
  const [patientId] = useState(localStorage.getItem('patientId') || '');
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', gender: 'Male', dob: '',
    emergencyContact: { name: '', phone: '' },
  });
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/patients/${patientId}`);
        setForm({
          fullName: data.user.fullName,
          email: data.user.email,
          phone: data.user.phone,
          gender: data.user.gender,
          dob: data.user.dob?.slice(0,10) || '',
          emergencyContact: data.user.emergencyContact || { name:'', phone:'' },
        });
      } catch {
        setMsg('Failed to load profile');
      }
    };
    if (patientId) fetchMe();
  }, [patientId]);

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('emergencyContact.')) {
      const key = name.split('.')[1];
      setForm((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, [key]: value } }));
    } else setForm((p) => ({ ...p, [name]: value }));
  };

  const save = async () => {
    try {
      const { data } = await axios.put(`http://localhost:5000/api/patients/${patientId}`, form);
      setMsg('Profile updated'); setEdit(false);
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
    if (!window.confirm('Delete your account?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/patients/${patientId}`);
      localStorage.clear();
      navigate('/register');
    } catch (e) {
      setMsg('Delete failed: ' + (e?.response?.data?.message || e.message));
    }
  };

  return (
    <main className="page">
      <div className="card">
        
     {/* This is a comment within JSX, explaining the div below 
        <div className="top-actions">
          <Link to="/login" className="btn btn-outline-pink">Sign in</Link>
          <Link to="/register" className="btn btn-solid-green">Create account</Link>
        </div>
        */}
        

        <h2 className="card-title">My Profile</h2>

        <div style={{ marginBottom:12, textAlign:'center' }}>
          <strong>Patient ID:</strong> <span style={{ color:'var(--pink)' }}>{patientId || '—'}</span>
          {form.dob && <span style={{ marginLeft:12 }}><strong>Age:</strong> {ageFromDob(form.dob)}</span>}
        </div>

        <div className="form">
          <div className="field wide">
            <label className="label">Full Name</label>
            <input className="input" name="fullName" value={form.fullName} onChange={onChange} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" name="email" value={form.email} onChange={onChange} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input className="input" name="phone" value={form.phone} onChange={onChange} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Gender</label>
            <select className="select" name="gender" value={form.gender} onChange={onChange} disabled={!edit}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>

          <div className="field">
            <label className="label">Date of Birth</label>
            <input className="input" type="date" name="dob" value={form.dob} onChange={onChange} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Name</label>
            <input className="input" name="emergencyContact.name" value={form.emergencyContact.name} onChange={onChange} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input className="input" name="emergencyContact.phone" value={form.emergencyContact.phone} onChange={onChange} disabled={!edit} />
          </div>

          <div className="actions">
            {!edit ? (
              <div style={{display:'flex', gap:10}}>
                <button className="btn btn-solid-green" type="button" onClick={()=>setEdit(true)}>Edit profile</button>
                <button className="btn btn-outline-pink" type="button" onClick={remove}>Delete account</button>
              </div>
            ) : (
              <div style={{display:'flex', gap:10}}>
                <button className="btn btn-solid-green" type="button" onClick={save}>Save</button>
                <button className="btn btn-outline-pink" type="button" onClick={()=>setEdit(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>

        {msg && <p className={`message ${msg.startsWith('Update failed') || msg.startsWith('Delete failed') ? 'error':'ok'}`}>{msg}</p>}
      </div>
    </main>
  );
};

export default Profile;
