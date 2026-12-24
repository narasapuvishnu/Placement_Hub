import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarCheck, Briefcase, Code2, ClipboardList } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const MobileBottomNav = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  if (!user) return null;

  const isJobsApplied = location.pathname === "/jobs" && location.search.includes("filter=APPLIED");
  const isJobs = location.pathname.startsWith("/jobs") && !isJobsApplied;
  const isPrepare =
    location.pathname.startsWith("/practice") ||
    location.pathname.startsWith("/companies") ||
    location.pathname.startsWith("/experiences") ||
    location.pathname.startsWith("/mock-interview") ||
    location.pathname.startsWith("/resources");

  const items = [
    { to: "/dashboard", label: "Today", icon: CalendarCheck, active: location.pathname === "/dashboard" },
    { to: "/jobs?category=RECOMMENDED", label: "Jobs", icon: Briefcase, active: isJobs },
    { to: "/practice", label: "Prepare", icon: Code2, active: isPrepare },
    { to: "/jobs?filter=APPLIED", label: "Applications", icon: ClipboardList, active: isJobsApplied },
  ];

  return (
    <nav
      aria-label="Mobile primary navigation"
      className="d-md-none fixed-bottom bg-white border-top shadow-sm"
      style={{ zIndex: 1030 }}
    >
      <div className="d-flex justify-content-around align-items-center py-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`d-flex flex-column align-items-center text-decoration-none py-1 px-2 small ${
                item.active ? "text-primary fw-bold" : "text-muted"
              }`}
              style={{ fontSize: "11px" }}
            >
              <Icon size={18} strokeWidth={item.active ? 2.4 : 1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
