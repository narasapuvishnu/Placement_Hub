const Groq = require("groq-sdk");
const Profile = require("../models/Profile");

const SYSTEM_PROMPT = `You are "PlacementHub AI", a helpful, accurate placement preparation assistant for engineering students and freshers.
Your capabilities:
- Recommend DSA problems and explain coding concepts.
- Provide progressive hints without immediately revealing full solutions unless asked.
- Explain SQL queries, System Design concepts, and Aptitude problems with step-by-step explanations.
- Suggest company-specific preparation roadmaps (e.g., TCS NQT, Infosys SP, Amazon, Google).
- Help with HR interview practice and resume improvement tips.

Rules:
- Be concise, structured, and encouraging.
- Use Markdown and fenced code blocks for code/SQL.
- Never fabricate company salary packages, exact hiring dates, or fake job openings.
- If asked about something outside placement/tech prep, politely steer back to placement preparation.`;

exports.chatWithAI = async (req, res) => {
  try {
    const { message, history = [], includeProfile = false } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: "Message is required." });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return res.json({
        success: true,
        fallback: true,
        reply:
          "PlacementHub AI is currently in offline mode because `GROQ_API_KEY` is not configured on the server. You can still use Practice Hub, Personalised Jobs, and Resume Studio normally!",
      });
    }

    let profileContext = "";
    if (includeProfile && req.user?._id) {
      const profile = await Profile.findOne({ user: req.user._id }).select(
        "college degree graduationYear skills preferredRoles preferredLocations"
      );
      if (profile) {
        profileContext = `\n\n[Authenticated User Context (consented)]:\nDegree: ${profile.degree || "N/A"}, Graduation Year: ${profile.graduationYear || "N/A"}, Skills: ${(profile.skills || []).join(", ") || "None listed"}, Target Roles: ${(profile.preferredRoles || []).join(", ") || "None listed"}.`;
      }
    }

    const groq = new Groq({ apiKey });
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content || "").slice(0, 1500),
        }))
      : [];

    const completion = await groq.chat.completions.create({
      model,
      temperature: 0.4,
      max_tokens: 1000,
      messages: [
        { role: "system", content: SYSTEM_PROMPT + profileContext },
        ...safeHistory,
        { role: "user", content: String(message).slice(0, 2000) },
      ],
    });

    const reply =
      completion.choices?.[0]?.message?.content ||
      "I couldn't generate a response right now. Please try again.";

    return res.json({ success: true, reply });
  } catch (error) {
    console.error("PlacementHub AI error:", error.message);
    return res.json({
      success: true,
      fallback: true,
      reply:
        "PlacementHub AI is temporarily unavailable. Please try again in a moment.",
    });
  }
};
