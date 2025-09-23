//src/staff/admin/lab/AdminLabList.jsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function AdminLabList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/staff/admin/staff?role=lab_technician");
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 className="card-title">Lab Technicians</h2>
          <Link to="/staff/admin/lab/new" className="btn btn-solid-green">Add Lab Technician</Link>
        </div>

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="grid3" style={{ marginTop: 12 }}>
            {items.map(l => (
              <Link
                key={l.id || l._id}
                to={`/staff/admin/lab/${l.id || l._id}`}
                className="role-card rc-lab"
                style={{ textDecoration: "none" }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{l.fullName}</div>
                <div style={{ color: "var(--muted)" }}>{l.email}</div>
                <div style={{ marginTop: 8 }}>
                  <span className="pill">{l?.staff?.common?.employeeId || "—"}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{l.status}</span>
                </div>
              </Link>
            ))}
            {items.length === 0 && <p>No lab technicians found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
