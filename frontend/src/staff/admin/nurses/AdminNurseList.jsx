//src/staff/admin/nurse/AdminNurseList.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function AdminNurseList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/staff/admin/staff?role=nurse");
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 className="card-title">Nurses</h2>
          <Link to="/staff/admin/nurses/new" className="btn btn-solid-green">Add Nurse</Link>
        </div>

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="grid3" style={{ marginTop: 12 }}>
            {items.map(n => (
              <Link
                key={n.id || n._id}
                to={`/staff/admin/nurses/${n.id || n._id}`}
                className="role-card rc-nurse"
                style={{ textDecoration: "none" }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{n.fullName}</div>
                <div style={{ color: "var(--muted)" }}>{n.email}</div>
                <div style={{ marginTop: 8 }}>
                  <span className="pill">{n?.staff?.common?.employeeId || "—"}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{n.status}</span>
                </div>
              </Link>
            ))}
            {items.length === 0 && <p>No nurses found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
