import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("/api/auth/forgot-password", { email: email.trim() });
      setSubmitted(true);
      setMessage(
        res.data?.message ||
          "If an account with that email exists, a password reset link has been sent."
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white">
            <Link to="/login" className="text-decoration-none small text-muted d-inline-flex align-items-center gap-1 mb-3">
              <ArrowLeft size={14} /> Back to Sign In
            </Link>

            <h1 className="h3 fw-bold mb-1">Forgot Password</h1>
            <p className="text-muted small mb-4">
              Enter your registered email address and we'll send you a secure link to reset your password.
            </p>

            {submitted ? (
              <div className="alert alert-success d-flex align-items-start gap-2 small">
                <CheckCircle2 size={18} className="mt-1 flex-shrink-0" />
                <div>
                  <div className="fw-semibold mb-1">Check your inbox</div>
                  <div>{message}</div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}
                <div className="mb-4">
                  <label htmlFor="forgot-email" className="form-label small fw-semibold">
                    Email address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Mail size={16} />
                    </span>
                    <input
                      id="forgot-email"
                      type="email"
                      className="form-control border-start-0"
                      placeholder="you@college.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 rounded-pill fw-semibold"
                  disabled={loading}
                >
                  {loading ? "Sending Reset Link..." : "Send Reset Link"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
