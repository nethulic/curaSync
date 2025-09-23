
//src/admin/doctors/AdminDoctorList.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function AdminDoctorList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/staff/admin/staff?role=doctor");
      setItems(Array.isArray(data) ? data : data.items || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="card-title">Doctors</h2>
          <Link to="/staff/admin/doctors/new" className="btn btn-solid-green">Add Doctor</Link>
        </div>

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="grid3" style={{ marginTop: 12 }}>
            {items.map(d => (
              <Link
                key={d.id || d._id}
                to={`/staff/admin/doctors/${d.id || d._id}`}
                className="role-card rc-doctor"
                style={{ textDecoration: "none" }}
              >
                <div style={{ fontWeight: 700, fontSize: 18 }}>{d.fullName}</div>
                <div style={{ color: "var(--muted)" }}>{d.email}</div>
                <div style={{ marginTop: 8 }}>
                  <span className="pill">{d?.staff?.common?.employeeId || "—"}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{d.status}</span>
                </div>
              </Link>
            ))}
            {items.length === 0 && <p>No doctors found.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
