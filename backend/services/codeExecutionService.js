// Isolated Code Execution Service
// Supports Judge0 CE API (when JUDGE0_API_URL is configured)
// Never fabricates runtime/memory statistics.

const JUDGE0_LANGUAGE_IDS = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  java: 62,       // Java OpenJDK
  cpp: 54,        // C++ GCC
  c: 50,          // C GCC
  sql: 82,        // SQLite
};

const executeWithJudge0 = async ({ code, language, stdin = "" }) => {
  const judge0Url = process.env.JUDGE0_API_URL;
  if (!judge0Url) {
    return {
      executed: false,
      reason: "JUDGE0_NOT_CONFIGURED",
      message: "External isolated code execution (Judge0) is not configured on this server.",
    };
  }

  const languageId = JUDGE0_LANGUAGE_IDS[language];
  if (!languageId) {
    return {
      executed: false,
      reason: "UNSUPPORTED_LANGUAGE",
      message: `Language '${language}' is not supported by the execution engine.`,
    };
  }

  const headers = { "Content-Type": "application/json" };
  if (process.env.JUDGE0_API_KEY) {
    headers["X-RapidAPI-Key"] = process.env.JUDGE0_API_KEY;
  }

  const response = await fetch(`${judge0Url.replace(/\/$/, "")}/submissions?base64_encoded=false&wait=true`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      source_code: code,
      language_id: languageId,
      stdin,
      cpu_time_limit: 2,
      memory_limit: 128000,
    }),
  });

  if (!response.ok) {
    throw new Error(`Judge0 execution failed with status ${response.status}`);
  }

  const data = await response.json();
  return {
    executed: true,
    status: data.status?.description || "Unknown",
    stdout: data.stdout || "",
    stderr: data.stderr || data.compile_output || "",
    time: data.time ? `${Math.round(Number(data.time) * 1000)} ms` : null,
    memory: data.memory ? `${Math.round(Number(data.memory) / 1024)} MB` : null,
  };
};

module.exports = { executeWithJudge0, JUDGE0_LANGUAGE_IDS };
