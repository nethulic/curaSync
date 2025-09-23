// backend/src/routes/staffRoutes.js
import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  staffLogin,
  staffLogout,
  staffMe,
} from "../controllers/authController.js";
import * as staffCtrl from "../controllers/staffController.js";
import * as patientCtrl from "../controllers/patientController.js";

const router = Router();

/** ── OPEN (no auth) ───────────────────────────────────────── */
router.post("/login", staffLogin);
router.post("/logout", staffLogout);

/** ── AUTHENTICATED STAFF: self profile ────────────────────── */
router.get("/me", requireAuth, staffMe);
router.patch("/me", requireAuth, staffCtrl.updateMyProfile);
router.delete("/me", requireAuth, staffCtrl.deleteMyProfile);


// Reception + Admin can manage patients
router.use(requireAuth, requireRole("receptionist", "admin"));

router.get("/reception/patients", patientCtrl.rxSearchPatients);         // ?q=...
router.post("/reception/patients", patientCtrl.rxCreatePatient);         // register new patient
router.get("/reception/patients/:id", patientCtrl.rxGetPatient);         // view one
router.patch("/reception/patients/:id", patientCtrl.rxUpdatePatient);    // edit
router.delete("/reception/patients/:id", patientCtrl.rxDeletePatient);   // delete


/** ── ADMIN-ONLY MANAGEMENT ─────────────────────────────────── */
router.use(requireAuth, requireRole("admin"));

router.get("/admin/staff",        staffCtrl.adminListStaff);
router.post("/admin/staff",       staffCtrl.adminCreateStaff);
router.get("/admin/staff/:id",    staffCtrl.adminGetStaff);
router.patch("/admin/staff/:id",  staffCtrl.adminUpdateStaff);
router.delete("/admin/staff/:id", staffCtrl.adminDeleteStaff);

// (Optional dev helpers)
// router.post("/dev/seed-admin", staffCtrl.devSeedAdmin);
// router.get("/dev/users",       staffCtrl.devListUsers);

export default router;
