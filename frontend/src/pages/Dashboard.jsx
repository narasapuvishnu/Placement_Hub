import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";
import axios from "axios";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get("/api/dashboard/summary", { headers });
      if (res.data.success) {

        setData(res.data.data);
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
      setError("Unable to load full dashboard summary. Using cached view.");
    } finally {
      setLoading(false);
    }
  };

  const metrics = data?.metrics || {
    totalSolved: 0,
    difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0 },
    jobsApplied: 0,
    mockInterviewsTaken: 0,
    avgInterviewScore: 0,
  };

  const streak = data?.user?.streak || 0;
  const heatmap = data?.activityHeatmap || [];
  const dailyGoals = data?.dailyGoals || { solveProblem: false, mockInterview: false, applyJob: false };

  if (loading) {
    return (
      <main className="container py-4" aria-busy="true" aria-label="Loading dashboard">
        <div className="placeholder-glow mb-4"><span className="placeholder col-12 rounded-3" style={{ height: 120 }} /></div>
        <div className="row g-3 mb-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="col-md-3"><div className="placeholder-glow"><span className="placeholder col-12 rounded-3" style={{ height: 150 }} /></div></div>)}
        </div>
        <div className="placeholder-glow"><span className="placeholder col-12 rounded-3" style={{ height: 260 }} /></div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="container py-5 text-center">
        <div className="alert alert-danger" role="alert">{error}</div>
        <button type="button" className="btn btn-outline-primary" onClick={fetchDashboardData}>Retry dashboard</button>
      </main>
    );
  }

  return (
    <div className="container py-4">
      {error && <div className="alert alert-warning" role="status">Some dashboard data could not be refreshed.</div>}
      {/* Today's Preparation Hero Panel */}
      <div className="ph-hero-panel mb-4 shadow-sm">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="ph-pill" style={{ background: "rgba(142,240,207,0.18)", color: "#8ef0cf" }}>
                Your plan for today
              </span>
              <span className="ph-pill" style={{ background: "rgba(255,255,255,0.14)", color: "#ffffff" }}>
                {streak} Day Streak
              </span>
            </div>
            <h1 className="h2 fw-bold text-white mb-1">
              Welcome back, {user?.name || "Student"}
            </h1>
            <p className="mb-0" style={{ color: "#dcf1ed", maxWidth: "560px" }}>
              Focus on one high-impact step today: solve a targeted problem, review your resume evidence, or practice a mock interview.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/practice" className="ph-btn-mint">
              Start Practice Hub →
            </Link>
            <Link to="/mock-interview" className="btn btn-outline-light rounded-3 px-3 fw-semibold" style={{ minHeight: "44px", display: "inline-flex", alignItems: "center" }}>
              AI Mock Interview
            </Link>
            <Link to="/jobs?category=RECOMMENDED" className="btn btn-outline-light rounded-3 px-3 fw-semibold" style={{ minHeight: "44px", display: "inline-flex", alignItems: "center" }}>
              Personalised Jobs
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="row g-4 mb-4">
        {/* Streak Counter Card */}
        <div className="col-lg-3 col-md-6">
          <div className="card shadow-sm h-100 border-0 rounded-4 bg-white text-center p-3">
            <div className="card-body d-flex flex-column justify-content-center align-items-center">
              <div className="display-4 fw-bold text-danger mb-1">
                🔥 {streak}
              </div>
              <h6 className="fw-bold text-dark mb-1">Active Day Streak</h6>
              <p className="small text-muted mb-2">
                {streak > 0
                  ? "Great momentum! Keep your placement streak burning!"
                  : "Solve a problem or take a mock interview today to trigger your streak!"}
              </p>
              <div className="w-100 bg-light rounded-pill py-1 px-3 border text-center small fw-semibold text-secondary">
                {streak >= 7 ? "🏆 Consistency Champion" : "🚀 Rising Star"}
              </div>
            </div>
          </div>
        </div>

        {/* Problems Solved */}
        <div className="col-lg-3 col-md-6">
          <div className="card shadow-sm h-100 border-0 rounded-4 bg-white p-3">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted small fw-semibold text-uppercase">Problems Solved</span>
                  <span className="badge bg-primary-subtle text-primary border border-primary-subtle">Practice</span>
                </div>
                <h2 className="display-6 fw-bold text-primary mb-2">
                  {metrics.totalSolved}
                </h2>
                <div className="d-flex gap-2 small text-muted mb-3">
                  <span className="text-success fw-semibold">E: {metrics.difficultyBreakdown?.Easy || 0}</span>
                  <span>•</span>
                  <span className="text-warning fw-semibold">M: {metrics.difficultyBreakdown?.Medium || 0}</span>
                  <span>•</span>
                  <span className="text-danger fw-semibold">H: {metrics.difficultyBreakdown?.Hard || 0}</span>
                </div>
              </div>
              <Link to="/practice" className="small text-decoration-none fw-semibold">
                Solve DSA & SQL →
              </Link>
            </div>
          </div>
        </div>

        {/* Mock Interviews */}
        <div className="col-lg-3 col-md-6">
          <div className="card shadow-sm h-100 border-0 rounded-4 bg-white p-3">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted small fw-semibold text-uppercase">Mock Interviews</span>
                  <span className="badge bg-info-subtle text-info border border-info-subtle">AI Voice</span>
                </div>
                <h2 className="display-6 fw-bold text-info mb-2">
                  {metrics.mockInterviewsTaken}
                </h2>
                <p className="small text-muted mb-3">
                  Average Score: {" "}
                  <strong className="text-dark">
                    {metrics.avgInterviewScore > 0 ? `${metrics.avgInterviewScore} / 100` : "No sessions yet"}
                  </strong>
                </p>
              </div>
              <Link to="/mock-interview" className="small text-decoration-none fw-semibold text-info">
                Take AI Interview →
              </Link>
            </div>
          </div>
        </div>

        {/* Jobs Applied */}
        <div className="col-lg-3 col-md-6">
          <div className="card shadow-sm h-100 border-0 rounded-4 bg-white p-3">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted small fw-semibold text-uppercase">Jobs Applied</span>
                  <span className="badge bg-success-subtle text-success border border-success-subtle">Career</span>
                </div>
                <h2 className="display-6 fw-bold text-success mb-2">
                  {metrics.jobsApplied}
                </h2>
                <p className="small text-muted mb-3">
                  Applications currently tracked in your account
                </p>
              </div>
              <Link to="/jobs" className="small text-decoration-none fw-semibold text-success">
                Explore Tech Jobs →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Row: 30-Day Activity Matrix & Today's Target Checklist */}
      <div className="row g-4 mb-4">
        {/* Activity Heatmap Grid */}
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 rounded-4 bg-white p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0">Placement Activity Calendar</h5>
                <p className="text-muted small mb-0">Last 30 days active practice and interview submissions</p>
              </div>
              <div className="d-flex align-items-center gap-2 small text-muted">
                <span>Less</span>
                <span className="rounded-1" style={{ width: 12, height: 12, backgroundColor: "#ebedf0", display: "inline-block" }}></span>
                <span className="rounded-1" style={{ width: 12, height: 12, backgroundColor: "#9be9a8", display: "inline-block" }}></span>
                <span className="rounded-1" style={{ width: 12, height: 12, backgroundColor: "#40c463", display: "inline-block" }}></span>
                <span className="rounded-1" style={{ width: 12, height: 12, backgroundColor: "#216e39", display: "inline-block" }}></span>
                <span>More</span>
              </div>
            </div>

            {/* Grid */}
            <div className="d-flex flex-wrap gap-2 pt-2 pb-3">
              {heatmap.length > 0 ? (
                heatmap.map((item, index) => {
                  const count = item.total;
                  let bg = "#ebedf0";
                  if (count === 1) bg = "#9be9a8";
                  else if (count >= 2 && count <= 3) bg = "#40c463";
                  else if (count > 3) bg = "#216e39";

                  return (
                    <div
                      key={item.date || index}
                      title={`${item.date}: ${count} activity (${item.submissions} practice, ${item.interviews} interviews, ${item.applications} jobs)`}
                      className="rounded-2 d-flex flex-column align-items-center justify-content-center cursor-pointer transition-all"
                      style={{
                        width: 32,
                        height: 32,
                        backgroundColor: bg,
                        fontSize: 10,
                        fontWeight: 600,
                        color: count > 1 ? "#fff" : "#555",
                      }}
                    >
                      {item.date ? item.date.slice(-2) : index + 1}
                    </div>
                  );
                })
              ) : (
                <div className="text-muted small py-4">Activity matrix loading...</div>
              )}
            </div>

            <div className="border-top pt-3 d-flex justify-content-between align-items-center small text-muted">
              <span>🟢 Practice submissions, interviews, and applications contribute to your daily activity.</span>
              <span className="fw-semibold text-dark">Total 30-Day Actions: {heatmap.reduce((acc, h) => acc + h.total, 0)}</span>
            </div>
          </div>
        </div>

        {/* Daily Placement Targets */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 rounded-4 bg-white p-4 h-100">
            <h5 className="fw-bold text-dark mb-1">Today's Placement Goals</h5>
            <p className="text-muted small mb-3">Complete your daily routine to secure your streak</p>

            <div className="list-group list-group-flush gap-2">
              {/* Goal 1: Solve DSA */}
              <div className={`p-3 rounded-3 border d-flex align-items-center justify-content-between ${dailyGoals.solveProblem ? "bg-success-subtle border-success-subtle" : "bg-light"}`}>
                <div className="d-flex align-items-center gap-3">
                  <span className="fs-5">{dailyGoals.solveProblem ? "✅" : "⚡"}</span>
                  <div>
                    <h6 className="mb-0 fw-bold text-dark small">Solve 1 Coding Problem</h6>
                    <span className="text-muted" style={{ fontSize: 11 }}>DSA / SQL / System Design</span>
                  </div>
                </div>
                {!dailyGoals.solveProblem && (
                  <Link to="/practice" className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2 fw-semibold" style={{ fontSize: 12 }}>
                    Solve
                  </Link>
                )}
              </div>

              {/* Goal 2: Mock Interview */}
              <div className={`p-3 rounded-3 border d-flex align-items-center justify-content-between ${dailyGoals.mockInterview ? "bg-success-subtle border-success-subtle" : "bg-light"}`}>
                <div className="d-flex align-items-center gap-3">
                  <span className="fs-5">{dailyGoals.mockInterview ? "✅" : "🎙️"}</span>
                  <div>
                    <h6 className="mb-0 fw-bold text-dark small">AI Voice Mock Interview</h6>
                    <span className="text-muted" style={{ fontSize: 11 }}>Practice verbal tech answers</span>
                  </div>
                </div>
                {!dailyGoals.mockInterview && (
                  <Link to="/mock-interview" className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2 fw-semibold" style={{ fontSize: 12 }}>
                    Start
                  </Link>
                )}
              </div>

              {/* Goal 3: Check Jobs */}
              <div className={`p-3 rounded-3 border d-flex align-items-center justify-content-between ${dailyGoals.applyJob ? "bg-success-subtle border-success-subtle" : "bg-light"}`}>
                <div className="d-flex align-items-center gap-3">
                  <span className="fs-5">{dailyGoals.applyJob ? "✅" : "💼"}</span>
                  <div>
                    <h6 className="mb-0 fw-bold text-dark small">Apply for 1 Curated Job</h6>
                    <span className="text-muted" style={{ fontSize: 11 }}>Keep active in recruitment</span>
                  </div>
                </div>
                {!dailyGoals.applyJob && (
                  <Link to="/jobs" className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2 fw-semibold" style={{ fontSize: 12 }}>
                    Apply
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-3 text-center">
              <span className="badge bg-secondary-subtle text-secondary py-1 px-3 rounded-pill fw-semibold small">
                {Object.values(dailyGoals).filter(Boolean).length} of 3 completed today
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row: Recommended Jobs & Quick Navigation Cards */}
      <div className="row g-4 mb-4">
        {/* Recommended Jobs */}
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 rounded-4 bg-white p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0">Profile Recommended Jobs</h5>
                <span className="text-muted small" style={{ fontSize: "0.75rem" }}>Based on your completed profile</span>
              </div>
              <Link to="/jobs?category=RECOMMENDED" className="small text-decoration-none fw-semibold">
                Explore all matches →
              </Link>
            </div>

            {data?.recommendedJobs?.length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {data.recommendedJobs.map((job) => (
                  <div key={job._id} className="p-3 border rounded-3 bg-light d-flex justify-content-between align-items-center">
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <h6 className="fw-bold mb-0 text-dark">{job.title}</h6>
                        {job.matchScore && (
                          <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill" style={{ fontSize: "0.7rem" }}>
                            ⭐ {job.matchScore}% Match
                          </span>
                        )}
                      </div>
                      <div className="text-muted small mt-1">
                        <span>🏢 {job.company}</span> • <span>📍 {job.location || "Remote"}</span>
                      </div>
                    </div>
                    <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-outline-dark rounded-pill px-3 fw-semibold">
                      Apply
                    </Link>
                  </div>
                ))}
              </div>
            ) : data?.isProfileComplete ? (
              <p className="text-muted small mb-0">No current openings match your profile and preferences.</p>
            ) : (
              <div className="small text-muted">
                <p>Complete your profile to see relevant job matches. No random recommendations are shown.</p>
                <p className="mb-2">Missing: {(data?.missingProfileFields || []).join(", ") || "profile details"}</p>
                <Link to="/resume" className="btn btn-sm btn-outline-primary">Complete profile</Link>
              </div>
            )}
          </div>
        </div>


        {/* Placement Preparation Roadmap & Resources */}
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 rounded-4 bg-white p-4 h-100">
            <h5 className="fw-bold text-dark mb-3">Quick Study Launchpad</h5>
            <div className="row g-3">
              <div className="col-sm-6">
                <div className="p-3 border rounded-3 bg-light h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="fs-3 mb-1">🏢</div>
                    <h6 className="fw-bold text-dark mb-1">Company Roadmaps</h6>
                    <p className="text-muted small mb-2">Explore employers, source notes, and suggested preparation plans.</p>
                  </div>
                  <Link to="/companies" className="btn btn-sm btn-outline-primary rounded-pill fw-semibold">
                    Explore Companies →
                  </Link>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="p-3 border rounded-3 bg-light h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="fs-3 mb-1">📄</div>
                    <h6 className="fw-bold text-dark mb-1">AI Resume Studio</h6>
                    <p className="text-muted small mb-2">Match ATS keywords with job descriptions and optimize your CV.</p>
                  </div>
                  <Link to="/resume" className="btn btn-sm btn-outline-success rounded-pill fw-semibold">
                    Optimize Resume →
                  </Link>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="p-3 border rounded-3 bg-light h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="fs-3 mb-1">💬</div>
                    <h6 className="fw-bold text-dark mb-1">Interview Stories</h6>
                    <p className="text-muted small mb-2">Read real experiences, round breakdowns, and candidate advice.</p>
                  </div>
                  <Link to="/experiences" className="btn btn-sm btn-outline-secondary rounded-pill fw-semibold">
                    Read Experiences →
                  </Link>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="p-3 border rounded-3 bg-light h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="fs-3 mb-1">📚</div>
                    <h6 className="fw-bold text-dark mb-1">Study Resources</h6>
                    <p className="text-muted small mb-2">Download cheatsheets, CS fundamentals, and aptitude guides.</p>
                  </div>
                  <Link to="/resources" className="btn btn-sm btn-outline-dark rounded-pill fw-semibold">
                    Browse Notes →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="row g-3 mb-4" aria-label="Preparation and tracking">
        <div className="col-lg-3 col-md-6">
          <div className="h-100 bg-white border rounded-3 p-3">
            <h2 className="h6 fw-bold">Continue where you left off</h2>
            {data?.recentSubmissions?.[0]?.question ? (
              <>
                <p className="small text-muted">{data.recentSubmissions[0].question.title}</p>
                <Link to={`/practice/${data.recentSubmissions[0].question._id}`} className="btn btn-sm btn-outline-primary">Continue practice</Link>
              </>
            ) : (
              <><p className="small text-muted">No recent practice session.</p><Link to="/practice" className="btn btn-sm btn-outline-primary">Open Practice Hub</Link></>
            )}
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="h-100 bg-white border rounded-3 p-3">
            <h2 className="h6 fw-bold">Company preparation</h2>
            {data?.companyPreparation?.length ? data.companyPreparation.slice(0, 3).map((item) => (
              <div key={item.companyId} className="mb-2">
                <div className="d-flex justify-content-between small"><Link to={`/companies/${item.companyId}`}>{item.company}</Link><span>{item.completed}/{item.total}</span></div>
                <div className="progress" role="progressbar" aria-label={`${item.company} preparation progress`} aria-valuenow={item.total ? Math.round(item.completed * 100 / item.total) : 0} aria-valuemin="0" aria-valuemax="100">
                  <div className="progress-bar bg-success" style={{ width: `${item.total ? Math.round(item.completed * 100 / item.total) : 0}%` }} />
                </div>
              </div>
            )) : <p className="small text-muted mb-0">No company checklists started yet.</p>}
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="h-100 bg-white border rounded-3 p-3">
            <h2 className="h6 fw-bold">Saved interview stories</h2>
            {data?.savedExperiences?.length ? data.savedExperiences.map((story) => (
              <Link key={story._id} to={`/experiences/${story._id}`} className="d-block small text-truncate mb-2">{story.company}: {story.title}</Link>
            )) : <p className="small text-muted mb-0">Stories you save will appear here.</p>}
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="h-100 bg-white border rounded-3 p-3">
            <h2 className="h6 fw-bold">Application tracking</h2>
            {data?.recentApplications?.length ? data.recentApplications.slice(0, 3).map((application) => (
              <div key={application._id} className="d-flex justify-content-between gap-2 small mb-2">
                <span className="text-truncate">{application.job?.company || "Job"} · {application.job?.title || "Listing"}</span>
                <span className="badge bg-light text-dark border">{application.status}</span>
              </div>
            )) : <p className="small text-muted mb-0">Tracked applications will appear here.</p>}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
