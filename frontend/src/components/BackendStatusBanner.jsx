import React, { useContext } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const BackendStatusBanner = () => {
  const { backendError, checkBackendHealth, checkingHealth } = useContext(AuthContext);

  if (!backendError) return null;

  return (
    <div className="container mt-3">
      <div
        className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 shadow-sm rounded-3 mb-0"
        role="alert"
      >
        <div className="d-flex align-items-center gap-2 small">
          <AlertTriangle size={18} className="text-warning flex-shrink-0" />
          <span>{backendError}</span>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-dark rounded-pill px-3 d-inline-flex align-items-center gap-1"
          onClick={checkBackendHealth}
          disabled={checkingHealth}
        >
          <RefreshCw size={14} className={checkingHealth ? "spin" : ""} />
          {checkingHealth ? "Checking..." : "Retry"}
        </button>
      </div>
    </div>
  );
};

export default BackendStatusBanner;
