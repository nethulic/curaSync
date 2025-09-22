import { useEffect, useState } from "react";
import { Link } from "react-router-dom";   // ✅ NEW: import Link for navigation
import http from "../api/http";

export default function SessionsPage() {
  // ✅ CHANGE: initialize from localStorage so it survives refreshes
  const [patientId, setPatientId] = useState(
    localStorage.getItem("devPatientId") || ""
  ); // dev-only until JWT

  const [sessions, setSessions] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await http.get("/api/sessions/public");
        setSessions(data);
      } catch {
        /* noop */
      }
    })();
  }, []);

  // ✅ CHANGE: when patientId changes, persist it
  useEffect(() => {
    localStorage.setItem("devPatientId", patientId);
  }, [patientId]);

  const book = async (id) => {
    try {
      setLoadingId(id);
      const body = { session: id };

      // unchanged: if there’s no JWT, include the dev patient id in the request
      if (!localStorage.getItem("token") && patientId) body.patient = patientId;

      await http.post("/api/appointments", body);

      // optimistic reduce only if you’re tracking capacity
      setSessions((s) =>
        s.map((x) =>
          x._id === id
            ? { ...x, availableSlots: (x.availableSlots ?? 0) - 1 }
            : x
        )
      );
      alert("Booked!");
    } catch (e) {
      alert(e?.response?.data?.message || "Booking failed");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="container">
      <div className="h1">Available Sessions</div>

      {!localStorage.getItem("token") && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="sub">No login detected — dev mode</div>

          {/* ✅ CHANGE: value is prefilled from localStorage and updates persist */}
          <input
            className="input"
            placeholder="Enter patient ObjectId"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
          />

          <div className="sub">
            Once JWT is wired, remove this and rely on <code>req.user._id</code>.
          </div>
        </div>
      )}

      <div className="grid">
        {sessions.map((s) => {
          const doctorLabel = s.doctor?.name ?? s.doctor ?? "Doctor";
          const when = new Date(s.date).toLocaleDateString();
          return (
            <div key={s._id} className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{doctorLabel}</div>
                  <div className="sub">
                    {when} • {s.timeSlot}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  {/* ✅ NEW: Queue button */}
                  <Link
                    to={`/queue/${s._id}`}
                    className="btn btn-secondary"
                    style={{ background: "#08CB00", color: "white" }}
                  >
                    Queue
                  </Link>

                  {/* Existing Book button */}
                  <button
                    className="btn btn-primary"
                    disabled={loadingId === s._id}
                    onClick={() => book(s._id)}
                  >
                    {loadingId === s._id ? "Booking…" : "Book"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {sessions.length === 0 && <div className="sub">No sessions yet.</div>}
      </div>
    </div>
  );
}
