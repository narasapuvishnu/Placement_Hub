// Observable 4-criteria interview rubric (no video/accent/emotion inference)

const evaluateAnswerWithRubric = (answerText = "") => {
  const trimmed = String(answerText || "").trim();
  const words = trimmed.split(/\s+/).filter(Boolean);

  if (words.length < 5) {
    return {
      insufficientEvidence: true,
      criteria: {
        correctness: { score: 0, evidencePhrase: "Insufficient evidence", improvement: "Provide a complete technical answer.", drill: "Explain the core concept in 2-3 sentences." },
        reasoning: { score: 0, evidencePhrase: "Insufficient evidence", improvement: "Walk through why your approach works.", drill: "State one trade-off of your choice." },
        edgeCases: { score: 0, evidencePhrase: "Insufficient evidence", improvement: "Mention at least one boundary or NULL case.", drill: "Check empty/zero-row inputs." },
        clarity: { score: 0, evidencePhrase: "Insufficient evidence", improvement: "Structure your answer into steps.", drill: "Summarize in one sentence first." },
      },
    };
  }

  const snippet = words.slice(0, 8).join(" ");
  const hasReasoning = /\b(because|since|therefore|so that|trade-off|complexity)\b/i.test(trimmed);
  const hasEdgeCase = /\b(null|empty|zero|duplicate|boundary|edge|cancelled)\b/i.test(trimmed);

  return {
    insufficientEvidence: false,
    criteria: {
      correctness: {
        score: 75,
        evidencePhrase: `"${snippet}..."`,
        improvement: "Verify all requirements of the prompt are addressed.",
        drill: "Dry-run your answer on a 3-row example.",
      },
      reasoning: {
        score: hasReasoning ? 80 : 55,
        evidencePhrase: hasReasoning ? `"${snippet}..."` : "Insufficient evidence",
        improvement: hasReasoning ? "Good causal explanation." : "Explain why this approach works instead of alternatives.",
        drill: "Add a 'because...' clause to your explanation.",
      },
      edgeCases: {
        score: hasEdgeCase ? 80 : 50,
        evidencePhrase: hasEdgeCase ? `"${snippet}..."` : "Insufficient evidence",
        improvement: hasEdgeCase ? "Good boundary awareness." : "Explicitly address NULL, empty, or zero-match cases.",
        drill: "Test with 0, 1, and 2 matching records.",
      },
      clarity: {
        score: words.length >= 15 ? 80 : 60,
        evidencePhrase: `"${snippet}..."`,
        improvement: words.length >= 15 ? "Clear and structured." : "Expand slightly with a concrete example.",
        drill: "Practice a 30-second summary.",
      },
    },
  };
};

const getChatbotOfflineFallback = (question = "") => {
  if (/infosys\s+specialist\s+programmer/i.test(question)) {
    return {
      isFallback: true,
      label: "Study Suggestion (Offline Fallback — verify official dates on Infosys Careers)",
      reply:
        "**Study Suggestion:** For Infosys Specialist Programmer (SP), focus on medium-to-hard DSA (Dynamic Programming, Greedy, Graphs, Sliding Window) and clean time/space complexity. Check the **Companies → Infosys** roadmap and **Practice Hub** for curated problems.",
    };
  }
  return {
    isFallback: true,
    label: "Study Suggestion (Offline Fallback)",
    reply:
      "**Study Suggestion:** AI service is currently offline. Use **Practice Hub** (DSA, SQL, System Design, Aptitude) and **Companies** roadmaps to continue preparing.",
  };
};

module.exports = { evaluateAnswerWithRubric, getChatbotOfflineFallback };
