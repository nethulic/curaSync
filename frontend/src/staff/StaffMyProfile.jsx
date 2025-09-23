// src/staff/StaffMyProfile.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const fdate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function StaffMyProfile() {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    common: {
      employeeId: "",
      shift: "Morning",
      address: "",
      joinDate: "",
      ecName: "",
      ecRel: "",
      ecPhone: "",
    },
    doctor: {
      specialization: "",
      licenseNo: "",
      consultationRoom: "",
      maxDailyAppointments: 0,
    },
    nurse: {
      certifications: [],
    },
  });

  const seed = (u) => {
    setForm({
      fullName: u.fullName || "",
      email: u.email || "",
      phone: u.phone || "",
      role: (u.role || "").toLowerCase(),
      common: {
        employeeId: u?.staff?.common?.employeeId || "",
        shift: u?.staff?.common?.shift || "Morning",
        address: u?.staff?.common?.address || "",
        joinDate: fdate(u?.staff?.common?.joinDate),
        ecName: u?.staff?.common?.emergencyContact?.name || "",
        ecRel: u?.staff?.common?.emergencyContact?.relationship || "",
        ecPhone: u?.staff?.common?.emergencyContact?.phone || "",
      },
      doctor: {
        specialization: u?.staff?.doctor?.specialization || "",
        licenseNo: u?.staff?.doctor?.licenseNo || "",
        consultationRoom: u?.staff?.doctor?.consultationRoom || "",
        maxDailyAppointments: Number(
          u?.staff?.doctor?.maxDailyAppointments || 0
        ),
      },
      nurse: {
        certifications: u?.staff?.nurse?.certifications || [],
      },
    });
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/staff/me");
        seed(data);
      } catch (e) {
        setMsg(e?.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const on = (k) => (e) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const onCommon = (k) => (e) =>
    setForm((p) => ({ ...p, common: { ...p.common, [k]: e.target.value } }));

  const onDoctor = (k) => (e) =>
    setForm((p) => ({ ...p, doctor: { ...p.doctor, [k]: e.target.value } }));

  const onNurseCerts = (e) => {
    const list = (e.target.value || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setForm((p) => ({ ...p, nurse: { ...p.nurse, certifications: list } }));
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        staff: {
          common: {
            // employeeId immutable
            shift: form.common.shift,
            address: form.common.address || "",
            joinDate: form.common.joinDate
              ? new Date(form.common.joinDate).toISOString()
              : undefined, // sent only if present
            emergencyContact: {
              name: form.common.ecName,
              relationship: form.common.ecRel,
              phone: form.common.ecPhone,
            },
          },
        },
      };

      if (form.role === "doctor") {
        payload.staff.doctor = {
          specialization: form.doctor.specialization,
          licenseNo: form.doctor.licenseNo,
          consultationRoom: form.doctor.consultationRoom,
          maxDailyAppointments: Number(
            form.doctor.maxDailyAppointments || 0
          ),
        };
      }

      if (form.role === "nurse") {
        payload.staff.nurse = {
          certifications: form.nurse.certifications,
        };
      }

      await api.patch("/staff/me", payload);
      const { data } = await api.get("/staff/me");
      seed(data);
      setEdit(false);
      setMsg("Saved.");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const removeMe = async () => {
    if (!window.confirm("Delete your account permanently?")) return;
    try {
      await api.delete("/staff/me");
      // clear session and go to staff login
      await logout();
    } catch (e) {
      setMsg(e?.response?.data?.message || "Failed to delete");
    }
  };

  if (loading) return <div className="page"><div className="card">Loading…</div></div>;

  const isAdmin = form.role === "admin";

  return (
    <div className="page">
      <div className="card">
        <div
          className="card-head"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          <h2 className="card-title">{form.fullName || "My Profile"}</h2>
          <div style={{ display: "flex", gap: 8 }}>
            {!edit ? (
              <>
                <button className="btn btn-outline-pink" onClick={() => setEdit(true)}>Edit</button>
                {isAdmin && (
                  <button className="btn btn-outline-pink" onClick={removeMe}>
                    Delete
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn btn-solid-green" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
                <button className="btn btn-outline-pink" onClick={() => setEdit(false)}>
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {msg && (
          <p className={msg === "Saved." ? "message ok" : "message error"} style={{ marginTop: 8 }}>
            {msg}
          </p>
        )}

        <div className="form" style={{ marginTop: 12 }}>
          <div className="grid-2">
            {/* Basics */}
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
              <input
                className="input"
                value={form.phone}
                onChange={on("phone")}
                pattern="\d{10}"
                title="Enter a 10-digit phone number"
                disabled={!edit}
              />
            </div>
            <div className="field">
              <label className="label">Role</label>
              <input className="input" value={form.role.toUpperCase()} disabled readOnly />
            </div>

            {/* Common block */}
            <div className="field">
              <label className="label">Employee ID</label>
              <input className="input" value={form.common.employeeId} disabled readOnly />
            </div>
            <div className="field">
              <label className="label">Shift</label>
              <select
                className="select"
                value={form.common.shift}
                onChange={onCommon("shift")}
                disabled={!edit || !isAdmin}
              >
                <option>Morning</option>
                <option>Evening</option>
                <option>Night</option>
              </select>
            </div>

            <div className="field wide">
              <label className="label">Address (optional)</label>
              <input
                className="input"
                value={form.common.address}
                onChange={onCommon("address")}
                disabled={!edit}
              />
            </div>

            <div className="field">
              <label className="label">Join Date</label>
              <input className="input" type="date" value={form.common.joinDate} disabled readOnly />
            </div>

            {/* Emergency Contact */}
            <div className="field">
              <label className="label">Emergency Contact Name</label>
              <input
                className="input"
                value={form.common.ecName}
                onChange={onCommon("ecName")}
                disabled={!edit}
              />
            </div>
            <div className="field">
              <label className="label">Emergency Contact Relationship</label>
              <input
                className="input"
                value={form.common.ecRel}
                onChange={onCommon("ecRel")}
                disabled={!edit}
              />
            </div>
            <div className="field">
              <label className="label">Emergency Contact Phone</label>
              <input
                className="input"
                value={form.common.ecPhone}
                onChange={onCommon("ecPhone")}
                pattern="\d{10}"
                title="Enter a 10-digit phone number"
                disabled={!edit}
              />
            </div>

            {/* Role-specific blocks */}
            {form.role === "doctor" && (
              <>
                <div className="field">
                  <label className="label">Specialization</label>
                  <input
                    className="input"
                    value={form.doctor.specialization}
                    onChange={onDoctor("specialization")}
                    disabled={!edit}
                  />
                </div>
                <div className="field">
                  <label className="label">License No.</label>
                  <input
                    className="input"
                    value={form.doctor.licenseNo}
                    onChange={onDoctor("licenseNo")}
                    disabled={!edit}
                  />
                </div>
                <div className="field">
                  <label className="label">Consultation Room</label>
                  <input
                    className="input"
                    value={form.doctor.consultationRoom}
                    onChange={onDoctor("consultationRoom")}
                    disabled={!edit}
                  />
                </div>
                <div className="field">
                  <label className="label">Max Daily Appointments</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.doctor.maxDailyAppointments}
                    onChange={onDoctor("maxDailyAppointments")}
                    disabled={!edit}
                  />
                </div>
              </>
            )}

            {form.role === "nurse" && (
              <div className="field wide">
                <label className="label">Certifications (comma-separated)</label>
                <input
                  className="input"
                  value={form.nurse.certifications.join(",")}
                  onChange={onNurseCerts}
                  disabled={!edit}
                  placeholder="e.g., BLS, ACLS"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
