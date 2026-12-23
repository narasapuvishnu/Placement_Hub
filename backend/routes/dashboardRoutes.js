const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const Submission = require("../models/Submission");
const JobApplication = require("../models/JobApplication");
const MockInterview = require("../models/MockInterview");
const User = require("../models/User");
const Job = require("../models/Job");
const Question = require("../models/Question");
const Company = require("../models/Company");
const Bookmark = require("../models/Bookmark");
const Experience = require("../models/Experience");
const CompanyPreparationProgress = require("../models/CompanyPreparationProgress");
const { matchJobsToProfile } = require("../services/jobMatchingService");

// @desc    Get comprehensive user dashboard metrics, streak, activity heatmap & recommendations
// @route   GET /api/dashboard/summary
// @access  Private
router.get("/summary", protect, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    // 1. Fetch user data
    const user = await User.findById(userId).select("name email role streak lastActiveDate createdAt");

    // Aggregate lifetime metrics in MongoDB and return only bounded recent lists.
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const dateGroup = {
      $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" },
    };
    const dailyActivity = (Model, extraMatch = {}) => Model.aggregate([
      { $match: { user: userId, createdAt: { $gte: thirtyDaysAgo }, ...extraMatch } },
      { $group: { _id: dateGroup, count: { $sum: 1 } } },
    ]);

    const [
      solvedRows,
      applicationsCount,
      recentSubmissions,
      recentApplications,
      interviewStatsRows,
      recentInterviews,
      submissionActivity,
      interviewActivity,
      applicationActivity,
    ] = await Promise.all([
      Submission.aggregate([
        { $match: { user: userId, status: "Accepted", question: { $ne: null } } },
        { $group: { _id: "$question" } },
        { $lookup: { from: "questions", localField: "_id", foreignField: "_id", as: "question" } },
        { $unwind: "$question" },
        {
          $group: {
            _id: null,
            totalSolved: { $sum: 1 },
            easy: { $sum: { $cond: [{ $eq: ["$question.difficulty", "Easy"] }, 1, 0] } },
            medium: { $sum: { $cond: [{ $eq: ["$question.difficulty", "Medium"] }, 1, 0] } },
            hard: { $sum: { $cond: [{ $eq: ["$question.difficulty", "Hard"] }, 1, 0] } },
          },
        },
      ]),
      JobApplication.countDocuments({ user: userId }),
      Submission.find({ user: userId }).populate("question", "title category difficulty").sort({ createdAt: -1 }).limit(5),
      JobApplication.find({ user: userId }).populate("job", "title company location status jobType").sort({ createdAt: -1 }).limit(5),
      MockInterview.aggregate([
        { $match: { user: userId, status: "Completed" } },
        { $group: { _id: null, total: { $sum: 1 }, averageScore: { $avg: "$result.overallScore" } } },
      ]),
      MockInterview.find({ user: userId }).select("role experience duration status result createdAt").sort({ createdAt: -1 }).limit(5),
      dailyActivity(Submission),
      dailyActivity(MockInterview),
      dailyActivity(JobApplication),
    ]);

    const solvedStats = solvedRows[0] || {};
    const totalSolved = solvedStats.totalSolved || 0;
    const difficultyBreakdown = {
      Easy: solvedStats.easy || 0,
      Medium: solvedStats.medium || 0,
      Hard: solvedStats.hard || 0,
    };
    const interviewStats = interviewStatsRows[0] || { total: 0, averageScore: 0 };
    const totalInterviews = interviewStats.total || 0;
    const avgInterviewScore = Number((interviewStats.averageScore || 0).toFixed(1));

    const activityByDate = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split("T")[0];
      activityByDate[key] = { date: key, submissions: 0, interviews: 0, applications: 0, total: 0 };
    }

    submissionActivity.forEach(({ _id, count }) => {
      if (activityByDate[_id]) {
        activityByDate[_id].submissions = count;
        activityByDate[_id].total += count;
      }
    });
    interviewActivity.forEach(({ _id, count }) => {
      if (activityByDate[_id]) {
        activityByDate[_id].interviews = count;
        activityByDate[_id].total += count;
      }
    });
    applicationActivity.forEach(({ _id, count }) => {
      if (activityByDate[_id]) {
        activityByDate[_id].applications = count;
        activityByDate[_id].total += count;
      }
    });

    const activityHeatmap = Object.values(activityByDate);

    // 6. Streak validation & update
    let currentStreak = user?.streak || 0;
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const todayActivity = (activityByDate[todayStr]?.total || 0) > 0;
    const yesterdayActivity = (activityByDate[yesterdayStr]?.total || 0) > 0;

    if (!todayActivity && !yesterdayActivity && currentStreak > 0) {
      currentStreak = 0;
      if (user) {
        user.streak = 0;
        await user.save();
      }
    } else if (todayActivity && currentStreak === 0) {
      currentStreak = 1;
      if (user) {
        user.streak = 1;
        user.lastActiveDate = now;
        await user.save();
      }
    }

    // 7. Recommendations use the same profile matcher as the jobs API.
    const Profile = require("../models/Profile");
    const profile = await Profile.findOne({ user: userId });
    const missingProfileFields = [];
    if (!profile?.college?.trim()) missingProfileFields.push("College / University");
    if (!profile?.skills?.some((skill) => skill.trim())) missingProfileFields.push("Technical Skills");
    if (!profile?.preferredRoles?.some((role) => role.trim())) missingProfileFields.push("Target Roles");
    const isProfileComplete = missingProfileFields.length === 0;

    const activeJobs = isProfileComplete
      ? await Job.find({
          status: "Open",
          $or: [{ deadline: null }, { deadline: { $exists: false } }, { deadline: { $gte: now } }],
        }).sort({ createdAt: -1 })
      : [];
    const recommendedJobs = isProfileComplete
      ? matchJobsToProfile(activeJobs, profile).slice(0, 3)
      : [];

    const [companyProgressRows, savedStoryRows] = await Promise.all([
      CompanyPreparationProgress.find({ user: userId }).sort({ updatedAt: -1 }).limit(50).lean(),
      Bookmark.find({ user: userId, itemType: "experience" }).select("itemId createdAt").sort({ createdAt: -1 }).limit(5).lean(),
    ]);
    const savedExperiences = await Experience.find({
      _id: { $in: savedStoryRows.map((bookmark) => bookmark.itemId) },
      $or: [{ moderationStatus: "Published" }, { moderationStatus: { $exists: false } }],
    }).select("title company role interviewDate sourceUrl").limit(5).lean();
    const companyIds = companyProgressRows.map((progress) => progress.company);
    const companiesById = new Map((await Company.find({ _id: { $in: companyIds } }).select("name").lean())
      .map((company) => [company._id.toString(), company.name]));
    const companyPreparation = companyProgressRows.map((progress) => ({
      companyId: progress.company,
      company: companiesById.get(progress.company.toString()) || "Company",
      completed: progress.checklist.filter((item) => item.completed).length,
      total: progress.checklist.length,
      updatedAt: progress.updatedAt,
    }));

    // 8. Daily Goal checklist computation
    const dailyGoals = {
      solveProblem: (activityByDate[todayStr]?.submissions || 0) > 0,
      mockInterview: (activityByDate[todayStr]?.interviews || 0) > 0,
      applyJob: (activityByDate[todayStr]?.applications || 0) > 0,
    };

    res.json({
      success: true,
      data: {
        user: {
          id: user?._id,
          name: user?.name,
          email: user?.email,
          streak: currentStreak,
        },
        metrics: {
          totalSolved,
          difficultyBreakdown,
          jobsApplied: applicationsCount,
          mockInterviewsTaken: totalInterviews,
          avgInterviewScore,
        },
        activityHeatmap,
        dailyGoals,
        recentSubmissions,
        recentApplications,
        recentInterviews,
        recommendedJobs,
        isProfileComplete,
        missingProfileFields,
        savedExperiences,
        companyPreparation,
      },
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
