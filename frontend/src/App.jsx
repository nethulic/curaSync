// src/App.jsx
import { NavLink } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";
import logo from "./assets/logo.jpg"; // ✅ import your logo

export default function App() {
  const active = ({ isActive }) => "nav-link " + (isActive ? "active" : "");

  return (
    <>
      <div className="topbar">
        <div className="nav" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* ✅ logo + app title */}
          <img src={logo} alt="CuraSync Logo" style={{ height: "32px" }} />
          <span style={{ fontWeight: "bold", fontSize: "18px", color: "#08CB00" }}>
            CuraSync
          </span>

          {/* ✅ navigation links */}
          <NavLink to="/" className={active}>Sessions</NavLink>
          <NavLink to="/appointments" className={active}>My Appointments</NavLink>
          <NavLink to="/staff/sessions" className={active}>Staff Sessions</NavLink>
        </div>
      </div>

      <AppRoutes />
    </>
  );
}
