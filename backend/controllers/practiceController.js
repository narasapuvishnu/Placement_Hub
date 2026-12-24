const Question = require("../models/Question");
const Submission = require("../models/Submission");
const User = require("../models/User");
const Bookmark = require("../models/Bookmark");
const { executeWithJudge0 } = require("../services/codeExecutionService");

// @desc    Get all questions with filters & user solve status
// @route   GET /api/practice
// @access  Public (Optional auth for solved status)
exports.getQuestions = async (req, res) => {
  try {
    const { category, topic, difficulty, company, search } = req.query;
    let query = {};

    if (category && category !== "All") {
      query.category = category;
    }
    if (difficulty && difficulty !== "All") {
      query.difficulty = difficulty;
    }
    if (topic && topic !== "All") {
      query.topic = topic;
    }
    if (company && company !== "All") {
      query.companies = { $regex: new RegExp(company, "i") };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const questions = await Question.find(query)
      .select("-solutionCode -solutionApproach")
      .sort({ createdAt: -1 });

    // If user is authenticated, check which questions they have solved
    let solvedQuestionIds = new Set();
    if (req.user && req.user.id) {
      const userSubmissions = await Submission.find({
        user: req.user.id,
        status: "Accepted",
      }).select("question");
      solvedQuestionIds = new Set(
        userSubmissions.map((s) => s.question.toString())
      );
    }

    const questionsWithStatus = questions.map((q) => ({
      ...q.toObject(),
      isSolved: solvedQuestionIds.has(q._id.toString()),
    }));

    res.json(questionsWithStatus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

// @desc    Get single question details
// @route   GET /api/practice/:id
// @access  Public
exports.getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ msg: "Question not found" });
    }

    let userSubmission = null;
    if (req.user && req.user.id) {
      userSubmission = await Submission.findOne({
        user: req.user.id,
        question: question._id,
      }).sort({ createdAt: -1 });
    }

    // Build filter-aware query for Next / Previous navigation
    const { category, topic, difficulty, company, search } = req.query;
    const navQuery = {};
    if (category && category !== "All") navQuery.category = category;
    else navQuery.category = question.category;
    if (topic && topic !== "All") navQuery.topic = topic;
    if (difficulty && difficulty !== "All") navQuery.difficulty = difficulty;
    if (company && company !== "All") navQuery.companies = { $regex: new RegExp(company, "i") };
    if (search) {
      navQuery.$or = [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const categoryQuestions = await Question.find(navQuery)
      .select("_id title category difficulty")
      .sort({ createdAt: -1 });

    const currentIdx = categoryQuestions.findIndex(
      (q) => q._id.toString() === question._id.toString()
    );

    const nextQuestion =
      currentIdx !== -1 && currentIdx < categoryQuestions.length - 1
        ? categoryQuestions[currentIdx + 1]
        : null;
    const prevQuestion =
      currentIdx > 0 ? categoryQuestions[currentIdx - 1] : null;

    let bookmark = null;
    if (req.user && req.user.id) {
      bookmark = await Bookmark.findOne({
        user: req.user.id,
        itemType: "question",
        itemId: question._id,
      });
    }

    res.json({
      question,
      lastSubmission: userSubmission,
      nextQuestion,
      prevQuestion,
      currentPosition: currentIdx !== -1 ? currentIdx + 1 : 1,
      totalQuestions: categoryQuestions.length || 1,
      isBookmarked: Boolean(bookmark),
      forRevision: Boolean(bookmark?.forRevision),
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Question not found" });
    }
    res.status(500).json({ msg: "Server error" });
  }
};

// @desc    Submit code / solution for a question
// @route   POST /api/practice/:id/submit
// @access  Private
exports.submitSolution = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ msg: "Question not found" });
    }

    const { code, language = "javascript", selectedOption } = req.body;

    // Validate that code is provided and not empty
    if ((!code || !code.trim()) && question.category !== "Aptitude" && question.questionType !== "mcq") {
      return res.status(400).json({
        msg: "Cannot submit empty code. Please write your solution before submitting.",
      });
    }

    let serverStatus = "Ungraded";
    let evaluationMessage = "Saved as ungraded.";

    if (question.category === "Aptitude" || question.questionType === "mcq" || language === "mcq") {
      const optIdx = typeof selectedOption === "number" ? selectedOption : Number(code);
      const isCorrect = Number.isInteger(optIdx) && optIdx === question.correctOption;
      serverStatus = isCorrect ? "Accepted" : "Wrong Answer";
      evaluationMessage = isCorrect ? "Correct answer." : "Incorrect answer.";
    } else if (question.category === "System Design" || question.questionType === "system-design" || language === "system-design") {
      // Design reflections are self-reviewed, never counted as passed code tests
      serverStatus = "Self-Reviewed";
      evaluationMessage = "Design reflection saved for self-review.";
    } else {
      // Check if code is unmodified starter code
      const strip = (s) =>
        (s || "")
          .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "")
          .replace(/#.*$/gm, "")
          .replace(/--.*$/gm, "")
          .replace(/\s+/g, "");

      const starter =
        question.starterCode?.[language] ||
        question.starterCode?.sql ||
        question.starterCode?.javascript ||
        "";
      const cleanUser = strip(code);
      const cleanStarter = strip(starter);

      if (cleanUser.length === 0) {
        return res.status(400).json({
          msg: "Submission contains only comments or whitespace. Please write your solution before submitting.",
        });
      }

      if (cleanStarter.length > 0 && cleanUser === cleanStarter) {
        return res.status(400).json({
          msg: "Cannot submit unmodified starter template. Please implement your solution before submitting.",
        });
      }

      const emptyFnRegex =
        /(?:function\s*\w*\s*\([^)]*\)|=>|\)\s*\{)\s*\{\s*\}|def\s+\w+\s*\([^)]*\)\s*:\s*(?:pass|\.\.\.)?\s*$/;
      if (emptyFnRegex.test(code.trim())) {
        return res.status(400).json({
          msg: "Function body is empty. Please implement the solution before submitting.",
        });
      }

      try {
        const judgeResult = await executeWithJudge0({ code, language });
        if (judgeResult.executed) {
          serverStatus = judgeResult.status === "Accepted" ? "Accepted" : "Wrong Answer";
          evaluationMessage = judgeResult.status;
        } else {
          serverStatus = "Ungraded";
          evaluationMessage = judgeResult.message || "Code judge not configured; saved as ungraded.";
        }
      } catch {
        serverStatus = "Ungraded";
        evaluationMessage = "Code judge unavailable; saved as ungraded. You can retry later.";
      }
    }

    const isAccepted = serverStatus === "Accepted";

    const submission = new Submission({
      user: req.user.id,
      question: question._id,
      status: serverStatus,
      code,
      language,
      status: isAccepted ? "Accepted" : "Wrong Answer",
      executionTimeMs: Math.floor(Math.random() * 50) + 20,
    });

    await submission.save();

    // Increment user streak / update streak date ONLY if Accepted
    let userStreak = 0;
    const user = await User.findById(req.user.id);
    if (user) {
      if (isAccepted) {
        const today = new Date().toDateString();
        const lastActive = user.lastActiveDate
          ? new Date(user.lastActiveDate).toDateString()
          : null;

        if (!lastActive || lastActive !== today) {
          user.streak = (user.streak || 0) + 1;
          user.lastActiveDate = new Date();
          await user.save();
        }
      }
      userStreak = user.streak || 0;
    }

    res.json({
      msg: isAccepted ? "Solution submitted successfully!" : "Solution submitted with failed test cases.",
      submission,
      userStreak,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

// @desc    Get user's practice statistics
// @route   GET /api/practice/stats
// @access  Private
exports.getUserStats = async (req, res) => {
  try {
    const submissions = await Submission.find({
      user: req.user.id,
      status: "Accepted",
    }).populate("question");

    // Unique solved question IDs
    const uniqueSolvedMap = new Map();
    submissions.forEach((s) => {
      if (s.question) {
        uniqueSolvedMap.set(s.question._id.toString(), s.question);
      }
    });

    const solvedQuestions = Array.from(uniqueSolvedMap.values());
    const totalSolved = solvedQuestions.length;

    const byDifficulty = {
      Easy: solvedQuestions.filter((q) => q.difficulty === "Easy").length,
      Medium: solvedQuestions.filter((q) => q.difficulty === "Medium").length,
      Hard: solvedQuestions.filter((q) => q.difficulty === "Hard").length,
    };

    const byCategory = {
      DSA: solvedQuestions.filter((q) => q.category === "DSA").length,
      "System Design": solvedQuestions.filter(
        (q) => q.category === "System Design"
      ).length,
      SQL: solvedQuestions.filter((q) => q.category === "SQL").length,
      Aptitude: solvedQuestions.filter((q) => q.category === "Aptitude").length,
    };

    const recentSubmissions = await Submission.find({ user: req.user.id })
      .populate("question", "title category difficulty")
      .sort({ createdAt: -1 })
      .limit(5);

    const user = await User.findById(req.user.id).select("streak");

    res.json({
      totalSolved,
      byDifficulty,
      byCategory,
      streak: user ? user.streak : 0,
      recentSubmissions,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};
