import React from "react";
import { Link } from "react-router-dom";

export default function HomeLanding() {
  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
        <h2 className="card-title" style={{ marginBottom: 16 }}>Welcome to CuraSync</h2>
        <p style={{ color: "#666", marginBottom: 24 }}>
          Choose where you want to go.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link to="/login" className="btn btn-solid-green" style={{ minWidth: 160 }}>
            Patient Portal
          </Link>
          <Link to="/staff/login" className="btn btn-outline-pink" style={{ minWidth: 160 }}>
            Staff Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
