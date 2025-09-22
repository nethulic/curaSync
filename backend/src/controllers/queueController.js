const Appointment = require("../models/Appointment");
const Session = require("../models/Session");

/** PUBLIC view (patients): positions only, no names/IDs */
exports.getQueuePublic = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const appts = await Appointment.find({ session: sessionId })
      .sort({ createdAt: 1 })
      .lean();

    const queue = appts.map((a, i) => ({
      _id: a._id,
      position: i + 1,
      status: a.status,
      kind: a.kind || "online",
    }));

    res.json(queue);
  } catch (err) {
    res.status(500).json({ message: "Error loading queue", error: err.message });
  }
};

/** STAFF view (reception): include walk-in name/ID only */
exports.getQueueStaff = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const appts = await Appointment.find({ session: sessionId })
      .sort({ createdAt: 1 })
      .lean();

    const queue = appts.map((a, i) => ({
      _id: a._id,
      position: i + 1,
      status: a.status,
      kind: a.kind || "online",
      walkinInfo: a.kind === "walkin" ? (a.walkinInfo || {}) : undefined,
    }));

    res.json(queue);
  } catch (err) {
    res.status(500).json({ message: "Error loading queue", error: err.message });
  }
};

/** Add a walk-in with name + externalId (reception only) */
exports.addWalkIn = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { name, externalId } = req.body || {};

    // TEMP: log what the server actually receives
    console.log("[addWalkIn] sessionId:", sessionId, "body:", req.body);

    if (!name || !externalId) {
      return res.status(400).json({ message: "name and externalId are required" });
    }

    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const appt = await Appointment.create({
      patient: null,
      session: sessionId,
      status: "Confirmed",
      kind: "walkin",
      walkinInfo: { name, externalId },
    });

    return res.status(201).json(appt);
  } catch (err) {
    console.error("[addWalkIn] error:", err); // <— see full error in terminal
    // bubble up the real message for the UI
    return res.status(500).json({
      message: err?.message || "Error adding walk-in",
      error: err,
    });
  }
};

