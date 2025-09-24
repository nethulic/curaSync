// frontend/src/pages/StaffSessionsPage.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../api/http";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- Inline SVG Icons ---
const EditIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" {...props}>
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" stroke="currentColor" />
    <path d="M20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0L15.75 5.7l3.75 3.75 1.21-1.21z" fill="currentColor"/>
  </svg>
);
const TrashIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" {...props}>
    <path d="M9 3h6m-9 4h12M7 7l1 14h8l1-14" stroke="currentColor"/>
    <path d="M10 11v6M14 11v6" stroke="currentColor"/>
  </svg>
);

export default function StaffSessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null); // the session being edited or null
  const [form, setForm] = useState({ date: "", timeSlot: "" });
  const nav = useNavigate();

  // ------- Load -------
  const loadSessions = async () => {
    setLoading(true);
    try {
      // Uses the same listing you already rely on elsewhere.
      const { data } = await http.get("/api/sessions/public");
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadSessions(); }, []);

  // ------- Helpers -------
  const taken = (s) => {
    const total = s.totalSlots ?? 0;
    const avail = s.availableSlots ?? total;
    return `${Math.max(total - avail, 0)}/${total || "–"}`;
  };

  const errors = useMemo(() => {
    if (!form) return {};
    const e = {};
    if (!form.date) e.date = "Date is required";
    if (!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(form.timeSlot || "")) {
      e.timeSlot = "Use HH:MM-HH:MM (e.g., 10:00-12:00)";
    } else if (form.date) {
      // prevent saving an already-finished slot (end time in the past)
      const [, endStr] = form.timeSlot.split("-");
      const [eh, em] = endStr.split(":").map(Number);
      const end = new Date(form.date);
      if (Number.isFinite(eh) && Number.isFinite(em)) {
        end.setHours(eh, em, 0, 0);
        if (end <= new Date()) e.timeSlot = "This time has already passed.";
      }
    }
    return e;
  }, [form]);

  // ------- Delete -------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this session?")) return;
    try {
      await http.delete(`/api/sessions/${id}`);
      setSessions(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete");
    }
  };

  // ------- Edit -------
  const openEdit = (s) => {
    setEditing(s);
    setForm({
      date: s.date ? new Date(s.date).toISOString().slice(0, 10) : "",
      timeSlot: s.timeSlot || "",
    });
  };
  const closeEdit = () => {
    setEditing(null);
    setForm({ date: "", timeSlot: "" });
  };
  const saveEdit = async (e) => {
    e?.preventDefault?.();
    if (Object.keys(errors).length) {
      alert("Please fix the highlighted errors.");
      return;
    }
    try {
      setSaving(true);
      const payload = { date: form.date, timeSlot: form.timeSlot };
      const { data: updated } = await http.put(`/api/sessions/${editing._id}`, payload);

      // optimistic update list
      setSessions(prev => prev.map(s => (s._id === editing._id ? { ...s, ...updated } : s)));
      closeEdit();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update session");
    } finally {
      setSaving(false);
    }
  };

  // ------- PDF -------
  const exportPDF = () => {
    if (!sessions.length) {
      alert("No sessions to export.");
      return;
    }
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("Staff Sessions Report", 40, 40);
    const columns = ["Name", "Day", "Time", "Patients"];
    const rows = sessions.map((s) => [
      s.doctor?.name ?? s.doctor ?? "—",
      s.date ? new Date(s.date).toLocaleDateString() : "—",
      s.timeSlot || "—",
      taken(s),
    ]);
    autoTable(doc, { head: [columns], body: rows, startY: 60 });
    doc.save("staff_sessions.pdf");
  };

  return (
    <div className="container">
      <div className="header" style={{ justifyContent: "center", gap: 12 }}>
        <h1 className="h1" style={{ marginRight: 12 }}>Staff Sessions</h1>
        <button className="btn btn-primary" onClick={() => nav("/staff/sessions/new")}>
          + New Session
        </button>
        <button className="btn btn-pink" onClick={exportPDF}>Export PDF</button>
      </div>

      {loading ? (
        <div className="sub">Loading…</div>
      ) : sessions.length === 0 ? (
        <div className="sub">No sessions yet.</div>
      ) : (
        <div className="table-wrapper">
          <table className="session-table">
            <thead>
              <tr>
                <th style={{width:"28%"}}>Name</th>
                <th style={{width:"18%"}}>Day</th>
                <th style={{width:"18%"}}>Time</th>
                <th style={{width:"18%"}}>Patients</th>
                <th style={{width:"18%"}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s._id}>
                  <td>{s.doctor?.name ?? s.doctor ?? "—"}</td>
                  <td>{s.date ? new Date(s.date).toLocaleDateString() : "—"}</td>
                  <td>{s.timeSlot || "—"}</td>

                  {/* Patients column -> Queue */}
                  <td>
                    <div className="row" style={{ gap: 8, alignItems: "center" }}>
                      <span className="sub">{taken(s)}</span>
                      <button
                        className="chip chip-edit"
                        onClick={() => nav(`/staff/queue/${s._id}`)}
                        type="button"
                      >
                        Queue
                      </button>
                    </div>
                  </td>

                  {/* Actions -> Edit/Delete icons */}
                  <td className="actions" style={{ justifyContent: "flex-start" }}>
                    <button
                      className="icon-btn icon-btn--edit"
                      onClick={() => nav(`/staff/sessions/${s._id}/edit`)}
                      type="button"
                      title="Edit"
                    >
                      <EditIcon />
                    </button>

                    <button
                      className="icon-btn icon-btn--delete"
                      onClick={() => handleDelete(s._id)}
                      type="button"
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- Edit Modal ---------- */}
      {editing && (
        <div className="modal-backdrop" onClick={closeEdit}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="h1" style={{ fontSize: 20, marginBottom: 8 }}>Edit Session</div>
            <div className="sub" style={{ marginBottom: 14 }}>
              {editing.doctor?.name ?? editing.doctor ?? "—"}
            </div>

            <form onSubmit={saveEdit} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label className="sub">Date</label>
                <input
                  type="date"
                  className="input"
                  value={form.date}
                  onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                />
                {errors.date && <div className="sub" style={{ color: "#F11A7B" }}>{errors.date}</div>}
              </div>

              <div className="field">
                <label className="sub">Time Slot (HH:MM-HH:MM)</label>
                <input
                  className="input"
                  placeholder="10:00-12:00"
                  value={form.timeSlot}
                  onChange={(e) => setForm(f => ({ ...f, timeSlot: e.target.value }))}
                />
                {errors.timeSlot && <div className="sub" style={{ color: "#F11A7B" }}>{errors.timeSlot}</div>}
              </div>

              <div className="row" style={{ justifyContent: "flex-end", marginTop: 6 }}>
                <button type="button" className="btn btn-ghost" onClick={closeEdit}>Cancel</button>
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
