// frontend/src/pages/AddSessionPage.jsx
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../api/http";

const DEFAULT_SLOTS = 10; // silently sent so backend schema is satisfied

export default function AddSessionPage() {
  const [form, setForm] = useState({ doctor: "", date: "", timeSlot: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const onChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const errors = useMemo(() => {
  const e = {};
  if (!form.doctor) e.doctor = "Doctor ObjectId required";
  if (!form.date) e.date = "Date required";
  if (!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(form.timeSlot || ""))
    e.timeSlot = "Use HH:MM-HH:MM";

  // NEW: client-side 'already ended' check
  if (form.date && form.timeSlot && !e.timeSlot) {
    const [, endStr] = form.timeSlot.split("-");
    const [eh, em] = endStr.split(":").map(Number);
    if (Number.isFinite(eh) && Number.isFinite(em)) {
      const end = new Date(form.date);
      end.setHours(eh, em, 0, 0);
      if (end <= new Date()) e.timeSlot = "This time has already passed.";
    }
  }
  return e;
}, [form]);


  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (Object.keys(errors).length) {
      setMsg("Please fix the errors");
      return;
    }

    setLoading(true);
    try {
      // create session
      const { data: created } = await http.post("/api/sessions", {
        doctor: form.doctor,
        date: form.date,
        timeSlot: form.timeSlot,
        totalSlots: DEFAULT_SLOTS,
        availableSlots: DEFAULT_SLOTS,
      });

      // navigate back and pass the created session to the list
      nav("/staff/sessions", { state: { added: created } });
    } catch (err) {
      setMsg("❌ " + (err?.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="h1">Add New Session</div>
      {msg && <div className="card" style={{ marginBottom: 12 }}>{msg}</div>}

      <form onSubmit={submit} className="card" style={{ maxWidth: 640 }}>
        <div className="field" style={{ marginBottom: 12 }}>
          <label className="sub">Doctor ObjectId</label>
          <input
            className="input"
            placeholder="Paste doctor _id"
            value={form.doctor}
            onChange={(e) => onChange("doctor", e.target.value)}
          />
          {errors.doctor && (
            <div className="sub" style={{ color: "#F11A7B" }}>
              {errors.doctor}
            </div>
          )}
        </div>

        <div className="row" style={{ marginBottom: 12 }}>
          <div className="field" style={{ flex: 1 }}>
            <label className="sub">Date</label>
            <input
              type="date"
              className="input"
              value={form.date}
              onChange={(e) => onChange("date", e.target.value)}
            />
            {errors.date && (
              <div className="sub" style={{ color: "#F11A7B" }}>
                {errors.date}
              </div>
            )}
          </div>

          <div className="field" style={{ flex: 1 }}>
            <label className="sub">Time Slot</label>
            <input
              className="input"
              placeholder="10:00-12:00"
              value={form.timeSlot}
              onChange={(e) => onChange("timeSlot", e.target.value)}
            />
            {errors.timeSlot && (
              <div className="sub" style={{ color: "#F11A7B" }}>
                {errors.timeSlot}
              </div>
            )}
          </div>
        </div>

        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => nav("/staff/sessions")}
          >
            Cancel
          </button>
          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Saving…" : "Add Session"}
          </button>
        </div>
      </form>
    </div>
  );
}
