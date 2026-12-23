const COMPANY_CHECKLIST = [
  { key: "aptitude", label: "Practice timed aptitude and reasoning sets" },
  { key: "coding", label: "Practice coding fundamentals and data structures" },
  { key: "core-cs", label: "Review core computer science and SQL" },
  { key: "projects", label: "Prepare clear explanations of your projects" },
  { key: "behavioral", label: "Prepare behavioral examples from your own experience" },
];

const normalizeCompanyChecklist = (items) => {
  if (!Array.isArray(items)) return null;

  const submitted = new Map();
  for (const item of items) {
    if (
      !item ||
      !COMPANY_CHECKLIST.some((entry) => entry.key === item.key) ||
      typeof item.completed !== "boolean" ||
      submitted.has(item.key)
    ) {
      return null;
    }
    submitted.set(item.key, item.completed);
  }

  return COMPANY_CHECKLIST.map((item) => {
    const completed = submitted.get(item.key) || false;
    return {
      key: item.key,
      completed,
      completedAt: completed ? new Date() : null,
    };
  });
};

module.exports = { COMPANY_CHECKLIST, normalizeCompanyChecklist };