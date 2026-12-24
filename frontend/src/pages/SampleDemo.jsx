import React, { useState } from "react";
import { Link } from "react-router-dom";
import { RotateCcw, CheckCircle2, AlertTriangle, ArrowLeft } from "lucide-react";

const SAMPLE_OPTIONS = [
  "SELECT c.id, COUNT(*) FROM Customers c INNER JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
  "SELECT c.id, COUNT(*) FROM Customers c LEFT JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
  "SELECT c.id, COUNT(o.id) FROM Customers c LEFT JOIN Orders o ON c.id = o.customer_id GROUP BY c.id;",
];

const SampleDemo = () => {
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [trackerStatus, setTrackerStatus] = useState("Saved");

  const handleCheckSql = () => {
    if (selectedOpt === 2) {
      setFeedback({
        ok: true,
        text: "Correct! Customers stays on the left of LEFT JOIN, and COUNT(o.id) ignores NULLs for customers with 0 orders.",
      });
    } else {
      setFeedback({
        ok: false,
        text:
          selectedOpt === 1
            ? "COUNT(*) counts NULL-extended rows from LEFT JOIN, so a customer with 0 orders is miscounted as 1. Try COUNT(o.id)."
            : "INNER JOIN drops customers with 0 orders. Keep Customers on the left of a LEFT JOIN.",
      });
    }
  };

  const handleReset = () => {
    setSelectedOpt(null);
    setFeedback(null);
    setTrackerStatus("Saved");
  };

  return (
    <div className="container py-4 py-lg-5" style={{ maxWidth: "880px" }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <Link to="/" className="btn btn-outline-secondary btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1">
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <button
          type="button"
          onClick={handleReset}
          className="btn btn-outline-dark btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
        >
          <RotateCcw size={14} /> Reset Demo
        </button>
      </div>

      <div className="alert alert-info small mb-4">
        <strong>Sandbox Demo (No Signup Required):</strong> This fictional example is isolated from live accounts, analytics, and external APIs.
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <span className="badge bg-primary bg-opacity-10 text-primary align-self-start mb-2">Step 1 · Why This Role Fits</span>
        <h1 className="h4 fw-bold mb-1">Java Backend Intern — Fictional Example</h1>
        <p className="text-muted small mb-2">
          <strong>Job asks for:</strong> Java, REST APIs, and a SQL report including every customer, even those without orders.
        </p>
        <p className="text-muted small mb-0">
          <strong>Sample Résumé:</strong> &ldquo;Built a Java REST API using MySQL to store orders.&rdquo; → <strong>Area to demonstrate:</strong> NULL-safe SQL <code>LEFT JOIN</code> reporting.
        </p>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
        <span className="badge bg-primary bg-opacity-10 text-primary align-self-start mb-2">Step 2 · Practise One Requirement</span>
        <h2 className="h5 fw-bold mb-3">Which SQL query counts orders per customer, including customers with 0 orders?</h2>
        <div className="d-flex flex-column gap-2 mb-3">
          {SAMPLE_OPTIONS.map((opt, idx) => (
            <label
              key={idx}
              className={`border rounded-3 p-3 small font-monospace ${
                selectedOpt === idx ? "border-primary bg-primary bg-opacity-10" : "bg-light"
              }`}
              style={{ cursor: "pointer" }}
            >
              <input
                type="radio"
                name="sample-sql"
                className="form-check-input me-2"
                checked={selectedOpt === idx}
                onChange={() => setSelectedOpt(idx)}
              />
              {opt}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary rounded-pill px-4 fw-semibold"
          disabled={selectedOpt === null}
          onClick={handleCheckSql}
        >
          Check Answer
        </button>

        {feedback && (
          <div className={`alert ${feedback.ok ? "alert-success" : "alert-warning"} mt-3 mb-0 small d-flex align-items-start gap-2`}>
            {feedback.ok ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <span className="badge bg-primary bg-opacity-10 text-primary align-self-start mb-2">Step 3 · Explicit Application Tracker</span>
        <h2 className="h5 fw-bold mb-2">Current Tracker Status: <span className="text-primary">{trackerStatus}</span></h2>
        <p className="text-muted small mb-3">
          Opening an employer link never auto-submits. Only your explicit confirmation marks an application as Applied.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-success btn-sm rounded-pill px-3 fw-semibold"
            onClick={() => setTrackerStatus("Applied (Confirmed)")}
          >
            I submitted my application
          </button>
          {trackerStatus !== "Saved" && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-pill px-3"
              onClick={() => setTrackerStatus("Saved")}
            >
              Undo
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SampleDemo;
