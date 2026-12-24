const test = require("node:test");
const assert = require("node:assert/strict");

const Question = require("../models/Question");
const Submission = require("../models/Submission");
const User = require("../models/User");
const practiceController = require("../controllers/practiceController");

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test("Server-side grading ignores client Accepted status when judge is unconfigured", async () => {
  const origFindById = Question.findById;
  const origUserFindById = User.findById;
  const origSave = Submission.prototype.save;
  delete process.env.JUDGE0_API_URL;

  const fakeUserId = "507f1f77bcf86cd799439011";
  User.findById = async () => ({ _id: fakeUserId, streak: 0, save: async () => {} });

  let savedSubmission = null;
  Submission.prototype.save = async function () {
    savedSubmission = this;
    return this;
  };

  try {
    // 1. Coding question with client sending status: "Accepted"
    Question.findById = async () => ({
      _id: "507f1f77bcf86cd799439012",
      category: "DSA",
      questionType: "coding",
      starterCode: { javascript: "function solve() {}" },
    });

    const dsaRes = createMockRes();
    await practiceController.submitSolution(
      {
        params: { id: "507f1f77bcf86cd799439012" },
        user: { id: fakeUserId },
        body: { code: "function solve(x) { return x + 1; }", language: "javascript", status: "Accepted" },
      },
      dsaRes
    );
    assert.equal(savedSubmission.status, "Ungraded");

    // 2. System Design reflection is saved as Self-Reviewed, never Accepted
    Question.findById = async () => ({
      _id: "507f1f77bcf86cd799439013",
      category: "System Design",
      questionType: "system-design",
    });

    const sdRes = createMockRes();
    await practiceController.submitSolution(
      {
        params: { id: "507f1f77bcf86cd799439013" },
        user: { id: fakeUserId },
        body: { code: "Use consistent hashing and Redis.", language: "system-design", status: "Accepted" },
      },
      sdRes
    );
    assert.equal(savedSubmission.status, "Self-Reviewed");

    // 3. MCQ is graded against server correctOption regardless of client status
    Question.findById = async () => ({
      _id: "507f1f77bcf86cd799439014",
      category: "Aptitude",
      questionType: "mcq",
      correctOption: 2,
    });

    const mcqWrongRes = createMockRes();
    await practiceController.submitSolution(
      {
        params: { id: "507f1f77bcf86cd799439014" },
        user: { id: fakeUserId },
        body: { code: "0", selectedOption: 0, language: "mcq", status: "Accepted" },
      },
      mcqWrongRes
    );
    assert.equal(savedSubmission.status, "Wrong Answer");
  } finally {
    Question.findById = origFindById;
    User.findById = origUserFindById;
    Submission.prototype.save = origSave;
  }
});
