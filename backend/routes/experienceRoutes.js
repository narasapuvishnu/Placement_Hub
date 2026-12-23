const express = require("express");
const router = express.Router();
const {
  getExperiences,
  getExperienceById,
  createExperience,
  toggleUpvoteExperience,
  deleteExperience,
  syncStories,
  getBookmarkedExperiences,
  toggleExperienceBookmark,
  reportExperience,
} = require("../controllers/experienceController");
const { protect, admin } = require("../middleware/authMiddleware");
const { createRateLimiter } = require("../middleware/rateLimitMiddleware");

const storyWriteLimiter = createRateLimiter({ max: 8, message: "Too many story submissions. Please try again later." });
const storyActionLimiter = createRateLimiter({ max: 30, message: "Too many story actions. Please try again later." });

router.route("/").get(getExperiences).post(storyWriteLimiter, protect, createExperience);
router.get("/bookmarks/me", protect, getBookmarkedExperiences);
router.route("/sync").post(protect, admin, syncStories);
router.post("/:id/bookmark", storyActionLimiter, protect, toggleExperienceBookmark);
router.post("/:id/report", storyActionLimiter, protect, reportExperience);
router.route("/:id").get(getExperienceById).delete(protect, deleteExperience);
router.route("/:id/upvote").post(storyActionLimiter, protect, toggleUpvoteExperience);

module.exports = router;
