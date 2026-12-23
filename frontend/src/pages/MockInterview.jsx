import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Mic,
  Volume2,
  VolumeX,
  Square,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Award,
  ChevronRight,
  Send,
  HelpCircle,
  FileCheck,
  RotateCcw,
  Edit3,
  Video,
  VideoOff,
  FlipHorizontal,
  Maximize,
  Bot,
  User,
  Radio
} from "lucide-react";

const availableRoles = [
  "Full Stack Developer",
  "Software Developer",
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "QA/Testing",
  "Data Analyst",
  "Digital Specialist",
  "Graduate Engineer",
];

const availableTopics = [
  "DSA",
  "Java",
  "JavaScript",
  "React",
  "Node.js",
  "SQL",
  "DBMS",
  "OOP",
  "OS",
  "Computer Networks",
  "System Design",
  "HR",
  "HTML",
  "CSS",
];

const roleTopicDefaults = {
  "Full Stack Developer": ["JavaScript", "React", "Node.js", "SQL", "System Design"],
  "Software Developer": ["DSA", "Java", "OOP", "DBMS", "OS"],
  "Software Engineer": ["DSA", "OOP", "Computer Networks", "DBMS", "System Design"],
  "Frontend Developer": ["JavaScript", "React", "HTML", "CSS", "Computer Networks"],
  "Backend Developer": ["Node.js", "Java", "SQL", "DBMS", "System Design"],
  "QA/Testing": ["Java", "SQL", "OOP", "HR"],
  "Data Analyst": ["SQL", "DBMS", "DSA", "HR"],
  "Digital Specialist": ["DSA", "OOP", "DBMS", "Computer Networks"],
  "Graduate Engineer": ["DSA", "OOP", "DBMS", "OS", "HR"],
};

const MockInterview = () => {
  const navigate = useNavigate();

  // Setup state
  const [selectedRole, setSelectedRole] = useState("Full Stack Developer");
  const [selectedExperience, setSelectedExperience] = useState("Fresher");
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [selectedTopics, setSelectedTopics] = useState(roleTopicDefaults["Full Stack Developer"]);

  // Session state: "setup" | "interview" | "scorecard"
  const [viewState, setViewState] = useState("setup");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [error, setError] = useState("");

  // Active interview state
  const [interview, setInterview] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [lastEvaluation, setLastEvaluation] = useState(null);

  // Voice recording & Speech recognition state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [autoReadQuestion, setAutoReadQuestion] = useState(true);
  const [micSupported, setMicSupported] = useState(true);
  const [allowManualEdit, setAllowManualEdit] = useState(false);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  // Video & Session Timer state (Internshala Ira-style live video interview)
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(30 * 60);
  const [showHint, setShowHint] = useState(false);
  const [isSpeakingFeedback, setIsSpeakingFeedback] = useState(false);
  const videoRef = useRef(null);
  const previewRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const sessionTimerRef = useRef(null);

  // History state
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Scorecard state
  const [scorecard, setScorecard] = useState(null);
  const [showDetailedReview, setShowDetailedReview] = useState(false);

  useEffect(() => {
    fetchHistory();
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicSupported(false);
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Cleanup media & timers on unmount
  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, []);

  // Automatically speak question when view enters interview mode or question index advances
  useEffect(() => {
    if (viewState === "interview" && interview?.questions?.[currentIdx] && autoReadQuestion) {
      // Small timeout to allow voices to initialize
      const t = setTimeout(() => {
        speakQuestion(interview.questions[currentIdx].question);
      }, 350);
      return () => clearTimeout(t);
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [viewState, currentIdx, interview, autoReadQuestion]);

  // Session timer countdown (30 min default)
  useEffect(() => {
    if (viewState === "interview") {
      sessionTimerRef.current = setInterval(() => {
        setSessionSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else {
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    }
    return () => {
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    };
  }, [viewState]);

  // Attach camera stream to video element when camera is enabled
  useEffect(() => {
    if (isCameraOn && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [isCameraOn, viewState]);

  const toggleCamera = async () => {
    if (isCameraOn) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsCameraOn(false);
    } else {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError("Camera preview is unavailable in this browser. You can continue without camera access.");
          return;
        }
        if (!window.isSecureContext && window.location.hostname !== "localhost") {
          setError("Camera access requires a secure HTTPS connection. You can continue without camera access.");
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false,
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
      } catch (err) {
        console.warn("Camera could not be accessed:", err);
        if (err.name === "NotAllowedError" || err.name === "SecurityError") {
          setError("Camera permission was denied. Allow access in browser settings or continue without camera.");
        } else if (err.name === "NotFoundError" || err.name === "OverconstrainedError") {
          setError("No compatible camera was found. You can continue without camera access.");
        } else {
          setError("Camera could not be started. You can continue without camera access.");
        }
      }
    }
  };

  const togglePreviewFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await previewRef.current?.requestFullscreen();
    } catch {
      setError("Fullscreen preview is unavailable in this browser.");
    }
  };

  const stopAllMedia = () => {
    stopVoiceRecording();
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingQuestion(false);
    setIsSpeakingFeedback(false);
    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
    }
  };

  // Timer for recording duration
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startVoiceRecording = () => {
    setError("");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please use Chrome/Edge or enable manual editing.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setUserAnswer(transcript);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setError("Microphone permission was denied. Please allow microphone access in your browser settings.");
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  const toggleVoiceRecording = () => {
    if (isRecording) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  const clearVoiceAnswer = () => {
    stopVoiceRecording();
    setUserAnswer("");
  };

  const getPreferredVoice = () => {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    // Look for natural sounding female English voices for "Ira"
    const naturalVoice = voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.includes("Natural") ||
          v.name.includes("Samantha") ||
          v.name.includes("Google US English") ||
          v.name.includes("Jenny") ||
          v.name.includes("Zira") ||
          v.name.toLowerCase().includes("female"))
    );
    return naturalVoice || voices.find((v) => v.lang.startsWith("en")) || voices[0] || null;
  };

  const speakQuestion = (text) => {
    if ("speechSynthesis" in window) {
      if (isSpeakingQuestion) {
        window.speechSynthesis.cancel();
        setIsSpeakingQuestion(false);
        return;
      }
      window.speechSynthesis.cancel();
      setIsSpeakingFeedback(false);
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = getPreferredVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      utterance.onstart = () => setIsSpeakingQuestion(true);
      utterance.onend = () => setIsSpeakingQuestion(false);
      utterance.onerror = () => setIsSpeakingQuestion(false);
      setIsSpeakingQuestion(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const speakFeedback = (text) => {
    if ("speechSynthesis" in window) {
      if (isSpeakingFeedback) {
        window.speechSynthesis.cancel();
        setIsSpeakingFeedback(false);
        return;
      }
      window.speechSynthesis.cancel();
      setIsSpeakingQuestion(false);
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = getPreferredVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      utterance.onstart = () => setIsSpeakingFeedback(true);
      utterance.onend = () => setIsSpeakingFeedback(false);
      utterance.onerror = () => setIsSpeakingFeedback(false);
      setIsSpeakingFeedback(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const fetchHistory = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setLoadingHistory(true);
    try {
      const res = await axios.get("/api/mock-interviews/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setHistory(res.data.interviews || []);
      }
    } catch (err) {
      console.warn("Failed to load interview history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    if (roleTopicDefaults[role]) {
      setSelectedTopics(roleTopicDefaults[role]);
    }
  };

  const toggleTopic = (topic) => {
    if (selectedTopics.includes(topic)) {
      if (selectedTopics.length > 1) {
        setSelectedTopics(selectedTopics.filter((t) => t !== topic));
      }
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleStartInterview = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    if (selectedTopics.length === 0) {
      setError("Please select at least one topic.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        "/api/mock-interviews/start",
        {
          role: selectedRole,
          experience: selectedExperience,
          duration: selectedDuration,
          topics: selectedTopics,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success && res.data.interview) {
        setInterview(res.data.interview);
        setCurrentIdx(0);
        setUserAnswer("");
        setLastEvaluation(null);
        setSessionSecondsLeft(selectedDuration * 60);
        setViewState("interview");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start interview session.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    stopVoiceRecording();
    if (!userAnswer.trim()) {
      setError("Please speak your response using the microphone before submitting.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token || !interview) return;

    setSubmitting(true);
    setError("");
    try {
      const res = await axios.post(
        `/api/mock-interviews/${interview._id}/answer`,
        {
          questionIndex: currentIdx,
          userAnswer: userAnswer.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setLastEvaluation(res.data.updatedQuestion);
        const updatedQuestions = [...interview.questions];
        updatedQuestions[currentIdx] = res.data.updatedQuestion;
        setInterview({ ...interview, questions: updatedQuestions });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to evaluate answer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    stopVoiceRecording();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeakingQuestion(false);
    setIsSpeakingFeedback(false);
    setShowHint(false);
    setAllowManualEdit(false);
    if (currentIdx < interview.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setUserAnswer("");
      setLastEvaluation(null);
    } else {
      handleFinishInterview();
    }
  };

  const handleFinishInterview = async () => {
    stopAllMedia();

    const token = localStorage.getItem("token");
    if (!token || !interview) return;

    setFinalizing(true);
    setError("");
    try {
      const res = await axios.post(
        `/api/mock-interviews/${interview._id}/finish`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setScorecard(res.data.result);
        setInterview(res.data.interview);
        setViewState("scorecard");
        fetchHistory();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to finalize scorecard.");
    } finally {
      setFinalizing(false);
    }
  };

  const handleReviewPastInterview = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/mock-interviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success && res.data.interview) {
        setInterview(res.data.interview);
        setScorecard(res.data.interview.result);
        setViewState("scorecard");
      }
    } catch (err) {
      setError("Could not load past interview details.");
    } finally {
      setLoading(false);
    }
  };

  if (!localStorage.getItem("token")) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h3 fw-bold mb-2">AI Voice Mock Interviews</h1>
        <p className="text-muted mb-4">Practice realistic spoken technical, behavioral, and system design interviews tailored to your target role.</p>
        <Link to="/login" className="btn btn-primary rounded-pill px-4">Sign in to start</Link>
      </div>
    );
  }

  const scoreDialColor = (score) => {
    if (score >= 75) return "#198754";
    if (score >= 60) return "#0d6efd";
    if (score >= 45) return "#ffc107";
    return "#dc3545";
  };

  return (
    <div className="mock-interview-container container py-4 py-lg-5">
      {/* View 1: Setup Screen */}
      {viewState === "setup" && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card border shadow-sm p-4">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-primary text-white rounded-circle p-2">
                  <Mic size={16} />
                </span>
                <h1 className="h4 fw-bold mb-0">Configure Voice Mock Interview</h1>
              </div>
              <p className="text-muted small mb-4">
                Select your target career role, experience level, interview duration, and focus topics. Use your microphone to speak your responses just like a real interview.
              </p>

              {error && <div className="alert alert-danger">{error}</div>}
              {!micSupported && <div className="alert alert-info">Speech recognition is not available in this browser; you can type responses during the interview.</div>}

              {/* Dimension 1: Role */}
              <div className="mb-4">
                <label className="form-label small fw-semibold">Choose Role</label>
                <select
                  className="form-select"
                  value={selectedRole}
                  onChange={(e) => handleRoleChange(e.target.value)}
                >
                  {availableRoles.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              {/* Parameters: Experience & Duration */}
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Experience Level</label>
                  <select
                    className="form-select"
                    value={selectedExperience}
                    onChange={(e) => setSelectedExperience(e.target.value)}
                  >
                    <option value="Fresher">Fresher (Campus / Entry-level)</option>
                    <option value="1-2 years">1-2 years (Junior)</option>
                    <option value="3+ years">3+ years (Mid-Senior)</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Interview Duration</label>
                  <select
                    className="form-select"
                    value={selectedDuration}
                    onChange={(e) => setSelectedDuration(Number(e.target.value))}
                  >
                    <option value={15}>15 minutes (Quick Screen - 3 Questions)</option>
                    <option value={30}>30 minutes (Standard Technical - 5 Questions)</option>
                    <option value={45}>45 minutes (In-Depth Technical - 7 Questions)</option>
                  </select>
                </div>
              </div>

              <fieldset className="mb-4">
                <legend className="form-label small fw-semibold">Focus topics</legend>
                <div className="d-flex flex-wrap gap-2">
                  {availableTopics.map((topic) => (
                    <label key={topic} className={`btn btn-sm ${selectedTopics.includes(topic) ? "btn-primary" : "btn-outline-secondary"}`}>
                      <input
                        className="visually-hidden"
                        type="checkbox"
                        checked={selectedTopics.includes(topic)}
                        onChange={() => toggleTopic(topic)}
                      />
                      {topic}
                    </label>
                  ))}
                </div>
              </fieldset>

              <section className="mb-4" aria-label="Camera preview">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <div>
                    <h2 className="h6 fw-bold mb-0">Camera preview</h2>
                    <p className="small text-muted mb-0">Optional. Video stays on this device and is not recorded.</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={toggleCamera} aria-label={isCameraOn ? "Turn camera off" : "Turn camera on"}>
                      {isCameraOn ? <VideoOff size={16} /> : <Video size={16} />}
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsMirrored((mirrored) => !mirrored)} aria-label={isMirrored ? "Turn mirror off" : "Turn mirror on"} aria-pressed={isMirrored}>
                      <FlipHorizontal size={16} />
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={togglePreviewFullscreen} aria-label="Toggle fullscreen camera preview">
                      <Maximize size={16} />
                    </button>
                  </div>
                </div>
                <div ref={previewRef} className="rounded-3 border bg-dark d-flex align-items-center justify-content-center overflow-hidden" style={{ aspectRatio: "4 / 3", minHeight: "220px", maxHeight: "420px" }}>
                  {isCameraOn ? (
                    <video ref={videoRef} autoPlay playsInline muted className={`${isMirrored ? "video-mirror" : ""} w-100 h-100`} style={{ objectFit: "contain" }} />
                  ) : (
                    <div className="text-center text-light p-3">
                      <VideoOff size={24} className="mb-2" />
                      <p className="small mb-0">Camera off. You can start without it.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Start Interview Action */}
              <button
                className="btn btn-primary py-2 px-4 d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
                type="button"
                onClick={handleStartInterview}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" />
                    Generating Questions Tailored for {selectedRole}...
                  </>
                ) : (
                  <>
                    <Mic size={18} />
                    Start Mock Interview
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Past History Sidebar */}
          <div className="col-lg-4">
            <div className="card border shadow-sm p-4 h-100">
              <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
                <Award size={18} className="text-primary" />
                Your Past Mock Interviews
              </h2>

              {loadingHistory ? (
                <div className="text-center py-4 text-muted small">Loading past attempts...</div>
              ) : history.length === 0 ? (
                <div className="text-center py-4 text-muted small">
                  No mock interviews completed yet. Start your first session to track performance and get AI feedback.
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {history.map((item) => (
                    <div
                      key={item._id}
                      className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center"
                    >
                      <div>
                        <strong className="d-block small text-dark">{item.role}</strong>
                        <span className="text-muted" style={{ fontSize: "11px" }}>
                          {new Date(item.createdAt).toLocaleDateString()} · {item.duration}m · {item.status}
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {item.result?.overallScore !== null && item.result?.overallScore !== undefined ? (
                          <span
                            className="badge fw-bold"
                            style={{
                              backgroundColor: scoreDialColor(item.result.overallScore) + "20",
                              color: scoreDialColor(item.result.overallScore),
                              border: `1px solid ${scoreDialColor(item.result.overallScore)}`,
                            }}
                          >
                            {item.result.overallScore}%
                          </span>
                        ) : null}
                        <button
                          className="btn btn-sm btn-outline-secondary p-1 px-2"
                          onClick={() => handleReviewPastInterview(item._id)}
                          title="View scorecard"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Active Voice Interview Screen (Internshala Ira-style Video & Voice Studio) */}
      {viewState === "interview" && interview && (
        <div className="card border-0 shadow-lg p-0 overflow-hidden" style={{ background: "#0b1329", color: "#f8fafc" }}>
          <style>{`
            @keyframes iraVoiceBar {
              0%, 100% { height: 6px; }
              50% { height: 32px; }
            }
            @keyframes iraRingPulse {
              0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7); }
              70% { box-shadow: 0 0 0 18px rgba(56, 189, 248, 0); }
              100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
            }
            .ira-bar-1 { animation: iraVoiceBar 1.1s ease-in-out infinite 0.1s; }
            .ira-bar-2 { animation: iraVoiceBar 1.3s ease-in-out infinite 0.3s; }
            .ira-bar-3 { animation: iraVoiceBar 1.0s ease-in-out infinite 0.0s; }
            .ira-bar-4 { animation: iraVoiceBar 1.4s ease-in-out infinite 0.4s; }
            .ira-bar-5 { animation: iraVoiceBar 1.2s ease-in-out infinite 0.2s; }
            .video-mirror { transform: scaleX(-1); }
          `}</style>

          {/* Top Virtual Call Header Bar */}
          <div className="d-flex flex-wrap justify-content-between align-items-center p-3 px-4 border-bottom border-secondary border-opacity-25" style={{ background: "rgba(15, 23, 42, 0.85)" }}>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-50 px-2 py-1 d-inline-flex align-items-center gap-2">
                <span className="spinner-grow spinner-grow-sm" style={{ width: "8px", height: "8px" }} role="status" />
                LIVE MOCK INTERVIEW
              </span>
              <span className="badge bg-primary px-2 py-1">{interview.role}</span>
              <span className="badge bg-secondary bg-opacity-25 text-light border border-secondary border-opacity-50">
                Question {currentIdx + 1} of {interview.questions.length}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
              <span className="badge bg-dark bg-opacity-50 text-light border border-secondary border-opacity-50 px-3 py-2 font-monospace">
                <Clock size={14} className="me-1 text-warning" />
                {Math.floor(sessionSecondsLeft / 60)}:{String(sessionSecondsLeft % 60).padStart(2, "0")} Remaining
              </span>

              {/* Camera toggle */}
              <button
                className={`btn btn-sm ${isCameraOn ? "btn-outline-success" : "btn-outline-secondary"} d-flex align-items-center gap-1`}
                type="button"
                onClick={toggleCamera}
                title={isCameraOn ? "Turn off camera" : "Turn on camera"}
              >
                {isCameraOn ? <Video size={14} /> : <VideoOff size={14} />}
                <span className="d-none d-sm-inline">{isCameraOn ? "Camera ON" : "Camera OFF"}</span>
              </button>

              {/* Auto voice toggle */}
              <button
                className={`btn btn-sm ${autoReadQuestion ? "btn-outline-info" : "btn-outline-secondary"} d-flex align-items-center gap-1`}
                type="button"
                onClick={() => setAutoReadQuestion(!autoReadQuestion)}
                title={autoReadQuestion ? "Auto-read enabled" : "Auto-read disabled"}
              >
                {autoReadQuestion ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span className="d-none d-sm-inline">{autoReadQuestion ? "Voice ON" : "Voice OFF"}</span>
              </button>

              <button
                className="btn btn-sm btn-outline-danger"
                type="button"
                onClick={handleFinishInterview}
              >
                End Interview
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="progress rounded-0" style={{ height: "4px", background: "#1e293b" }}>
            <div
              className="progress-bar bg-info"
              style={{
                width: `${((currentIdx + 1) / interview.questions.length) * 100}%`,
                transition: "width 0.4s ease",
              }}
            />
          </div>

          {error && <div className="alert alert-danger m-3 mb-0">{error}</div>}

          {/* Main Dual Stage: AI Interviewer Ira (Left) + Candidate Studio (Right) */}
          <div className="p-3 p-lg-4">
            <div className="row g-4 mb-4">
              {/* STAGE 1: AI Interviewer "Ira" Pane */}
              <div className="col-lg-6">
                <div className="border border-secondary border-opacity-25 rounded-3 p-4 h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(15, 23, 42, 0.7)", minHeight: "340px" }}>
                  <div>
                    {/* Ira Header Info */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-info bg-opacity-20 text-info border border-info border-opacity-25 d-flex align-items-center gap-1 px-2 py-1">
                          <Bot size={14} />
                          Ira · AI Interviewer
                        </span>
                        <span className="badge bg-secondary bg-opacity-25 text-light border border-secondary border-opacity-25">
                          {interview.questions[currentIdx]?.topic}
                        </span>
                      </div>
                      <span className="badge bg-dark text-secondary border border-secondary border-opacity-25">
                        {interview.questions[currentIdx]?.difficulty}
                      </span>
                    </div>

                    {/* Ira Animated Avatar & Equalizer Aura */}
                    <div className="text-center py-3">
                      <div
                        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                        style={{
                          width: "90px",
                          height: "90px",
                          background: "linear-gradient(135deg, #0284c7, #6366f1)",
                          boxShadow: isSpeakingQuestion
                            ? "0 0 25px rgba(56, 189, 248, 0.8)"
                            : "0 0 15px rgba(2, 132, 199, 0.3)",
                          animation: isSpeakingQuestion ? "iraRingPulse 1.8s infinite" : "none",
                          transition: "all 0.3s ease",
                        }}
                      >
                        <Bot size={44} className="text-white" />
                      </div>

                      {/* Soundwave equalizer bars when speaking */}
                      <div className="d-flex justify-content-center align-items-end gap-1 mb-2" style={{ height: "34px" }}>
                        {[1, 2, 3, 4, 5].map((num) => (
                          <span
                            key={num}
                            className={`ira-bar-${num}`}
                            style={{
                              width: "4px",
                              backgroundColor: isSpeakingQuestion ? "#38bdf8" : "#475569",
                              borderRadius: "4px",
                              height: isSpeakingQuestion ? "24px" : "6px",
                              transition: "height 0.2s ease",
                            }}
                          />
                        ))}
                      </div>

                      {/* Conversational Status Pill */}
                      <span
                        className="badge px-3 py-1 fw-normal"
                        style={{
                          background: isSpeakingQuestion
                            ? "rgba(56, 189, 248, 0.15)"
                            : isRecording
                            ? "rgba(239, 68, 68, 0.15)"
                            : submitting
                            ? "rgba(234, 179, 8, 0.15)"
                            : "rgba(148, 163, 184, 0.1)",
                          color: isSpeakingQuestion
                            ? "#38bdf8"
                            : isRecording
                            ? "#f87171"
                            : submitting
                            ? "#fde047"
                            : "#94a3b8",
                          border: "1px solid rgba(255, 255, 255, 0.1)",
                        }}
                      >
                        {isSpeakingQuestion
                          ? "🔊 Ira is speaking the question..."
                          : isRecording
                          ? "👂 Ira is listening to your answer..."
                          : submitting
                          ? "⚡ Ira is evaluating your response..."
                          : lastEvaluation
                          ? "✅ Ira provided evaluation feedback"
                          : "💬 Question ready · Speak when ready"}
                      </span>
                    </div>

                    {/* Display Question Prominently on Screen (Teleprompter Card) */}
                    <div className="border border-secondary border-opacity-25 rounded-3 p-3 mt-3" style={{ background: "rgba(30, 41, 59, 0.6)" }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small text-info text-uppercase fw-semibold" style={{ letterSpacing: "1px", fontSize: "11px" }}>
                          Question {currentIdx + 1}:
                        </span>
                        <button
                          className={`btn btn-sm ${isSpeakingQuestion ? "btn-danger" : "btn-outline-info"} py-0 px-2 d-flex align-items-center gap-1`}
                          style={{ fontSize: "12px", height: "26px" }}
                          type="button"
                          onClick={() => speakQuestion(interview.questions[currentIdx]?.question)}
                        >
                          {isSpeakingQuestion ? <VolumeX size={12} /> : <Volume2 size={12} />}
                          <span>{isSpeakingQuestion ? "Stop Audio" : "Replay Question"}</span>
                        </button>
                      </div>

                      <h3 className="h6 text-white fw-bold mb-0" style={{ lineHeight: "1.6" }}>
                        {interview.questions[currentIdx]?.question}
                      </h3>

                      {/* Expected Key Concepts / Hint Toggle */}
                      {interview.questions[currentIdx]?.expectedPoints?.length > 0 && (
                        <div className="mt-3 pt-2 border-top border-secondary border-opacity-25">
                          <button
                            className="btn btn-sm btn-link text-info text-decoration-none p-0 d-inline-flex align-items-center gap-1"
                            style={{ fontSize: "11px" }}
                            type="button"
                            onClick={() => setShowHint(!showHint)}
                          >
                            <HelpCircle size={13} />
                            <span>{showHint ? "Hide Expected Key Concepts" : "Need a Hint? (View Expected Key Concepts)"}</span>
                          </button>
                          {showHint && (
                            <div className="mt-2 p-2 rounded border border-info border-opacity-25" style={{ background: "rgba(14, 165, 233, 0.1)" }}>
                              <span className="small text-info fw-semibold d-block mb-1" style={{ fontSize: "11px" }}>
                                🎯 Expected Concepts to Cover:
                              </span>
                              <ul className="mb-0 ps-3 small text-secondary" style={{ fontSize: "11px" }}>
                                {interview.questions[currentIdx].expectedPoints.map((pt, i) => (
                                  <li key={i} className="text-light">{pt}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-top border-secondary border-opacity-25">
                    <p className="small text-secondary mb-0" style={{ fontSize: "12px" }}>
                      💡 <strong className="text-light">Interviewer Tip:</strong> Speak clearly into your microphone. Elaborate on core concepts, provide practical examples, and address architectural trade-offs.
                    </p>
                  </div>
                </div>
              </div>

              {/* STAGE 2: Candidate Video & Audio Studio ("You") */}
              <div className="col-lg-6">
                <div className="border border-secondary border-opacity-25 rounded-3 p-4 h-100 d-flex flex-column justify-content-between" style={{ background: "rgba(15, 23, 42, 0.7)", minHeight: "340px" }}>
                  <div>
                    {/* Candidate Stream Header */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-secondary bg-opacity-25 text-light border border-secondary border-opacity-25 d-flex align-items-center gap-1 px-2 py-1">
                          <User size={14} />
                          Candidate (You)
                        </span>
                        {isRecording && (
                          <span className="badge bg-danger text-white d-flex align-items-center gap-1 px-2 py-1">
                            <Radio size={12} className="spinner-grow spinner-grow-sm" style={{ width: "8px", height: "8px" }} />
                            {String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:{String(recordingSeconds % 60).padStart(2, "0")}
                          </span>
                        )}
                      </div>
                      <button
                        className="btn btn-sm btn-outline-secondary py-0 px-2 text-light border-secondary border-opacity-50"
                        style={{ fontSize: "12px" }}
                        type="button"
                        onClick={toggleCamera}
                        aria-label={isCameraOn ? "Turn camera off" : "Turn camera on"}
                      >
                        {isCameraOn ? "Turn Camera Off" : "Turn Camera On"}
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-secondary p-1 text-light" onClick={() => setIsMirrored((mirrored) => !mirrored)} aria-label={isMirrored ? "Turn mirror off" : "Turn mirror on"} aria-pressed={isMirrored}>
                        <FlipHorizontal size={15} />
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-secondary p-1 text-light" onClick={togglePreviewFullscreen} aria-label="Toggle fullscreen camera preview">
                        <Maximize size={15} />
                      </button>
                    </div>

                    {/* Camera Video Feed / Standby Box */}
                    <div
                      ref={previewRef}
                      className="rounded-3 overflow-hidden position-relative mb-3 border border-secondary border-opacity-25 d-flex align-items-center justify-content-center w-100"
                      style={{ aspectRatio: "4 / 3", minHeight: "220px", maxHeight: "480px", background: "#020617" }}
                    >
                      {isCameraOn ? (
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className={`${isMirrored ? "video-mirror" : ""} w-100 h-100`}
                          style={{ objectFit: "contain" }}
                        />
                      ) : (
                        <div className="text-center p-3">
                          <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                            style={{ width: "52px", height: "52px", background: "#1e293b", color: "#94a3b8" }}
                          >
                            <User size={26} />
                          </div>
                          <p className="small text-secondary mb-1">Camera is off · Voice mode is active</p>
                          <button
                            className="btn btn-sm btn-outline-info py-0 px-3"
                            style={{ fontSize: "11px" }}
                            type="button"
                            onClick={toggleCamera}
                          >
                            Enable Camera
                          </button>
                        </div>
                      )}

                      {/* Overlay audio indicator */}
                      {isRecording && (
                        <span
                          className="position-absolute bottom-0 start-0 m-2 badge bg-danger bg-opacity-75 text-white d-flex align-items-center gap-1"
                          style={{ backdropFilter: "blur(4px)" }}
                        >
                          <Mic size={12} /> Mic Active
                        </span>
                      )}
                    </div>

                    {/* Candidate Input Controls (Voice & Manual Typing Dual-Mode) */}
                    {!lastEvaluation && (
                      <div className="py-2">
                        {/* Mode Switcher */}
                        <div className="d-flex justify-content-center gap-2 mb-3">
                          <button
                            type="button"
                            className={`btn btn-sm ${!allowManualEdit ? "btn-primary" : "btn-outline-secondary"} py-1 px-3 d-flex align-items-center gap-1`}
                            style={{ fontSize: "12px" }}
                            onClick={() => {
                              stopVoiceRecording();
                              setAllowManualEdit(false);
                            }}
                          >
                            <Mic size={13} />
                            Voice Mode
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${allowManualEdit ? "btn-info" : "btn-outline-secondary"} py-1 px-3 d-flex align-items-center gap-1`}
                            style={{ fontSize: "12px" }}
                            onClick={() => {
                              stopVoiceRecording();
                              setAllowManualEdit(true);
                            }}
                          >
                            <Edit3 size={13} />
                            Type / Edit Response
                          </button>
                        </div>

                        {/* Mode A: Spoken Voice Recording */}
                        {!allowManualEdit && (
                          <div className="text-center">
                            <button
                              type="button"
                              onClick={toggleVoiceRecording}
                              className={`btn rounded-circle shadow d-inline-flex align-items-center justify-content-center ${
                                isRecording ? "btn-danger" : "btn-primary"
                              }`}
                              style={{
                                width: "74px",
                                height: "74px",
                                transition: "all 0.25s ease-in-out",
                                boxShadow: isRecording
                                  ? "0 0 0 12px rgba(220, 53, 69, 0.3)"
                                  : "0 0 0 6px rgba(13, 110, 253, 0.25)",
                              }}
                              title={isRecording ? "Click when finished speaking" : "Click to speak your answer"}
                            >
                              {isRecording ? <Square size={28} /> : <Mic size={32} />}
                            </button>

                            <div className="mt-2">
                              {isRecording ? (
                                <span className="small text-danger fw-bold d-block">
                                  Listening... Speak your answer clearly into the mic
                                </span>
                              ) : (
                                <span className="small text-light fw-semibold d-block">
                                  {userAnswer.trim()
                                    ? "Answer captured. Tap mic to add more or submit below."
                                    : "Tap Microphone & Speak Your Answer"}
                                </span>
                              )}
                              <small className="text-secondary" style={{ fontSize: "11px" }}>
                                Natural conversational speech · Powered by Speech Recognition
                              </small>
                            </div>

                            {/* Live Transcript Stream Bubble */}
                            {userAnswer.trim() && (
                              <div className="mt-3 p-3 rounded-3 text-start border border-secondary border-opacity-25" style={{ background: "rgba(30, 41, 59, 0.6)" }}>
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                  <span className="small fw-bold text-info">🗣️ Spoken Transcript:</span>
                                  {!isRecording && (
                                    <div className="d-flex align-items-center gap-2">
                                      <button
                                        className="btn btn-sm btn-link text-info text-decoration-none p-0 small"
                                        type="button"
                                        onClick={() => setAllowManualEdit(true)}
                                        style={{ fontSize: "11px" }}
                                      >
                                        <Edit3 size={11} className="me-1" />
                                        Edit Text
                                      </button>
                                      <button
                                        className="btn btn-sm btn-link text-danger text-decoration-none p-0 small"
                                        type="button"
                                        onClick={clearVoiceAnswer}
                                        style={{ fontSize: "11px" }}
                                      >
                                        <RotateCcw size={11} className="me-1" />
                                        Clear & Re-record
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <p className="mb-0 text-light small" style={{ fontStyle: "italic", lineHeight: "1.6" }}>
                                  "{userAnswer}"
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Mode B: Manual Typing & Refinement */}
                        {allowManualEdit && (
                          <div className="mt-2">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <span className="small text-info fw-semibold" style={{ fontSize: "12px" }}>
                                ✍️ Response Editor (Type or Edit Speech):
                              </span>
                              <span className="small text-secondary" style={{ fontSize: "11px" }}>
                                {userAnswer.trim().split(/\s+/).filter(Boolean).length} words
                              </span>
                            </div>
                            <textarea
                              className="form-control text-light border-secondary mb-2"
                              style={{
                                background: "#020617",
                                minHeight: "110px",
                                fontSize: "13px",
                                resize: "vertical",
                              }}
                              placeholder="Type or refine your response here. Feel free to explain concepts, give practical examples, or include code snippets..."
                              value={userAnswer}
                              onChange={(e) => setUserAnswer(e.target.value)}
                            />
                            <div className="d-flex justify-content-between align-items-center">
                              <button
                                className="btn btn-sm btn-link text-secondary text-decoration-none p-0"
                                style={{ fontSize: "11px" }}
                                type="button"
                                onClick={() => setUserAnswer("")}
                              >
                                Clear text
                              </button>
                              <button
                                className="btn btn-sm btn-outline-primary py-0 px-2"
                                style={{ fontSize: "11px" }}
                                type="button"
                                onClick={() => setAllowManualEdit(false)}
                              >
                                Back to Voice Recording
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Submission Action */}
                  {userAnswer.trim() && !isRecording && !lastEvaluation && (
                    <div className="mt-3 pt-3 border-top border-secondary border-opacity-25">
                      <button
                        className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
                        type="button"
                        onClick={() => handleSubmitAnswer()}
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status" />
                            Ira is analyzing your response...
                          </>
                        ) : (
                          <>
                            <Sparkles size={16} />
                            Send to Ira for Direct Evaluation
                            <ArrowRight size={16} />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Conversational Spoken Answer & AI Evaluation Flow */}
            {lastEvaluation && (
              <div className="mb-4">
                {/* Candidate's Spoken Speech Bubble */}
                <div className="card border-0 p-3 mb-3 border-start border-info border-4" style={{ background: "rgba(15, 23, 42, 0.8)", color: "#f8fafc" }}>
                  <span className="small fw-bold text-info text-uppercase d-block mb-1">
                    🗣️ Your Spoken Answer
                  </span>
                  <p className="text-light mb-0 small" style={{ fontStyle: "italic", lineHeight: "1.6" }}>
                    "{lastEvaluation.userAnswer}"
                  </p>
                </div>

                {/* AI Direct Feedback Card */}
                <div className="card border border-info border-opacity-25 p-4 shadow-sm" style={{ background: "rgba(15, 23, 42, 0.9)", color: "#f8fafc" }}>
                  <div className="d-flex justify-content-between align-items-center border-bottom border-secondary border-opacity-25 pb-2 mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <Sparkles size={18} className="text-info" />
                      <strong className="text-white">Ira's Direct Evaluation & Coaching</strong>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button
                        className={`btn btn-sm ${isSpeakingFeedback ? "btn-danger" : "btn-outline-info"} py-0 px-2 d-flex align-items-center gap-1`}
                        style={{ fontSize: "12px", height: "28px" }}
                        type="button"
                        onClick={() =>
                          speakFeedback(
                            `Your score is ${lastEvaluation.score} out of 10. ${lastEvaluation.feedback}`
                          )
                        }
                      >
                        {isSpeakingFeedback ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        <span>{isSpeakingFeedback ? "Stop Audio" : "Listen to Feedback"}</span>
                      </button>
                      <span
                        className="badge px-3 py-2 fw-bold"
                        style={{
                          backgroundColor: scoreDialColor(lastEvaluation.score * 10) + "30",
                          color: scoreDialColor(lastEvaluation.score * 10),
                          border: `1px solid ${scoreDialColor(lastEvaluation.score * 10)}`,
                          fontSize: "14px",
                        }}
                      >
                        Score: {lastEvaluation.score} / 10
                      </span>
                    </div>
                  </div>

                  <p className="text-light small mb-3" style={{ lineHeight: "1.6" }}>{lastEvaluation.feedback}</p>

                  <div className="row g-3">
                    {lastEvaluation.strengths?.length > 0 && (
                      <div className="col-md-6">
                        <strong className="small text-success d-block mb-1">
                          ✓ What you explained well:
                        </strong>
                        <ul className="small text-secondary mb-0 ps-3">
                          {lastEvaluation.strengths.map((str, i) => (
                            <li key={i} className="text-light">{str}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {lastEvaluation.improvements?.length > 0 && (
                      <div className="col-md-6">
                        <strong className="small text-warning d-block mb-1">
                          ⚠ Points to improve:
                        </strong>
                        <ul className="small text-secondary mb-0 ps-3">
                          {lastEvaluation.improvements.map((imp, i) => (
                            <li key={i} className="text-light">{imp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Footer */}
            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary border-opacity-25">
              <span className="small text-secondary">
                {currentIdx + 1} of {interview.questions.length} Questions Completed
              </span>
              <div className="d-flex gap-2">
                {!lastEvaluation ? (
                  <button
                    className="btn btn-primary d-flex align-items-center gap-2 px-4"
                    type="button"
                    onClick={handleSubmitAnswer}
                    disabled={submitting || !userAnswer.trim()}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Spoken Answer
                      </>
                    )}
                  </button>
                ) : currentIdx < interview.questions.length - 1 ? (
                  <button
                    className="btn btn-success d-flex align-items-center gap-2 px-4"
                    type="button"
                    onClick={handleNextQuestion}
                  >
                    Next Question
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    className="btn btn-success d-flex align-items-center gap-2 px-4"
                    type="button"
                    onClick={handleFinishInterview}
                    disabled={finalizing}
                  >
                    {finalizing ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" />
                        Finalizing Scorecard...
                      </>
                    ) : (
                      <>
                        <FileCheck size={16} />
                        Finish Interview & View Scorecard
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 3: Scorecard & Results Screen */}
      {viewState === "scorecard" && scorecard && (
        <div className="card border shadow-sm p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-3 mb-4">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="badge bg-dark text-white px-2 py-1">OFFICIAL SCORECARD</span>
                <span className="badge bg-primary">{interview?.role}</span>
                <span className="badge bg-light text-dark border">{interview?.experience}</span>
              </div>
              <h2 className="h4 fw-bold mb-0">Interview Performance Summary</h2>
            </div>
            <button
              className="btn btn-outline-primary btn-sm rounded-pill px-3 mt-2 mt-md-0"
              type="button"
              onClick={() => {
                setViewState("setup");
                setInterview(null);
                setScorecard(null);
              }}
            >
              Start New Mock Interview
            </button>
          </div>

          {/* Top Score Matrix */}
          <div className="row g-4 mb-4 align-items-center">
            {/* Overall Score Dial */}
            <div className="col-md-3 text-center border-end">
              <span className="small text-muted fw-semibold text-uppercase d-block mb-2">Overall Score</span>
              <div
                className="d-inline-flex flex-column align-items-center justify-content-center border rounded-circle shadow-sm"
                style={{
                  width: "120px",
                  height: "120px",
                  borderColor: scoreDialColor(scorecard.overallScore) + " !important",
                  borderWidth: "5px !important",
                  backgroundColor: "#ffffff",
                }}
              >
                <span className="h2 fw-bold mb-0" style={{ color: scoreDialColor(scorecard.overallScore) }}>
                  {scorecard.overallScore}%
                </span>
                <span className="small text-muted" style={{ fontSize: "11px" }}>Interview Score</span>
              </div>
            </div>

            {/* 4 Multi-dimensional sub-scores */}
            <div className="col-md-9">
              <div className="row g-3">
                {[
                  { label: "Technical", value: scorecard.technicalScore },
                  { label: "Communication", value: scorecard.communicationScore },
                  { label: "Problem Solving", value: scorecard.problemSolvingScore },
                  { label: "Confidence", value: scorecard.confidenceScore },
                ].map((item) => (
                  <div className="col-6 col-md-3" key={item.label}>
                    <div className="border rounded p-3 bg-light h-100">
                      <span className="small fw-semibold text-muted d-block mb-1">{item.label}</span>
                      <div className="h4 fw-bold mb-2" style={{ color: scoreDialColor(item.value) }}>
                        {item.value}%
                      </div>
                      <div className="progress" style={{ height: "5px" }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${item.value}%`,
                            backgroundColor: scoreDialColor(item.value),
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Strong Areas & Needs Improvement */}
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className="border rounded p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <CheckCircle2 size={18} className="text-success" />
                  <h3 className="h6 fw-bold text-success mb-0">Strong Areas</h3>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {scorecard.strongAreas?.length > 0 ? (
                    scorecard.strongAreas.map((area) => (
                      <span key={area} className="badge bg-success bg-opacity-10 text-success border border-success px-2 py-1">
                        ✓ {area}
                      </span>
                    ))
                  ) : (
                    <span className="small text-muted">Keep practicing to build your core strengths.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="border rounded p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <AlertTriangle size={18} className="text-warning" />
                  <h3 className="h6 fw-bold text-dark mb-0">Needs Improvement</h3>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {scorecard.needsImprovement?.length > 0 ? (
                    scorecard.needsImprovement.map((area) => (
                      <span key={area} className="badge bg-warning bg-opacity-10 text-dark border border-warning px-2 py-1">
                        ⚠ {area}
                      </span>
                    ))
                  ) : (
                    <span className="small text-success">Excellent balance across all topics!</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Executive Feedback Coach Summary */}
          {scorecard.detailedFeedback && (
            <div className="border rounded p-4 mb-4 bg-light">
              <h3 className="h6 fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                Coach's Detailed Assessment
              </h3>
              <p className="small text-secondary mb-0" style={{ whiteSpace: "pre-line", lineHeight: "1.6" }}>
                {scorecard.detailedFeedback}
              </p>
            </div>
          )}

          {/* Question-by-Question Detailed Review Toggle */}
          <div className="border rounded p-3">
            <button
              className="btn btn-sm btn-outline-secondary w-100 d-flex justify-content-between align-items-center"
              type="button"
              onClick={() => setShowDetailedReview(!showDetailedReview)}
            >
              <span className="fw-semibold">
                {showDetailedReview ? "Hide" : "View"} Detailed Question-by-Question Feedback ({interview?.questions?.length || 0})
              </span>
              <span>{showDetailedReview ? "▲" : "▼"}</span>
            </button>

            {showDetailedReview && interview?.questions && (
              <div className="mt-3">
                {interview.questions.map((q, idx) => (
                  <div className="card border mb-3 p-3 bg-white" key={idx}>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge bg-light text-dark border">
                        Question {idx + 1} · {q.topic}
                      </span>
                      {q.score !== null && (
                        <span
                          className="badge"
                          style={{
                            backgroundColor: scoreDialColor(q.score * 10) + "20",
                            color: scoreDialColor(q.score * 10),
                          }}
                        >
                          Score: {q.score} / 10
                        </span>
                      )}
                    </div>
                    <strong className="d-block small text-dark mb-2">{q.question}</strong>
                    <div className="small text-muted p-2 rounded bg-light mb-2">
                      <strong>Your Spoken Response:</strong> {q.userAnswer || "No spoken answer recorded."}
                    </div>
                    {q.feedback && (
                      <div className="small text-secondary">
                        <strong>Feedback:</strong> {q.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
