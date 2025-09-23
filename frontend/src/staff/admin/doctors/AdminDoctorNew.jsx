//src/admin/doctor/AdminDoctorNew.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { FiEye, FiEyeOff } from "react-icons/fi";

// 0..4 to match your 4 strength bars; no extra messages after green
const strength = (pw = "") => {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, Math.max(0, s - 1));
};

export default function AdminDoctorNew() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    title: "Mr",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    status: "active",
    shift: "Morning",
    // doctor specifics
    specialization: "",
    licenseNo: "",
    consultationRoom: "",
    maxDailyAppointments: 0,
    // emergency contact (required by common)
    ecName: "",
    ecRel: "",
    ecPhone: "",
    joinDate: new Date().toISOString().slice(0, 10),
  });

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const payload = {
        role: "doctor",
        title: form.title,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        status: form.status,
        staff: {
          common: {
            // ❌ employeeId omitted (backend auto-generates)
            shift: form.shift,
            address: "",
            joinDate: new Date(form.joinDate).toISOString(),
            emergencyContact: {
              name: form.ecName,
              relationship: form.ecRel,
              phone: form.ecPhone,
            },
          },
          doctor: {
            specialization: form.specialization,
            licenseNo: form.licenseNo,
            consultationRoom: form.consultationRoom,
            maxDailyAppointments: Number(form.maxDailyAppointments || 0),
          },
        },
      };

      await api.post("/staff/admin/staff", payload);
      nav("/staff/admin/doctors");
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to create doctor");
    } finally {
      setSaving(false);
    }
  };

  const lvl = strength(form.password);

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Add Doctor</h2>

        <form className="form" onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Full Name</label>
            <input className="input" name="fullName" value={form.fullName} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input className="input" name="phone" value={form.phone} onChange={onChange} placeholder="10 digits" required />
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
                onClick={() => setShowPw(v => !v)}
                title={showPw ? "Hide" : "Show"}
                style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer" }}
              >
                {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
            {/* strength bars only; no extra text after green */}
            <div className="strength" style={{ marginTop: 8 }}>
              <div className={`bar ${lvl >= 0 ? "on b1" : ""}`} />
              <div className={`bar ${lvl >= 1 ? "on b2" : ""}`} />
              <div className={`bar ${lvl >= 2 ? "on b3" : ""}`} />
              <div className={`bar ${lvl >= 3 ? "on b4" : ""}`} />
            </div>
          </div>

          <div className="field">
            <label className="label">Status</label>
            <select className="select" name="status" value={form.status} onChange={onChange}>
              <option value="active">active</option>
              <option value="suspended">suspended</option>
            </select>
          </div>

          <div className="field">
            <label className="label">Shift</label>
            <select className="select" name="shift" value={form.shift} onChange={onChange}>
              <option>Morning</option>
              <option>Evening</option>
              <option>Night</option>
            </select>
          </div>

          <div className="field">
            <label className="label">Specialization</label>
            <input className="input" name="specialization" value={form.specialization} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">License No.</label>
            <input className="input" name="licenseNo" value={form.licenseNo} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Consultation Room</label>
            <input className="input" name="consultationRoom" value={form.consultationRoom} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Max Daily Appointments</label>
            <input className="input" type="number" min="0" name="maxDailyAppointments" value={form.maxDailyAppointments} onChange={onChange} />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Name</label>
            <input className="input" name="ecName" value={form.ecName} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Relationship</label>
            <input className="input" name="ecRel" value={form.ecRel} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input className="input" name="ecPhone" value={form.ecPhone} onChange={onChange} required />
          </div>

          <div className="field">
            <label className="label">Join Date</label>
            <input className="input" type="date" name="joinDate" value={form.joinDate} onChange={onChange} required />
          </div>

          <div className="actions" style={{ marginTop: 12 }}>
            <button type="submit" className="btn btn-solid-green" disabled={saving}>
              {saving ? "Creating…" : "Create Doctor"}
            </button>
          </div>

          {msg && <p className="message error" style={{ marginTop: 8 }}>{msg}</p>}
        </form>
      </div>
    </div>
  );
}
