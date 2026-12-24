const test = require("node:test");
const assert = require("node:assert/strict");
const {
  checkRecommendationReadiness,
  matchJobsToProfile,
  skillsMatch,
  normalizeLocation,
} = require("../services/jobMatchingService");

const wrapJob = (obj) => ({
  ...obj,
  toObject() {
    return { ...obj };
  },
});

test("Skill and location normalization: Java != JavaScript, React == React.js, Bangalore == Bengaluru", () => {
  assert.equal(skillsMatch("Java", "JavaScript"), false);
  assert.equal(skillsMatch("React", "React.js"), true);
  assert.equal(normalizeLocation("Bengaluru"), normalizeLocation("Bangalore"));
});

test("2027 B.Tech Java & MySQL student matching excludes ineligible and unrelated roles", () => {
  const profile = {
    resumeText: "B.Tech CSE 2027 student skilled in Java and MySQL.",
    college: "Test Engineering College",
    degree: "B.Tech CSE",
    graduationYear: 2027,
    experienceLevel: "Fresher",
    skills: ["Java", "MySQL"],
    preferredRoles: ["Software Engineer", "Java Developer"],
    preferredLocations: ["Bengaluru"],
  };

  const readiness = checkRecommendationReadiness(profile);
  assert.equal(readiness.ready, true);

  const jobs = [
    wrapJob({
      _id: "j_java_intern",
      title: "Java Developer Intern",
      company: "Acme Tech",
      location: "Bangalore",
      skills: ["Java", "MySQL"],
      experience: "0-1 years",
      batchEligible: ["2027"],
      degreeEligible: ["B.Tech"],
      status: "Open",
    }),
    wrapJob({
      _id: "j_js_only",
      title: "Frontend JavaScript Developer",
      company: "JS Corp",
      location: "Bangalore",
      skills: ["JavaScript", "React"],
      experience: "0-1 years",
      batchEligible: ["2027"],
      degreeEligible: ["B.Tech"],
      status: "Open",
    }),
    wrapJob({
      _id: "j_2026_only",
      title: "Java Software Engineer",
      company: "OldBatch Ltd",
      location: "Bangalore",
      skills: ["Java", "MySQL"],
      experience: "0-1 years",
      batchEligible: ["2026"],
      degreeEligible: ["B.Tech"],
      status: "Open",
    }),
    wrapJob({
      _id: "j_senior_3plus",
      title: "Senior Java Engineer",
      company: "Senior Corp",
      location: "Bangalore",
      skills: ["Java", "MySQL"],
      experience: "3+ years",
      batchEligible: ["Any Batch"],
      degreeEligible: ["B.Tech"],
      status: "Open",
    }),
    wrapJob({
      _id: "j_unknown_batch",
      title: "Backend Java Trainee",
      company: "UnknownBatch Inc",
      location: "Remote",
      skills: ["Java"],
      experience: "Fresher",
      batchEligible: [],
      degreeEligible: [],
      status: "Open",
    }),
  ];

  const matched = matchJobsToProfile(jobs, profile);
  const ids = matched.map((m) => m._id);

  assert.ok(ids.includes("j_java_intern"), "Compatible Java internship should be included");
  assert.ok(ids.includes("j_unknown_batch"), "Unknown batch role should be included");
  assert.equal(ids.includes("j_js_only"), false, "JavaScript-only role must be excluded");
  assert.equal(ids.includes("j_2026_only"), false, "2026-only role must be excluded for 2027 student");
  assert.equal(ids.includes("j_senior_3plus"), false, "3+ years role must be excluded for fresher");

  const unknownBatchJob = matched.find((m) => m._id === "j_unknown_batch");
  assert.equal(unknownBatchJob.eligibilityStatus, "Check with employer");
  assert.ok(unknownBatchJob.scoreBreakdown);
});
