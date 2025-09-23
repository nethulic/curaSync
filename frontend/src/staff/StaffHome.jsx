import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function StaffHome() {
  const [me, setMe] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setMe(data);
      } catch (e) {
        setMsg(e?.response?.data?.message || "Failed to load staff profile");
      }
    })();
  }, []);

  if (!me) {
    return (
      <div>
        <h2 className="card-title">Staff Home</h2>
        {msg ? <p className="message error">{msg}</p> : <p>Loading…</p>}
      </div>
    );
  }

  return (
    <div>
      <h2 className="card-title">Staff Home</h2>
      <p style={{ marginTop: 8 }}>
        Welcome, <strong>{me.fullName}</strong> &nbsp;
        <span className="pill">{me.role?.toUpperCase()}</span>
      </p>
      <p style={{ color: "#666", marginTop: 8 }}>
        Next step: we’ll add role-based dashboards (Admin, Doctor, Nurse, Receptionist, Pharmacist, Lab).
      </p>
    </div>
  );
}
