// src/staff/admin/AdminAdminList.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api"; // <-- correct path from /staff/admin

export default function AdminAdminList() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setMsg("");
    (async () => {
      try {
        // you can filter by role=admin (your backend already supports that)
        const { data } = await api.get("/staff/admin/staff?role=admin");
        if (!alive) return;
        // allow both shapes: {items, total} or raw array
        const list = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        const total = typeof data?.total === "number" ? data.total : list.length;
        setItems(list);
        setCount(total);
      } catch (err) {
        if (!alive) return;
        const m = err?.response?.data?.message || "Failed to load admins.";
        setMsg(m);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div className="card-header" style={{ display: "flex", alignItems: "center" }}>
          <h2 style={{ margin: 0, flex: 1 }}>Admins</h2>
          <Link to="/staff/admin/admins/new" className="btn btn-solid-green">+ Add Admin</Link>
        </div>

        {loading && <p>Loading…</p>}
        {msg && !loading && <p className="message error">{msg}</p>}

        {!loading && !msg && (
          <>
            <div className="staff-list" style={{ display: "grid", gap: 16 }}>
              {items.map((u) => (
                <div key={u._id} className="staff-card" style={{ border: "1px solid #ffd1d6", borderRadius: 16, padding: 16 }}>
                  <div className="staff-card-title" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                    <span className={`status-pill ${u.status || "active"}`}>{u.status || "active"}</span>
                  </div>

                  <div className="meta" style={{ marginTop: 4 }}>
                    <div className="meta-label"><strong>Email:</strong> {u.email}</div>
                  </div>

                  <div className="staff-card-actions" style={{ marginTop: 10 }}>
                    <Link
                      to={`/staff/admin/admins/${u._id}`}      // <-- correct param
                      className="btn btn-outline-pink"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <p className="muted" style={{ marginTop: 12 }}>
              {count}/5 admins in system.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
