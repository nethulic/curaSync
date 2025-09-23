import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function ReceptionPatientNew() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",
    ecName: "",
    ecRel: "",
    ecPhone: "",
    password: "",
  });
  const [msg, setMsg] = useState("");
  const [creating, setCreating] = useState(false);
  const [generated, setGenerated] = useState("");

  const on = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setCreating(true);
    setMsg("");
    setGenerated("");
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        gender: form.gender || undefined,
        dob: form.dob || undefined,
        emergencyContact: {
          name: form.ecName,
          relationship: form.ecRel,
          phone: form.ecPhone,
        },
        password: form.password || undefined, // optional; server will generate if blank
      };
      const { data } = await api.post("/staff/reception/patients", payload);
      if (data.initialPassword) setGenerated(data.initialPassword);
      nav(`/staff/reception/patients/${data.patient?._id || data._id}`, { replace: true });
    } catch (e) {
      setMsg(e?.response?.data?.message || "Create failed");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <div className="card-head">
          <h2 className="card-title">Register New Patient</h2>
        </div>

        {msg && <p className="message error">{msg}</p>}
        {generated && (
          <p className="message ok">
            Starter password: <strong>{generated}</strong>
          </p>
        )}

        <form onSubmit={submit} className="form grid-2" style={{ marginTop: 12 }}>
          <div className="field">
            <label className="label">Full Name</label>
            <input className="input" value={form.fullName} onChange={on("fullName")} required />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={on("email")} required />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={on("phone")} pattern="\d{10}" title="10-digit phone" />
          </div>
          <div className="field">
            <label className="label">Gender</label>
            <select className="select" value={form.gender} onChange={on("gender")}>
              <option value="">—</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          <div className="field">
            <label className="label">DOB</label>
            <input className="input" type="date" value={form.dob} onChange={on("dob")} />
          </div>
          <div className="field">
            <label className="label">Starter Password (optional)</label>
            <input className="input" type="text" value={form.password} onChange={on("password")}
                   placeholder="Leave blank to auto-generate" />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Name</label>
            <input className="input" value={form.ecName} onChange={on("ecName")} />
          </div>
          <div className="field">
            <label className="label">Emergency Contact Relationship</label>
            <input className="input" value={form.ecRel} onChange={on("ecRel")} />
          </div>
          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input className="input" value={form.ecPhone} onChange={on("ecPhone")} pattern="\d{10}" title="10-digit phone" />
          </div>

          <div className="field wide" style={{ marginTop: 8 }}>
            <button className="btn btn-solid-green" disabled={creating}>
              {creating ? "Creating…" : "Create Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
