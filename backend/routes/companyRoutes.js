const express = require("express");
const router = express.Router();
const {
  getCompanies,
  getCompanyById,
  createCompany,
  getCompanyPreparationProgress,
  updateCompanyPreparationProgress,
  getBookmarkedCompanies,
  toggleCompanyBookmark,
} = require("../controllers/companyController");
const { protect, admin } = require("../middleware/authMiddleware");
const { createRateLimiter } = require("../middleware/rateLimitMiddleware");

const companyProgressLimiter = createRateLimiter({ max: 40, message: "Too many preparation updates. Please try again later." });

router.get("/", getCompanies);
router.get("/bookmarks/me", protect, getBookmarkedCompanies);
router.get("/:id/progress", protect, getCompanyPreparationProgress);
router.put("/:id/progress", companyProgressLimiter, protect, updateCompanyPreparationProgress);
router.post("/:id/bookmark", companyProgressLimiter, protect, toggleCompanyBookmark);
router.get("/:id", getCompanyById);
router.post("/", protect, admin, createCompany);

module.exports = router;
