const express = require("express");
const router = express.Router();
const {
  getQuestions,
  getQuestionById,
  submitSolution,
  getUserStats,
} = require("../controllers/practiceController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const Bookmark = require("../models/Bookmark");

router.get("/", optionalAuth, getQuestions);
router.get("/stats", protect, getUserStats);
router.get("/bookmarks", protect, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id, itemType: "question" });
    res.json({ success: true, data: bookmarks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router.post("/:id/bookmark", protect, async (req, res) => {
  try {
    const { forRevision } = req.body;
    const existing = await Bookmark.findOne({
      user: req.user._id,
      itemType: "question",
      itemId: req.params.id,
    });
    if (existing) {
      if (typeof forRevision === "boolean") {
        existing.forRevision = forRevision;
        await existing.save();
        return res.json({ success: true, bookmarked: true, forRevision: existing.forRevision });
      }
      await existing.deleteOne();
      return res.json({ success: true, bookmarked: false, forRevision: false });
    }
    const created = await Bookmark.create({
      user: req.user._id,
      itemType: "question",
      itemId: req.params.id,
      forRevision: Boolean(forRevision),
    });
    return res.json({ success: true, bookmarked: true, forRevision: created.forRevision });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router.get("/:id", optionalAuth, getQuestionById);
router.post("/:id/submit", protect, submitSolution);

module.exports = router;
