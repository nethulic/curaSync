
//src/staff/admin/receptionists/AdminReceptionList.jst
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function AdminReceptionList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/staff/admin/staff?role=receptionist");
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 className="card-title">Receptionists</h2>
          <Link to="/staff/admin/receptionists/new" className="btn btn-solid-green">Add Receptionist</Link>
        </div>

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="grid3" style={{ marginTop: 12 }}>
            {items.map(r => (
              <Link
                key={r.id || r._id}
                to={`/staff/admin/receptionists/${r.id || r._id}`}
                className="role-card rc-reception"
                style={{ textDecoration: "none" }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{r.fullName}</div>
                <div style={{ color: "var(--muted)" }}>{r.email}</div>
                <div style={{ marginTop: 8 }}>
                  <span className="pill">{r?.staff?.common?.employeeId || "—"}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{r.status}</span>
                </div>
              </Link>
            ))}
            {items.length === 0 && <p>No receptionists found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
