import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import http from "../api/http";
import "../styles/StaffSessionDashboard.css";

/* tiny inline icons (so you don’t have to install a library) */
const EditIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    <path d="M20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
  </svg>
);

const TrashIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M9 3h6m-9 4h12M7 7l1 14h8l1-14" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export default function StaffSessionDashboard() {
  const [sessions, setSessions] = useState([]);
  const [editing, setEditing] = useState(null); // { _id, doctor, date, timeSlot }
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const load = async () => {
    try {
      // use public in dev
      const { data } = await http.get("/api/sessions/public");
      setSessions(data || []);
    } catch {
      setSessions([]);
    }
  };

  useEffect(() => { load(); }, []);

  // handle “navigate-with-state” (after add)
  useEffect(() => {
    const added = location.state?.added;
    if (added) {
      setSessions(prev => (prev.some(s => s._id === added._id) ? prev : [added, ...prev]));
      navigate(".", { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  // --- Edit ---
  const openEdit = (s) => {
    setEditing({
      _id: s._id,
      doctor: s.doctor?.name || s.doctor || "",
      date: s.date ? new Date(s.date).toISOString().slice(0, 10) : "",
      timeSlot: s.timeSlot || "",
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const { data: updated } = await http.put(`/api/sessions/${editing._id}`, {
        doctor: editing.doctor,
        date: editing.date,
        timeSlot: editing.timeSlot,
      });
      setSessions(prev => prev.map(s => (s._id === updated._id ? updated : s)));
      setEditing(null);
    } catch (err) {
      alert(err?.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  // --- Delete ---
  const confirmDelete = async (id) => {
    if (!window.confirm("Delete this session?")) return;
    setDeleting(id);
    try {
      await http.delete(`/api/sessions/${id}`);
      setSessions(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container">
      <div className="dash-header">
        <h1 className="h1">Staff Sessions</h1>
        <Link to="/staff/sessions/new" className="btn btn-primary add-pill">+ New Session</Link>
      </div>

      <div className="grid large-cards">
        {sessions.map((s) => (
          <div key={s._id} className="session-card session-card--large">
            <div className="session-card__top" />
            <div className="session-card__body">
              <div className="card-title">{s.doctor?.name || s.doctor}</div>
              <div className="card-sub">
                {new Date(s.date).toLocaleDateString()} • {s.timeSlot}
              </div>

              {/* actions pinned bottom-right */}
              <div className="card-actions">
                {/* NEW: link to the queue page for this session */}
                  <Link
                    to={`/staff/queue/${s._id}`}
                    className="chip chip-queue"
                    style={{ background: "#08CB00", color: "white" }} // optional styling
                  >
                    Queue
                  </Link>
                <button className="chip chip-edit" onClick={() => openEdit(s)}>
                  <EditIcon /> <span>Edit</span>
                </button>
                <button
                  className="chip chip-delete"
                  onClick={() => confirmDelete(s._id)}
                  disabled={deleting === s._id}
                >
                  <TrashIcon />
                  <span>{deleting === s._id ? "Deleting…" : "Delete"}</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {sessions.length === 0 && (
          <div className="empty-message"><p>No sessions yet.</p></div>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="h2" style={{ marginBottom: 8 }}>Edit Session</div>
            <form onSubmit={saveEdit}>
              <div className="field" style={{ marginBottom: 10 }}>
                <label className="sub">Doctor</label>
                <input
                  className="input"
                  value={editing.doctor}
                  onChange={(e) => setEditing({ ...editing, doctor: e.target.value })}
                />
              </div>
              <div className="row" style={{ gap: 10, marginBottom: 10 }}>
                <div className="field" style={{ flex: 1 }}>
                  <label className="sub">Date</label>
                  <input
                    type="date"
                    className="input"
                    value={editing.date}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label className="sub">Time Slot</label>
                  <input
                    className="input"
                    placeholder="10:00-12:00"
                    value={editing.timeSlot}
                    onChange={(e) => setEditing({ ...editing, timeSlot: e.target.value })}
                  />
                </div>
              </div>
              <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
