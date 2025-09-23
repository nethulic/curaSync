// src/components/NavBar.js
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiLogOut, FiUser } from "react-icons/fi"; // 👈 added profile + logout icons

const NavBar = () => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">CuraSync</Link>

        <nav className="nav-actions">
          {!user ? (
            <>
              <Link
                to="/login"
                className={`btn nav-btn ${pathname === "/login" ? "btn-outline-pink" : "btn-outline-pink"}`}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className={`btn nav-btn btn-solid-green ${pathname === "/register" ? "is-active" : ""}`}
              >
                Create account
              </Link>
            </>
          ) : (
            <div style={{ display: "flex", gap: "10px" }}>
              {/* Profile icon → link to profile page */}
              <Link
                to="/profile"
                className="btn nav-btn btn-outline-pink"
                title="Profile"
              >
                <FiUser size={20} />
              </Link>

              {/* Logout icon */}
              <button
                onClick={logout}
                className="btn nav-btn btn-outline-pink"
                title="Logout"
              >
                <FiLogOut size={20} />
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
