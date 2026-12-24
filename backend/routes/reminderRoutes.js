const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const Reminder = require("../models/Reminder");

// @route GET /api/reminders
router.get("/", protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.user._id,
      status: { $in: ["scheduled", "snoozed"] },
    }).sort({ dueAt: 1 });
    return res.json({ success: true, data: reminders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/reminders (idempotent upsert by user + dedupeKey)
router.post("/", protect, async (req, res) => {
  try {
    const {
      eventType = "assessment",
      sourceRecordId = "",
      title,
      timezone = "UTC",
      dueAt,
      dedupeKey,
      emailOptIn = false,
    } = req.body;

    if (!title || !dueAt || !dedupeKey) {
      return res.status(400).json({ success: false, message: "title, dueAt, and dedupeKey are required." });
    }

    const reminder = await Reminder.findOneAndUpdate(
      { user: req.user._id, dedupeKey: String(dedupeKey).trim() },
      {
        $set: {
          eventType,
          sourceRecordId: String(sourceRecordId),
          title: String(title).trim(),
          timezone: String(timezone),
          dueAt: new Date(dueAt),
          status: "scheduled",
          emailOptIn: Boolean(emailOptIn),
        },
        $setOnInsert: { user: req.user._id, dedupeKey: String(dedupeKey).trim() },
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(201).json({ success: true, data: reminder });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// @route PATCH /api/reminders/:id (snooze, dismiss, reschedule, cancel)
router.patch("/:id", protect, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });
    if (!reminder) {
      return res.status(404).json({ success: false, message: "Reminder not found." });
    }

    const { status, dueAt, timezone } = req.body;
    if (status && ["scheduled", "snoozed", "dismissed", "cancelled", "delivered"].includes(status)) {
      reminder.status = status;
    }
    if (dueAt) reminder.dueAt = new Date(dueAt);
    if (timezone) reminder.timezone = String(timezone);

    await reminder.save();
    return res.json({ success: true, data: reminder });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
