const Experience = require("../models/Experience");
const User = require("../models/User");
const Bookmark = require("../models/Bookmark");
const Question = require("../models/Question");
const { syncInterviewStories } = require("../services/experienceSyncService");
const { normalizeDuplicateKey, validateSourceUrl, toPublicExperience } = require("../utils/experienceValidation");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get all interview experiences with search, filter, and sorting
// @route   GET /api/experiences
// @access  Public
exports.getExperiences = async (req, res) => {
  try {
    const {
      search,
      company,
      role,
      outcome,
      difficulty,
      experienceLevel,
      jobType,
      internship,
      fresher,
      sort,
    } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filters = [{ $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }] }];
    const legacyAuthor = await User.findOne({ email: "alumni.mentor@placementhub.dev" }).select("_id");
    if (legacyAuthor) filters.push({ user: { $ne: legacyAuthor._id } });

    if (typeof search === "string" && search.trim()) {
      const safeSearch = escapeRegex(search.trim().slice(0, 100));
      filters.push({
        $or: [
          { title: { $regex: safeSearch, $options: "i" } },
          { company: { $regex: safeSearch, $options: "i" } },
          { role: { $regex: safeSearch, $options: "i" } },
          { summary: { $regex: safeSearch, $options: "i" } },
        ],
      });
    }

    if (typeof company === "string" && company !== "All") {
      filters.push({ company: { $regex: `^${escapeRegex(company.trim())}$`, $options: "i" } });
    }
    if (typeof role === "string" && role.trim()) {
      filters.push({ role: { $regex: escapeRegex(role.trim().slice(0, 100)), $options: "i" } });
    }
    if (["Offered", "Rejected", "Pending", "Declined", "Selected", "Not reported"].includes(outcome)) filters.push({ outcome });
    if (["Easy", "Medium", "Hard", "Very Hard", "Not reported"].includes(difficulty)) filters.push({ overallDifficulty: difficulty });
    if (["Internship", "Fresher", "Entry-level", "Student", "Not reported"].includes(experienceLevel)) filters.push({ experienceLevel });
    if (["Full-Time", "Internship", "Co-Op", "Scholarship", "Not reported"].includes(jobType)) filters.push({ jobType });
    if (internship === "true") filters.push({ jobType: "Internship" });
    if (fresher === "true") filters.push({ experienceLevel: { $in: ["Fresher", "Entry-level"] } });

    const query = { $and: filters };
    let total = await Experience.countDocuments(query);
    if (total === 0 && !search && (!company || company === "All") && !role) {
      await syncInterviewStories();
      total = await Experience.countDocuments(query);
    }
    const sortOption = sort === "oldest"
      ? { sortAt: 1, createdAt: 1 }
      : sort === "upvotes"
        ? { upvotesCount: -1, sortAt: -1, createdAt: -1 }
        : { sortAt: -1, createdAt: -1 };
    const experiences = await Experience.aggregate([
      { $match: query },
      {
        $addFields: {
          upvotesCount: { $size: { $ifNull: ["$upvotes", []] } },
          sortAt: { $ifNull: ["$interviewDate", { $ifNull: ["$reportedAt", "$createdAt"] }] },
        },
      },
      { $sort: sortOption },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          pipeline: [{ $project: { name: 1, role: 1 } }],
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $project: { sortAt: 0 } },
    ]);

    res.json({
      success: true,
      count: total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      experiences: experiences.map(toPublicExperience),
    });
  } catch (err) {
    console.error("Error fetching experiences:", err);
    res.status(500).json({ msg: "Server error fetching interview experiences" });
  }
};

// @desc    Get single published interview experience by ID
// @route   GET /api/experiences/:id
// @access  Public
exports.getExperienceById = async (req, res) => {
  try {
    const experience = await Experience.findOne({
      _id: req.params.id,
      $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }],
    }).populate("user", "name role").lean();

    if (!experience) return res.status(404).json({ msg: "Interview experience not found" });

    const legacyAuthor = await User.findOne({ email: "alumni.mentor@placementhub.dev" }).select("_id");
    if (legacyAuthor && experience.user?._id?.toString() === legacyAuthor._id.toString()) {
      return res.status(404).json({ msg: "Interview experience not found" });
    }

    const relatedProblems = await Question.find({ tags: { $in: experience.tags || [] } })
      .select("title difficulty category")
      .limit(6)
      .lean();

    res.json({
      success: true,
      experience: toPublicExperience(experience),
      relatedProblems,
    });
  } catch (err) {
    console.error("Error fetching experience detail:", err);
    res.status(500).json({ msg: "Server error fetching experience details" });
  }
};

// @desc    Create a moderated interview experience
// @route   POST /api/experiences
// @access  Private
exports.createExperience = async (req, res) => {
  try {
    const {
      company,
      companyLogo,
      role,
      outcome,
      batchYear,
      jobType,
      experienceLevel,
      interviewDate,
      overallDifficulty,
      salaryDetails,
      location,
      title,
      summary,
      rounds,
      tags,
      sourceUrl,
    } = req.body;

    if (![company, role, title, summary].every((value) => typeof value === "string" && value.trim())) {
      return res.status(400).json({ msg: "Company, role, title, and summary are required" });
    }
    if (company.length > 120 || role.length > 120 || title.length > 180 || summary.length > 10000) {
      return res.status(400).json({ msg: "One or more fields exceed the allowed length" });
    }
    if (!Array.isArray(rounds) || rounds.length > 8 || !Array.isArray(tags) || tags.length > 20) {
      return res.status(400).json({ msg: "Round or tag data is invalid" });
    }

    const safeSourceUrl = validateSourceUrl(sourceUrl);
    if (safeSourceUrl === null) return res.status(400).json({ msg: "Source URL must use HTTP or HTTPS" });
    const parsedInterviewDate = interviewDate ? new Date(interviewDate) : null;
    if (parsedInterviewDate && (Number.isNaN(parsedInterviewDate.getTime()) || parsedInterviewDate > new Date())) {
      return res.status(400).json({ msg: "Interview date must be a valid date that is not in the future" });
    }

    const numericBatchYear = batchYear === "" || batchYear == null ? null : Number(batchYear);
    if (numericBatchYear != null && (!Number.isInteger(numericBatchYear) || numericBatchYear < 1950 || numericBatchYear > new Date().getFullYear() + 10)) {
      return res.status(400).json({ msg: "Batch year is invalid" });
    }

    const duplicateKey = normalizeDuplicateKey({
      company,
      role,
      title,
      interviewDate: parsedInterviewDate?.toISOString().slice(0, 10),
      batchYear: numericBatchYear,
    });
    const duplicate = await Experience.findOne({ duplicateKey }).select("_id title");
    if (duplicate) {
      return res.status(409).json({ msg: "A similar story is already submitted", duplicateId: duplicate._id });
    }

    const newExperience = await Experience.create({
      user: req.user._id,
      company: company.trim(),
      companyLogo: companyLogo || "",
      role: role.trim(),
      outcome: outcome || "Not reported",
      batchYear: numericBatchYear,
      jobType: jobType || "Not reported",
      experienceLevel: experienceLevel || (jobType === "Internship" ? "Internship" : "Not reported"),
      interviewDate: parsedInterviewDate,
      overallDifficulty: overallDifficulty || "Not reported",
      salaryDetails: salaryDetails || "",
      location: location || "Not reported",
      title: title.trim(),
      summary: summary.trim(),
      rounds,
      tags,
      sourceUrl: safeSourceUrl,
      sourceType: "Candidate-submitted",
      moderationStatus: "Pending",
      duplicateKey,
    });

    const populatedExp = await Experience.findById(newExperience._id).populate("user", "name role");
    res.status(201).json({
      success: true,
      msg: "Story submitted for moderation",
      experience: populatedExp,
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ msg: "A similar story is already submitted" });
    console.error("Error creating experience:", err);
    res.status(400).json({ msg: "Unable to submit interview experience" });
  }
};

// @desc    Upvote / Toggle upvote on experience
// @route   POST /api/experiences/:id/upvote
// @access  Private
exports.toggleUpvoteExperience = async (req, res) => {
  try {
    const experience = await Experience.findOne({
      _id: req.params.id,
      $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }],
    });

    if (!experience) {
      return res.status(404).json({ msg: "Interview experience not found" });
    }

    const userIdStr = req.user.id.toString();
    const alreadyUpvoted = experience.upvotes.some(
      (upId) => upId.toString() === userIdStr
    );

    if (alreadyUpvoted) {
      // Remove upvote
      experience.upvotes = experience.upvotes.filter(
        (upId) => upId.toString() !== userIdStr
      );
    } else {
      // Add upvote
      experience.upvotes.push(req.user.id);
    }

    await experience.save();

    res.json({
      success: true,
      upvotesCount: experience.upvotes.length,
      isUpvoted: !alreadyUpvoted,
    });
  } catch (err) {
    console.error("Error upvoting experience:", err);
    res.status(500).json({ msg: "Server error processing upvote" });
  }
};

exports.getBookmarkedExperiences = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id, itemType: "experience" }).select("itemId").lean();
    res.json({ success: true, data: bookmarks.map((bookmark) => bookmark.itemId.toString()) });
  } catch {
    res.status(500).json({ success: false, message: "Unable to load saved stories" });
  }
};

exports.toggleExperienceBookmark = async (req, res) => {
  try {
    const experience = await Experience.findOne({
      _id: req.params.id,
      $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }],
    }).select("_id");
    if (!experience) return res.status(404).json({ success: false, message: "Story not found" });

    const filter = { user: req.user._id, itemType: "experience", itemId: experience._id };
    const existing = await Bookmark.findOne(filter);
    if (existing) {
      await existing.deleteOne();
      return res.json({ success: true, saved: false });
    }
    await Bookmark.create(filter);
    return res.json({ success: true, saved: true });
  } catch (error) {
    if (error.code === 11000) return res.json({ success: true, saved: true });
    res.status(500).json({ success: false, message: "Unable to update saved story" });
  }
};

exports.reportExperience = async (req, res) => {
  const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "";
  if (!reason || reason.length > 500) {
    return res.status(400).json({ success: false, message: "A report reason up to 500 characters is required" });
  }

  try {
    const experience = await Experience.findOne({
      _id: req.params.id,
      $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }],
    });
    if (!experience) return res.status(404).json({ success: false, message: "Story not found" });
    if (experience.reports.some((report) => report.user.toString() === req.user._id.toString())) {
      return res.status(409).json({ success: false, message: "You have already reported this story" });
    }

    experience.reports.push({ user: req.user._id, reason });
    await experience.save();
    res.status(201).json({ success: true, message: "Report sent to moderators" });
  } catch {
    res.status(500).json({ success: false, message: "Unable to submit story report" });
  }
};

// @desc    Delete interview experience
// @route   DELETE /api/experiences/:id
// @access  Private
exports.deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({ msg: "Experience not found" });
    }

    if (
      experience.user &&
      experience.user.toString() !== req.user.id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({ msg: "Not authorized to delete this experience" });
    }

    await experience.deleteOne();

    res.json({
      success: true,
      msg: "Interview experience deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting experience:", err);
    res.status(500).json({ msg: "Server error deleting experience" });
  }
};

// @desc    Trigger auto-sync of interview experiences
// @route   POST /api/experiences/sync
// @access  Public
exports.syncStories = async (req, res) => {
  try {
    const result = await syncInterviewStories();
    res.status(410).json(result);
  } catch (err) {
    console.error("Error triggering experience sync:", err);
    res.status(500).json({ success: false, msg: "Failed to sync interview experiences" });
  }
};
