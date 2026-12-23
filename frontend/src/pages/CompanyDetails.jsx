import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import BackButton from "../components/BackButton";
import { AuthContext } from "../context/AuthContext";

const preparationChecklist = [
  { key: "aptitude", label: "Practice timed aptitude and reasoning sets" },
  { key: "coding", label: "Practice coding fundamentals and data structures" },
  { key: "core-cs", label: "Review core computer science and SQL" },
  { key: "projects", label: "Prepare clear explanations of your projects" },
  { key: "behavioral", label: "Prepare behavioral examples from your own experience" },
];

const CompanyDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checklist, setChecklist] = useState(preparationChecklist.map((item) => ({ ...item, completed: false })));
  const [progressError, setProgressError] = useState("");
  const validTabs = ["rounds", "questions", "jobs", "stories"];
  const requestedTab = searchParams.get("tab");
  const activeTab = validTabs.includes(requestedTab) ? requestedTab : "rounds";

  const selectTab = (tab) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (tab === "rounds") next.delete("tab");
      else next.set("tab", tab);
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/companies/${id}`);
        setData(res.data);
      } catch (err) {
        console.error("Error loading company details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyDetails();
  }, [id]);

  useEffect(() => {
    if (!user) {
      setChecklist(preparationChecklist.map((item) => ({ ...item, completed: false })));
      return;
    }

    const token = localStorage.getItem("token");
    axios.get(`/api/companies/${id}/progress`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      const saved = new Map((res.data.data || []).map((item) => [item.key, item.completed]));
      setChecklist(preparationChecklist.map((item) => ({ ...item, completed: saved.get(item.key) || false })));
    }).catch(() => setProgressError("Preparation progress could not be loaded."));
  }, [id, user]);

  const updateChecklist = async (key, completed) => {
    const next = checklist.map((item) => item.key === key ? { ...item, completed } : item);
    setChecklist(next);
    setProgressError("");
    try {
      await axios.put(`/api/companies/${id}/progress`, {
        checklist: next.map(({ key: itemKey, completed: isCompleted }) => ({ key: itemKey, completed: isCompleted })),
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
    } catch {
      setChecklist(checklist);
      setProgressError("Progress was not saved. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading company details...</span>
        </div>
        <p className="text-muted mt-2">Loading interview roadmap...</p>
      </div>
    );
  }

  if (!data || !data.company) {
    return (
      <div className="container py-5 text-center">
        <h4>Company not found</h4>
        <BackButton fallbackTo="/companies" label="Back to companies" className="btn-primary mt-3" />
      </div>
    );
  }

  const { company, jobs, questions, resources = [], experiences = [] } = data;

  return (
    <div className="container py-4">
      {/* Breadcrumb / Back button */}
      <div className="mb-3">
        <BackButton fallbackTo="/companies" label="Back to companies" className="btn-link text-muted small fw-semibold" />
      </div>

      {/* Company Header Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <div className="row align-items-center">
          <div className="col-md-7 d-flex align-items-center gap-4">
            {company.logo ? (
              <div
                className="bg-white border rounded-3 p-3 d-flex align-items-center justify-content-center shadow-sm"
                style={{ width: "80px", height: "80px" }}
              >
                <img
                  src={company.logo}
                  alt={company.name}
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                    if (event.currentTarget.nextSibling) event.currentTarget.nextSibling.style.display = "flex";
                  }}
                />
                <span className="company-logo-fallback" style={{ display: "none" }} aria-hidden="true">{company.name[0]}</span>
              </div>
            ) : (
              <div
                className="bg-primary text-white fw-bold rounded-3 d-flex align-items-center justify-content-center fs-2"
                style={{ width: "80px", height: "80px" }}
              >
                {company.name[0]}
              </div>
            )}
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <h1 className="h3 fw-bold mb-0 text-dark">{company.name}</h1>
              </div>
              <p className="text-muted small mb-2">
                {company.industry}
              </p>
              <div className="d-flex flex-wrap gap-2">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-secondary btn-sm py-1 px-2 small"
                  >
                    Official careers page <span aria-hidden="true">↗</span>
                  </a>
                )}
                <span className="small text-muted align-self-center">
                  {company.sourceStatus === "reviewed" && company.reviewedAt
                    ? `Careers page checked ${new Date(company.reviewedAt).toLocaleDateString()}`
                    : "Hiring details not verified"}
                </span>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {(company.companyTypes || []).map((type) => (
                  <span key={type} className="badge bg-light text-secondary border">{type}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="col-md-5 mt-3 mt-md-0 text-md-end">
            <div className="d-inline-flex gap-2">
              <span className="badge bg-primary-subtle text-primary p-2 px-3 rounded-3 text-start">
                <div className="fs-5 fw-bold">{company.evidenceItems?.length || 0}</div>
                <div className="small">Sourced details</div>
              </span>
              <span className="badge bg-success-subtle text-success p-2 px-3 rounded-3 text-start">
                <div className="fs-5 fw-bold">{questions?.length || 0}</div>
                <div className="small">Questions</div>
              </span>
              <span className="badge bg-info-subtle text-info-emphasis p-2 px-3 rounded-3 text-start">
                <div className="fs-5 fw-bold">{jobs?.length || 0}</div>
                <div className="small">Openings</div>
              </span>
              <span className="badge bg-warning-subtle text-warning-emphasis p-2 px-3 rounded-3 text-start">
                <div className="fs-5 fw-bold">{experiences?.length || 0}</div>
                <div className="small">Stories</div>
              </span>
            </div>
          </div>
        </div>

        <hr className="my-4 text-muted" />

        <p className="text-secondary mb-0">{company.description}</p>
      </div>

      {/* Tabs */}
      <div className="d-flex border-bottom mb-4 overflow-auto">
        <button
          className={`btn pb-3 px-4 fw-semibold rounded-0 border-0 text-nowrap ${
            activeTab === "rounds"
              ? "text-primary border-bottom border-primary border-3"
              : "text-muted"
          }`}
          onClick={() => selectTab("rounds")}
        >
          Preparation roadmap
        </button>
        <button
          className={`btn pb-3 px-4 fw-semibold rounded-0 border-0 text-nowrap ${
            activeTab === "questions"
              ? "text-primary border-bottom border-primary border-3"
              : "text-muted"
          }`}
          onClick={() => selectTab("questions")}
        >
          💻 Practice Problems ({questions?.length || 0})
        </button>
        <button
          className={`btn pb-3 px-4 fw-semibold rounded-0 border-0 text-nowrap ${
            activeTab === "jobs"
              ? "text-primary border-bottom border-primary border-3"
              : "text-muted"
          }`}
          onClick={() => selectTab("jobs")}
        >
          💼 Off-Campus Openings ({jobs?.length || 0})
        </button>
        <button
          className={`btn pb-3 px-4 fw-semibold rounded-0 border-0 text-nowrap ${
            activeTab === "stories"
              ? "text-primary border-bottom border-primary border-3"
              : "text-muted"
          }`}
          onClick={() => selectTab("stories")}
        >
          🗣️ Interview Stories ({experiences?.length || 0})
        </button>
      </div>

      {/* Tab 1: Evidence and preparation roadmap */}
      {activeTab === "rounds" && (
        <div>
          <div className="alert alert-info d-flex gap-2 align-items-start">
            <span className="fw-bold">Hiring process:</span>
            <span>No employer-confirmed fresher interview process is published on this profile. Check the official careers page for vacancy-specific requirements.</span>
          </div>
          {(company.evidenceItems || []).map((item, index) => (
            <article key={`${item.topic}-${index}`} className="border-bottom py-3">
              <div className="d-flex justify-content-between gap-3 flex-wrap">
                <h3 className="h6 fw-bold mb-1">{item.topic}</h3>
                <span className="badge bg-light text-dark border">{item.evidenceType}</span>
              </div>
              <p className="mb-1 text-secondary">{item.value}</p>
              {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Source</a>}
              {item.reviewedAt && <span className="small text-muted ms-2">Checked {new Date(item.reviewedAt).toLocaleDateString()}</span>}
            </article>
          ))}

          <div className="mt-4">
            <h2 className="h5 fw-bold">Suggested preparation roadmap</h2>
            <p className="text-muted small">General PlacementHub guidance, not a confirmed {company.name} hiring pattern.</p>
            <div className="row g-3">
              {[
                { title: "Aptitude", text: "Practice arithmetic, logical reasoning, and reading comprehension with timed sets." },
                { title: "Coding", text: "Review arrays, strings, hash maps, trees, and complexity; solve problems in your preferred language." },
                { title: "Core CS", text: "Refresh OOP, databases and SQL, operating systems, and networking fundamentals." },
                { title: "Projects and HR", text: "Explain your own project decisions, contributions, trade-offs, and learning using concrete examples." },
              ].map((section) => (
                <div className="col-md-6" key={section.title}>
                  <section className="h-100 border rounded-3 p-3">
                    <h3 className="h6 fw-bold">{section.title}</h3>
                    <p className="small text-secondary mb-0">{section.text}</p>
                  </section>
                </div>
              ))}
            </div>
            <section className="mt-4 border-top pt-4" aria-labelledby="company-checklist-title">
              <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-2">
                <h2 id="company-checklist-title" className="h5 fw-bold mb-0">Your preparation checklist</h2>
                <span className="small text-muted">{checklist.filter((item) => item.completed).length} of {checklist.length} complete</span>
              </div>
              {!user && <p className="small text-muted">Sign in to save your progress across devices. <Link to="/login">Sign in</Link></p>}
              {progressError && <p className="small text-danger" role="alert">{progressError}</p>}
              <div className="row g-2">
                {checklist.map((item) => (
                  <label key={item.key} className="col-md-6 d-flex align-items-start gap-2 border rounded-3 p-3">
                    <input
                      className="form-check-input mt-1"
                      type="checkbox"
                      checked={item.completed}
                      disabled={!user}
                      onChange={(event) => updateChecklist(item.key, event.target.checked)}
                    />
                    <span className="small">{item.label}</span>
                  </label>
                ))}
              </div>
            </section>
            <section className="mt-4 border-top pt-4" aria-labelledby="company-resources-title">
              <h2 id="company-resources-title" className="h5 fw-bold">Preparation resources</h2>
              <p className="small text-muted">General PlacementHub resources, not employer-endorsed. Confirm details in the original source.</p>
              {resources.length ? (
                <ul className="list-group list-group-flush">
                  {resources.map((resource) => (
                    <li key={resource._id} className="list-group-item px-0 d-flex justify-content-between align-items-start gap-3">
                      <div>
                        <a href={resource.url} target="_blank" rel="noreferrer" className="fw-semibold">{resource.title}</a>
                        <p className="small text-muted mb-0">{resource.description}</p>
                      </div>
                      <span className="badge bg-light text-secondary border">{resource.source || resource.category}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small text-muted">No linked resources yet. <Link to="/resources">Browse the resource library</Link>.</p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Tab 2: Practice Problems */}
      {activeTab === "questions" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h4 className="fw-bold text-dark mb-1">
                Related Practice Problems
              </h4>
              <p className="text-muted small mb-0">
                These are linked to the company profile in the practice library; this does not confirm they were asked by the employer.
              </p>
            </div>
            <Link to="/practice" className="btn btn-outline-primary btn-sm rounded-pill px-3">
              Explore All Practice Hub →
            </Link>
          </div>

          {questions?.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-4 border">
              <p className="text-muted">No specific practice problems linked yet.</p>
              <Link to="/practice" className="btn btn-primary btn-sm">
                Browse Full Practice Library
              </Link>
            </div>
          ) : (
            <div className="row g-3">
              {questions.map((q) => (
                <div key={q._id} className="col-12">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                    <div className="row align-items-center">
                      <div className="col-md-6">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <Link
                            to={`/practice/${q._id}`}
                            className="text-decoration-none fw-bold text-dark fs-6"
                          >
                            {q.title}
                          </Link>
                          <span
                            className={`badge ${
                              q.difficulty === "Easy"
                                ? "bg-success-subtle text-success"
                                : q.difficulty === "Medium"
                                ? "bg-warning-subtle text-warning-emphasis"
                                : "bg-danger-subtle text-danger"
                            } rounded-pill px-2 py-1 small`}
                          >
                            {q.difficulty}
                          </span>
                        </div>
                        <div className="d-flex flex-wrap gap-1">
                          <span className="badge bg-light text-secondary border small">
                            {q.category}
                          </span>
                          {q.tags?.map((t, i) => (
                            <span key={i} className="badge bg-light text-muted border small">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="col-md-3 text-muted small my-2 my-md-0">
                        Acceptance: <span className="fw-semibold text-dark">{q.acceptanceRate}%</span>
                      </div>

                      <div className="col-md-3 text-md-end">
                        <Link
                          to={`/practice/${q._id}`}
                          className="btn btn-primary btn-sm rounded-pill px-4 fw-semibold"
                        >
                          Solve Challenge →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Open Positions */}
      {activeTab === "jobs" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h4 className="fw-bold text-dark mb-1">Active Job Openings</h4>
              <p className="text-muted small mb-0">
                Open job listings currently shown in PlacementHub. Confirm role details and eligibility on the employer site.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-outline-primary btn-sm rounded-pill px-3">
              View All Jobs Hub →
            </Link>
          </div>

          {jobs?.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-4 border">
              <p className="text-muted">No open vacancies at this time. Check back soon!</p>
              <Link to="/jobs" className="btn btn-primary btn-sm">
                Explore Other Jobs
              </Link>
            </div>
          ) : (
            <div className="row g-3">
              {jobs.map((job) => (
                <div key={job._id} className="col-12">
                  <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="fw-bold text-dark mb-1">{job.title}</h5>
                        <div className="text-muted small">
                          📍 {job.location} • 💼 {job.employmentType} • ⏱ {job.experience}
                        </div>
                      </div>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-semibold"
                      >
                        View & Apply →
                      </Link>
                    </div>
                    <p className="text-secondary small mb-3">{job.description}</p>
                    <div className="d-flex flex-wrap gap-1">
                      {job.skills?.map((s, i) => (
                        <span key={i} className="badge bg-light text-primary border small">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Interview Stories */}
      {activeTab === "stories" && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h4 className="fw-bold text-dark mb-1">Candidate Interview Stories</h4>
              <p className="text-muted small mb-0">
                Candidate-reported accounts. Dates and source status are shown when available.
              </p>
            </div>
            <Link to="/experiences" className="btn btn-outline-primary btn-sm rounded-pill px-3">
              Browse All Stories →
            </Link>
          </div>

          {experiences?.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-4 border">
              <p className="text-muted">No specific interview stories yet for {company.name}.</p>
              <Link to="/experiences" className="btn btn-primary btn-sm rounded-pill px-4">
                Share the First Experience
              </Link>
            </div>
          ) : (
            <div className="row g-3">
              {experiences.map((exp) => (
                <div key={exp._id} className="col-12">
                  <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <h5 className="fw-bold text-dark mb-0">{exp.title}</h5>
                          <span className={`badge ${exp.outcome === "Offered" ? "bg-success" : "bg-danger"} rounded-pill`}>
                            {exp.outcome}
                          </span>
                        </div>
                        <div className="text-muted small">
                          💼 {exp.role} • 📍 {exp.location} • 📅 Batch {exp.batchYear} • ⏱ {exp.rounds?.length || 0} Rounds
                        </div>
                      </div>
                      <Link
                        to={`/experiences/${exp._id}`}
                        className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-semibold"
                      >
                        Read Full Story →
                      </Link>
                    </div>
                    <p className="text-secondary small mb-3">{exp.summary}</p>
                    <div className="d-flex flex-wrap gap-1">
                      {exp.tags?.map((tag, i) => (
                        <span key={i} className="badge bg-light text-secondary border small">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompanyDetails;
