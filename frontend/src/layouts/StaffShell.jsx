// src/layouts/StaffShell.jsx
import React, { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import StaffNavBar from "../staff/StaffNavBar.jsx";

const roleHome = (role) => {
  const r = String(role || "").toLowerCase();
  switch (r) {
    case "admin":         return "/staff/admin";
    case "doctor":        return "/staff/doctor";
    case "nurse":         return "/staff/nurse";
    case "receptionist":  return "/staff/reception";
    case "pharmacist":    return "/staff/pharmacy";
    case "lab_technician":
    case "labtech":
    case "lab-tech":
    case "lab":           return "/staff/lab";
    default:              return "/staff/admin";
  }
};

export default function StaffShell() {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();

  // Redirect unauthenticated users to staff login
  useEffect(() => {
    if (loading) return;
    if (!user) nav("/staff/login", { replace: true });
  }, [loading, user, nav]);

  // Route /staff root to a role home you used before
useEffect(() => {
  if (loading || !user) return;
  if (pathname === "/staff" || pathname === "/staff/") {
    const role = String(user.role || "").toLowerCase();
    if (role === "admin") {
      nav("/staff/admin", { replace: true });
    } else {
      nav("/staff/me", { replace: true });
    }
  }
}, [loading, user, pathname, nav]);


  if (loading || !user) return null;

  return (
    <div className="staff-shell">
      <StaffNavBar />
      <main className="shell-main">
        {/* No extra .card wrapper here — pages render with their own layout */}
        <Outlet />
      </main>
    </div>
  );
}
