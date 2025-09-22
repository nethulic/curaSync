import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  const active = ({ isActive }) =>
    "px-3 py-2 rounded " + (isActive ? "bg-gray-200" : "hover:bg-gray-100");

  const token = localStorage.getItem("token");

  return (
    <header className="w-full border-b bg-white">
      <div className="max-w-5xl mx-auto flex items-center justify-between p-3">
        <Link to="/" className="font-semibold text-lg">CuraSync</Link>
        <nav className="flex gap-2">
          <NavLink to="/" className={active}>Sessions</NavLink>
          <NavLink to="/appointments" className={active}>My Appointments</NavLink>
        </nav>
        <div className="flex gap-2">
          {!token ? (
            <>
              <NavLink to="/login" className={active}>Login</NavLink>
              <NavLink to="/register" className={active}>Register</NavLink>
            </>
          ) : (
            <button
              onClick={() => { localStorage.removeItem("token"); location.reload(); }}
              className="px-3 py-2 rounded hover:bg-gray-100"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
