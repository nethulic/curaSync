// src/controllers/appointmentController.js
const Appointment = require('../models/Appointment');
const Session = require('../models/Session');

/** 
 * Get patient id from:
 * 1) JWT (req.user._id) 
 * 2) dev POST body (req.body.patient) 
 * 3) dev GET query (req.query.patient)   <-- ADDED for Option A
 * 4) optional .env fallback DEV_PATIENT_ID
 */
const getPatientId = (req) =>
  req.user?._id || req.body?.patient || req.query?.patient || process.env.DEV_PATIENT_ID;

/**
 * POST /api/appointments
 * body: { session: <sessionId> [, patient: <patientId> (dev only)] }
 */
exports.bookAppointment = async (req, res) => {
  try {
    const patientId = getPatientId(req);
    const sessionId = req.body.session;

    if (!patientId) {
      return res
        .status(401)
        .json({ message: 'Patient not identified (missing JWT or patient id).' });
    }
    if (!sessionId) {
      return res.status(400).json({ message: 'session is required' });
    }

    // Prevent same user booking same session (quick check; optional unique index recommended)
    const exists = await Appointment.findOne({ patient: patientId, session: sessionId });
    if (exists) return res.status(409).json({ message: 'You already booked this session' });

    // Atomically take a slot only if > 0
    const updatedSession = await Session.findOneAndUpdate(
      { _id: sessionId, availableSlots: { $gt: 0 } },
      { $inc: { availableSlots: -1 } },
      { new: true }
    );
    if (!updatedSession) {
      return res.status(400).json({ message: 'No available slots for this session' });
    }

    try {
      const appt = await Appointment.create({
        patient: patientId,
        session: sessionId,
        status: 'Confirmed',
      });
      return res.status(201).json(appt);
    } catch (err) {
      // Roll back the slot if creation fails
      await Session.findByIdAndUpdate(sessionId, { $inc: { availableSlots: 1 } });

      if (err && err.code === 11000) {
        // In case you add a unique compound index later
        return res.status(409).json({ message: 'You already booked this session' });
      }
      return res.status(500).json({ message: 'Error booking appointment', error: err.message });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Error booking appointment', error: err.message });
  }
};

/**
 * GET /api/appointments
 * Returns the caller’s (or provided) appointments
 * - With Option A, we accept ?patient=<ObjectId> during dev
 */
exports.getAppointments = async (req, res) => {
  try {
    const patientId = getPatientId(req);
    if (!patientId) {
      return res
        .status(401)
        .json({ message: 'Patient not identified (missing JWT or patient id).' });
    }

    const appointments = await Appointment.find({ patient: patientId })
      .populate('session', 'date timeSlot doctor') // include only what the UI needs
      .lean();

    return res.status(200).json(appointments);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
};

/**
 * DELETE /api/appointments/:id
 * Cancels an appointment and returns the slot (idempotent)
 */
exports.cancelAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });

    // Optional: require owner when JWT is enabled
    if (req.user && String(appt.patient) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not allowed to cancel this appointment' });
    }

    if (appt.status !== 'Cancelled') {
      appt.status = 'Cancelled';
      await appt.save();
      await Session.findByIdAndUpdate(appt.session, { $inc: { availableSlots: 1 } });
    }

    return res.status(200).json(appt);
  } catch (err) {
    return res.status(500).json({ message: 'Error canceling appointment', error: err.message });
  }
};

// QUEUE: list positions for a session
exports.getQueueForSession = async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    if (!sessionId) return res.status(400).json({ message: 'sessionId required' });

    // identify the viewer (patient) to mark their row
    const viewerId = req.user?._id || req.query.patient || process.env.DEV_PATIENT_ID || null;

    // Keep only active bookings in the queue (not cancelled)
    const list = await Appointment.find({ session: sessionId, status: { $ne: 'Cancelled' } })
      .select('_id patient isWalkIn createdAt') // NO names returned — privacy
      .sort({ createdAt: 1 })
      .lean();

    const items = list.map((a, i) => ({
      position: i + 1,
      id: String(a._id),          // useful for staff (cancel/manage later if you want)
      mine: viewerId ? String(a.patient) === String(viewerId) : false,
      isWalkIn: !!a.isWalkIn,
      // Note: we intentionally omit names and PII
    }));

    res.json({ count: items.length, items });
  } catch (err) {
    res.status(500).json({ message: 'Queue fetch failed', error: err.message });
  }
};

// QUEUE: add a walk-in (staff only)
exports.addWalkInToQueue = async (req, res) => {
  try {
    const sessionId = req.params.sessionId;
    if (!sessionId) return res.status(400).json({ message: 'sessionId required' });

    // You can attach receptionist user id later if you want audit
    const appt = await Appointment.create({
      patient: null,
      session: sessionId,
      isWalkIn: true,
      status: 'Confirmed',
    });

    res.status(201).json(appt);
  } catch (err) {
    res.status(500).json({ message: 'Add walk-in failed', error: err.message });
  }
};

// Optional: remove a walk-in or cancel any queue item (staff)
exports.staffCancelQueueItem = async (req, res) => {
  try {
    const id = req.params.id;
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: 'Not found' });

    if (appt.status !== 'Cancelled') {
      appt.status = 'Cancelled';
      await appt.save();
      // if you also decrement/increment session slots elsewhere, do it here
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: 'Cancel queue item failed', error: err.message });
  }
};
