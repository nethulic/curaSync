// src/staff/admin/AdminHome.jsx
import { Link } from "react-router-dom";

export default function AdminHome() {
  return (
    <div className="page-plain">
      <h2 className="card-title" style={{ marginBottom: 12 }}>Admin Dashboard</h2>

      <div className="role-grid">
        <Link to="/staff/admin/staff" className="role-card rc-all">
          <h3 className="role-title">All Staff</h3>
          <p>Browse and manage every staff account.</p>
        </Link>

        <Link to="/staff/admin/doctors" className="role-card rc-doctor">
          <h3 className="role-title">Doctors</h3>
          <p>Filter to doctors only.</p>
        </Link>

        <Link to="/staff/admin/nurses" className="role-card rc-nurse">
          <h3 className="role-title">Nurses</h3>
          <p>Filter to nurses only.</p>
        </Link>

        <Link to="/staff/admin/receptionists" className="role-card rc-reception">
          <h3 className="role-title">Receptionists</h3>
          <p>Front desk users.</p>
        </Link>

        <Link to="/staff/admin/pharmacists" className="role-card rc-pharmacy">
          <h3 className="role-title">Pharmacists</h3>
          <p>Inventory/dispensing.</p>
        </Link>

        <Link to="/staff/admin/lab" className="role-card rc-lab">
          <h3 className="role-title">Lab Technicians</h3>
          <p>Lab staff.</p>
        </Link>


       <Link to="/staff/admin/admins" className="role-card rc-admin">
  <h3>Admins</h3>
  <p>Manage system admins (max 5).</p>
</Link>



      </div>

   




    </div>
  );
}
