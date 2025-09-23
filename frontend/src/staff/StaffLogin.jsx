// src/staff/StaffLogin.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

export default function StaffLogin() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      await login(form, true);              // 👈 staff flow
      nav("/staff", { replace: true });    // StaffShell will redirect by role
    } catch (err) {
      const m = err?.response?.data?.message || "Login failed";
      setMsg(m);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 560, margin: "0 auto" }}>
        <h1 style={{ marginTop: 0 }}>CuraSync • Staff Portal</h1>

        <form onSubmit={submit} className="form" style={{ marginTop: 12 }}>
          <div className="field">
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label className="label">Password</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="input"
                type={showPw ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={onChange}
                required
              />
              <button
                type="button"
                className="btn"
                onClick={() => setShowPw((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPw ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {msg && <p className="message error">{msg}</p>}

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button className="btn btn-solid-green" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
            <Link to="/login" className="btn btn-outline-pink">
              Patient login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
