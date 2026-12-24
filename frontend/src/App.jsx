import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import BackendStatusBanner from "./components/BackendStatusBanner";
import PlacementHubChatbot from "./components/PlacementHubChatbot";
import MobileBottomNav from "./components/MobileBottomNav";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import SampleDemo from "./pages/SampleDemo";
import NotFound from "./pages/NotFound";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Jobs = lazy(() => import("./pages/Jobs"));
const JobDetails = lazy(() => import("./pages/JobDetails"));
const Companies = lazy(() => import("./pages/Companies"));
const CompanyDetails = lazy(() => import("./pages/CompanyDetails"));
const Practice = lazy(() => import("./pages/Practice"));
const PracticeSolve = lazy(() => import("./pages/PracticeSolve"));
const InterviewExperiences = lazy(() => import("./pages/InterviewExperiences"));
const ExperienceDetail = lazy(() => import("./pages/ExperienceDetail"));
const Resources = lazy(() => import("./pages/Resources"));
const ResumeStudio = lazy(() => import("./pages/ResumeStudio"));
const MockInterview = lazy(() => import("./pages/MockInterview"));
const Admin = lazy(() => import("./pages/Admin"));

function App() {
  return (
    <div className="d-flex flex-column min-vh-100 w-100 bg-light pb-5 pb-md-0">
      <Navbar />
      <BackendStatusBanner />
      <main className="flex-grow-1 w-100">
        <Suspense
          fallback={
            <div className="container py-5 text-center text-muted">
              <div className="spinner-border spinner-border-sm me-2" role="status" />
              Loading page...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sample-demo" element={<SampleDemo />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/personalised-jobs" element={<Navigate to="/jobs?category=RECOMMENDED" replace />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/:id" element={<CompanyDetails />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/practice/:id" element={<PracticeSolve />} />
            <Route path="/experiences" element={<InterviewExperiences />} />
            <Route path="/experiences/:id" element={<ExperienceDetail />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resume" element={<ResumeStudio />} />
            <Route path="/mock-interview" element={<MockInterview />} />
            <Route path="/mock-interviews" element={<MockInterview />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <MobileBottomNav />
      <PlacementHubChatbot />
    </div>
  );
}

export default App;
