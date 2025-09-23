import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const fdate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function ReceptionPatientDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [edit, setEdit] = useState(false);

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", gender: "", dob: "",
    ecName: "", ecRel: "", ecPhone: "", patientId: ""
  });

  const seed = (u) => {
    setForm({
      fullName: u.fullName || "",
      email: u.email || "",
      phone: u.phone || "",
      gender: u.gender || "",
      dob: fdate(u.dob),
      patientId: u.patientId || "",
      ecName: u?.emergencyContact?.name || "",
      ecRel: u?.emergencyContact?.relationship || "",
      ecPhone: u?.emergencyContact?.phone || "",
    });
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/staff/reception/patients/${id}`);
        seed(data);
      } catch (e) {
        setMsg(e?.response?.data?.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const on = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    setMsg("");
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
      };
      const { data } = await api.patch(`/staff/reception/patients/${id}`, payload);
      seed(data);
      setEdit(false);
      setMsg("Saved.");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this patient permanently?")) return;
    try {
      await api.delete(`/staff/reception/patients/${id}`);
      nav("/staff/reception/patients", { replace: true });
    } catch (e) {
      setMsg(e?.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <div className="page"><div className="card">Loading…</div></div>;

  return (
    <div className="page">
      <div className="card">
        <div className="card-head" style={{ justifyContent: "space-between" }}>
          <h2 className="card-title">{form.fullName || "Patient"}</h2>
          <div style={{ display: "flex", gap: 8 }}>
            {!edit ? (
              <>
                <button className="btn btn-outline-pink" onClick={() => setEdit(true)}>Edit</button>
                <button className="btn btn-outline-pink" onClick={remove}>Delete</button>
              </>
            ) : (
              <>
                <button className="btn btn-solid-green" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
                <button className="btn btn-outline-pink" onClick={() => setEdit(false)}>Cancel</button>
              </>
            )}
          </div>
        </div>

        {msg && (
          <p className={msg === "Saved." ? "message ok" : "message error"}>{msg}</p>
        )}

        <div className="form grid-2" style={{ marginTop: 12 }}>
          <div className="field">
            <label className="label">Patient ID</label>
            <input className="input" value={form.patientId} disabled readOnly />
          </div>
          <div></div>

          <div className="field">
            <label className="label">Full Name</label>
            <input className="input" value={form.fullName} onChange={on("fullName")} disabled={!edit} />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={on("email")} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={on("phone")} disabled={!edit}
                   pattern="\d{10}" title="10-digit phone" />
          </div>
          <div className="field">
            <label className="label">Gender</label>
            <select className="select" value={form.gender} onChange={on("gender")} disabled={!edit}>
              <option value="">—</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          <div className="field">
            <label className="label">DOB</label>
            <input className="input" type="date" value={form.dob} onChange={on("dob")} disabled={!edit} />
          </div>

          <div className="field">
            <label className="label">EC Name</label>
            <input className="input" value={form.ecName} onChange={on("ecName")} disabled={!edit} />
          </div>
          <div className="field">
            <label className="label">EC Relationship</label>
            <input className="input" value={form.ecRel} onChange={on("ecRel")} disabled={!edit} />
          </div>
          <div className="field">
            <label className="label">EC Phone</label>
            <input className="input" value={form.ecPhone} onChange={on("ecPhone")} disabled={!edit}
                   pattern="\d{10}" title="10-digit phone" />
          </div>
        </div>
      </div>
    </div>
  );
}
