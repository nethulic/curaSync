// src/routes/sessionRoutes.js
const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessioncontroller');
// const { authMiddleware } = require('../middleware/auth'); // disable for now

// Public
router.get('/public', sessionController.publicList);

// Staff (no auth while building UI)
router.post('/', sessionController.createSession);
router.put('/:id', sessionController.updateSession);
router.delete('/:id', sessionController.deleteSession);

module.exports = router;
