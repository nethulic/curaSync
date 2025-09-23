
//src/admin/doctors/AdminDoctorDetail.jsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../services/api";

export default function AdminDoctorDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    status: "active",
    common: { employeeId: "", shift: "Morning" },
    doctor: {
      specialization: "",
      licenseNo: "",
      consultationRoom: "",
      maxDailyAppointments: 0,
    },
  });

  const seed = (u) => setForm({
    fullName: u.fullName || "",
    email: u.email || "",
    phone: u.phone || "",
    status: u.status || "active",
    common: {
      employeeId: u?.staff?.common?.employeeId || "",
      shift: u?.staff?.common?.shift || "Morning",
    },
    doctor: {
      specialization: u?.staff?.doctor?.specialization || "",
      licenseNo: u?.staff?.doctor?.licenseNo || "",
      consultationRoom: u?.staff?.doctor?.consultationRoom || "",
      maxDailyAppointments: Number(u?.staff?.doctor?.maxDailyAppointments || 0),
    },
  });

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/staff/admin/staff/${id}`);
      seed(data);
      setLoading(false);
    })();
  }, [id]);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api.patch(`/staff/admin/staff/${id}`, {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        status: form.status,
        staff: {
          common: {
            // ❌ employeeId is immutable; do not send changes
            shift: form.common.shift,
          },
          doctor: {
            specialization: form.doctor.specialization,
            licenseNo: form.doctor.licenseNo,
            consultationRoom: form.doctor.consultationRoom,
            maxDailyAppointments: Number(form.doctor.maxDailyAppointments || 0),
          },
        },
      });
      const { data } = await api.get(`/staff/admin/staff/${id}`);
      seed(data);
      setEdit(false);
      setMsg("Saved.");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const suspend = async () => {
    if (!window.confirm("Suspend this account?")) return;
    await api.patch(`/staff/admin/staff/${id}`, { status: "suspended" });
    const { data } = await api.get(`/staff/admin/staff/${id}`);
    seed(data);
  };

  const remove = async () => {
    if (!window.confirm("Delete this account permanently?")) return;
    await api.delete(`/staff/admin/staff/${id}`);
    nav("/staff/admin/doctors");
  };

  if (loading) return <div className="page"><div className="card">Loading…</div></div>;

  return (
    <div className="page">
      <div className="card">
        <div className="card-head" style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 className="card-title">Doctor • {form.fullName || "—"}</h2>
          <div style={{ display:"flex", gap:8 }}>
            {!edit ? (
              <>
                <button className="btn btn-outline-pink" onClick={() => setEdit(true)}>Edit</button>
                <button className="btn btn-solid-green" onClick={suspend}>Suspend</button>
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

        {msg && <p className="message ok" style={{ marginTop: 8 }}>{msg}</p>}

        <div className="form" style={{ marginTop: 12 }}>
          <div className="grid-2">
            <div className="field">
              <label className="label">Full Name</label>
              <input className="input" value={form.fullName} onChange={e=>setForm(p=>({...p, fullName:e.target.value}))} disabled={!edit} />
            </div>
            <div className="field">
              <label className="label">Email</label>
              <input className="input" value={form.email} onChange={e=>setForm(p=>({...p, email:e.target.value}))} disabled={!edit} />
            </div>

            <div className="field">
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={e=>setForm(p=>({...p, phone:e.target.value}))} disabled={!edit} />
            </div>
            <div className="field">
              <label className="label">Status</label>
              <select className="select" value={form.status} onChange={e=>setForm(p=>({...p, status:e.target.value}))} disabled={!edit}>
                <option value="active">active</option>
                <option value="suspended">suspended</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Employee ID</label>
              <input className="input" value={form.common.employeeId} disabled readOnly />
            </div>
            <div className="field">
              <label className="label">Shift</label>
              <select className="select" value={form.common.shift} onChange={e=>setForm(p=>({...p, common:{...p.common, shift:e.target.value}}))} disabled={!edit}>
                <option>Morning</option>
                <option>Evening</option>
                <option>Night</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Specialization</label>
              <input className="input" value={form.doctor.specialization} onChange={e=>setForm(p=>({...p, doctor:{...p.doctor, specialization:e.target.value}}))} disabled={!edit} />
            </div>
            <div className="field">
              <label className="label">License No.</label>
              <input className="input" value={form.doctor.licenseNo} onChange={e=>setForm(p=>({...p, doctor:{...p.doctor, licenseNo:e.target.value}}))} disabled={!edit} />
            </div>

            <div className="field">
              <label className="label">Consultation Room</label>
              <input className="input" value={form.doctor.consultationRoom} onChange={e=>setForm(p=>({...p, doctor:{...p.doctor, consultationRoom:e.target.value}}))} disabled={!edit} />
            </div>
            <div className="field">
              <label className="label">Max Daily Appointments</label>
              <input className="input" type="number" min="0" value={form.doctor.maxDailyAppointments} onChange={e=>setForm(p=>({...p, doctor:{...p.doctor, maxDailyAppointments:e.target.value}}))} disabled={!edit} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
