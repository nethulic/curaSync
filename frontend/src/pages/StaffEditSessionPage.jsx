import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import http from "../api/http";

export default function StaffEditSessionPage() {
  const { id } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [session, setSession] = useState(null);
  const [form, setForm] = useState({ date: "", timeSlot: "" });
  const [msg, setMsg] = useState("");

  // load one session
  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      setMsg("");
      try {
        // primary (requires backend GET /api/sessions/:id)
        const { data } = await http.get(`/api/sessions/${id}`);
        if (!isMounted) return;
        setSession(data || {});
        setForm({
          date: data?.date ? new Date(data.date).toISOString().slice(0,10) : "",
          timeSlot: data?.timeSlot || "",
        });
      } catch (err) {
        // fallback: if GET /:id isn’t available, you can read public and find by id
        try {
          const { data: list } = await http.get("/api/sessions/public");
          const found = (list || []).find(s => s._id === id);
          if (!isMounted) return;
          if (!found) throw new Error("Session not found");
          setSession(found);
          setForm({
            date: found.date ? new Date(found.date).toISOString().slice(0,10) : "",
            timeSlot: found.timeSlot || "",
          });
        } catch (e2) {
          setMsg("Failed to load session.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [id]);

  const errors = useMemo(() => {
    const e = {};
    if (!form.date) e.date = "Date required";
    if (!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(form.timeSlot || "")) {
      e.timeSlot = "Use HH:MM-HH:MM";
    } else if (form.date) {
      // prevent saving an already-finished slot (end in the past)
      const [, endStr] = form.timeSlot.split("-");
      const [eh, em] = (endStr || "").split(":").map(Number);
      if (Number.isFinite(eh) && Number.isFinite(em)) {
        const end = new Date(form.date);
        end.setHours(eh, em, 0, 0);
        if (end <= new Date()) e.timeSlot = "This time has already passed.";
      }
    }
    return e;
  }, [form]);

  const onChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (Object.keys(errors).length) {
      setMsg("Please fix the errors.");
      return;
    }
    try {
      setSaving(true);
      await http.put(`/api/sessions/${id}`, {
        date: form.date,
        timeSlot: form.timeSlot
      });
      alert("Session updated.");
      nav("/staff/sessions");
    } catch (err) {
      setMsg("❌ " + (err?.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div className="h1" style={{ textAlign:"center" }}>Edit Session</div>
      <div className="sub" style={{ textAlign:"center", marginBottom:16 }}>
        {session?.doctor?.name ?? session?.doctor ?? ""}
      </div>

      {msg && <div className="card" style={{ marginBottom: 12 }}>{msg}</div>}
      {loading ? (
        <div className="sub">Loading…</div>
      ) : (
        <form onSubmit={submit} className="card" style={{ maxWidth: 860, margin: "0 auto" }}>
          <div className="row" style={{ marginBottom: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label className="sub">Date</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => onChange("date", e.target.value)}
              />
              {errors.date && <div className="sub" style={{ color: "#F11A7B" }}>{errors.date}</div>}
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label className="sub">Time Slot</label>
              <input
                className="input"
                placeholder="10:00-12:00"
                value={form.timeSlot}
                onChange={(e) => onChange("timeSlot", e.target.value)}
              />
              {errors.timeSlot && <div className="sub" style={{ color: "#F11A7B" }}>{errors.timeSlot}</div>}
            </div>
          </div>

          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-ghost" onClick={() => nav("/staff/sessions")}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
