import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  Code2,
  Mic,
  FileText,
  Building2,
  MessageSquareQuote,
  BookOpen,
  Shield,
  LogOut,
  GraduationCap,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import Navbar from "./Navbar";
import MobileBottomNav from "./MobileBottomNav";
import BackendStatusBanner from "./BackendStatusBanner";

const ROUTE_LABELS = {
  "/dashboard": "Today",
  "/jobs": "Jobs",
  "/practice": "Practice",
  "/mock-interview": "Mock interview",
  "/mock-interviews": "Mock interview",
  "/resume": "Resume Studio",
  "/companies": "Companies",
  "/experiences": "Interview Stories",
  "/resources": "Resources",
  "/admin": "Admin",
};

const AppShell = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("ph_sidebar_collapsed") === "true"
  );
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = Number(localStorage.getItem("ph_sidebar_width"));
    return saved >= 180 && saved <= 360 ? saved : 226;
  });

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("ph_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleResizeStart = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarCollapsed ? 74 : sidebarWidth;

    const onMouseMove = (moveEvent) => {
      const nextWidth = Math.min(360, Math.max(180, startWidth + (moveEvent.clientX - startX)));
      setSidebarCollapsed(false);
      setSidebarWidth(nextWidth);
      localStorage.setItem("ph_sidebar_collapsed", "false");
      localStorage.setItem("ph_sidebar_width", String(nextWidth));
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  // Logged-out users see the clean public navbar layout
  if (!user) {
    return (
      <div className="d-flex flex-column min-vh-100 w-100" style={{ background: "var(--ph-fog)" }}>
        <Navbar />
        <BackendStatusBanner />
        <main className="flex-grow-1 w-100">{children}</main>
      </div>
    );
  }

  const isAppliedView = location.pathname === "/jobs" && location.search.includes("filter=APPLIED");
  const isJobsView = location.pathname.startsWith("/jobs") && !isAppliedView;

  const primaryNav = [
    { to: "/dashboard", label: "Today", icon: LayoutDashboard, active: location.pathname === "/dashboard" },
    { to: "/jobs?category=RECOMMENDED", label: "Jobs", icon: Briefcase, active: isJobsView },
    { to: "/jobs?filter=APPLIED", label: "Applications", icon: ClipboardList, active: isAppliedView },
    { to: "/practice", label: "Practice", icon: Code2, active: location.pathname.startsWith("/practice") },
    { to: "/mock-interview", label: "Mock Interview", icon: Mic, active: location.pathname.startsWith("/mock-interview") },
    { to: "/resume", label: "Resume Studio", icon: FileText, active: location.pathname.startsWith("/resume") },
  ];

  const exploreNav = [
    { to: "/companies", label: "Companies", icon: Building2, active: location.pathname.startsWith("/companies") },
    { to: "/experiences", label: "Interview Stories", icon: MessageSquareQuote, active: location.pathname.startsWith("/experiences") },
    { to: "/resources", label: "Resources", icon: BookOpen, active: location.pathname.startsWith("/resources") },
  ];

  const initials = (user.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentLabel =
    Object.entries(ROUTE_LABELS).find(([prefix]) => location.pathname.startsWith(prefix))?.[1] ||
    "PlacementHub";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className={`ph-shell ${sidebarCollapsed ? "ph-collapsed" : ""}`}>
      {/* Desktop Navy Sidebar */}
      <aside
        className="ph-sidebar"
        aria-label="Primary sidebar"
        style={!sidebarCollapsed ? { width: `${sidebarWidth}px` } : undefined}
      >
        <div className="d-flex align-items-center justify-content-between">
          <Link to="/dashboard" className="ph-brand" title="PlacementHub">
            <GraduationCap size={26} style={{ color: "var(--ph-sage)" }} />
            <span>
              Placement<em>Hub</em>
            </span>
          </Link>
        </div>

        <div className="ph-nav-label">My preparation</div>
        <nav className="ph-nav-col" aria-label="Main navigation">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className={`ph-nav-link ${item.active ? "active" : ""}`}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ph-nav-label">Explore</div>
        <nav className="ph-nav-col" aria-label="Explore navigation">
          {exploreNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className={`ph-nav-link ${item.active ? "active" : ""}`}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {user.role === "Admin" && (
            <Link
              to="/admin"
              className={`ph-nav-link ${location.pathname.startsWith("/admin") ? "active" : ""}`}
            >
              <Shield size={18} />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        <div className="ph-student-box">
          <div className="ph-avatar" title={user.name}>{initials}</div>
          <div className="ph-student-info flex-grow-1 min-w-0">
            <div className="fw-semibold text-white small text-truncate">{user.name}</div>
            <div className="text-white-50 text-truncate" style={{ fontSize: "11px" }}>
              {user.email}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm text-white-50 p-1"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
        <div
          className="ph-resize-handle"
          onMouseDown={handleResizeStart}
          title="Drag to resize sidebar"
          role="separator"
          aria-orientation="vertical"
        />
      </aside>

      {/* Main Content Area */}
      <div
        className="ph-main"
        style={!sidebarCollapsed ? { marginLeft: `${sidebarWidth}px` } : undefined}
      >
        <header className="ph-topbar">
          <div className="d-flex align-items-center gap-2 small">
            <button
              type="button"
              onClick={toggleSidebar}
              className="btn btn-sm btn-outline-secondary d-none d-md-inline-flex align-items-center justify-content-center p-1 rounded-2"
              title={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <span className="d-none d-md-inline text-muted">PlacementHub</span>
            <ChevronRight size={14} className="d-none d-md-inline text-muted" />
            <Link to="/dashboard" className="d-md-none text-decoration-none fw-bold text-dark d-flex align-items-center gap-1">
              <GraduationCap size={20} style={{ color: "var(--ph-teal)" }} />
              <span>PlacementHub</span>
            </Link>
            <strong className="d-none d-md-inline text-dark">{currentLabel}</strong>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link to="/resume" className="btn btn-sm btn-outline-secondary rounded-pill px-3">
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm btn-outline-danger d-md-none rounded-pill px-2"
              aria-label="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>

        <BackendStatusBanner />

        <main className="ph-view">{children}</main>
      </div>

      <MobileBottomNav />
    </div>
  );
};

export default AppShell;
