const express = require("express");
const router = express.Router();
const queueController = require("../controllers/queueController");

// PUBLIC (patients) – no names/IDs
router.get("/:sessionId", queueController.getQueuePublic);

// STAFF (reception) – walk-in details visible
router.get("/:sessionId/staff", queueController.getQueueStaff);

// STAFF – add walk-in (name + externalId)
router.post("/:sessionId/walkin", queueController.addWalkIn);

module.exports = router;
