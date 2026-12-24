const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const PrepPlan = require("../models/PrepPlan");

const SQL_LEFT_JOIN_LESSON = {
  taskId: "sql-left-join-customers-orders",
  title: "SQL Report: Customers Including Those Without Orders",
  topic: "SQL",
  estimatedMinutes: 15,
  prompt:
    "Write/select the query that returns every customer and their order count (including customers with 0 orders) given tables Customers(id, name) and Orders(id, customer_id, status).",
  options: [
    "SELECT c.id, COUNT(*) AS order_count FROM Customers c INNER JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
    "SELECT c.id, COUNT(*) AS order_count FROM Customers c LEFT JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
    "SELECT c.id, COUNT(o.id) AS order_count FROM Customers c LEFT JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
    "SELECT c.id, COUNT(o.id) AS order_count FROM Orders o LEFT JOIN Customers c ON o.customer_id = c.id GROUP BY c.id;",
  ],
  correctOptionIndex: 2,
  followUpQuestion:
    "Where should you filter for paid orders (o.status = 'PAID') while still retaining customers who have no paid orders?",
};

const buildDeterministicTasks = ({ jobText = "", resumeText = "", minutesPerDay = 30 }) => {
  const jLower = jobText.toLowerCase();
  const rLower = resumeText.toLowerCase();
  const tasks = [];

  if (/customer|left join|sql|report|without orders/i.test(jLower)) {
    tasks.push({
      taskId: SQL_LEFT_JOIN_LESSON.taskId,
      title: SQL_LEFT_JOIN_LESSON.title,
      topic: "SQL",
      estimatedMinutes: 15,
      whyItMatters: rLower.includes("mysql") || rLower.includes("sql")
        ? "Your résumé mentions MySQL/SQL; this proves you can handle NULL-safe LEFT JOIN aggregations."
        : "Required by the job description for accurate customer reporting.",
      completed: false,
      attempts: 0,
    });
  }

  if (minutesPerDay >= 30 && /java|rest|api/i.test(jLower)) {
    tasks.push({
      taskId: "java-rest-api-review",
      title: "Java REST API & HTTP Status Codes Review",
      topic: "Java / REST",
      estimatedMinutes: 15,
      whyItMatters: "Reinforces REST endpoint design and error handling.",
      completed: false,
      attempts: 0,
    });
  }

  if (tasks.length === 0) {
    tasks.push({
      taskId: "self-study-gap-review",
      title: "Self-Study: Core Requirement Breakdown",
      topic: "General",
      estimatedMinutes: Math.min(minutesPerDay, 15),
      whyItMatters: "No direct catalog match found; review the role requirements and practice core fundamentals.",
      completed: false,
      attempts: 0,
    });
  }

  // Deduplicate by taskId
  const seen = new Set();
  return tasks.filter((t) => {
    if (seen.has(t.taskId)) return false;
    seen.add(t.taskId);
    return true;
  });
};

// @route GET /api/prep-plan/today
router.get("/today", protect, async (req, res) => {
  try {
    const plan = await PrepPlan.findOne({ user: req.user._id, active: true }).sort({ updatedAt: -1 });
    return res.json({ success: true, data: plan, lesson: SQL_LEFT_JOIN_LESSON });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/prep-plan
router.post("/", protect, async (req, res) => {
  try {
    const {
      targetRole = "Java Backend Intern",
      targetCompany = "Target Employer",
      jobText = "",
      resumeText = "",
      minutesPerDay = 30,
      focusArea = "",
      deadline = null,
      applyUrl = "",
    } = req.body;

    const tasks = buildDeterministicTasks({ jobText, resumeText, minutesPerDay });
    await PrepPlan.updateMany({ user: req.user._id, active: true }, { $set: { active: false } });

    const plan = await PrepPlan.create({
      user: req.user._id,
      targetRole,
      targetCompany,
      resumeVersion: resumeText.slice(0, 120),
      minutesPerDay: [15, 30, 60].includes(Number(minutesPerDay)) ? Number(minutesPerDay) : 30,
      focusArea: focusArea || tasks[0]?.topic || "SQL",
      deadline: deadline ? new Date(deadline) : null,
      applyUrl,
      tasks,
      active: true,
    });

    return res.status(201).json({ success: true, data: plan, lesson: SQL_LEFT_JOIN_LESSON });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

// @route POST /api/prep-plan/grade-sql
router.post("/grade-sql", protect, async (req, res) => {
  try {
    const { selectedOptionIndex } = req.body;
    const plan = await PrepPlan.findOne({ user: req.user._id, active: true }).sort({ updatedAt: -1 });
    if (!plan) {
      return res.status(404).json({ success: false, message: "No active preparation plan found." });
    }

    const task = plan.tasks.find((t) => t.taskId === SQL_LEFT_JOIN_LESSON.taskId) || plan.tasks[0];
    if (task) {
      task.attempts += 1;
    }

    const idx = Number(selectedOptionIndex);
    const isCorrect = idx === SQL_LEFT_JOIN_LESSON.correctOptionIndex;

    if (!isCorrect) {
      if (task) {
        // Schedule next review on calendar (24 hours from now)
        task.nextReviewAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await plan.save();
      }
      const explanation =
        idx === 1
          ? "COUNT(*) counts NULL-extended rows from LEFT JOIN, so a customer with 0 orders is miscounted as 1. Use COUNT(o.id) instead."
          : "Keep Customers on the left of a LEFT JOIN and count a non-null order column: COUNT(o.id).";
      return res.json({
        success: true,
        correct: false,
        explanation,
        nextReviewAt: task?.nextReviewAt || null,
        plan,
      });
    }

    if (task && !task.completed) {
      task.completed = true;
      await plan.save();
    }

    return res.json({
      success: true,
      correct: true,
      explanation: "Correct! Customers stays on the left of LEFT JOIN and COUNT(o.id) ignores NULLs for customers with 0 orders.",
      followUpQuestion: SQL_LEFT_JOIN_LESSON.followUpQuestion,
      plan,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/prep-plan/followup
router.post("/followup", protect, async (req, res) => {
  try {
    const { responseText } = req.body;
    if (!responseText || !String(responseText).trim()) {
      return res.status(400).json({ success: false, message: "Please enter your explanation." });
    }
    const plan = await PrepPlan.findOne({ user: req.user._id, active: true }).sort({ updatedAt: -1 });
    if (plan && plan.tasks[0]) {
      plan.tasks[0].followUpNote = String(responseText).trim().slice(0, 500);
      await plan.save();
    }
    const mentionsOnClause = /\bON\b/i.test(responseText);
    return res.json({
      success: true,
      selfReviewFeedback: mentionsOnClause
        ? "Great explanation! Filtering o.status = 'PAID' inside the ON clause preserves customers with 0 paid orders."
        : "Self-review tip: Place o.status = 'PAID' in the LEFT JOIN's ON clause rather than WHERE, otherwise WHERE turns the LEFT JOIN into an INNER JOIN.",
      plan,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
module.exports.SQL_LEFT_JOIN_LESSON = SQL_LEFT_JOIN_LESSON;
module.exports.buildDeterministicTasks = buildDeterministicTasks;
