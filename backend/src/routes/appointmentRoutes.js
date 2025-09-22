// src/routes/appointmentRoutes.js
const express = require('express');
const router = express.Router();

const appointmentController = require('../controllers/appointmentController');
// If you have auth later, you can add it here:
// const { authMiddleware } = require('../middleware/auth');

// Create (book) an appointment
router.post('/', /* authMiddleware, */ appointmentController.bookAppointment);

// List my appointments (JWT) or dev fallback with ?patient=... handled in controller
router.get('/', /* authMiddleware, */ appointmentController.getAppointments);

// Cancel an appointment (and return the slot)
router.delete('/:id', /* authMiddleware, */ appointmentController.cancelAppointment);

module.exports = router;
