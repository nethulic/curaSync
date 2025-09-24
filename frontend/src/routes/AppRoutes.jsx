// src/routes/AppRoutes.jsx
import { Routes, Route } from "react-router-dom";

// your existing pages
import SessionsPage from "../pages/SessionsPage";
import MyAppointments from "../pages/MyAppointments";
import StaffSessionDashboard from "../pages/StaffSessionDashboard";
import AddSessionPage from "../pages/AddSessionPage";
import StaffEditSessionPage from "../pages/StaffEditSessionPage.jsx";

// NEW queue pages
import QueuePage from "../pages/QueuePage";
import StaffQueuePage from "../pages/StaffQueuePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* patient-facing */}
      <Route path="/" element={<SessionsPage />} />
      <Route path="/appointments" element={<MyAppointments />} />
      <Route path="/queue/:sessionId" element={<QueuePage />} />

      {/* staff */}
      <Route path="/staff/sessions" element={<StaffSessionDashboard />} />
      <Route path="/staff/sessions/new" element={<AddSessionPage />} />
      <Route path="/staff/queue/:sessionId" element={<StaffQueuePage />} />
      <Route path="/staff/sessions/:id/edit" element={<StaffEditSessionPage />} />

      
    </Routes>
  );
}
