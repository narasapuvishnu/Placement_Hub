import React, { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

export const AuthContext = createContext();

const resolveApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (import.meta.env.PROD) {
    return "https://placement-hub-z7fl.onrender.com";
  }
  return "http://localhost:5000";
};

const formatAuthError = (error, fallback) => {
  if (!error.response) {
    return "Unable to reach the server. Please check your internet connection or try again in a few seconds.";
  }
  const status = error.response.status;
  if (status === 429) {
    return "The server is waking up or rate-limited (429). Please wait 15–30 seconds and try again.";
  }
  if (status === 502 || status === 503 || status === 504) {
    return "The backend service is temporarily unavailable. Please try again in a moment.";
  }
  return error.response?.data?.message || fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState("");
  const [checkingHealth, setCheckingHealth] = useState(false);

  axios.defaults.baseURL = resolveApiBaseUrl();
  axios.defaults.withCredentials = true;
  axios.defaults.timeout = 20000;

  const checkBackendHealth = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const res = await axios.get("/api/health", { timeout: 10000 });
      if (res.data?.ok) {
        setBackendError("");
      }
    } catch (err) {
      if (err.response?.status === 429) {
        setBackendError("Backend is waking up (Render 429 rate limit). Please wait a few seconds and click Retry.");
      } else {
        setBackendError("Backend service is temporarily unavailable. Click Retry in a moment.");
      }
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => {
        setBackendError("");
        return response;
      },
      async (error) => {
        const config = error.config || {};
        const status = error.response?.status;
        const method = (config.method || "get").toLowerCase();

        // Retry only idempotent GET requests (never POST/register/login)
        if (method === "get" && (status === 429 || status === 503) && (config.__retryCount || 0) < 2) {
          config.__retryCount = (config.__retryCount || 0) + 1;
          const retryAfter = Number(error.response?.headers?.["retry-after"]);
          const delayMs =
            !Number.isNaN(retryAfter) && retryAfter > 0
              ? Math.min(retryAfter * 1000, 10000)
              : 1500 * Math.pow(2, config.__retryCount - 1);
          await new Promise((r) => setTimeout(r, delayMs));
          return axios(config);
        }

        if (status === 429) {
          setBackendError("Server is waking up or rate-limited (HTTP 429). Please wait a few seconds and click Retry.");
        } else if (!error.response || status >= 502) {
          setBackendError("Backend service is temporarily unavailable. Please click Retry in a moment.");
        }

        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          localStorage.removeItem("user");
        }
      }

      if (token) {
        try {
          const res = await axios.get("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data?.success && res.data.data) {
            setUser({ ...res.data.data, token });
          }
        } catch (err) {
          if (err.response?.status === 401) {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    try {
      const res = await axios.post("/api/auth/login", { email, password, rememberMe });
      if (res.data.success) {
        setUser(res.data.data);
        localStorage.setItem("user", JSON.stringify(res.data.data));
        localStorage.setItem("token", res.data.data.token);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: formatAuthError(error, "Login failed. Please check your credentials."),
      };
    }
    return { success: false, message: "Login failed." };
  };

  const register = async (name, email, password) => {
    try {
      const res = await axios.post("/api/auth/register", { name, email, password });
      if (res.data.success) {
        setUser(res.data.data);
        localStorage.setItem("user", JSON.stringify(res.data.data));
        localStorage.setItem("token", res.data.data.token);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: formatAuthError(error, "Registration failed. Please try again."),
      };
    }
    return { success: false, message: "Registration failed." };
  };

  const logout = async () => {
    try {
      await axios.post("/api/auth/logout");
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading,
        backendError,
        checkBackendHealth,
        checkingHealth,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
