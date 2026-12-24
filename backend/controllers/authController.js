const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { getJwtSecret } = require("../middleware/authMiddleware");
const { sendPasswordResetEmail } = require("../services/emailService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const generateToken = (user, rememberMe = false) => {
  return jwt.sign(
    { id: user._id, tv: user.tokenVersion || 0 },
    getJwtSecret(),
    { expiresIn: rememberMe ? "30d" : "1d" }
  );
};

const setAuthCookie = (res, token, rememberMe = false) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("ph_token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000,
    path: "/",
  });
};

// @desc    Register a user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your full name (at least 2 characters)." });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters long." });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({ success: false, message: "An account with this email already exists. Please sign in." });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user, false);
    setAuthCookie(res, token, false);

    return res.status(201).json({
      success: true,
      data: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }
    return res.status(500).json({ success: false, message: "Registration failed. Please try again." });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const rememberMe = Boolean(req.body.rememberMe);

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address and password." });
    }

    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
      const token = generateToken(user, rememberMe);
      setAuthCookie(res, token, rememberMe);

      return res.json({
        success: true,
        data: {
          _id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          token,
        },
      });
    }

    return res.status(401).json({ success: false, message: "Invalid email or password." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Sign in failed. Please try again." });
  }
};

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.json({
    success: true,
    data: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      streak: req.user.streak || 0,
    },
  });
};

// @desc    Logout user & clear HttpOnly cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = async (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("ph_token", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
  return res.json({ success: true, message: "Logged out successfully." });
};

// @desc    Request password reset link
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    const genericMessage = "If an account with that email exists, a password reset link has been sent.";
    const user = await User.findOne({ email });

    if (!user) {
      return res.json({ success: true, message: genericMessage });
    }

    // Prevent repeated reset email requests within 60 seconds
    if (user.lastResetRequestAt && Date.now() - new Date(user.lastResetRequestAt).getTime() < 60 * 1000) {
      return res.json({ success: true, message: genericMessage });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    user.lastResetRequestAt = new Date();
    await user.save();

    const frontendUrl =
      process.env.FRONTEND_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://placement-hub-rouge-rho.vercel.app"
        : "http://localhost:5173");
    const resetUrl = `${frontendUrl.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

    try {
      const emailResult = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });

      if (!emailResult?.sent && process.env.NODE_ENV === "production") {
        console.error("[Auth] Password reset email not delivered: provider not configured.");
      }
    } catch (providerErr) {
      // Keep neutral public response on provider outage without revealing account existence
      console.error("[Auth] Password reset provider error:", providerErr.message);
    }

    return res.json({ success: true, message: genericMessage });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({ success: false, message: "Could not process password reset request." });
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "").trim();
    const password = String(req.body.password || "");

    if (!token) {
      return res.status(400).json({ success: false, message: "Reset token is missing." });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "New password must be at least 8 characters long." });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Atomic single-use token consumption to prevent concurrent reuse
    const user = await User.findOneAndUpdate(
      {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
        $inc: { tokenVersion: 1 },
      },
      { new: true }
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or has expired. Please request a new one.",
      });
    }

    return res.json({
      success: true,
      message: "Password updated successfully. Please sign in with your new password.",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Could not reset password. Please try again." });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  forgotPassword,
  resetPassword,
};
