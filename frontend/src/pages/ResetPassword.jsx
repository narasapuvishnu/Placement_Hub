import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, ArrowLeft } from "lucide-react";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid or missing reset token. Please request a new password reset link.");
      return;
    }
    if (password.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("/api/auth/reset-password", { token, password });
      if (res.data?.success) {
        navigate("/login", {
          replace: true,
          state: { message: "Password updated successfully. Please sign in with your new password." },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "This reset link is invalid or has expired. Please request a new one."
      );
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

            <h1 className="h3 fw-bold mb-1">Reset Password</h1>
            <p className="text-muted small mb-4">
              Choose a strong new password for your PlacementHub account.
            </p>

            {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}

            {!token ? (
              <div className="text-center py-3">
                <p className="text-muted small mb-3">No reset token was found in this URL.</p>
                <Link to="/forgot-password" className="btn btn-primary rounded-pill px-4">
                  Request New Reset Link
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="new-password" className="form-label small fw-semibold">
                    New Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="new-password"
                      type={showPassword ? "text" : "password"}
                      className="form-control border-start-0 border-end-0"
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0 bg-light text-muted"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="confirm-new-password" className="form-label small fw-semibold">
                    Confirm New Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="confirm-new-password"
                      type={showPassword ? "text" : "password"}
                      className="form-control border-start-0"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 rounded-pill fw-semibold"
                  disabled={loading}
                >
                  {loading ? "Updating Password..." : "Update Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
