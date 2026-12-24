const test = require("node:test");
const assert = require("node:assert/strict");
const {
  SQL_LEFT_JOIN_LESSON,
  buildDeterministicTasks,
} = require("../routes/prepPlanRoutes");

test("Deterministic plan for Java Backend Intern highlights SQL LEFT JOIN and deduplicates tasks", () => {
  const tasks = buildDeterministicTasks({
    jobText: "Looking for Java Backend Intern. Must write Java REST APIs and a SQL report including every customer, even those without orders.",
    resumeText: "Built a Java REST API using MySQL to store orders.",
    minutesPerDay: 30,
  });

  assert.ok(tasks.length >= 1);
  assert.equal(tasks[0].taskId, SQL_LEFT_JOIN_LESSON.taskId);
  const ids = tasks.map((t) => t.taskId);
  assert.equal(new Set(ids).size, ids.length, "Task IDs must be deduplicated");
});

test("SQL LEFT JOIN lesson has correct option index 2 (COUNT(o.id))", () => {
  assert.equal(SQL_LEFT_JOIN_LESSON.correctOptionIndex, 2);
  assert.ok(SQL_LEFT_JOIN_LESSON.options[2].includes("LEFT JOIN"));
  assert.ok(SQL_LEFT_JOIN_LESSON.options[2].includes("COUNT(o.id)"));
});
