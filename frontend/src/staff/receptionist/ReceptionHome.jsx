import { Link } from "react-router-dom";

export default function ReceptionHome() {
  return (
    <div className="page">
      <div className="card">
        <h2 className="card-title">Reception • Dashboard</h2>
        <div className="grid-2" style={{ marginTop: 12 }}>
          <Link to="/staff/reception/patients" className="btn btn-outline-pink">
            Find / Edit Patient
          </Link>
          <Link to="/staff/reception/patients/new" className="btn btn-outline-pink">
            Register New Patient
          </Link>
        </div>
      </div>
    </div>
  );
}
