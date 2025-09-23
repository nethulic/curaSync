// src/staff/admin/AdminDetail.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function AdminDetail() {
  const { id } = useParams(); // admin ObjectId from /staff/admin/admins/:id
  const nav = useNavigate();
  const { user: me, logout } = useAuth();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // is the signed-in user looking at their own admin profile?
  const isSelf = useMemo(
    () => admin && me && String(admin._id) === String(me?.id || me?._id),
    [admin, me]
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setMsg("");

    (async () => {
      try {
        // admin-only endpoint; requires the viewer to be an admin
        const res = await api.get(`/staff/admin/staff/${id}`);
        if (!alive) return;
        setAdmin(res.data);
      } catch (err) {
        if (!alive) return;
        const status = err?.response?.status;
        const m =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load admin.";
        // If not authorized as admin, bounce to staff login
        if (status === 401 || status === 403) {
          setMsg(`${status} unauthorized. Redirecting to login…`);
          setTimeout(() => nav("/staff/login"), 1200);
        } else {
          setMsg(m);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id, nav]);

  const onDeleteSelf = async () => {
    if (!admin || !isSelf) return;
    if (!window.confirm("Delete your admin account? This will log you out.")) return;
    try {
      setBusy(true);
      await api.delete(`/staff/admin/staff/${admin._id}`);
      await logout();
      nav("/staff/login");
    } catch (err) {
      const m = err?.response?.data?.message || "Failed to delete account.";
      setMsg(m);
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="card"><p>Loading…</p></div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="page">
        <div className="card"><p>{msg || "Admin not found."}</p></div>
        <div style={{ marginTop: 12 }}>
          <Link to="/staff/admin/admins" className="btn btn-outline-pink">
            Back to Admins
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <div
          className="card-header"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          <h2 style={{ margin: 0 }}>{admin.fullName}</h2>
          <span className={`status-pill ${admin.status}`}>{admin.status}</span>
        </div>

        <div className="form" style={{ marginTop: 12 }}>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" value={admin.email || ""} disabled />
          </div>

          <div className="field">
            <label className="label">Phone</label>
            <input className="input" value={admin.phone || ""} disabled />
          </div>

          <div className="field">
            <label className="label">Employee ID</label>
            <input className="input" value={admin?.staff?.common?.employeeId || ""} disabled />
          </div>

          <div className="field">
            <label className="label">Shift</label>
            <input className="input" value={admin?.staff?.common?.shift || ""} disabled />
          </div>

          <div className="field">
            <label className="label">Join Date</label>
            <input
              className="input"
              value={
                admin?.staff?.common?.joinDate
                  ? new Date(admin.staff.common.joinDate).toLocaleDateString()
                  : ""
              }
              disabled
            />
          </div>

          <div className="field">
            <label className="label">Emergency Contact</label>
            <input
              className="input"
              value={
                admin?.staff?.common?.emergencyContact
                  ? `${admin.staff.common.emergencyContact.name} (${admin.staff.common.emergencyContact.relationship}) - ${admin.staff.common.emergencyContact.phone}`
                  : ""
              }
              disabled
            />
          </div>

          <div className="actions" style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <Link to="/staff/admin/admins" className="btn btn-outline-pink">
              Back to Admins
            </Link>

            {/* Only allow editing/deleting own admin profile */}
            {isSelf && (
              <>
                <Link
                  to={`/staff/admin/admins/${admin._id}/edit`}
                  className="btn btn-solid-green"
                >
                  Edit my admin profile
                </Link>
                <button
                  className="btn btn-outline-pink"
                  onClick={onDeleteSelf}
                  disabled={busy}
                >
                  {busy ? "Deleting…" : "Delete my admin"}
                </button>
              </>
            )}
          </div>

          {!isSelf && (
            <p className="muted" style={{ marginTop: 10 }}>
              You can view other admins, but only edit/delete your own account.
            </p>
          )}
        </div>

        {msg && (
          <p
            className={
              msg.toLowerCase().includes("fail") || msg.toLowerCase().includes("error")
                ? "message error"
                : "message ok"
            }
            style={{ marginTop: 10 }}
          >
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}
