// src/components/Register.js
import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const strengthScore = (pw) => {
  let score = 0;
  if (!pw) return 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
};

const Register = () => {
  const nav = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    gender: "Male",
    dob: "",
    emergencyName: "",
    emergencyPhone: "",
  });
  const [message, setMessage] = useState("");

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const score = useMemo(() => strengthScore(form.password), [form.password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setWasSubmitted(true);

    if (form.password !== form.confirmPassword) {
      setMessage("Error: Passwords do not match");
      return;
    }
    if (form.password.length < 8) {
      setMessage("Error: Password must be at least 8 characters");
      return;
    }

    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        gender: form.gender,
        dob: form.dob,
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
        },
      };
      await api.post("/auth/register", payload);
      setMessage("Registration successful! Please sign in.");
      nav("/login");
    } catch (err) {
      const m = err?.response?.data?.message || "Server error";
      setMessage(`Error: ${m}`);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Create Patient Account</h2>

        {/* Only add was-submitted AFTER user tries to submit */}
        <form className={`form ${wasSubmitted ? "was-submitted" : ""}`} onSubmit={onSubmit}>
          <div className="field wide">
            <label className="label">Full Name</label>
            <input
              name="fullName"
              className="input"
              value={form.fullName}
              onChange={onChange}
              required
            />
          </div>

          <div className="field wide">
            <label className="label">Email</label>
            <input
              name="email"
              type="email"
              className="input"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>

          <div className="field wide password-wrap">
            <label className="label">Password</label>
            <input
              name="password"
              type={showPw ? "text" : "password"}
              className="input"
              value={form.password}
              onChange={onChange}
              required
            />
            <button
              type="button"
              className="eye"
              aria-label="Toggle password visibility"
              onClick={() => setShowPw((s) => !s)}
            >
              {showPw ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
            </button>

            {/* Strength bars */}
            <div className="strength">
              <div className={`bar ${score >= 1 ? "on b1" : ""}`} />
              <div className={`bar ${score >= 2 ? "on b2" : ""}`} />
              <div className={`bar ${score >= 3 ? "on b3" : ""}`} />
              <div className={`bar ${score >= 4 ? "on b4" : ""}`} />
            </div>
          </div>

          <div className="field wide">
            <label className="label">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              className="input"
              value={form.confirmPassword}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input
              name="phone"
              className="input"
              value={form.phone}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label className="label">Gender</label>
            <select
              name="gender"
              className="select"
              value={form.gender}
              onChange={onChange}
              required
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          <div className="field wide">
            <label className="label">Date of Birth</label>
            <input
              name="dob"
              type="date"
              className="input"
              value={form.dob}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Name</label>
            <input
              name="emergencyName"
              className="input"
              value={form.emergencyName}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input
              name="emergencyPhone"
              className="input"
              value={form.emergencyPhone}
              onChange={onChange}
              required
            />
          </div>

          <div className="actions">
            <button type="submit" className="btn btn-solid-green btn-submit">
              Register
            </button>
          </div>
        </form>

        <p className="message">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        {message && (
          <p className={message.startsWith("Error") ? "message error" : "message ok"}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Register;
