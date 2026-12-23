import React, { useState, useEffect, useContext, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Bookmark as BookmarkIcon } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import ShareExperienceModal from "../components/ShareExperienceModal";
import { rememberListScroll, restoreListScroll } from "../utils/listNavigation";

const InterviewExperiences = () => {
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savedExperienceIds, setSavedExperienceIds] = useState(new Set());
  const search = searchParams.get("search") || "";
  const selectedCompany = searchParams.get("company") || "All";
  const selectedOutcome = searchParams.get("outcome") || "All";
  const selectedDifficulty = searchParams.get("difficulty") || "All";
  const experienceLevel = searchParams.get("experienceLevel") || "All";
  const jobType = searchParams.get("jobType") || "All";
  const sortBy = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1);
  const restorePosition = useRef(true);

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setSavedExperienceIds(new Set());
      return;
    }
    axios.get("/api/experiences/bookmarks/me", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then((res) => setSavedExperienceIds(new Set(res.data.data || [])))
      .catch((err) => console.error("Unable to load saved stories:", err));
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setLoadError("");
        const res = await axios.get("/api/experiences", {
          params: {
            search,
            company: selectedCompany,
            outcome: selectedOutcome,
            difficulty: selectedDifficulty,
            experienceLevel,
            jobType,
            sort: sortBy,
            page,
            limit: 20,
          },
          signal: controller.signal,
        });

        if (res.data.success) {
          setExperiences(res.data.experiences);
          setTotalCount(res.data.count || 0);
          setTotalPages(res.data.pages || 1);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Error fetching interview experiences:", err);
          setLoadError("Interview stories could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedCompany, selectedOutcome, selectedDifficulty, experienceLevel, jobType, sortBy, page]);

  useEffect(() => {
    if (!loading && restorePosition.current) {
      restorePosition.current = false;
      restoreListScroll("placementhub:experiences:scroll");
    }
  }, [loading]);

  const updateFilter = (key, value) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (!value || value === "All" || (key === "sort" && value === "newest")) next.delete(key);
      else next.set(key, value);
      if (key !== "page") next.delete("page");
      return next;
    }, { replace: true });
  };

  const rememberExperienceList = () => {
    rememberListScroll("placementhub:experiences:scroll");
  };

  const handleUpvote = async (expId, e) => {
    e.stopPropagation();
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to upvote interview experiences!");
      return;
    }

    try {
      const res = await axios.post(
        `/api/experiences/${expId}/upvote`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        // Optimistically update local upvote count
        setExperiences((prev) =>
          prev.map((exp) => {
            if (exp._id === expId) {
              const currentUserId = user?._id || user?.id;
              let newUpvotes = [...(exp.upvotes || [])];

              if (res.data.isUpvoted) {
                newUpvotes.push(currentUserId);
              } else {
                newUpvotes = newUpvotes.filter((u) => u.toString() !== currentUserId?.toString());
              }
              return { ...exp, upvotes: newUpvotes, upvotesCount: res.data.upvotesCount };
            }
            return exp;
          })
        );
      }
    } catch (err) {
      console.error("Error upvoting:", err);
    }
  };

  const toggleExperienceBookmark = async (event, experienceId) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return;

    const wasSaved = savedExperienceIds.has(experienceId);
    setSavedExperienceIds((current) => {
      const next = new Set(current);
      if (wasSaved) next.delete(experienceId);
      else next.add(experienceId);
      return next;
    });
    try {
      await axios.post(`/api/experiences/${experienceId}/bookmark`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
    } catch {
      setSavedExperienceIds((current) => {
        const next = new Set(current);
        if (wasSaved) next.add(experienceId);
        else next.delete(experienceId);
        return next;
      });
    }
  };

  const handleExperienceSubmitted = () => {
    setIsModalOpen(false);
    setNoticeMessage("Your story was submitted for moderation and will appear after review.");
  };

  const getOutcomeBadge = (outcome) => {
    switch (outcome) {
      case "Offered":
        return "bg-success text-white";
      case "Rejected":
        return "bg-danger text-white";
      case "Pending":
        return "bg-warning text-dark";
      case "Declined":
        return "bg-secondary text-white";
      case "Selected":
        return "bg-success text-white";
      case "Not reported":
        return "bg-light text-secondary border";
      default:
        return "bg-info text-dark";
    }
  };

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case "Easy":
        return "bg-success-subtle text-success border-success";
      case "Medium":
        return "bg-warning-subtle text-warning-emphasis border-warning";
      case "Hard":
      case "Very Hard":
        return "bg-danger-subtle text-danger border-danger";
      default:
        return "bg-light text-dark";
    }
  };

  const companiesList = [
    "All",
    "Google",
    "Amazon",
    "Microsoft",
    "Uber",
    "Meta",
    "Netflix",
    "Apple",
    "Adobe",
    "Atlassian",
    "Swiggy",
    "Razorpay",
    "Flipkart",
    "Goldman Sachs",
    "Oracle",
  ];

  return (
    <div className="container py-4">
      {/* Hero Header */}
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 mb-4 text-white overflow-hidden position-relative" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)" }}>
        <div className="row align-items-center position-relative" style={{ zIndex: 2 }}>
          <div className="col-lg-8">
            <span className="badge bg-primary text-white px-3 py-2 rounded-pill fw-bold mb-3 shadow-sm" style={{ fontSize: "14px" }}>
              🗣️ Community Interview Hub
            </span>
            <h1 className="display-5 fw-extrabold text-white mb-2" style={{ color: "#ffffff", letterSpacing: "-0.5px" }}>
              Real Interview Experiences
            </h1>
            <p className="lead text-light mb-4" style={{ color: "#f1f5f9", fontSize: "18px", opacity: 0.95 }}>
              Browse attributed candidate reports and community stories. Reported interview dates remain distinct from posting dates.
            </p>

            <div className="d-flex flex-wrap gap-2">
              <button
                className="btn btn-primary btn-lg rounded-pill px-4 fw-bold shadow"
                onClick={() => setIsModalOpen(true)}
              >
                + Share Your Experience
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          {/* Search Box */}
          <div className="col-lg-3">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">🔍</span>
              <input
                type="text"
                className="form-control border-start-0 bg-light"
                placeholder="Search by company, role, or keyword..."
                value={search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>
          </div>

          {/* Company Filter */}
          <div className="col-sm-6 col-lg-2">
            <select
              className="form-select bg-light"
              value={selectedCompany}
              aria-label="Filter by company"
              onChange={(e) => updateFilter("company", e.target.value)}
            >
              <option value="All">All Companies</option>
              {companiesList.filter((c) => c !== "All").map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Outcome Filter */}
          <div className="col-sm-6 col-lg-1">
            <select
              className="form-select bg-light"
              value={selectedOutcome}
              aria-label="Filter by reported outcome"
              onChange={(e) => updateFilter("outcome", e.target.value)}
            >
              <option value="All">All Outcomes</option>
              <option value="Offered">Offered 🎉</option>
              <option value="Rejected">Rejected</option>
              <option value="Pending">Pending</option>
              <option value="Selected">Selected</option>
              <option value="Not reported">Outcome not reported</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="col-sm-6 col-lg-1">
            <select
              className="form-select bg-light"
              value={selectedDifficulty}
              aria-label="Filter by reported difficulty"
              onChange={(e) => updateFilter("difficulty", e.target.value)}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Very Hard">Very Hard</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="col-sm-6 col-lg-2">
            <select className="form-select bg-light" value={experienceLevel} aria-label="Filter by experience level" onChange={(e) => updateFilter("experienceLevel", e.target.value)}>
              <option value="All">All levels</option>
              <option value="Fresher">Fresher</option>
              <option value="Entry-level">Entry-level</option>
              <option value="Internship">Internship</option>
              <option value="Student">Student programs</option>
            </select>
          </div>

          <div className="col-sm-6 col-lg-2">
            <select className="form-select bg-light" value={jobType} aria-label="Filter by opportunity type" onChange={(e) => updateFilter("jobType", e.target.value)}>
              <option value="All">All types</option>
              <option value="Internship">Internship</option>
              <option value="Full-Time">Full-time</option>
              <option value="Co-Op">Co-op</option>
              <option value="Scholarship">Scholarship</option>
            </select>
          </div>

          <div className="col-sm-6 col-lg-1">
            <select
              className="form-select bg-light"
              value={sortBy}
              aria-label="Sort interview stories"
              onChange={(e) => updateFilter("sort", e.target.value)}
            >
              <option value="newest">Latest</option>
              <option value="upvotes">Helpful</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>
      </div>

      {noticeMessage && <div className="alert alert-success" role="status">{noticeMessage}</div>}

      {/* Experience Cards Feed */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading interview experiences...</span>
          </div>
          <p className="text-muted mt-2">Fetching community experiences...</p>
        </div>
      ) : loadError && !experiences.length ? (
        <div className="alert alert-danger" role="alert">
          {loadError} <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={() => updateFilter("page", String(page))}>Retry</button>
        </div>
      ) : experiences.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <h4 className="fw-bold text-dark mb-2">No Interview Experiences Found</h4>
          <p className="text-muted">Try adjusting your search terms or filters.</p>
          <div>
            <button className="btn btn-outline-primary rounded-pill px-4" onClick={() => setSearchParams({}, { replace: true })}>
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {experiences.map((exp) => {
            const currentUserId = user?._id || user?.id;
            const isUpvoted = exp.upvotes?.some((u) => u.toString() === currentUserId?.toString());

            return (
              <div key={exp._id} className="col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white hover-shadow transition-all d-flex flex-column justify-content-between">
                  <div>
                    {/* Header: Company & Outcome */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="d-flex align-items-center gap-3">
                        {exp.companyLogo ? (
                          <img
                            src={exp.companyLogo}
                            alt={exp.company}
                            className="rounded-3 border p-1 bg-white"
                            style={{ width: "42px", height: "42px", objectFit: "contain" }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              if (e.currentTarget.nextSibling) {
                                e.currentTarget.nextSibling.style.display = "flex";
                              }
                            }}
                          />
                        ) : null}
                        <div
                          className="rounded-3 bg-primary-subtle text-primary fw-bold align-items-center justify-content-center"
                          style={{
                            width: "42px",
                            height: "42px",
                            display: exp.companyLogo ? "none" : "flex",
                          }}
                        >
                          {exp.company?.[0] || "C"}
                        </div>
                        <div>
                          <h6 className="fw-bold text-dark mb-0">{exp.company}</h6>
                          <span className="small text-muted">{exp.role}</span>
                        </div>
                      </div>

                      <span className={`badge ${getOutcomeBadge(exp.outcome)} px-3 py-2 rounded-pill small fw-semibold`}>
                        {exp.outcome === "Not reported" ? "Outcome not reported" : exp.outcome}
                      </span>
                    </div>

                    {/* Title */}
                    <h5 className="fw-bold text-dark mb-2">
                      <Link
                        to={`/experiences/${exp._id}`}
                        state={{ backTo: `${location.pathname}${location.search}` }}
                        onClick={rememberExperienceList}
                        className="text-decoration-none text-dark hover-primary"
                      >
                        {exp.title}
                      </Link>
                    </h5>

                    {/* Summary snippet */}
                    <p className="small text-muted mb-3" style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {exp.summary}
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-2">
                      <span className="badge bg-info-subtle text-info-emphasis border">{exp.sourceStatus}</span>
                      <span className="badge bg-light text-dark border">{exp.experienceLevel || "Level not reported"}</span>
                      <span className="badge bg-light text-dark border">
                        {exp.interviewDate ? `Interviewed ${new Date(exp.interviewDate).toLocaleDateString()}` : "Interview date not reported"}
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <span className={`badge border ${getDifficultyBadge(exp.overallDifficulty)} small`}>
                        Difficulty: {exp.overallDifficulty === "Not reported" ? "Not reported" : exp.overallDifficulty}
                      </span>
                      <span className="badge bg-light text-dark border small">
                        🧩 {exp.rounds?.length || 0} Rounds
                      </span>
                    </div>
                  </div>

                  {/* Bottom Footer */}
                  <div className="pt-3 border-top d-flex justify-content-between align-items-center mt-3">
                    <div className="small text-muted">
                      <span>By <strong>{exp.user?.name || "Student Alumni"}</strong></span>
                      <span className="mx-1">•</span>
                      <span>Shared {new Date(exp.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <button
                        className={`btn btn-sm ${isUpvoted ? "btn-primary" : "btn-outline-secondary"} rounded-pill px-3 py-1 d-flex align-items-center gap-1`}
                        onClick={(e) => handleUpvote(exp._id, e)}
                        title="Upvote experience"
                      >
                        <span>🔥</span>
                        <span>{exp.upvotes?.length || 0}</span>
                      </button>

                      {user && (
                        <button
                          className="btn btn-sm btn-outline-secondary p-2"
                          onClick={(event) => toggleExperienceBookmark(event, exp._id)}
                          aria-label={savedExperienceIds.has(exp._id) ? "Remove saved story" : "Save story for later"}
                          aria-pressed={savedExperienceIds.has(exp._id)}
                          title={savedExperienceIds.has(exp._id) ? "Remove saved story" : "Save for later"}
                        >
                          <BookmarkIcon size={16} fill={savedExperienceIds.has(exp._id) ? "currentColor" : "none"} />
                        </button>
                      )}

                      <Link
                        to={`/experiences/${exp._id}`}
                        state={{ backTo: `${location.pathname}${location.search}` }}
                        onClick={rememberExperienceList}
                        className="btn btn-outline-primary btn-sm rounded-pill px-3"
                      >
                        Read Story →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {loadError && experiences.length > 0 && <p className="small text-success mt-3" role="status">{loadError}</p>}
      {!loading && totalPages > 1 && (
        <nav className="d-flex justify-content-between align-items-center mt-4" aria-label="Interview story pages">
          <button type="button" className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => updateFilter("page", String(page - 1))}>Previous</button>
          <span className="small text-muted">Page {page} of {totalPages} · {totalCount} stories</span>
          <button type="button" className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => updateFilter("page", String(page + 1))}>Next</button>
        </nav>
      )}

      {/* Share Experience Modal */}
      <ShareExperienceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onExperienceSubmitted={handleExperienceSubmitted}
      />
    </div>
  );
};

export default InterviewExperiences;
