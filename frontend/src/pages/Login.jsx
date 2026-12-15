import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectTarget =
    location.state?.from?.pathname ||
    searchParams.get("redirect") ||
    "/dashboard";

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const successBanner = location.state?.message || "";

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, navigate, redirectTarget]);

  const emailError =
    touched.email && !EMAIL_REGEX.test(formData.email.trim())
      ? "Enter a valid email address."
      : "";
  const passwordError =
    touched.password && !formData.password
      ? "Password is required."
      : "";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError("");

    if (!EMAIL_REGEX.test(formData.email.trim()) || !formData.password) {
      return;
    }

    setIsLoading(true);
    const result = await login(formData.email.trim(), formData.password, rememberMe);
    setIsLoading(false);

    if (result.success) {
      navigate(redirectTarget, { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center align-items-center min-vh-75">
        <div className="col-md-8 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="p-4 p-md-5 bg-white">
              <div className="text-center mb-4">
                <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-semibold mb-2">
                  🎓 PlacementHub
                </span>
                <h1 className="h3 fw-bold text-dark mb-1">Welcome Back</h1>
                <p className="text-muted small mb-0">
                  Sign in to continue your placement preparation
                </p>
              </div>

              {successBanner && (
                <div className="alert alert-success small py-2 mb-3" role="alert">
                  {successBanner}
                </div>
              )}

              {error && (
                <div className="alert alert-danger small py-2 mb-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label small fw-semibold">
                    Email address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Mail size={16} />
                    </span>
                    <input
                      id="login-email"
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
                  <div className="d-flex justify-content-between align-items-center">
                    <label htmlFor="login-password" className="form-label small fw-semibold mb-1">
                      Password
                    </label>
                    <Link to="/forgot-password" className="small text-decoration-none fw-medium">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      className={`form-control border-start-0 border-end-0 ${passwordError ? "is-invalid" : ""}`}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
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
                  {passwordError && <div className="text-danger small mt-1">{passwordError}</div>}
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="form-check">
                    <input
                      id="remember-me"
                      type="checkbox"
                      className="form-check-input"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label htmlFor="remember-me" className="form-check-label small text-muted">
                      Remember me for 30 days
                    </label>
                  </div>
                  <span className="small text-muted d-inline-flex align-items-center gap-1">
                    <ShieldCheck size={14} className="text-success" /> Secure
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold rounded-pill d-flex align-items-center justify-content-center gap-2 mb-3"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="text-center small">
                  <span className="text-muted">Don't have an account? </span>
                  <Link to="/register" className="text-decoration-none fw-semibold">
                    Create an account
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
