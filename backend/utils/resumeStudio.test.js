const test = require("node:test");
const assert = require("node:assert/strict");
const ResumeVersion = require("../models/ResumeVersion");
const { analyzeResumeWithAI } = require("../services/atsenseService");

test("ResumeVersion schema validates owner-scoped named versions", () => {
  const doc = new ResumeVersion({
    user: "507f1f77bcf86cd799439011",
    name: "Java Backend Intern - v1",
    targetRole: "Java Backend Intern",
    targetCompany: "Acme",
    content: "Built a Java REST API using MySQL to store orders.",
    isMaster: false,
  });
  const err = doc.validateSync();
  assert.equal(err, undefined);
  assert.equal(doc.name, "Java Backend Intern - v1");
});

test("Deterministic ATS analysis never invents missing frameworks when AI key is absent", async () => {
  const origKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    const result = await analyzeResumeWithAI(
      "Built a Java REST API using MySQL to store orders.",
      "Looking for Java, MySQL, and Kubernetes experience."
    );
    assert.ok(result.matchedKeywords.includes("Java"));
    assert.ok(result.matchedKeywords.includes("MySQL"));
    assert.equal(result.matchedKeywords.includes("Kubernetes"), false);
  } finally {
    if (origKey) process.env.GROQ_API_KEY = origKey;
  }
});
