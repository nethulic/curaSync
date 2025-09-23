// frontend/src/staff/admin/AdminStaffList.jsx
import React, { useEffect, useMemo, useState } from "react";
import { FiUsers, FiUserCheck, FiUserX, FiCalendar } from "react-icons/fi";
import api from "../../services/api";

const ROLES = ["admin","doctor","nurse","receptionist","pharmacist","lab_technician"];
const STATUSES = ["active","suspended"];

export default function AdminStaffList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("directory");

  // removed search
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0,10));

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/staff/admin/staff`);
        setItems(Array.isArray(data) ? data : data?.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const kpis = useMemo(() => {
    const total = items.length;
    const active = items.filter(i => i.status === "active").length;
    const suspended = items.filter(i => i.status === "suspended").length;
    const byRole = ROLES.reduce((acc, r) => {
      acc[r] = items.filter(i => i.role === r).length;
      return acc;
    }, {});
    return { total, active, suspended, byRole };
  }, [items]);

  const filtered = useMemo(() => {
    let out = [...items];
    if (role) out = out.filter(i => i.role === role);
    if (status) out = out.filter(i => i.status === status);
    return out;
  }, [items, role, status]);

  return (
    
      <div className="card--wide" > {/* wider card */}
        <div className="card-title" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h2 style={{margin:0}}>Staff</h2>
          <div className="tabs">
            <button className={`tab-btn ${tab==='directory' ? 'is-active': ''}`} onClick={()=>setTab('directory')}>
              Directory
            </button>
            <button className={`tab-btn ${tab==='attendance' ? 'is-active': ''}`} onClick={()=>setTab('attendance')}>
              Attendance
            </button>
            <button className={`tab-btn ${tab==='performance' ? 'is-active': ''}`} onClick={()=>setTab('performance')}>
              Performance
            </button>
          </div>
        </div>

        {/* KPI row */}
        <div className="kpi-grid">
          <KPI icon={<FiUsers size={18}/>} label="Total staff" value={kpis.total} />
          <KPI icon={<FiUserCheck size={18}/>} label="Active" value={kpis.active} />
          <KPI icon={<FiUserX size={18}/>} label="Suspended" value={kpis.suspended} />
          <div className="kpi-card">
            <div className="kpi-top">By role</div>
            <div className="kpi-roles">
              {ROLES.map(r => (
                <span key={r}><strong>{kpis.byRole[r] || 0}</strong> {prettyRole(r)}</span>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p style={{marginTop:12}}>Loading…</p>
        ) : (
          <>
            {tab === "directory" && (
              <>
                {/* filters only (no search) */}
                <div className="toolbar">
                  <select className="select" value={role} onChange={e=>setRole(e.target.value)}>
                    <option value="">All roles</option>
                    {ROLES.map(r => <option key={r} value={r}>{prettyRole(r)}</option>)}
                  </select>
                  <select className="select" value={status} onChange={e=>setStatus(e.target.value)}>
                    <option value="">Any status</option>
                    {STATUSES.map(s => <option key={s} value={s}>{cap(s)}</option>)}
                  </select>
                </div>

                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th style={{width: 48}}>#</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Employee ID</th>
                        <th>Status</th>
                        <th>Shift</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((u, i)=>(
                        <tr key={u.id || u._id}>
                          <td>{i+1}</td>
                          <td>{u.fullName}</td>
                          <td>{u.email}</td>
                          <td>{prettyRole(u.role)}</td>
                          <td>{u.staff?.common?.employeeId || "—"}</td>
                          <td>
                            <span className={`badge ${u.status === 'active' ? 'ok' : 'warn'}`}>
                              {cap(u.status)}
                            </span>
                          </td>
                          <td>{u.staff?.common?.shift || "—"}</td>
                        </tr>
                      ))}
                      {!filtered.length && (
                        <tr><td colSpan={7} style={{textAlign:"center",padding:"24px"}}>No results</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === "attendance" && (
              <>
                <div className="toolbar">
                  <div className="input-icon">
                    <FiCalendar />
                    <input
                      type="date"
                      className="input"
                      value={attDate}
                      onChange={e=>setAttDate(e.target.value)}
                    />
                  </div>
                  <span className="muted">Daily snapshot — connect to attendance API later.</span>
                </div>

                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Employee ID</th>
                        <th>Status</th>
                        <th>Check-in</th>
                        <th>Check-out</th>
                        <th>Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map(u=>(
                        <tr key={u.id || u._id}>
                          <td>{u.fullName}</td>
                          <td>{prettyRole(u.role)}</td>
                          <td>{u.staff?.common?.employeeId || "—"}</td>
                          <td><span className="badge">—</span></td>
                          <td>—</td>
                          <td>—</td>
                          <td>—</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === "performance" && (
              <div className="empty">
                <p><strong>Performance dashboard</strong> (coming soon)</p>
              </div>
            )}
          </>
        )}
      </div>
    
  );
}

function KPI({ icon, label, value }) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">{icon} <span>{label}</span></div>
      <div className="kpi-val">{value}</div>
    </div>
  );
}

function prettyRole(r = "") {
  return r.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase());
}
function cap(s="") { return s.slice(0,1).toUpperCase()+s.slice(1); }
