import React, { useState, useEffect, useRef, useContext } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Bookmark as BookmarkIcon } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { rememberListScroll, restoreListScroll } from "../utils/listNavigation";
import {
  Briefcase,
  Code2,
  ChevronRight,
} from "lucide-react";

const Companies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const [companies, setCompanies] = useState([]);
  const [savedCompanyIds, setSavedCompanyIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const search = searchParams.get("search") || "";
  const companyType = searchParams.get("companyType") || "All";
  const industry = searchParams.get("industry") || "All";
  const sort = searchParams.get("sort") || "name";
  const [searchInput, setSearchInput] = useState(search);
  const restorePosition = useRef(true);

  useEffect(() => {
    if (!user) {
      setSavedCompanyIds(new Set());
      return;
    }

    axios.get("/api/companies/bookmarks/me", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then((res) => setSavedCompanyIds(new Set(res.data.data || [])))
      .catch((err) => console.error("Unable to load saved companies:", err));
  }, [user]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setLoadError("");
        const res = await axios.get("/api/companies", {
          params: { search, companyType, industry, sort },
        });
        setCompanies(res.data);
      } catch (err) {
        console.error("Error fetching companies:", err);
        setLoadError("Company directory could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [search, companyType, industry, sort]);

  useEffect(() => {
    if (!loading && restorePosition.current) {
      restorePosition.current = false;
      restoreListScroll("placementhub:companies:scroll");
    }
  }, [loading]);

  const updateFilter = (key, value) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (!value || value === "All") next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim());
  };

  const handleCompanyNavigation = () => {
    rememberListScroll("placementhub:companies:scroll");
  };

  const toggleCompanyBookmark = async (event, companyId) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return;

    const wasSaved = savedCompanyIds.has(companyId);
    setSavedCompanyIds((current) => {
      const next = new Set(current);
      if (wasSaved) next.delete(companyId);
      else next.add(companyId);
      return next;
    });

    try {
      await axios.post(`/api/companies/${companyId}/bookmark`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
    } catch {
      setSavedCompanyIds((current) => {
        const next = new Set(current);
        if (wasSaved) next.add(companyId);
        else next.delete(companyId);
        return next;
      });
    }
  };

  return (
    <div className="container py-4">
      {/* Hero Header */}
      <div className="p-4 p-md-5 mb-4 rounded-4 bg-white border shadow-sm">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <span className="badge bg-primary-subtle text-primary fw-semibold px-3 py-2 rounded-pill mb-2">
              🎯 Company-Wise Preparation
            </span>
            <h1 className="h2 fw-bold text-dark mb-2">
              Explore Companies
            </h1>
            <p className="text-muted mb-0 lead fs-6">
              Explore employer careers pages and build a preparation plan. Hiring details vary by role and location.
            </p>
          </div>
          <div className="col-lg-4 mt-3 mt-lg-0 text-lg-end">
            <div className="d-inline-flex gap-3 text-start">
              <div className="p-3 bg-light rounded-3 border">
                <div className="fw-bold fs-4 text-primary">{companies.length}</div>
                <div className="small text-muted">Companies</div>
              </div>
              <div className="p-3 bg-light rounded-3 border">
                <div className="fw-bold fs-4 text-success">{companies.filter((company) => company.website).length}</div>
                <div className="small text-muted">Career pages</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-lg-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">🔍</span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by company name or skills..."
                value={search}
                  onChange={(e) => setSearchInput(e.target.value)}
              />
              <button className="btn btn-primary" type="submit">
                Search
              </button>
            </div>
          </div>

          <div className="col-sm-6 col-lg-2">
            <select
              className="form-select"
              value={companyType}
              onChange={(e) => updateFilter("companyType", e.target.value)}
            >
              <option value="All">All company types</option>
              <option value="Service-based">Service-based</option>
              <option value="Product-based">Product-based</option>
              <option value="Startup">Startups</option>
              <option value="Multinational">Multinationals</option>
              <option value="Indian IT">Indian IT</option>
            </select>
          </div>

          <div className="col-sm-6 col-lg-2">
            <select className="form-select" value={industry} onChange={(e) => updateFilter("industry", e.target.value)}>
              <option value="All">All industries</option>
              {[...new Set(companies.map((company) => company.industry).filter(Boolean))].sort().map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <div className="col-sm-6 col-lg-2">
            <select className="form-select" value={sort} onChange={(e) => updateFilter("sort", e.target.value)}>
              <option value="name">Company name</option>
              <option value="newest">Recently added</option>
            </select>
          </div>
        </form>
      </div>

      {/* Companies Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading companies...</span>
          </div>
          <p className="text-muted mt-2">Loading company roadmaps...</p>
        </div>
      ) : loadError ? (
        <div className="alert alert-danger" role="alert">
          {loadError} <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={() => updateFilter("search", search)}>Retry</button>
        </div>
      ) : companies.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-3 border">
          <h4 className="text-muted">No companies found matching criteria.</h4>
          <button
            className="btn btn-outline-primary btn-sm mt-2"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {companies.map((comp) => (
            <div key={comp._id} className="col-md-6 col-lg-6">
              <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden position-relative">
                <div className="card-body p-4 d-flex flex-column">
                  {/* Card Header */}
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-3">
                      {comp.logo ? (
                        <div
                          className="bg-white border rounded-3 p-2 d-flex align-items-center justify-content-center"
                          style={{ width: "54px", height: "54px" }}
                        >
                          <img
                            src={comp.logo}
                            alt={comp.name}
                            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                              if (event.currentTarget.nextSibling) event.currentTarget.nextSibling.style.display = "flex";
                            }}
                          />
                          <span className="company-logo-fallback" style={{ display: "none" }} aria-hidden="true">{comp.name[0]}</span>
                        </div>
                      ) : (
                        <div
                          className="bg-primary text-white fw-bold rounded-3 d-flex align-items-center justify-content-center fs-4"
                          style={{ width: "54px", height: "54px" }}
                        >
                          {comp.name[0]}
                        </div>
                      )}
                      <div>
                        <h4 className="h5 fw-bold mb-0 text-dark">{comp.name}</h4>
                        <span className="small text-muted">{comp.industry}</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      {user && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary p-2"
                          onClick={(event) => toggleCompanyBookmark(event, comp._id)}
                          aria-label={savedCompanyIds.has(comp._id) ? `Remove ${comp.name} from saved companies` : `Save ${comp.name}`}
                          aria-pressed={savedCompanyIds.has(comp._id)}
                          title={savedCompanyIds.has(comp._id) ? "Remove saved company" : "Save company"}
                        >
                          <BookmarkIcon size={16} fill={savedCompanyIds.has(comp._id) ? "currentColor" : "none"} />
                        </button>
                      )}
                      <span className="small text-success fw-semibold">{comp.sourceStatus === "reviewed" ? "Careers page checked" : "Careers link"}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: "1.6" }}>
                    {comp.description}
                  </p>

                  <div className="d-flex flex-wrap gap-2 mb-3" aria-label="Company categories">
                    {(comp.companyTypes || []).map((type) => (
                      <span key={type} className="badge bg-light text-secondary border fw-medium">{type}</span>
                    ))}
                  </div>

                  <div className="mb-3">
                    <div className="small text-muted mb-1 fw-semibold">Suggested preparation, not a confirmed company pattern:</div>
                    <div className="d-flex flex-wrap gap-1">
                      {["Coding fundamentals", "Core CS", "Projects", "Behavioral examples"].map((topic) => (
                        <span key={topic} className="badge bg-secondary-subtle text-secondary small fw-normal">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Repeatedly Asked Practice Problems */}
                  <div className="mb-3 p-3 rounded-3 bg-light border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-1 text-dark small fw-bold">
                        <Code2 size={16} className="text-primary" />
                        <span>Related Practice Problems</span>
                        <span className="badge bg-primary-subtle text-primary ms-1 small">
                          {comp.totalQuestionsCount || comp.repeatedQuestions?.length || 0}
                        </span>
                      </div>
                      <Link
                        to={`/companies/${comp._id}?tab=questions`}
                        state={{ backTo: `${location.pathname}${location.search}` }}
                        onClick={handleCompanyNavigation}
                        className="small text-primary text-decoration-none fw-semibold"
                      >
                        All Problems →
                      </Link>
                    </div>

                    {comp.repeatedQuestions && comp.repeatedQuestions.length > 0 ? (
                      <div className="d-flex flex-column gap-2">
                        {comp.repeatedQuestions.slice(0, 3).map((q) => (
                          <div
                            key={q._id}
                            className="d-flex justify-content-between align-items-center bg-white p-2 rounded-2 border"
                          >
                            <Link
                              to={`/practice/${q._id}`}
                              className="text-decoration-none text-dark fw-medium small text-truncate me-2"
                              style={{ maxWidth: "220px" }}
                              title={q.title}
                            >
                              🔥 {q.title}
                            </Link>
                            <div className="d-flex align-items-center gap-1 flex-shrink-0">
                              <span
                                className={`badge ${
                                  q.difficulty === "Easy"
                                    ? "bg-success-subtle text-success"
                                    : q.difficulty === "Medium"
                                    ? "bg-warning-subtle text-warning-emphasis"
                                    : "bg-danger-subtle text-danger"
                                } rounded-pill px-2 py-1 small`}
                                style={{ fontSize: "10px" }}
                              >
                                {q.difficulty}
                              </span>
                              <Link
                                to={`/practice/${q._id}`}
                                className="btn btn-sm btn-outline-primary py-0 px-2 rounded-pill"
                                style={{ fontSize: "11px" }}
                              >
                                Solve
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="small text-muted py-1">
                        Explore full interview problem set in detail roadmap.
                      </div>
                    )}
                  </div>

                  {/* Active Open Positions in Company */}
                  <div className="mb-3 p-3 rounded-3 bg-white border">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-1 text-dark small fw-bold">
                        <Briefcase size={16} className="text-success" />
                        <span>Active Open Positions</span>
                        <span className="badge bg-success-subtle text-success ms-1 small">
                          {comp.totalJobsCount || comp.openPositions?.length || 0} Hiring
                        </span>
                      </div>
                      <Link
                        to={`/companies/${comp._id}?tab=jobs`}
                        state={{ backTo: `${location.pathname}${location.search}` }}
                        onClick={handleCompanyNavigation}
                        className="small text-success text-decoration-none fw-semibold"
                      >
                        All Roles →
                      </Link>
                    </div>

                    {comp.openPositions && comp.openPositions.length > 0 ? (
                      <div className="d-flex flex-column gap-2">
                        {comp.openPositions.slice(0, 2).map((job) => (
                          <div
                            key={job._id}
                            className="p-2 rounded-2 bg-light border d-flex justify-content-between align-items-center"
                          >
                            <div className="me-2 overflow-hidden">
                              <div className="fw-semibold text-dark small text-truncate">
                                {job.title}
                              </div>
                              <div className="text-muted d-flex align-items-center gap-2" style={{ fontSize: "11px" }}>
                                <span>📍 {job.location}</span>
                                <span>•</span>
                                <span>⏱ {job.experience}</span>
                              </div>
                            </div>
                            <Link
                              to={`/jobs/${job._id}`}
                              className="btn btn-sm btn-outline-success py-0 px-2 rounded-pill flex-shrink-0"
                              style={{ fontSize: "11px" }}
                            >
                              Apply
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="small text-muted py-1">No active roles are listed in PlacementHub. Check the employer careers page for current vacancies.</div>
                    )}
                  </div>

                  {/* Action Link */}
                  <div className="pt-2 border-top d-flex justify-content-between align-items-center mt-auto">
                    <div className="d-flex align-items-center gap-2 small text-muted">
                      <span>{comp.sourceStatus === "reviewed" ? "Careers page checked" : "Hiring details vary by vacancy"}</span>
                      <span>•</span>
                      <span>🔥 {comp.totalQuestionsCount || 0} Questions</span>
                    </div>
                      <Link
                        to={`/companies/${comp._id}`}
                        state={{ backTo: `${location.pathname}${location.search}` }}
                        onClick={handleCompanyNavigation}
                      className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1"
                    >
                      View Roadmap & Hub <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Companies;
