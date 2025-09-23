import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const ok = await login(form);  // returns true on success
      if (ok) nav("/profile");
    } catch (err) {
      const m =
        err?.response?.data?.message ||
        err?.message ||
        "Server error";
      setMessage(`Error: ${m}`);
      console.error("[login] failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Patient Login</h2>

        <form className="form" onSubmit={onSubmit}>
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
          </div>

          <div className="actions">
            <button
              type="submit"
              className="btn btn-solid-green btn-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </div>
        </form>

        <p className="message">
          Don’t have an account? <Link to="/register">Create one</Link>
        </p>

        {message && (
          <p
            className={
              message.startsWith("Error") ? "message error" : "message ok"
            }
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
