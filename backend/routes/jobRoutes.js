const express = require("express");
const router = express.Router();
const {
  getJobs,
  getJobById,
  getRecommendedJobs,
  applyForJob,
  undoApplyForJob,
  createJob,
  getMyApplications,
  getAllApplications,
  triggerJobSync,
} = require("../controllers/jobController");
const { protect, admin, optionalAuth } = require("../middleware/authMiddleware");

router.route("/").get(getJobs).post(protect, admin, createJob);
router.route("/recommended").get(optionalAuth, getRecommendedJobs);
router.route("/sync").post(protect, admin, triggerJobSync).get(protect, admin, triggerJobSync);
router.route("/applications/me").get(protect, getMyApplications);
router.route("/applications/all").get(protect, admin, getAllApplications);
router.route("/applications/export").get(protect, async (req, res) => {
  try {
    const JobApplication = require("../models/JobApplication");
    const apps = await JobApplication.find({ user: req.user._id }).populate("job").sort({ updatedAt: -1 });
    res.json({ success: true, count: apps.length, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
router.route("/applications/manual").post(protect, async (req, res) => {
  try {
    const JobApplication = require("../models/JobApplication");
    const { manualCompany, manualTitle, manualUrl, status = "Saved", notes = "", assessmentDate = null, nextAction = "" } = req.body;
    if (!manualCompany || !manualTitle) {
      return res.status(400).json({ success: false, message: "Company and job title are required." });
    }
    const created = await JobApplication.create({
      user: req.user._id,
      isManual: true,
      manualCompany: String(manualCompany).trim(),
      manualTitle: String(manualTitle).trim(),
      manualUrl: manualUrl ? String(manualUrl).trim() : "",
      status,
      confirmedByUser: status === "Applied",
      notes: String(notes).slice(0, 1000),
      assessmentDate: assessmentDate ? new Date(assessmentDate) : null,
      nextAction: String(nextAction).slice(0, 200),
      history: [{ fromStatus: "", toStatus: status, source: "manual", actor: req.user._id }],
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
router.route("/applications/:appId")
  .patch(protect, async (req, res) => {
    try {
      const JobApplication = require("../models/JobApplication");
      const app = await JobApplication.findOne({ _id: req.params.appId, user: req.user._id });
      if (!app) return res.status(404).json({ success: false, message: "Application record not found." });

      const prevStatus = app.status;
      const { status, notes, assessmentDate, nextAction, reminderAt, resumeVersion } = req.body;
      if (status && status !== prevStatus) {
        app.status = status;
        if (status === "Applied") app.confirmedByUser = true;
        app.history.push({ fromStatus: prevStatus, toStatus: status, source: "user", actor: req.user._id });
      }
      if (notes !== undefined) app.notes = String(notes).slice(0, 1000);
      if (assessmentDate !== undefined) app.assessmentDate = assessmentDate ? new Date(assessmentDate) : null;
      if (nextAction !== undefined) app.nextAction = String(nextAction).slice(0, 200);
      if (reminderAt !== undefined) app.reminderAt = reminderAt ? new Date(reminderAt) : null;
      if (resumeVersion !== undefined) app.resumeVersion = String(resumeVersion).slice(0, 120);

      await app.save();
      res.json({ success: true, data: app });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  })
  .delete(protect, async (req, res) => {
    try {
      const JobApplication = require("../models/JobApplication");
      const deleted = await JobApplication.findOneAndDelete({ _id: req.params.appId, user: req.user._id });
      if (!deleted) return res.status(404).json({ success: false, message: "Application record not found." });
      res.json({ success: true, message: "Application deleted." });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });
router.route("/private-targets")
  .get(protect, async (req, res) => {
    try {
      const PrivateJobTarget = require("../models/PrivateJobTarget");
      const targets = await PrivateJobTarget.find({ user: req.user._id }).sort({ createdAt: -1 });
      res.json({ success: true, data: targets });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  })
  .post(protect, async (req, res) => {
    try {
      const PrivateJobTarget = require("../models/PrivateJobTarget");
      const { role, employer, description, sourceUrl, deadline } = req.body;
      if (!role || !employer || !description) {
        return res.status(400).json({ success: false, message: "Role, employer, and description are required." });
      }
      const created = await PrivateJobTarget.create({
        user: req.user._id,
        role: String(role).trim(),
        employer: String(employer).trim(),
        description: String(description).trim(),
        sourceUrl: sourceUrl ? String(sourceUrl).trim() : "",
        deadline: deadline ? new Date(deadline) : null,
        isPrivate: true,
        isVerified: false,
      });
      res.status(201).json({ success: true, data: created });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  });
router.route("/:id").get(getJobById);
router.route("/:id/apply").post(protect, applyForJob).delete(protect, undoApplyForJob);

module.exports = router;


