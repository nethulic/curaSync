/*

import express from 'express';
import { getPatientById, updatePatientById, deletePatientById } from '../controllers/patientController.js';
const router = express.Router();

router.get('/:patientId', getPatientById);
router.put('/:patientId', updatePatientById);
router.delete('/:patientId', deletePatientById);

export default router;

*/

// backend/src/routes/patientRoutes.js
import { Router } from "express";
import requireAuth from "../middleware/auth.js";
import { updateMe, deleteMe } from "../controllers/patientController.js";

const router = Router();

// These are what your frontend is calling:
router.patch("/me", requireAuth, updateMe);
router.delete("/me", requireAuth, deleteMe);

export default router;
