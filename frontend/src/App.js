// src/App.js
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";

/* Public / Patient */
import HomeLanding from "./HomeLanding.jsx";
import Login from "./components/Login.js";
import Register from "./components/Register.js";
import Profile from "./components/Profile.js";

/* Staff (shell + pages) */
import StaffShell from "./layouts/StaffShell.jsx";
import StaffHome from "./staff/StaffHome.jsx";
import StaffLogin from "./staff/StaffLogin.jsx";
import StaffMyProfile from "./staff/StaffMyProfile.jsx";

/* Admin hub + sections */
import AdminHome from "./staff/admin/AdminHome.jsx";
import AdminStaffList from "./staff/admin/AdminStaffList.jsx";

import AdminAdminList from "./staff/admin/AdminAdminList.jsx";
import AdminAddAdmin from "./staff/admin/AdminAddAdmin.jsx";
import AdminDetail from "./staff/admin/AdminDetail.jsx";

/* Doctors */
import AdminDoctorList from "./staff/admin/doctors/AdminDoctorList.jsx";
import AdminDoctorNew from "./staff/admin/doctors/AdminDoctorNew.jsx";
import AdminDoctorDetail from "./staff/admin/doctors/AdminDoctorDetail.jsx";

/* Nurses */
import AdminNurseList from "./staff/admin/nurses/AdminNurseList.jsx";
import AdminNurseNew from "./staff/admin/nurses/AdminNurseNew.jsx";
import AdminNurseDetail from "./staff/admin/nurses/AdminNurseDetail.jsx";

/* Lab Technicians */
import AdminLabList from "./staff/admin/lab/AdminLabList.jsx";
import AdminLabNew from "./staff/admin/lab/AdminLabNew.jsx";
import AdminLabDetail from "./staff/admin/lab/AdminLabDetail.jsx";

/* Pharmacists */
import AdminPharmaList from "./staff/admin/pharmacists/AdminPharmaList.jsx";
import AdminPharmaNew from "./staff/admin/pharmacists/AdminPharmaNew.jsx";
import AdminPharmaDetail from "./staff/admin/pharmacists/AdminPharmaDetail.jsx";

/* Receptionists */
import AdminReceptionList from "./staff/admin/receptionists/AdminReceptionList.jsx";
import AdminReceptionNew from "./staff/admin/receptionists/AdminReceptionNew.jsx";
import AdminReceptionDetail from "./staff/admin/receptionists/AdminReceptionDetail.jsx";

/* Receptionist area */
import ReceptionHome from "./staff/receptionist/ReceptionHome.jsx";
import ReceptionPatients from "./staff/receptionist/ReceptionPatients.jsx";
import ReceptionPatientNew from "./staff/receptionist/ReceptionPatientNew.jsx";
import ReceptionPatientDetail from "./staff/receptionist/ReceptionPatientDetail.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public / patient routes */}
        <Route path="/" element={<HomeLanding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        {/* Staff login (outside shell so unauthenticated users can access) */}
        <Route path="/staff/login" element={<StaffLogin />} />

        {/* Staff area — everything under /staff uses StaffShell (NavBar + Outlet) */}
        <Route path="/staff" element={<StaffShell />}>
          <Route index element={<StaffHome />} />

          {/* Self profile for all roles */}
          <Route path="me" element={<StaffMyProfile />} />

          {/* Admin hub */}
          <Route path="admin" element={<AdminHome />} />

          {/* Admin: staff directory */}
          <Route path="admin/staff" element={<AdminStaffList />} />

          {/* Admins management */}
          <Route path="admin/admins" element={<AdminAdminList />} />
          <Route path="admin/admins/new" element={<AdminAddAdmin />} />
          <Route path="admin/admins/:id" element={<AdminDetail />} />

          {/* Doctors */}
          <Route path="admin/doctors" element={<AdminDoctorList />} />
          <Route path="admin/doctors/new" element={<AdminDoctorNew />} />
          <Route path="admin/doctors/:id" element={<AdminDoctorDetail />} />

          {/* Nurses */}
          <Route path="admin/nurses" element={<AdminNurseList />} />
          <Route path="admin/nurses/new" element={<AdminNurseNew />} />
          <Route path="admin/nurses/:id" element={<AdminNurseDetail />} />

          {/* Lab Technicians */}
          <Route path="admin/lab" element={<AdminLabList />} />
          <Route path="admin/lab/new" element={<AdminLabNew />} />
          <Route path="admin/lab/:id" element={<AdminLabDetail />} />

          {/* Pharmacists */}
          <Route path="admin/pharmacists" element={<AdminPharmaList />} />
          <Route path="admin/pharmacists/new" element={<AdminPharmaNew />} />
          <Route path="admin/pharmacists/:id" element={<AdminPharmaDetail />} />

          {/* Receptionists */}
          <Route path="admin/receptionists" element={<AdminReceptionList />} />
          <Route path="admin/receptionists/new" element={<AdminReceptionNew />} />
          <Route path="admin/receptionists/:id" element={<AdminReceptionDetail />} />

          {/* Receptionist */}
          <Route path="reception" element={<ReceptionHome />} />
          <Route path="reception/patients" element={<ReceptionPatients />} /> 
          <Route path="reception/patients/new" element={<ReceptionPatientNew />} />
          <Route path="reception/patients/:id" element={<ReceptionPatientDetail />} />

        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
