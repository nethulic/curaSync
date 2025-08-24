// routes/patientRoutes.js
const express = require("express");
const router = express.Router();
const Patient = require("../models/patient");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");

// Register patient
router.post("/register", async (req, res) => {
  const { name, email, password, age } = req.body;

  try {
    let patient = await Patient.findOne({ email });
    if (patient) return res.status(400).json({ message: "Patient already exists" });

    patient = new Patient({ name, email, password, age });
    await patient.save();

    const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.status(201).json({ token, patient });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Login patient
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const patient = await Patient.findOne({ email });
    if (!patient) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, patient });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Get logged-in patient profile
router.get("/me", auth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.patientId).select("-password");
    res.json(patient);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Update patient
router.put("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  if (req.patientId !== id) {
    return res.status(403).json({ message: "You can only update your own profile" });
  }

  try {
    if (updates.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    const updatedPatient = await Patient.findByIdAndUpdate(id, updates, { new: true });
    if (!updatedPatient) return res.status(404).json({ message: "Patient not found" });

    res.json({ message: "Patient updated", patient: updatedPatient });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Delete patient
router.delete("/:id", auth, async (req, res) => {
  const { id } = req.params;

  if (req.patientId !== id) {
    return res.status(403).json({ message: "You can only delete your own account" });
  }

  try {
    const deletedPatient = await Patient.findByIdAndDelete(id);
    if (!deletedPatient) return res.status(404).json({ message: "Patient not found" });

    res.json({ message: "Patient account deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
