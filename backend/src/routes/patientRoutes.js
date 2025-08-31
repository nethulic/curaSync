import express from 'express';
import { getPatientById, updatePatientById, deletePatientById } from '../controllers/patientController.js';
const router = express.Router();

router.get('/:patientId', getPatientById);
router.put('/:patientId', updatePatientById);
router.delete('/:patientId', deletePatientById);

export default router;
