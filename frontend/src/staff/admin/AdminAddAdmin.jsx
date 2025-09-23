// src/staff/admin/AdminAddAdmin.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import api from "../../services/api";

const todayISO = () => new Date().toISOString().slice(0, 10);

function strengthFlags(pw = "") {
  return {
    len: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^\w\s]/.test(pw),
  };
}
function strengthCount(flags) {
  const n = Object.values(flags).filter(Boolean).length;
  return n >= 4 ? 4 : n;
}

export default function AdminAddAdmin() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [form, setForm] = useState({
    title: "Mr",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    status: "active",
    shift: "Morning",
    address: "",
    emergencyName: "",
    emergencyRelationship: "",
    emergencyPhone: "",
    joinDate: todayISO(),
  });

  const flags = useMemo(() => strengthFlags(form.password), [form.password]);
  const bars = strengthCount(flags);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const payload = {
        role: "admin",
        title: form.title,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        status: form.status,
        staff: {
          common: {
            shift: form.shift,
            address: form.address || "",
            emergencyContact: {
              name: form.emergencyName.trim(),
              relationship: form.emergencyRelationship.trim(),
              phone: form.emergencyPhone.trim(),
            },
            joinDate: new Date(form.joinDate).toISOString(),
          },
        },
      };

      await api.post("/staff/admin/staff", payload);
      nav("/staff/admin/admins?success=1", { replace: true });
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to create admin");
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Add Admin</h2>

        <form className="form" onSubmit={onSubmit}>
          <div className="grid grid-2">
            <div className="field">
              <label className="label">Title</label>
              <select className="select" name="title" value={form.title} onChange={onChange}>
                <option>Mr</option><option>Mrs</option><option>Miss</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Status</label>
              <select className="select" name="status" value={form.status} onChange={onChange}>
                <option value="active">active</option>
                <option value="suspended">suspended</option>
              </select>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="field">
              <label className="label">Full Name</label>
              <input className="input" name="fullName" value={form.fullName} onChange={onChange} required />
            </div>
            <div className="field">
              <label className="label">Email</label>
              <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="field">
              <label className="label">Phone</label>
              <input className="input" name="phone" value={form.phone} onChange={onChange} placeholder="10-digit number" required />
            </div>
            <div className="field">
              <label className="label">Password</label>
              <div style={{ position: "relative" }}>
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
                  className="icon-btn"
                  onClick={() => setShowPw((s) => !s)}
                  title={showPw ? "Hide password" : "Show password"}
                  style={{ position: "absolute", right: 8, top: 8, padding: 6, display: "flex" }}
                >
                  {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>

              {/* strength bars; green = good, no extra messaging */}
              <div className="strength" style={{ marginTop: 8, gap: 8 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bar"
                    style={{
                      height: 6,
                      width: 56,
                      borderRadius: 999,
                      background:
                        bars === 0
                          ? "#eee"
                          : i < bars
                          ? ["#ec5656", "#ff981a", "#ffed66", "var(--green)"][i]
                          : "#eee",
                      transition: "background .15s ease",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="field">
              <label className="label">Shift</label>
              <select className="select" name="shift" value={form.shift} onChange={onChange}>
                <option>Morning</option><option>Evening</option><option>Night</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Join Date</label>
              <input className="input" type="date" name="joinDate" value={form.joinDate} onChange={onChange} />
            </div>
          </div>

          <div className="field">
            <label className="label">Address (optional)</label>
            <input className="input" name="address" value={form.address} onChange={onChange} />
          </div>

          <div className="grid grid-2">
            <div className="field">
              <label className="label">Emergency Contact Name</label>
              <input className="input" name="emergencyName" value={form.emergencyName} onChange={onChange} required />
            </div>
            <div className="field">
              <label className="label">Emergency Contact Relationship</label>
              <input className="input" name="emergencyRelationship" value={form.emergencyRelationship} onChange={onChange} required />
            </div>
          </div>

          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input className="input" name="emergencyPhone" value={form.emergencyPhone} onChange={onChange} placeholder="10-digit number" required />
          </div>

          <div className="actions" style={{ marginTop: 12 }}>
            <button type="submit" className="btn btn-solid-green" disabled={saving}>
              {saving ? "Creating…" : "Create Admin"}
            </button>
          </div>

          {msg && (
            <p className={/fail|error/i.test(msg) ? "message error" : "message ok"} style={{ marginTop: 10 }}>
              {msg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
