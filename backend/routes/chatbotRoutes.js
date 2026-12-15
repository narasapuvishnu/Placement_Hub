const express = require("express");
const router = express.Router();
const { chatWithAI } = require("../controllers/chatbotController");
const { optionalAuth } = require("../middleware/authMiddleware");
const { createRateLimiter } = require("../middleware/rateLimitMiddleware");

const chatLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: "Too many AI chat requests. Please wait a minute.",
});

router.post("/", chatLimiter, optionalAuth, chatWithAI);

module.exports = router;
