import { Router } from 'express';
import { patientRegister, patientLogin } from '../controllers/authController.js';  // Import both functions

const router = Router();

// Patient registration route
router.post('/register', patientRegister);

// Patient login route
router.post('/login', patientLogin);

export default router;
