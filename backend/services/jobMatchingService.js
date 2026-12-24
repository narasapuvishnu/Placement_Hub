// Centralized, deterministic, profile-based job matching service

const SKILL_SYNONYMS = {
  "react.js": "react",
  "reactjs": "react",
  "node.js": "node",
  "nodejs": "node",
  "express.js": "express",
  "expressjs": "express",
  "next.js": "nextjs",
  "vue.js": "vue",
  "vuejs": "vue",
  "tailwind css": "tailwind",
  "tailwindcss": "tailwind",
  "c++": "cpp",
  "c#": "csharp",
  "golang": "go",
  "postgres": "postgresql",
  "mongo": "mongodb",
  "rest api": "rest",
  "restful api": "rest",
  "data structures": "dsa",
  "algorithms": "dsa",
};

const LOCATION_SYNONYMS = {
  "bengaluru": "bangalore",
  "gurugram": "gurgaon",
  "new delhi": "delhi",
  "delhi ncr": "delhi",
};

const ROLE_SYNONYMS = {
  "sde": ["software development engineer", "software engineer", "software developer"],
  "software development engineer": ["sde", "software engineer", "software developer"],
  "software engineer": ["sde", "software development engineer", "software developer"],
  "full stack developer": ["fullstack", "full stack", "mern", "mean", "software engineer"],
  "fullstack developer": ["full stack", "mern", "software engineer"],
  "frontend developer": ["front end", "frontend", "react developer", "ui developer"],
  "backend developer": ["back end", "backend", "node developer", "java developer", "api developer"],
};

const normalizeSkill = (skill) => {
  const s = String(skill || "").toLowerCase().trim();
  return SKILL_SYNONYMS[s] || s;
};

const normalizeLocation = (loc) => {
  const l = String(loc || "").toLowerCase().trim();
  return LOCATION_SYNONYMS[l] || l;
};

const skillsMatch = (jobSkill, candidateSkill) => {
  const j = normalizeSkill(jobSkill);
  const c = normalizeSkill(candidateSkill);
  if (!j || !c) return false;
  if (j === c) return true;
  // Prevent "java" from matching "javascript"
  if ((j === "java" && c === "javascript") || (j === "javascript" && c === "java")) return false;
  if ((j === "c" && (c === "cpp" || c === "csharp" || c === "css")) || (c === "c" && (j === "cpp" || j === "csharp" || j === "css"))) return false;
  return false;
};

const parseMinExperienceYears = (expStr) => {
  const str = String(expStr || "").toLowerCase();
  if (!str || /fresher|0\s*-|0\s*yr|intern/i.test(str)) return 0;
  const match = str.match(/(\d+)\s*(?:\+|-\s*\d+)?\s*(?:yr|year)/i);
  return match ? Number(match[1]) : 0;
};

const getCandidateMaxExpYears = (expLevel) => {
  const str = String(expLevel || "Fresher").toLowerCase();
  if (str.includes("3+")) return 5;
  if (str.includes("1-3")) return 3;
  if (str.includes("0-1")) return 1;
  return 0; // Fresher
};

const checkRecommendationReadiness = (profile) => {
  const missingFields = [];
  if (!profile || !profile.resumeText || !profile.resumeText.trim()) {
    missingFields.push("Resume");
  }
  if (!profile || !profile.college || !profile.college.trim()) {
    missingFields.push("College / University");
  }
  if (!profile || !Array.isArray(profile.skills) || profile.skills.length === 0) {
    missingFields.push("Technical Skills");
  }
  if (!profile || !Array.isArray(profile.preferredRoles) || profile.preferredRoles.length === 0) {
    missingFields.push("Target Roles");
  }
  return {
    ready: missingFields.length === 0,
    missingFields,
    actionUrl: "/resume",
  };
};

const matchJobsToProfile = (openJobs, profile) => {
  const candidateSkills = (profile.skills || []).map((s) => s.trim()).filter(Boolean);
  const candidateRoles = (profile.preferredRoles || []).map((r) => r.toLowerCase().trim()).filter(Boolean);
  const candidateLocations = (profile.preferredLocations || []).map(normalizeLocation).filter(Boolean);
  const candidateGradYear = profile.graduationYear ? String(profile.graduationYear) : null;
  const candidateDegree = (profile.degree || "").toLowerCase().trim();
  const candidateMaxExp = getCandidateMaxExpYears(profile.experienceLevel);
  const now = new Date();

  const isTechCandidate =
    candidateSkills.some((s) =>
      /javascript|react|node|python|java|c\+\+|sql|express|html|css|developer|engineer|dsa|algorithms|web|frontend|backend/i.test(s)
    ) ||
    candidateRoles.some((r) => /engineer|developer|sde|full stack|backend|frontend|data|devops/i.test(r)) ||
    /b\.?tech|b\.?e|mca|bca|cs|computer|it/i.test(candidateDegree);

  const results = [];

  for (const job of openJobs) {
    // Mandatory exclusion 1: Expired deadline
    if (job.deadline && new Date(job.deadline) < now) continue;

    const titleLower = (job.title || "").toLowerCase();
    const descLower = (job.description || "").toLowerCase();

    // Mandatory exclusion 2: Non-tech or foreign-language-specific job for tech candidate
    const isNonEnglishOrForeignRole =
      /\b(german-speaking|french-speaking|spanish-speaking|dutch-speaking|italian-speaking|produktspezialist|sachbearbeiter|kundenberater|vertrieb|deutsch)\b/i.test(titleLower);
    if (isNonEnglishOrForeignRole) continue;

    const isNonTechJob =
      /\b(writer|copywriter|content|finance manager|accountant|accounting|investor relations|marketing manager|human resources|hr executive|sales executive|telecaller|customer support|customer service|specialist:in)\b/i.test(titleLower) &&
      !/\b(software|developer|sde|full stack|frontend|backend|devops|data engineer|qa|cloud)\b/i.test(titleLower);
    if (isTechCandidate && isNonTechJob) continue;

    // Mandatory exclusion 3: Required minimum experience exceeds candidate experience
    const jobMinExp = parseMinExperienceYears(job.experience);
    if (jobMinExp > candidateMaxExp + 1) continue;

    // Mandatory exclusion 4: Graduation batch explicitly ineligible
    let batchStatus = "Eligibility needs verification";
    let batchScore = 5;
    if (candidateGradYear && Array.isArray(job.batchEligible) && job.batchEligible.length > 0) {
      const anyBatch = job.batchEligible.some((b) => /any/i.test(b));
      const exactBatch = job.batchEligible.includes(candidateGradYear);
      if (!anyBatch && !exactBatch) {
        continue; // Explicitly ineligible batch
      }
      batchScore = 10;
      batchStatus = exactBatch ? `Eligible (${candidateGradYear} batch)` : "Open to all batches";
    }

    // Mandatory exclusion 5: Degree explicitly incompatible
    let degreeScore = 5;
    if (candidateDegree && Array.isArray(job.degreeEligible) && job.degreeEligible.length > 0) {
      const anyDeg = job.degreeEligible.some((d) => /any/i.test(d));
      const degMatch = job.degreeEligible.some((d) => candidateDegree.includes(d.toLowerCase()));
      if (!anyDeg && !degMatch) {
        continue;
      }
      degreeScore = 10;
    }

    // 1. Technical Skills (40%)
    const jobSkills = (job.skills || []).map((s) => s.trim()).filter(Boolean);
    const matchedSkills = [];
    const missingSkills = [];

    if (jobSkills.length > 0) {
      for (const js of jobSkills) {
        if (candidateSkills.some((cs) => skillsMatch(js, cs))) {
          matchedSkills.push(js);
        } else {
          missingSkills.push(js);
        }
      }
    } else {
      // Check description with word boundaries
      for (const cs of candidateSkills) {
        const escaped = cs.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(`(?:^|[\\s,.;:()\\[\\]/])${escaped}(?:$|[\\s,.;:()\\[\\]/])`, "i");
        if (rx.test(descLower)) matchedSkills.push(cs);
      }
    }

    const skillScore =
      jobSkills.length > 0
        ? Math.round((matchedSkills.length / jobSkills.length) * 40)
        : Math.min(30, matchedSkills.length * 8);

    // 2. Preferred Job Role (25%)
    let roleScore = 0;
    let roleMatched = false;
    for (const cr of candidateRoles) {
      const synonyms = ROLE_SYNONYMS[cr] || [];
      const allTerms = [cr, ...synonyms];
      if (allTerms.some((term) => titleLower.includes(term))) {
        roleMatched = true;
        break;
      }
    }
    if (roleMatched) {
      roleScore = 25;
    } else if (isTechCandidate && /\b(software|developer|engineer|sde|intern)\b/i.test(titleLower)) {
      roleScore = 12;
    }

    // 3. Experience (10%)
    const expScore = jobMinExp <= candidateMaxExp ? 10 : 4;

    // 4. Location & Work Mode (5%)
    let locScore = 0;
    const jobLocNorm = normalizeLocation(job.location);
    if (
      candidateLocations.length === 0 ||
      job.workMode === "Remote" ||
      candidateLocations.some((cl) => jobLocNorm.includes(cl) || cl === "remote")
    ) {
      locScore = 5;
    }

    const totalScore = Math.min(100, skillScore + roleScore + degreeScore + batchScore + expScore + locScore);

    // Require at least 1 technical skill match AND >= 55% relevance score
    if (matchedSkills.length === 0 || totalScore < 55) continue;

    const matchTier =
      totalScore >= 85
        ? "Excellent Match"
        : totalScore >= 70
        ? "Strong Match"
        : "Potential Match";

    const reasons = [];
    if (matchedSkills.length > 0) {
      reasons.push(`${matchedSkills.length} skill${matchedSkills.length > 1 ? "s" : ""} matched (${matchedSkills.slice(0, 3).join(", ")})`);
    }
    if (roleMatched) reasons.push("Matches target role");
    if (batchStatus.startsWith("Eligible")) reasons.push(batchStatus);

    results.push({
      ...job.toObject(),
      matchScore: totalScore,
      matchTier,
      matchedSkills,
      missingSkills: missingSkills.slice(0, 5),
      eligibilityStatus: batchStatus === "Eligibility needs verification" ? "Check with employer" : batchStatus,
      scoreBreakdown: {
        skills: skillScore,
        role: roleScore,
        degree: degreeScore,
        batch: batchScore,
        experience: expScore,
        location: locScore,
      },
      evidenceSnippets: [
        ...matchedSkills.slice(0, 3).map((s) => ({ requirement: s, status: "Shown in résumé" })),
        ...missingSkills.slice(0, 2).map((s) => ({ requirement: s, status: "Not shown in this résumé" })),
      ],
      suggestedPracticeTopic: missingSkills[0] || matchedSkills[0] || "DSA",
      recommendationReason: reasons.join(" • "),
    });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);
  return results;
};

module.exports = {
  checkRecommendationReadiness,
  matchJobsToProfile,
  normalizeSkill,
  normalizeLocation,
  skillsMatch,
};
