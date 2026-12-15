const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("FATAL: JWT_SECRET environment variable is required in production.");
  }
  return "dev_only_jwt_secret_change_in_production";
};

const extractTokenFromRequest = (req) => {
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    return req.headers.authorization.split(" ")[1];
  }
  if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(";").reduce((acc, part) => {
      const [key, ...vals] = part.trim().split("=");
      if (key) acc[key] = decodeURIComponent(vals.join("="));
      return acc;
    }, {});
    if (cookies.ph_token) return cookies.ph_token;
  }
  return null;
};

const protect = async (req, res, next) => {
  const token = extractTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, please sign in." });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select("-password -resetPasswordToken -resetPasswordExpires");

    if (!user) {
      return res.status(401).json({ success: false, message: "User account not found." });
    }

    if (typeof decoded.tv === "number" && decoded.tv !== (user.tokenVersion || 0)) {
      return res.status(401).json({ success: false, message: "Session expired. Please sign in again." });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Session invalid or expired. Please sign in again." });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "Admin") {
    return next();
  }
  return res.status(403).json({ success: false, message: "Not authorized as an admin" });
};

const optionalAuth = async (req, res, next) => {
  const token = extractTokenFromRequest(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.id).select("-password -resetPasswordToken -resetPasswordExpires");
      if (user && (typeof decoded.tv !== "number" || decoded.tv === (user.tokenVersion || 0))) {
        req.user = user;
      } else {
        req.user = null;
      }
    } catch (error) {
      req.user = null;
    }
  }
  next();
};

module.exports = { protect, admin, optionalAuth, getJwtSecret };
