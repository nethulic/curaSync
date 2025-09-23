// src/components/Profile.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const nav = useNavigate();
  const { logout } = useAuth();

  const [user, setUser] = useState(null);
  const [edit, setEdit] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "Female",
    dob: "",
    emergencyName: "",
    emergencyPhone: "",
  });

  const seedForm = (u) => {
    setForm({
      fullName: u.fullName || "",
      email: u.email || "",
      phone: u.phone || "",
      gender: u.gender || "Female",
      dob: u.dob ? new Date(u.dob).toISOString().slice(0, 10) : "",
      emergencyName: u?.emergencyContact?.name || "",
      emergencyPhone: u?.emergencyContact?.phone || "",
    });
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data);
        seedForm(data);
      } catch (err) {
        setMsg(err?.response?.data?.message || "Failed to load profile");
      }
    })();
  }, []);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const onSave = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api.patch("/patients/me", {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        dob: form.dob ? new Date(form.dob).toISOString() : null,
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
        },
      });
      const { data } = await api.get("/auth/me");
      setUser(data);
      seedForm(data);
      setEdit(false);
      setMsg("Profile updated.");
    } catch (err) {
      const m = err?.response?.data?.message || "Failed to update profile";
      setMsg(m);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!window.confirm("Delete your account permanently?")) return;
    try {
      await api.delete("/patients/me");
      await logout();
      nav("/register");
    } catch (err) {
      const m = err?.response?.data?.message || "Failed to delete account";
      setMsg(m);
    }
  };

  if (!user) {
    return (
      <div className="page">
        <div className="card">
          <p>Loading…</p>
          {msg && <p className="message error">{msg}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">My Profile</h2>

        <div
          style={{
            display: "flex",
            gap: 24,
            alignItems: "center",
            marginTop: -6,
            marginBottom: 14,
          }}
        >
          <div style={{ fontWeight: 600 }}>
            <span style={{ color: "#555" }}>Patient ID: </span>
            <span style={{ color: "#ff007a", fontWeight: 700 }}>
              {user.patientId || "—"}
            </span>
          </div>
          <div style={{ fontWeight: 600 }}>
            <span style={{ color: "#555" }}>Age: </span>
            <span>{user.age ?? "—"}</span>
          </div>
        </div>

        <div className="form">
          <div className="field wide">
            <label className="label">Full Name</label>
            <input
              className="input"
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="field wide">
            <label className="label">Email</label>
            <input
              className="input"
              name="email"
              value={form.email}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input
              className="input"
              name="phone"
              value={form.phone}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="field">
            <label className="label">Gender</label>
            {edit ? (
              <select
                className="select"
                name="gender"
                value={form.gender}
                onChange={onChange}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            ) : (
              <input className="input" value={form.gender} disabled />
            )}
          </div>

          <div className="field wide">
            <label className="label">Date of Birth</label>
            <input
              type="date"
              className="input"
              name="dob"
              value={form.dob}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Name</label>
            <input
              className="input"
              name="emergencyName"
              value={form.emergencyName}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div className="field">
            <label className="label">Emergency Contact Phone</label>
            <input
              className="input"
              name="emergencyPhone"
              value={form.emergencyPhone}
              onChange={onChange}
              disabled={!edit}
            />
          </div>

          <div
            className="actions"
            style={{ marginTop: 8, display: "flex", gap: 12 }}
          >
            {!edit ? (
              <>
                <button
                  type="button"
                  className="btn btn-outline-pink"
                  onClick={() => setEdit(true)}
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  className="btn btn-solid-green"
                  onClick={onDelete}
                >
                  Delete account
                </button>
                <button
                  type="button"
                  className="btn btn-outline-pink"
                  onClick={logout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-solid-green"
                  onClick={onSave}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-pink"
                  onClick={() => {
                    seedForm(user);
                    setEdit(false);
                    setMsg("");
                  }}
                >
                  Cancel
                </button>
              </>
            )}
          </div>

          {msg && (
            <p
              className={
                msg.toLowerCase().includes("fail") ||
                msg.toLowerCase().includes("error")
                  ? "message error"
                  : "message ok"
              }
              style={{ marginTop: 8 }}
            >
              {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
