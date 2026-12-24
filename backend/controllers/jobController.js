const Job = require("../models/Job");
const JobApplication = require("../models/JobApplication");
const { syncExternalJobs } = require("../services/jobSyncService");
const { matchJobsToProfile } = require("../services/jobMatchingService");
const { buildActiveJobFilter, isJobActive } = require("../utils/jobAvailability");

// @desc    Get all jobs with rich filtering, search and category breakdown
// @route   GET /api/jobs
// @access  Public (served regardless of profile of user)
const getJobs = async (req, res) => {
  try {
    const {
      search,
      category,
      workMode,
      location,
      experience,
      sort = "newest",
    } = req.query;

    const query = { status: "Open" };

    if (category && category !== "ALL") {
      query.category = category;
    }

    if (workMode && workMode !== "ALL") {
      query.workMode = workMode;
    }

    if (location && location !== "ALL") {
      query.location = { $regex: location, $options: "i" };
    }

    if (experience && experience !== "ALL") {
      query.experience = { $regex: experience, $options: "i" };
    }

    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: "i" };
      query.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { skills: searchRegex },
        { location: searchRegex },
      ];
    }

    let sortQuery = { createdAt: -1 };
    if (sort === "oldest") sortQuery = { createdAt: 1 };
    if (sort === "company") sortQuery = { company: 1 };

    const jobs = await Job.find(query).sort(sortQuery);

    // Compute category counts for AccioJob-style category tabs
    const [allCount, offCampusCount, onCampusCount, internshipCount] =
      await Promise.all([
        Job.countDocuments({ status: "Open" }),
        Job.countDocuments({ status: "Open", category: "OFF_CAMPUS" }),
        Job.countDocuments({ status: "Open", category: "ON_CAMPUS" }),
        Job.countDocuments({ status: "Open", category: "INTERNSHIP" }),
      ]);

    res.json({
      success: true,
      data: jobs,
      counts: {
        ALL: allCount,
        OFF_CAMPUS: offCampusCount,
        ON_CAMPUS: onCampusCount,
        INTERNSHIP: internshipCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Trigger manual or scheduled sync of jobs from external portals
// @route   POST /api/jobs/sync
// @access  Public or Admin
const triggerJobSync = async (req, res) => {
  try {
    const result = await syncExternalJobs();
    res.json({ success: true, message: "Job synchronization completed", data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (job) {
      res.json({ success: true, data: job });
    } else {
      res.status(404).json({ success: false, message: "Job not found" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Confirm application for a job (idempotent: confirming twice creates one record)
// @route   POST /api/jobs/:id/apply
// @access  Private
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const existing = await JobApplication.findOne({
      user: req.user._id,
      job: job._id,
    });

    if (existing) {
      if (existing.status !== "Applied" || !existing.confirmedByUser) {
        existing.status = "Applied";
        existing.confirmedByUser = true;
        await existing.save();
      }
      return res.json({ success: true, data: existing, alreadyConfirmed: true });
    }

    const application = await JobApplication.create({
      user: req.user._id,
      job: job._id,
      status: "Applied",
      confirmedByUser: true,
    });

    res.status(201).json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Undo confirmed job application
// @route   DELETE /api/jobs/:id/apply
// @access  Private
const undoApplyForJob = async (req, res) => {
  try {
    await JobApplication.findOneAndDelete({
      user: req.user._id,
      job: req.params.id,
    });
    return res.json({ success: true, message: "Application confirmation removed." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = async (req, res) => {
  try {
    const job = await Job.create(req.body);
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get user's job applications
// @route   GET /api/jobs/applications/me
// @access  Private
const getMyApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find({ user: req.user._id })
      .populate("job")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all job applications (Admin)
// @route   GET /api/jobs/applications/all
// @access  Private/Admin
const getAllApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find()
      .populate("job")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get smart recommended jobs tailored to user's profile and resume
// @route   GET /api/jobs/recommended
// @access  Private / Optional Auth
const getRecommendedJobs = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.json({
        success: true,
        needsAuth: true,
        isComplete: false,
        hasProfile: false,
        missingFields: ["College / University", "Technical Skills", "Target Roles"],
        data: [],
        message: "Please sign in to discover jobs matching your profile.",
      });
    }

    const Profile = require("../models/Profile");
    const profile = await Profile.findOne({ user: req.user._id });

    // Strict validation: Personalized Jobs requires an uploaded or pasted resume
    if (!profile || !profile.resumeText || !profile.resumeText.trim()) {
      return res.json({
        success: true,
        needsAuth: false,
        needsResume: true,
        isComplete: false,
        hasProfile: Boolean(profile),
        missingFields: ["Resume"],
        data: [],
        message: "Upload your resume to discover jobs matched to your skills, qualifications and experience.",
      });
    }
    const missingFields = [];
    if (!profile || !profile.college || !profile.college.trim()) {
      missingFields.push("College / University");
    }

    const candidateSkills = (profile?.skills || [])
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean);
    if (candidateSkills.length === 0) {
      missingFields.push("Technical Skills");
    }

    const candidateRoles = (profile?.preferredRoles || [])
      .map((r) => r.toLowerCase().trim())
      .filter(Boolean);
    if (candidateRoles.length === 0) {
      missingFields.push("Target Roles");
    }

    // Strict validation: if incomplete, NEVER return random jobs under any circumstances
    if (!profile || missingFields.length > 0) {
      return res.json({
        success: true,
        needsAuth: false,
        isComplete: false,
        hasProfile: Boolean(profile),
        missingFields,
        data: [],
        message: "Create your profile first to discover personalized job opportunities based on your skills, qualifications and career preferences.",
      });
    }

    const openJobs = await Job.find({ status: "Open" }).sort({ createdAt: -1 });
    const scoredJobs = matchJobsToProfile(openJobs, profile);

    res.json({
      success: true,
      needsAuth: false,
      isComplete: true,
      hasProfile: true,
      missingFields: [],
      data: scoredJobs,
      profileSummary: {
        skillsCount: candidateSkills.length,
        skills: profile.skills || [],
        preferredRoles: profile.preferredRoles || [],
        college: profile.college,
        degree: profile.degree,
        graduationYear: profile.graduationYear,
        preferredLocations: profile.preferredLocations || [],
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getJobs,
  getJobById,
  getRecommendedJobs,
  applyForJob,
  undoApplyForJob,
  createJob,
  getMyApplications,
  getAllApplications,
  triggerJobSync,
};


