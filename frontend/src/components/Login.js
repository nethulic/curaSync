import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const onChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', formData);
      localStorage.setItem('token', data.token || '');
      localStorage.setItem('user', JSON.stringify(data.user || {}));
      setMessage('Login successful!');
      navigate('/profile');
    } catch (err) {
      setMessage('Error: ' + (err?.response?.data?.message || 'Server error'));
    }
  };

  return (
    <main className="page">
      <div className="card">
        <h2 className="card-title">Patient Login</h2>

        <form onSubmit={onSubmit} className="form">
          <div className="field wide">
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              name="email"
              value={formData.email}
              onChange={onChange}
              required
            />
          </div>

          <div className="field wide">
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              name="password"
              value={formData.password}
              onChange={onChange}
              required
            />
          </div>

          <div className="actions">
            <button className="btn btn-solid-green btn-submit" type="submit">
              Sign in
            </button>
          </div>
        </form>

        {message && (
          <p className={`message ${message.startsWith('Error') ? 'error' : 'ok'}`}>{message}</p>
        )}
      </div>
    </main>
  );
};

export default Login;
