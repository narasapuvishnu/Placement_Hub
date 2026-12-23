import React, { useState, useContext, useEffect, useMemo } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User, ArrowRight } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "bg-secondary" };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { score: 25, label: "Weak", color: "bg-danger" };
  if (score === 2) return { score: 50, label: "Fair", color: "bg-warning" };
  if (score === 3) return { score: 75, label: "Good", color: "bg-info" };
  return { score: 100, label: "Strong", color: "bg-success" };
};

const Register = () => {
  const { user, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const strength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);

  const nameError =
    touched.name && formData.name.trim().length < 2
      ? "Full name must be at least 2 characters."
      : "";
  const emailError =
    touched.email && !EMAIL_REGEX.test(formData.email.trim())
      ? "Enter a valid email address."
      : "";
  const passwordError =
    touched.password && formData.password.length < 8
      ? "Password must be at least 8 characters."
      : "";
  const confirmError =
    touched.confirmPassword && formData.password !== formData.confirmPassword
      ? "Passwords do not match."
      : "";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setError("");

    if (
      formData.name.trim().length < 2 ||
      !EMAIL_REGEX.test(formData.email.trim()) ||
      formData.password.length < 8 ||
      formData.password !== formData.confirmPassword
    ) {
      return;
    }

    setIsLoading(true);
    const result = await register(
      formData.name.trim(),
      formData.email.trim(),
      formData.password
    );
    setIsLoading(false);

    if (result.success) {
      navigate("/dashboard", { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center align-items-center">
        <div className="col-md-8 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="p-4 p-md-5 bg-white">
              <div className="text-center mb-4">
                <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-semibold mb-2">
                  🎓 PlacementHub
                </span>
                <h1 className="h3 fw-bold text-dark mb-1">Create Your Account</h1>
                <p className="text-muted small mb-0">
                  Start your placement preparation &amp; personalised job matching
                </p>
              </div>

              {error && (
                <div className="alert alert-danger small py-2 mb-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="reg-name" className="form-label small fw-semibold">
                    Full Name
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <User size={16} />
                    </span>
                    <input
                      id="reg-name"
                      type="text"
                      className={`form-control border-start-0 ${nameError ? "is-invalid" : ""}`}
                      name="name"
                      autoComplete="name"
                      placeholder="Vishnu Vardhan"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                      required
                    />
                  </div>
                  {nameError && <div className="text-danger small mt-1">{nameError}</div>}
                </div>

                <div className="mb-3">
                  <label htmlFor="reg-email" className="form-label small fw-semibold">
                    Email address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Mail size={16} />
                    </span>
                    <input
                      id="reg-email"
                      type="email"
                      className={`form-control border-start-0 ${emailError ? "is-invalid" : ""}`}
                      name="email"
                      autoComplete="email"
                      placeholder="you@college.edu"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      required
                    />
                  </div>
                  {emailError && <div className="text-danger small mt-1">{emailError}</div>}
                </div>

                <div className="mb-3">
                  <label htmlFor="reg-password" className="form-label small fw-semibold">
                    Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      className={`form-control border-start-0 border-end-0 ${passwordError ? "is-invalid" : ""}`}
                      name="password"
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={() => setTouched((t) => ({ ...t, password: true }))}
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
                  {formData.password && (
                    <div className="mt-2">
                      <div className="progress" style={{ height: "5px" }}>
                        <div
                          className={`progress-bar ${strength.color}`}
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                      <div className="d-flex justify-content-between small text-muted mt-1">
                        <span>Strength: <strong>{strength.label}</strong></span>
                        <span>Use 8+ chars, uppercase, number &amp; symbol</span>
                      </div>
                    </div>
                  )}
                  {passwordError && <div className="text-danger small mt-1">{passwordError}</div>}
                </div>

                <div className="mb-4">
                  <label htmlFor="reg-confirm" className="form-label small fw-semibold">
                    Confirm Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="reg-confirm"
                      type={showConfirm ? "text" : "password"}
                      className={`form-control border-start-0 border-end-0 ${confirmError ? "is-invalid" : ""}`}
                      name="confirmPassword"
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0 bg-light text-muted"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirmError && <div className="text-danger small mt-1">{confirmError}</div>}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold rounded-pill d-flex align-items-center justify-content-center gap-2 mb-3"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="text-center small">
                  <div>
                    <span className="text-muted">Already registered? </span>
                    <Link to="/login" className="text-decoration-none fw-semibold">
                      Sign in
                    </Link>
                  </div>
                  <div className="mt-1">
                    <Link to="/forgot-password" className="text-decoration-none text-muted">
                      Forgot your password?
                    </Link>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
