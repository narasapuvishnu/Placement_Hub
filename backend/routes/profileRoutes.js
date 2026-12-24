const express = require("express");
const multer = require("multer");
const {
	getMyProfile,
	updateMyProfile,
	uploadResume,
	analyzeMyResume,
	savePastedResume,
	analyzeJobDescriptionFile,
	generateOptimized,
	clearAnalysis,
	clearMyProfile,
} = require("../controllers/profileController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 5 * 1024 * 1024 },
	fileFilter: (_req, file, callback) => {
		const accepted = file.mimetype === "application/pdf" || file.mimetype === "text/plain";
		callback(accepted ? null : new Error("Only PDF and text resume files are supported."), accepted);
	},
});

router.use(protect);
router.route("/me").get(getMyProfile).put(updateMyProfile).delete(clearMyProfile);
router.post("/resume", upload.single("resume"), uploadResume);
router.post("/resume/text", savePastedResume);
router.post("/resume/analyze", analyzeMyResume);
router.post("/resume/analyze-file", upload.single("jobDescription"), analyzeJobDescriptionFile);
router.post("/resume/generate-optimized", generateOptimized);
router.delete("/resume/analysis", clearAnalysis);

// Owner-scoped named resume versions
router.route("/resume/versions")
	.get(async (req, res) => {
		try {
			const ResumeVersion = require("../models/ResumeVersion");
			const versions = await ResumeVersion.find({ user: req.user._id }).sort({ updatedAt: -1 });
			res.json({ success: true, data: versions });
		} catch (err) {
			res.status(500).json({ success: false, message: err.message });
		}
	})
	.post(async (req, res) => {
		try {
			const ResumeVersion = require("../models/ResumeVersion");
			const { name, targetRole = "", targetCompany = "", content, isMaster = false } = req.body;
			if (!name || !content) {
				return res.status(400).json({ success: false, message: "Version name and content are required." });
			}
			const created = await ResumeVersion.create({
				user: req.user._id,
				name: String(name).trim(),
				targetRole: String(targetRole).trim(),
				targetCompany: String(targetCompany).trim(),
				content: String(content).slice(0, 50000),
				isMaster: Boolean(isMaster),
			});
			res.status(201).json({ success: true, data: created });
		} catch (err) {
			res.status(400).json({ success: false, message: err.message });
		}
	});

router.route("/resume/versions/:versionId")
	.get(async (req, res) => {
		try {
			const ResumeVersion = require("../models/ResumeVersion");
			const version = await ResumeVersion.findOne({ _id: req.params.versionId, user: req.user._id });
			if (!version) return res.status(404).json({ success: false, message: "Resume version not found." });
			res.json({ success: true, data: version });
		} catch (err) {
			res.status(500).json({ success: false, message: err.message });
		}
	})
	.delete(async (req, res) => {
		try {
			const ResumeVersion = require("../models/ResumeVersion");
			const deleted = await ResumeVersion.findOneAndDelete({ _id: req.params.versionId, user: req.user._id });
			if (!deleted) return res.status(404).json({ success: false, message: "Resume version not found." });
			res.json({ success: true, message: "Resume version deleted." });
		} catch (err) {
			res.status(500).json({ success: false, message: err.message });
		}
	});

module.exports = router;
