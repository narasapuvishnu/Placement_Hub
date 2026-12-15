const Profile = require("../models/Profile");
const User = require("../models/User");
const { PDFParse } = require("pdf-parse");
const Groq = require("groq-sdk");
const { analyzeResumeWithAI, generateOptimizedResume } = require("../services/atsenseService");

const comprehensiveKnownSkills = [
  "JavaScript", "TypeScript", "React", "React.js", "Node.js", "Express", "Express.js",
  "Python", "Java", "C", "C++", "C#", ".NET", "Go", "Golang", "Rust", "PHP", "Ruby", "Ruby on Rails",
  "HTML", "HTML5", "CSS", "CSS3", "Bootstrap", "Tailwind CSS", "Sass", "Redux", "Redux Toolkit",
  "Next.js", "Vue.js", "Angular", "Svelte", "jQuery",
  "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Firebase", "SQLite", "Oracle", "Cassandra", "DynamoDB",
  "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Linux", "Git", "GitHub", "GitLab",
  "CI/CD", "Jenkins", "Terraform", "REST API", "GraphQL", "Microservices", "System Design",
  "Data Structures", "Algorithms", "DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks",
  "Spring Boot", "Hibernate", "Django", "FastAPI", "Flask",
  "Pandas", "NumPy", "Scikit-learn", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning", "NLP",
  "Power BI", "Tableau", "Unit Testing", "Jest", "Mocha", "Selenium", "Cypress", "Postman",
  "Agile", "Scrum", "Jira"
];

// Deterministic resume parser: Extracts ONLY information actually present in resume text
const extractProfileFieldsDeterministically = (text) => {
  const normalizedText = text.replace(/\s+/g, " ").trim();
  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // 1. Full Name Extraction (from top 5 header lines, excluding contact keywords & urls)
  let fullName = "";
  for (let i = 0; i < Math.min(6, rawLines.length); i++) {
    const line = rawLines[i];
    if (
      /@|http|www|\.com|\.in|\.org|\b(resume|curriculum|vitae|phone|email|contact|profile|objective|summary|page|github|linkedin)\b/i.test(line)
    ) {
      continue;
    }
    // Clean trailing separators
    const cleanedLine = line.replace(/[|•,;].*$/, "").trim();
    if (/^[A-Z][a-zA-Z'.]+(?:\s+[A-Z][a-zA-Z'.]+){1,3}$/.test(cleanedLine) && cleanedLine.length <= 35) {
      fullName = cleanedLine;
      break;
    }
  }

  // 2. Email Extraction
  const email = normalizedText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";

  // 3. Phone Extraction
  const phoneMatch = normalizedText.match(/(?:\+?91[\s.-]?)?[6-9]\d{9}|\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/);
  const phone = phoneMatch ? phoneMatch[0].trim() : "";

  // 4. Links Extraction
  const links = normalizedText.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com|[a-z0-9-]+\.[a-z]{2,})(?:\/[^\s),]*)?/gi) || [];
  const github = links.find((link) => /github\.com/i.test(link)) || "";
  const linkedin = links.find((link) => /linkedin\.com/i.test(link)) || "";
  const portfolio = links.find((link) => !/github\.com|linkedin\.com/i.test(link)) || "";

  // 5. Technical Skills Extraction (strict word-boundary match against comprehensive library)
  const skills = comprehensiveKnownSkills.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|[\\s,.;:()\\[\\]/])${escaped}(?:$|[\\s,.;:()\\[\\]/])`, "i");
    return regex.test(normalizedText);
  });

  // 6. Graduation Year Extraction
  const gradMatch = normalizedText.match(/\b(?:Graduation|Batch|Passing|Class of|Year of Passing)?\s*:?\s*(20[1-3][0-9])\b/i);
  const graduationYear = gradMatch ? Number(gradMatch[1]) : undefined;

  // 7. Degree & Major Extraction
  let degree = "";
  const degreeMatch = normalizedText.match(
    /\b(B\.?Tech|B\.?E\.?|Bachelor of Technology|Bachelor of Engineering|M\.?Tech|M\.?E\.?|Master of Technology|BCA|MCA|B\.?Sc|M\.?Sc|B\.S\.|M\.S\.)(?:\s+(?:in|of)\s+([A-Za-z\s&]+?)(?=\s+(?:from|at|with|\(|20|\n|,|$)))?/i
  );
  if (degreeMatch) {
    degree = degreeMatch[0].trim();
    if (degree.length > 50) degree = degree.slice(0, 50);
  }

  // 8. College / University Extraction
  let college = "";
  const collegeRegex = /\b([A-Z][A-Za-z&.'-]*(?:\s+[A-Z][A-Za-z&.'-]*){0,7}\s+(?:University|Institute of Technology|Institute of Engineering|Institute of Science|Institute|College of Engineering|Engineering College|College))\b/;
  const cm = normalizedText.match(collegeRegex);
  if (cm) {
    college = cm[1].replace(/^(?:EDUCATION|ACADEMICS|STUDIES)\s+/i, "").trim();
  } else {
    const premierMatch = normalizedText.match(/\b(IIT\s+[A-Za-z]+|NIT\s+[A-Za-z]+|IIIT\s+[A-Za-z]+|BITS\s+[A-Za-z]+)\b/i);
    if (premierMatch) college = premierMatch[1].trim();
  }

  // 9. Target Roles Extraction (strictly roles mentioned in resume text)
  const roleRegex = /\b(?:Software|Frontend|Backend|Full Stack|Fullstack|Data|DevOps|Cloud|Machine Learning|AI|QA|System|Mobile|Android|iOS|Web)\s+(?:Engineer|Developer|Intern|Specialist|Architect)\b/gi;
  const roleMatches = normalizedText.match(roleRegex) || [];
  const preferredRoles = [...new Set(roleMatches.map((r) => r.trim()))].slice(0, 4);

  // 10. Preferred Locations Extraction
  const techLocations = ["Bangalore", "Bengaluru", "Hyderabad", "Pune", "Delhi", "Noida", "Gurgaon", "Gurugram", "Mumbai", "Chennai", "Remote"];
  const preferredLocations = techLocations.filter((loc) => {
    const rx = new RegExp(`\\b${loc}\\b`, "i");
    return rx.test(normalizedText);
  });

  // 11. Work Experience & Internships Extraction
  const expSection = text.match(/(?:EXPERIENCE|WORK EXPERIENCE|INTERNSHIPS|EMPLOYMENT HISTORY)[\s\S]*?(?=(?:EDUCATION|PROJECTS|SKILLS|CERTIFICATIONS|ACHIEVEMENTS|$))/i);
  const experience = [];
  if (expSection) {
    const expLines = expSection[0].split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 5 && !/^(?:EXPERIENCE|WORK EXPERIENCE|INTERNSHIPS)/i.test(l));
    for (const el of expLines.slice(0, 5)) {
      if (/developer|engineer|intern|trainee|analyst|associate|consultant/i.test(el)) {
        experience.push({
          title: el.slice(0, 60),
          company: "Company",
          description: el.slice(0, 200),
        });
      }
    }
  }

  // 12. Projects Extraction
  const projSection = text.match(/(?:PROJECTS|ACADEMIC PROJECTS|PERSONAL PROJECTS)[\s\S]*?(?=(?:EDUCATION|EXPERIENCE|SKILLS|CERTIFICATIONS|ACHIEVEMENTS|$))/i);
  const projects = [];
  if (projSection) {
    const pLines = projSection[0].split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 5 && !/^(?:PROJECTS|ACADEMIC PROJECTS|PERSONAL PROJECTS)/i.test(l));
    for (const pl of pLines.slice(0, 4)) {
      if (pl.length >= 8 && pl.length <= 80 && !/github\.com|http/i.test(pl)) {
        projects.push({
          title: pl,
          description: pl,
        });
      }
    }
  }

  // 13. Certifications Extraction
  const certSection = text.match(/(?:CERTIFICATIONS|CERTIFICATES|LICENSES & CERTIFICATIONS|COURSES)[\s\S]*?(?=(?:EDUCATION|EXPERIENCE|SKILLS|PROJECTS|ACHIEVEMENTS|$))/i);
  const certifications = [];
  if (certSection) {
    const cLines = certSection[0].split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 5 && !/^(?:CERTIFICATIONS|CERTIFICATES|LICENSES)/i.test(l));
    for (const cl of cLines.slice(0, 4)) {
      if (cl.length >= 5 && cl.length <= 100) {
        certifications.push(cl);
      }
    }
  }

  return {
    fullName,
    email,
    phone,
    college,
    degree,
    graduationYear,
    skills: [...new Set(skills)],
    preferredRoles,
    preferredLocations,
    experience,
    projects,
    certifications,
    github,
    linkedin,
    portfolio,
  };
};

// AI-assisted structured extraction with Groq, strictly verified against resume text
const extractWithAI = async (text) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  try {
    const groq = new Groq({ apiKey });
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
    const prompt = `You are a strict, precise technical resume parser.
Extract candidate information ONLY if it is explicitly stated in the resume text below.
CRITICAL RULES:
1. Do NOT hallucinate, assume, invent, or extrapolate any details.
2. If a field is not explicitly present in the text, return null or an empty array [].
3. For skills, ONLY return skills that appear in the resume text.
4. Return a STRICT JSON object with no markdown formatting and no extra commentary.

Schema:
{
  "fullName": "<string or null>",
  "email": "<string or null>",
  "phone": "<string or null>",
  "college": "<string or null>",
  "degree": "<string or null>",
  "graduationYear": <number or null>,
  "skills": [<array of exact skill strings present in resume>],
  "preferredRoles": [<array of target roles or titles explicitly mentioned in resume>],
  "preferredLocations": [<array of locations explicitly mentioned in resume>],
  "certifications": [<array of certification names explicitly mentioned in resume>],
  "github": "<string or null>",
  "linkedin": "<string or null>",
  "portfolio": "<string or null>"
}

RESUME TEXT:
${text.slice(0, 5000)}`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model,
      temperature: 0.1,
      max_tokens: 1500,
    });

    const content = completion.choices[0]?.message?.content || "";
    const cleanJson = content.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleanJson);

    // Validate every extracted skill and role against actual resume text to eliminate hallucinations
    const lowerText = text.toLowerCase();
    const verifiedSkills = (parsed.skills || []).filter(
      (s) => typeof s === "string" && s.trim().length > 1 && lowerText.includes(s.toLowerCase().trim())
    );
    const verifiedRoles = (parsed.preferredRoles || []).filter(
      (r) => typeof r === "string" && r.trim().length > 2 && lowerText.includes(r.toLowerCase().trim())
    );

    return {
      fullName: parsed.fullName || "",
      email: parsed.email || "",
      phone: parsed.phone || "",
      college: parsed.college || "",
      degree: parsed.degree || "",
      graduationYear: parsed.graduationYear ? Number(parsed.graduationYear) : undefined,
      skills: verifiedSkills,
      preferredRoles: verifiedRoles,
      preferredLocations: parsed.preferredLocations || [],
      certifications: parsed.certifications || [],
      github: parsed.github || "",
      linkedin: parsed.linkedin || "",
      portfolio: parsed.portfolio || "",
    };
  } catch (err) {
    console.warn("AI resume extraction skipped/failed, using deterministic extractor:", err.message);
    return null;
  }
};

// Main profile extraction function combining deterministic and AI analysis
const extractProfileFields = async (text) => {
  const deterministic = extractProfileFieldsDeterministically(text);
  const ai = await extractWithAI(text);

  // Merge: Prioritize verified non-empty fields without fabricating anything
  const merged = {
    fullName: ai?.fullName || deterministic.fullName || "",
    email: deterministic.email || ai?.email || "",
    phone: deterministic.phone || ai?.phone || "",
    college: deterministic.college || ai?.college || "",
    degree: deterministic.degree || ai?.degree || "",
    graduationYear: deterministic.graduationYear || ai?.graduationYear || undefined,
    skills: [...new Set([...(deterministic.skills || []), ...(ai?.skills || [])])],
    preferredRoles: [...new Set([...(deterministic.preferredRoles || []), ...(ai?.preferredRoles || [])])],
    preferredLocations: [...new Set([...(deterministic.preferredLocations || []), ...(ai?.preferredLocations || [])])],
    experience: deterministic.experience || [],
    projects: deterministic.projects || [],
    certifications: [...new Set([...(deterministic.certifications || []), ...(ai?.certifications || [])])],
    github: deterministic.github || ai?.github || "",
    linkedin: deterministic.linkedin || ai?.linkedin || "",
    portfolio: deterministic.portfolio || ai?.portfolio || "",
  };

  // Track extracted vs unextracted fields
  const extractedFields = [];
  const unextractedFields = [];

  if (merged.fullName) extractedFields.push(`Full Name (${merged.fullName})`);
  else unextractedFields.push("Full Name");

  if (merged.email) extractedFields.push(`Email (${merged.email})`);
  else unextractedFields.push("Email");

  if (merged.phone) extractedFields.push(`Phone (${merged.phone})`);
  else unextractedFields.push("Phone");

  if (merged.college) extractedFields.push(`College / University (${merged.college})`);
  else unextractedFields.push("College / University");

  if (merged.degree) extractedFields.push(`Degree & Major (${merged.degree})`);
  else unextractedFields.push("Degree & Major");

  if (merged.graduationYear) extractedFields.push(`Graduation Year (${merged.graduationYear})`);
  else unextractedFields.push("Graduation Year");

  if (merged.skills.length > 0) extractedFields.push(`Technical Skills (${merged.skills.length} found)`);
  else unextractedFields.push("Technical Skills");

  if (merged.preferredRoles.length > 0) extractedFields.push(`Target Roles (${merged.preferredRoles.join(", ")})`);
  else unextractedFields.push("Target Roles");

  if (merged.preferredLocations.length > 0) extractedFields.push(`Preferred Locations (${merged.preferredLocations.join(", ")})`);
  else unextractedFields.push("Preferred Locations");

  if (merged.projects.length > 0) extractedFields.push(`Projects (${merged.projects.length} found)`);
  if (merged.experience.length > 0) extractedFields.push(`Experience (${merged.experience.length} items)`);
  if (merged.certifications.length > 0) extractedFields.push(`Certifications (${merged.certifications.length} found)`);

  if (merged.github || merged.linkedin || merged.portfolio) {
    extractedFields.push("Professional Links");
  } else {
    unextractedFields.push("Professional Links");
  }

  return {
    ...merged,
    extractedFields,
    unextractedFields,
  };
};

const extractFileText = async (file) => {
  if (file.mimetype === "application/pdf") {
    const parser = new PDFParse({ data: file.buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text || "";
  }
  return file.buffer.toString("utf8");
};

const saveResumeText = async (userId, resumeText, fileName = "pasted-resume.txt") => {
  const extractedResult = await extractProfileFields(resumeText);
  const { extractedFields, unextractedFields, ...extractedData } = extractedResult;

  // If candidate name was found in resume, update User model name
  if (extractedData.fullName) {
    try {
      await User.findByIdAndUpdate(userId, { name: extractedData.fullName });
    } catch (e) {
      // ignore non-critical name update error
    }
  }

  const profile = await Profile.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        ...extractedData,
        resumeFileName: fileName,
        resumeText: resumeText.slice(0, 50000),
        resumeUploadedAt: new Date(),
      },
      $unset: { resumeAnalysis: 1 },
      $setOnInsert: { user: userId },
    },
    { new: true, upsert: true, runValidators: true }
  ).populate("user", "name email");

  return { profile, extracted: extractedData, extractedFields, unextractedFields };
};

exports.getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate("user", "name email");
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "fullName",
      "phone",
      "college",
      "degree",
      "graduationYear",
      "skills",
      "preferredRoles",
      "preferredLocations",
      "certifications",
      "experience",
      "projects",
      "github",
      "linkedin",
      "portfolio",
      "resumeUrl",
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (updates.fullName) {
      try {
        await User.findByIdAndUpdate(req.user._id, { name: updates.fullName });
      } catch (e) {}
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    ).populate("user", "name email");

    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Attach a PDF or text resume first." });
    }

    let resumeText = "";
    if (req.file.mimetype === "application/pdf") {
      const parser = new PDFParse({ data: req.file.buffer });
      const result = await parser.getText();
      resumeText = result.text || "";
      await parser.destroy();
    } else {
      resumeText = req.file.buffer.toString("utf8");
    }

    if (!resumeText.trim()) {
      return res.status(400).json({ success: false, message: "We could not extract readable text from that resume." });
    }

    const extractedResult = await extractProfileFields(resumeText);
    const { extractedFields, unextractedFields, ...extractedData } = extractedResult;

    if (extractedData.fullName) {
      try {
        await User.findByIdAndUpdate(req.user._id, { name: extractedData.fullName });
      } catch (e) {}
    }

    const updates = {
      ...extractedData,
      resumeFileName: req.file.originalname,
      resumeText: resumeText.slice(0, 50000),
      resumeUploadedAt: new Date(),
    };

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates, $unset: { resumeAnalysis: 1 }, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    ).populate("user", "name email");

    res.json({
      success: true,
      message: "Resume scanned successfully. Review the extracted fields and complete missing details.",
      data: profile,
      extracted: extractedData,
      extractedFields,
      unextractedFields,
      analysis: null,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.analyzeMyResume = async (req, res) => {
  try {
    const { jobDescription } = req.body;
    if (!jobDescription || jobDescription.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: "Paste a complete job description (at least 30 characters) before calculating the ATS score.",
      });
    }

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile?.resumeText) {
      return res.status(400).json({ success: false, message: "Upload or paste a resume before running an ATS analysis." });
    }

    // Return cached analysis if exact same resume & exact same JD were already analyzed
    if (
      profile.resumeAnalysis &&
      profile.resumeAnalysis.targetJobDescription === jobDescription.trim()
    ) {
      return res.json({ success: true, analysis: profile.resumeAnalysis });
    }

    const atsenseResult = await analyzeResumeWithAI(profile.resumeText, jobDescription.trim());

    const analysis = {
      score: atsenseResult.overallScore,
      matchLevel: atsenseResult.matchLevel,
      breakdown: atsenseResult.breakdown,
      matchedKeywords: atsenseResult.matchedKeywords,
      missingKeywords: atsenseResult.missingKeywords,
      recommendedChanges: atsenseResult.recommendedChanges,
      gapAnalysis: atsenseResult.gapAnalysis,
      targetJobDescription: jobDescription.trim(),
      analyzedAt: atsenseResult.analyzedAt || new Date(),
      jobDescriptionProvided: true,
    };

    await Profile.updateOne({ user: req.user._id }, { $set: { resumeAnalysis: analysis } });

    res.json({ success: true, analysis });
  } catch (error) {
    console.error("Error in analyzeMyResume:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.savePastedResume = async (req, res) => {
  try {
    if (!req.body.resumeText || req.body.resumeText.trim().length < 30) {
      return res.status(400).json({ success: false, message: "Paste at least 30 characters of resume text." });
    }
    const result = await saveResumeText(req.user._id, req.body.resumeText);
    res.json({
      success: true,
      message: "Resume text saved and profile fields extracted.",
      data: result.profile,
      extracted: result.extracted,
      extractedFields: result.extractedFields,
      unextractedFields: result.unextractedFields,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.analyzeJobDescriptionFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Attach a PDF or text job description first." });
    }
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile?.resumeText) {
      return res.status(400).json({
        success: false,
        message: "Upload or paste your resume before analyzing a job description.",
      });
    }
    const jobDescription = await extractFileText(req.file);
    if (jobDescription.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: "We could not extract enough text from that job description.",
      });
    }

    const atsenseResult = await analyzeResumeWithAI(profile.resumeText, jobDescription.trim());
    const analysis = {
      score: atsenseResult.overallScore,
      matchLevel: atsenseResult.matchLevel,
      breakdown: atsenseResult.breakdown,
      matchedKeywords: atsenseResult.matchedKeywords,
      missingKeywords: atsenseResult.missingKeywords,
      recommendedChanges: atsenseResult.recommendedChanges,
      gapAnalysis: atsenseResult.gapAnalysis,
      targetJobDescription: jobDescription.trim(),
      analyzedAt: atsenseResult.analyzedAt || new Date(),
      jobDescriptionProvided: true,
    };

    await Profile.updateOne({ user: req.user._id }, { $set: { resumeAnalysis: analysis } });
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.generateOptimized = async (req, res) => {
  try {
    const { jobDescription } = req.body;
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile?.resumeText) {
      return res.status(400).json({ success: false, message: "Upload or paste your resume first." });
    }
    const targetJD = jobDescription || profile.resumeAnalysis?.targetJobDescription || "Software Engineer role";
    const optimizedResume = await generateOptimizedResume(profile.resumeText, targetJD, profile.resumeAnalysis);
    res.json({ success: true, optimizedResume });
  } catch (error) {
    console.error("Error generating optimized resume:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.clearAnalysis = async (req, res) => {
  try {
    await Profile.updateOne({ user: req.user._id }, { $unset: { resumeAnalysis: 1 } });
    res.json({ success: true, message: "Analysis cleared successfully." });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.clearMyProfile = async (req, res) => {
  try {
    await Profile.findOneAndDelete({ user: req.user._id });
    res.json({ success: true, message: "Profile cleared successfully. All fields reset to empty." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
