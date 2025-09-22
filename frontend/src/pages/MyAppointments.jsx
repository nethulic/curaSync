import { useEffect, useState } from "react";
import http from "../api/http";

export default function MyAppointments(){
  const [items,setItems]=useState([]);
  const [patientId,setPatientId]=useState("");
  const token=localStorage.getItem("token");

  const load=async()=>{
    try{
      const {data}=await http.get("/api/appointments", {
        params: !token && patientId ? { patient: patientId } : {}
      });
      setItems(data);
    }catch{ alert("Failed to load appointments"); }
  };

  useEffect(()=>{ load(); },[]);

  const cancel=async(id)=>{
    try{
      await http.delete(`/api/appointments/${id}`);
      setItems(prev=>prev.map(a=>a._id===id?{...a,status:"Cancelled"}:a));
    }catch(e){ alert(e?.response?.data?.message || "Cancel failed"); }
  };

  return (
    <div className="container">
      <div className="h1">My Appointments</div>

      {!token && (
        <div className="card" style={{marginBottom:14}}>
          <div className="sub">Dev mode: enter Patient ObjectId</div>
          <div className="row">
            <input className="input" value={patientId} onChange={e=>setPatientId(e.target.value)}
                   placeholder="66f3…"/>
            <button className="btn btn-primary" onClick={load}>Load</button>
          </div>
        </div>
      )}

      <div className="grid">
        {items.map(a=>(
          <div key={a._id} className="card">
            <div className="row" style={{justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontWeight:700}}>{a.session?.timeSlot || "Time slot"}</div>
                <div className="sub">
                  {a.session?.date ? new Date(a.session.date).toLocaleDateString() : ""} • Status: {a.status}
                </div>
              </div>
              <button
                className={a.status==="Cancelled" ? "btn btn-ghost" : "btn btn-pink"}
                disabled={a.status==="Cancelled"}
                onClick={()=>cancel(a._id)}
              >
                {a.status==="Cancelled" ? "Cancelled" : "Cancel"}
              </button>
            </div>
          </div>
        ))}
        {items.length===0 && <div className="sub">No appointments.</div>}
      </div>
    </div>
  );
}
