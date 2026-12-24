const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateAnswerWithRubric, getChatbotOfflineFallback } = require("./interviewRubric");

test("Rubric cites actual learner phrase and flags Insufficient evidence when empty", () => {
  const emptyResult = evaluateAnswerWithRubric("too short");
  assert.equal(emptyResult.insufficientEvidence, true);
  assert.equal(emptyResult.criteria.correctness.evidencePhrase, "Insufficient evidence");

  const validResult = evaluateAnswerWithRubric(
    "Use a LEFT JOIN because we must keep customers with zero paid orders and filter cancelled in ON."
  );
  assert.equal(validResult.insufficientEvidence, false);
  assert.ok(validResult.criteria.reasoning.evidencePhrase.includes("Use a LEFT JOIN"));
  assert.equal(validResult.criteria.edgeCases.score, 80);
});

test("Offline fallback answers Infosys Specialist Programmer query without AI key", () => {
  const res = getChatbotOfflineFallback("How should I prepare for Infosys Specialist Programmer?");
  assert.equal(res.isFallback, true);
  assert.ok(res.reply.includes("Dynamic Programming"));
  assert.ok(res.label.includes("Study Suggestion"));
});
