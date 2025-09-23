// src/staff/StaffNavBar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiUser, FiLogOut } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";

export default function StaffNavBar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const role = String(user?.role || "").toLowerCase();

  const LinkBtn = ({ to, children }) => (
    <Link
      to={to}
      className={`btn nav-btn btn-outline-pink ${pathname === to ? "is-active" : ""}`}
    >
      {children}
    </Link>
  );

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/staff" className="brand">CuraSync • Staff</Link>

        <nav className="nav-actions" style={{ gap: 8 }}>
          {/* Role-specific primary links (like you had earlier) */}
          {role === "admin" && (
            <>
              <LinkBtn to="/staff/admin">Dashboard</LinkBtn>
              <LinkBtn to="/staff/admin/staff">Staff</LinkBtn>
            </>
          )}

          {/* Add other role menus as you enable those areas */}
          {role === "receptionist" && (
            <>
              <LinkBtn to="/staff/reception">Dashboard</LinkBtn>
              <LinkBtn to="/staff/reception/patients">Patients</LinkBtn>
              <LinkBtn to="/staff/reception/appointments">Appointments</LinkBtn>
            </>
          )}

          {role === "doctor" && (
            <>
              <LinkBtn to="/staff/doctor">Today</LinkBtn>
              <LinkBtn to="/staff/doctor/patients">Patients</LinkBtn>
            </>
          )}

          {role === "nurse" && (
            <>
              <LinkBtn to="/staff/nurse">Dashboard</LinkBtn>
              <LinkBtn to="/staff/nurse/vitals">Vitals</LinkBtn>
            </>
          )}

          {role === "pharmacist" && (
            <>
              <LinkBtn to="/staff/pharmacy">Dashboard</LinkBtn>
              <LinkBtn to="/staff/pharmacy/stock">Inventory</LinkBtn>
            </>
          )}

          {/* Common: My Profile + Logout (icon buttons match your patient NavBar) */}
          <Link to="/staff/me" className="btn nav-btn btn-outline-pink" title="My Profile">
            <FiUser size={20} />
          </Link>
          <button onClick={logout} className="btn nav-btn btn-outline-pink" title="Logout">
            <FiLogOut size={20} />
          </button>
        </nav>
      </div>
    </header>
  );
}
