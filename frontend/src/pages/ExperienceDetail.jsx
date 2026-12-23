import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Bookmark as BookmarkIcon, Flag } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import BackButton from "../components/BackButton";

const ExperienceDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [experience, setExperience] = useState(null);
  const [relatedProblems, setRelatedProblems] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchExperienceDetail();
  }, [id]);

  useEffect(() => {
    if (!user) {
      setIsSaved(false);
      return;
    }
    axios.get("/api/experiences/bookmarks/me", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then((res) => setIsSaved((res.data.data || []).includes(id))).catch(() => {});
  }, [id, user]);

  const fetchExperienceDetail = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/experiences/${id}`);
      if (res.data.success) {
        setExperience(res.data.experience);
        setRelatedProblems(res.data.relatedProblems || []);
      }
    } catch (err) {
      console.error("Error fetching experience detail:", err);
      setErrorMsg("Interview experience not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to upvote this experience!");
      return;
    }

    try {
      const res = await axios.post(
        `/api/experiences/${id}/upvote`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        const currentUserId = user?._id || user?.id;
        let updatedUpvotes = [...(experience.upvotes || [])];

        if (res.data.isUpvoted) {
          updatedUpvotes.push(currentUserId);
        } else {
          updatedUpvotes = updatedUpvotes.filter((u) => u.toString() !== currentUserId?.toString());
        }

        setExperience({ ...experience, upvotes: updatedUpvotes });
      }
    } catch (err) {
      console.error("Error toggling upvote:", err);
    }
  };

  const toggleSaved = async () => {
    if (!user) return;
    const next = !isSaved;
    setIsSaved(next);
    try {
      await axios.post(`/api/experiences/${id}/bookmark`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
    } catch {
      setIsSaved(!next);
      setFeedbackMessage("Could not update saved stories. Please try again.");
    }
  };

  const reportStory = async () => {
    if (!user) return;
    const reason = window.prompt("Why should moderators review this story?");
    if (!reason?.trim()) return;
    try {
      await axios.post(`/api/experiences/${id}/report`, { reason }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setFeedbackMessage("Report sent to moderators.");
    } catch (error) {
      setFeedbackMessage(error.response?.data?.message || "Could not submit report.");
    }
  };

  const getOutcomeBadge = (outcome) => {
    switch (outcome) {
      case "Offered":
        return "bg-success text-white";
      case "Rejected":
        return "bg-danger text-white";
      case "Pending":
        return "bg-warning text-dark";
      case "Selected":
        return "bg-success text-white";
      case "Not reported":
        return "bg-light text-secondary border";
      default:
        return "bg-secondary text-white";
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading story...</span>
        </div>
        <p className="text-muted mt-2">Loading detailed interview breakdown...</p>
      </div>
    );
  }

  if (errorMsg || !experience) {
    return (
      <div className="container py-5 text-center">
        <h4 className="fw-bold text-dark mb-3">{errorMsg || "Story Not Found"}</h4>
        <BackButton fallbackTo="/experiences" label="Back to interview stories" className="btn-primary rounded-pill px-4" />
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isUpvoted = experience.upvotes?.some((u) => u.toString() === currentUserId?.toString());

  return (
    <div className="container py-4">
      {/* Top Back Navigation */}
      <div className="mb-3">
        <BackButton fallbackTo="/experiences" label="Back to interview stories" className="btn-link text-muted small fw-semibold" />
      </div>

      <div className="row g-4">
        {/* Main Article Content */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white mb-4">
            {/* Header: Company & Outcome */}
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="d-flex align-items-center gap-3">
                {experience.companyLogo ? (
                  <img
                    src={experience.companyLogo}
                    alt={experience.company}
                    className="rounded-3 border p-1"
                    style={{ width: "56px", height: "56px", objectFit: "contain" }}
                  />
                ) : (
                  <div
                    className="rounded-3 bg-primary-subtle text-primary fw-bold display-6 d-flex align-items-center justify-content-center"
                    style={{ width: "56px", height: "56px" }}
                  >
                    {experience.company?.[0]}
                  </div>
                )}
                <div>
                  <h3 className="h4 fw-bold text-dark mb-0">{experience.company}</h3>
                  <span className="text-muted fw-semibold">{experience.role}</span>
                </div>
              </div>

              <span className={`badge ${getOutcomeBadge(experience.outcome)} px-3 py-2 rounded-pill fs-6`}>
                {experience.outcome === "Not reported" ? "Outcome not reported" : experience.outcome}
              </span>
            </div>

            {/* Title */}
            <h1 className="h3 fw-bold text-dark mb-3">{experience.title}</h1>

            {/* Author & Meta */}
            <div className="d-flex flex-wrap align-items-center gap-3 pb-3 mb-4 border-bottom text-muted small">
              <div className="d-flex align-items-center gap-2">
                <span className="fw-bold text-dark">{experience.sourceType === "Public-candidate-report" ? "Candidate-reported story" : (experience.user?.name || "Community member")}</span>
                <span className="badge bg-info-subtle text-info-emphasis border">{experience.sourceStatus}</span>
              </div>
              {experience.interviewDate && <span>Interviewed {new Date(experience.interviewDate).toLocaleDateString()}</span>}
              {experience.reportedAt && <span>Source report {new Date(experience.reportedAt).toLocaleDateString()}</span>}
              {experience.location && experience.location !== "Not reported" && <span>{experience.location}</span>}
              {experience.sourceUrl && <a href={experience.sourceUrl} target="_blank" rel="noreferrer">Original source ↗</a>}
            </div>

            {/* Overall Executive Summary */}
            <div className="mb-5">
              <h5 className="fw-bold text-dark mb-3">📌 Executive Summary</h5>
              <div className="p-3 bg-light rounded-3 border text-secondary" style={{ lineHeight: "1.7", whiteSpace: "pre-line" }}>
                {experience.summary}
              </div>
            </div>

            {relatedProblems.length > 0 && (
              <section className="mb-4" aria-labelledby="related-problems-title">
                <h2 id="related-problems-title" className="h5 fw-bold">Related practice problems</h2>
                <div className="list-group">
                  {relatedProblems.map((problem) => (
                    <Link key={problem._id} to={`/practice/${problem._id}`} className="list-group-item list-group-item-action d-flex justify-content-between gap-2">
                      <span>{problem.title}</span><span className="small text-muted">{problem.difficulty}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Round-by-Round Timeline */}
            <div className="mb-4">
              <h5 className="fw-bold text-dark mb-4">🧩 Round-by-Round Breakdown</h5>

              {experience.rounds && experience.rounds.length > 0 ? (
                <div className="timeline">
                  {experience.rounds.map((round, idx) => (
                    <div key={idx} className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-light border-start border-4 border-primary">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="fw-bold text-dark mb-0">{round.roundName}</h6>
                        <span className="badge bg-primary-subtle text-primary small">
                          {round.roundType}
                        </span>
                      </div>

                      <p className="text-secondary small mb-3">{round.description}</p>

                      {/* Questions Asked */}
                      {round.questionsAsked && round.questionsAsked.length > 0 && (
                        <div className="mb-3">
                          <span className="small fw-bold text-dark d-block mb-1">❓ Questions Asked:</span>
                          <ul className="list-group list-group-flush rounded-3 border">
                            {round.questionsAsked.map((q, qIdx) => (
                              <li key={qIdx} className="list-group-item bg-white small font-monospace text-dark py-2">
                                • {q}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Round Tips */}
                      {round.tips && (
                        <div className="p-3 bg-warning-subtle rounded-3 border border-warning-subtle small text-dark">
                          <strong>💡 Pro-Tip for this round:</strong> {round.tips}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No specific round breakdown details provided.</p>
              )}
            </div>

            {/* Tags */}
            {experience.tags && experience.tags.length > 0 && (
              <div className="pt-3 border-top d-flex flex-wrap gap-2">
                {experience.tags.map((tag, idx) => (
                  <span key={idx} className="badge bg-light text-muted border px-3 py-2 rounded-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Summary Card */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white sticky-top" style={{ top: "90px" }}>
            <h5 className="fw-bold text-dark mb-3">Quick Overview</h5>

            <ul className="list-group list-group-flush mb-4 small">
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Target Company:</span>
                <span className="fw-semibold text-dark">{experience.company}</span>
              </li>
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Role:</span>
                <span className="fw-semibold text-dark">{experience.role}</span>
              </li>
              {experience.batchYear && (
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted">Graduation batch:</span>
                  <span className="fw-semibold text-dark">{experience.batchYear}</span>
                </li>
              )}
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Interview date:</span>
                <span className="fw-semibold text-dark">{experience.interviewDate ? new Date(experience.interviewDate).toLocaleDateString() : "Not reported"}</span>
              </li>
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Job Type:</span>
                <span className="fw-semibold text-dark">{experience.jobType}</span>
              </li>
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Overall Difficulty:</span>
                <span className="fw-semibold text-dark">{experience.overallDifficulty}</span>
              </li>
              <li className="list-group-item px-0 d-flex justify-content-between">
                <span className="text-muted">Total Rounds:</span>
                <span className="fw-semibold text-dark">{experience.rounds?.length || 0} Rounds</span>
              </li>
            </ul>

            {/* Upvote Button */}
            <div className="d-grid mb-3">
              <button
                className={`btn btn-lg ${isUpvoted ? "btn-primary" : "btn-outline-primary"} rounded-pill fw-bold d-flex align-items-center justify-content-center gap-2`}
                onClick={handleUpvote}
              >
                <span>🔥</span>
                <span>{isUpvoted ? "Upvoted!" : "Upvote Experience"}</span>
                <span className="badge bg-white text-primary rounded-circle ms-1">
                  {experience.upvotes?.length || 0}
                </span>
              </button>
            </div>

            {user && (
              <div className="d-flex gap-2 mb-3">
                <button type="button" className="btn btn-outline-secondary flex-fill d-inline-flex justify-content-center align-items-center gap-2" onClick={toggleSaved} aria-pressed={isSaved}>
                  <BookmarkIcon size={16} fill={isSaved ? "currentColor" : "none"} />
                  {isSaved ? "Saved" : "Save for later"}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={reportStory} aria-label="Report this story" title="Report this story">
                  <Flag size={16} />
                </button>
              </div>
            )}
            {feedbackMessage && <p className="small text-muted" role="status">{feedbackMessage}</p>}

            <p className="small text-muted text-center mb-0">
              Found this experience helpful? Upvote to help fellow candidates!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceDetail;
