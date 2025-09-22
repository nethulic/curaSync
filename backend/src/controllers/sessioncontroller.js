// src/controllers/sessioncontroller.js
const Session = require('../models/Session');

/** Helper: Date of session end (local time) */
function endDateOf(sessionLike) {
  // sessionLike.date is a date string/Date; sessionLike.timeSlot is "HH:MM-HH:MM"
  const d = new Date(sessionLike.date);
  const [, endStr = ""] = (sessionLike.timeSlot || "").split("-");
  const [eh, em] = endStr.split(":").map(n => parseInt(n, 10));
  if (!Number.isFinite(eh) || !Number.isFinite(em)) return null;

  const end = new Date(d);
  end.setHours(eh, em, 0, 0); // local
  return end;
}

/** Helper: throw if the end time is in the past */
function assertNotPast(sessionLike) {
  const end = endDateOf(sessionLike);
  if (!end) {
    const e = new Error("Invalid timeSlot format. Use HH:MM-HH:MM");
    e.status = 400;
    throw e;
  }
  if (end <= new Date()) {
    const e = new Error("Session end time is in the past.");
    e.status = 400;
    throw e;
  }
}

// ---------- staff: CRUD (auth-protected in routes) ----------

exports.createSession = async (req, res) => {
  try {
    assertNotPast(req.body);
    const s = await Session.create(req.body);
    res.status(201).json(s);
  } catch (err) {
    res.status(err.status || 400).json({ message: 'Create failed', error: err.message });
  }
};

exports.updateSession = async (req, res) => {
  try {
    // If date or timeSlot is being edited, validate again
    const toCheck = {
      date: req.body.date ?? (await Session.findById(req.params.id))?.date,
      timeSlot: req.body.timeSlot ?? (await Session.findById(req.params.id))?.timeSlot,
    };
    assertNotPast(toCheck);

    const s = await Session.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!s) return res.status(404).json({ message: 'Not found' });
    res.json(s);
  } catch (err) {
    res.status(err.status || 400).json({ message: 'Update failed', error: err.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    const s = await Session.findByIdAndDelete(req.params.id);
    if (!s) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
};

// ---------- patient/staff: public browse (filters by date/doctor optional) ----------

exports.publicList = async (req, res) => {
  try {
    const { date, doctor, includePast } = req.query;
    const q = {};
    if (date) q.date = new Date(date);
    if (doctor) q.doctor = doctor;

    const sessions = await Session.find(q)
      .select('-__v')
      .populate('doctor', 'name role')
      .lean();

    // Hide expired unless explicitly requested (includePast=true)
    const now = new Date();
    const out = (includePast === 'true')
      ? sessions
      : sessions.filter(s => {
          const end = endDateOf(s);
          return end && end > now;
        });

    res.json(out);
  } catch (err) {
    res.status(500).json({ message: 'List failed', error: err.message });
  }
};
