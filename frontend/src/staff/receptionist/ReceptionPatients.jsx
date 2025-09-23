// src/staff/reception/ReceptionPatients.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function ReceptionPatients() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");

  const search = async (evt) => {
    evt?.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const { data } = await api.get("/staff/reception/patients", {
        params: { q },
      });
      setItems(data.items || []);
    } catch (e) {
      setMsg(e?.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Find Patients</h2>

        <form onSubmit={search} className="form" style={{ marginTop: 10 }}>
          <div className="field wide">
            <input
              className="input"
              placeholder="Search by patient ID, email, or name…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="field">
            <button className="btn btn-solid-green" disabled={loading}>
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
          <div className="field">
            <Link to="/staff/reception/patients/new" className="btn btn-outline-pink">
              New Patient
            </Link>
          </div>
        </form>

        {msg && (
          <p className="message error" style={{ marginTop: 8 }}>
            {msg}
          </p>
        )}

        <div className="rx-list" style={{ marginTop: 16 }}>
          {items.length === 0 ? (
            <p className="muted">No results.</p>
          ) : (
            items.map((u) => (
              <Link
                key={u._id}
                to={`/staff/reception/patients/${u._id}`}
                className="rx-item"
              >
                <div className="rx-head">
                  <strong>{u.fullName}</strong>
                  <span className="pill--indigo">ID: {u.patientId || "—"}</span>
                </div>
                <div className="rx-sub">
                  {u.email} • {u.phone || "—"}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
