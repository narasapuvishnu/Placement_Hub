import React, { useState, useContext, useRef, useEffect } from "react";
import axios from "axios";
import { MessageSquare, X, Send, Trash2, Sparkles, Copy, Check, RotateCcw } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const STARTER_QUESTIONS = [
  "How should I prepare for Infosys Specialist Programmer?",
  "Suggest 5 medium-level sliding window problems.",
  "Explain the difference between SQL INNER JOIN and LEFT JOIN.",
  "Prepare a 30-day placement preparation roadmap.",
];

const renderInlineMarkdown = (text) => {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="bg-light text-danger px-1 rounded" style={{ fontSize: "0.85em" }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

const FormattedMessage = ({ content }) => {
  const blocks = String(content || "").split(/(```[\s\S]*?```)/g);
  return (
    <div className="d-flex flex-column gap-2">
      {blocks.map((block, idx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z]+\n/, "");
          return (
            <pre
              key={idx}
              className="bg-dark text-light p-2 rounded-2 mb-0 overflow-auto"
              style={{ fontSize: "11.5px" }}
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }
        const lines = block.split("\n").filter((l) => l.trim() !== "");
        return (
          <div key={idx} className="d-flex flex-column gap-1">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="d-flex gap-1 ps-1">
                    <span>•</span>
                    <span>{renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ""))}</span>
                  </div>
                );
              }
              return <div key={lIdx}>{renderInlineMarkdown(trimmed)}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const PlacementHubChatbot = () => {
  const { user } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm **PlacementHub AI**. Ask me about DSA hints, SQL queries, System Design, company prep roadmaps, or interview practice.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [includeProfile, setIncludeProfile] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = async (text, isRetry = false) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const nextMessages = isRetry ? messages : [...messages, { role: "user", content: trimmed }];
    if (!isRetry) {
      setMessages(nextMessages);
      setInput("");
    }
    setLastFailedPrompt("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.post(
        "/api/chatbot",
        {
          message: trimmed,
          history: nextMessages.slice(-8),
          includeProfile: Boolean(user && includeProfile),
        },
        { headers }
      );
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data?.reply || "No response received." },
      ]);
    } catch (err) {
      setLastFailedPrompt(trimmed);
      const isRateLimit = err.response?.status === 429;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          isError: true,
          content: isRateLimit
            ? "**Offline Fallback:** The backend is currently waking up (HTTP 429). Meanwhile, you can explore **Companies → Interview Roadmaps**, **Practice Hub**, or **Resources** directly in the app, or click Retry below."
            : "**Offline Fallback:** I couldn't reach the AI service right now. You can still browse **Companies**, **Practice Hub**, and **Resources**, or click Retry below.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const clearHistory = () => {
    setLastFailedPrompt("");
    setMessages([
      {
        role: "assistant",
        content: "Conversation cleared! How can I help with your placement prep?",
      },
    ]);
  };

  return (
    <div style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 1050 }}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn btn-primary rounded-pill shadow-lg px-3 py-2 d-flex align-items-center gap-2 fw-semibold"
          aria-label="Open PlacementHub AI Assistant"
        >
          <Sparkles size={18} />
          <span className="d-none d-sm-inline">PlacementHub AI</span>
        </button>
      ) : (
        <div
          className="card shadow-lg border-0 rounded-4 overflow-hidden d-flex flex-column"
          style={{
            width: "min(390px, calc(100vw - 32px))",
            height: "min(550px, calc(100vh - 80px))",
          }}
        >
          {/* Header */}
          <div className="bg-dark text-white px-3 py-2 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <MessageSquare size={18} className="text-info" />
              <div>
                <div className="fw-bold small">PlacementHub AI</div>
                <div style={{ fontSize: "11px" }} className="text-white-50">
                  Placement &amp; Coding Assistant
                </div>
              </div>
            </div>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm btn-outline-light border-0"
                onClick={clearHistory}
                title="Clear conversation"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-light border-0"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-grow-1 p-3 overflow-auto bg-light d-flex flex-column gap-2">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-2 px-3 rounded-3 small ${
                  msg.role === "user"
                    ? "bg-primary text-white align-self-end"
                    : "bg-white border text-dark align-self-start"
                }`}
                style={{ maxWidth: "90%" }}
              >
                {msg.role === "user" ? (
                  <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                ) : (
                  <FormattedMessage content={msg.content} />
                )}
                {msg.role === "assistant" && idx > 0 && (
                  <div className="d-flex justify-content-end align-items-center gap-2 mt-1">
                    {msg.isError && lastFailedPrompt && idx === messages.length - 1 && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                        style={{ fontSize: "11px" }}
                        onClick={() => sendMessage(lastFailedPrompt, true)}
                      >
                        <RotateCcw size={11} /> Retry
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-muted"
                      onClick={() => handleCopy(msg.content, idx)}
                      title="Copy response"
                    >
                      {copiedIdx === idx ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                    </button>
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="d-flex flex-column gap-1 mt-1">
                <span className="text-muted" style={{ fontSize: "11px" }}>
                  Try asking:
                </span>
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="btn btn-sm btn-outline-primary text-start rounded-3"
                    style={{ fontSize: "12px" }}
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="align-self-start bg-white border rounded-3 p-2 px-3 small text-muted">
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Consent & Input */}
          <div className="p-2 bg-white border-top">
            {user && (
              <div className="form-check mb-1 px-4">
                <input
                  id="ai-profile-consent"
                  type="checkbox"
                  className="form-check-input"
                  checked={includeProfile}
                  onChange={(e) => setIncludeProfile(e.target.checked)}
                />
                <label htmlFor="ai-profile-consent" className="form-check-label text-muted" style={{ fontSize: "11px" }}>
                  Share my skills &amp; target roles with AI for tailored advice
                </label>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="d-flex gap-2"
            >
              <input
                type="text"
                className="form-control form-control-sm rounded-pill"
                placeholder="Ask a DSA, SQL, or career question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "34px", height: "34px" }}
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlacementHubChatbot;
