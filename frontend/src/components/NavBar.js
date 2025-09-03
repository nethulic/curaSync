import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavBar = () => {
  const { pathname } = useLocation();

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand">CuraSync</Link>

        <nav className="nav-actions">
          <Link
            to="/login"
            className={`btn nav-btn ${pathname === '/login' ? 'btn-outline-pink' : 'btn-outline-pink'}`}
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className={`btn nav-btn btn-solid-green ${pathname === '/register' ? 'is-active' : ''}`}
          >
            Create account
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
