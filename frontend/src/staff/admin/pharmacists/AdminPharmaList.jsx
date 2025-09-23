//src/staff/admin/pharmacist/AdminPharmaList.jsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function AdminPharmaList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/staff/admin/staff?role=pharmacist");
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 className="card-title">Pharmacists</h2>
          <Link to="/staff/admin/pharmacists/new" className="btn btn-solid-green">Add Pharmacist</Link>
        </div>

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="grid3" style={{ marginTop: 12 }}>
            {items.map(p => (
              <Link
                key={p.id || p._id}
                to={`/staff/admin/pharmacists/${p.id || p._id}`}
                className="role-card rc-pharmacy"
                style={{ textDecoration: "none" }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{p.fullName}</div>
                <div style={{ color: "var(--muted)" }}>{p.email}</div>
                <div style={{ marginTop: 8 }}>
                  <span className="pill">{p?.staff?.common?.employeeId || "—"}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{p.status}</span>
                </div>
              </Link>
            ))}
            {items.length === 0 && <p>No pharmacists found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
