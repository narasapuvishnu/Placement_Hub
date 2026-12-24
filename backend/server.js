require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const createCorsOriginValidator = require("./utils/corsOrigin");

const app = express();

// Connect to Database
connectDB(); 

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  "https://placement-hub-kappa-three.vercel.app",
  "https://placement-hub-rouge-rho.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: createCorsOriginValidator(allowedOrigins),
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Basic & Health Routes
app.get("/", (req, res) => {
  res.json({ message: "Welcome to PlacementHub API" });
});

app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    ok: dbReady,
    status: dbReady ? "ok" : "degraded",
    dbReady,
    timestamp: new Date().toISOString(),
  });
});

// Define Routes
app.use("/api/auth", require("./routes/authRoutes"));
// app.use("/api/users", require("./routes/users"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/companies", require("./routes/companyRoutes"));
app.use("/api/practice", require("./routes/practiceRoutes"));
app.use("/api/experiences", require("./routes/experienceRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/mock-interviews", require("./routes/mockInterviewRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));
app.use("/api/prep-plan", require("./routes/prepPlanRoutes"));
app.use("/api/reminders", require("./routes/reminderRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);

  if (process.env.DISABLE_STARTUP_SYNC !== "true") {
    const { syncExternalJobs } = require("./services/jobSyncService");
    const { ensureQuestionsSeeded } = require("./services/practiceSeedService");
    const { ensureResourcesSeeded } = require("./services/resourceSeedService");
    const { ensureCompanyCatalogSeeded } = require("./services/companyCatalog");

    setTimeout(async () => {
      try {
        console.log("[AutoSync] Performing initial boot data synchronization...");
        await Promise.allSettled([
          ensureQuestionsSeeded(),
          ensureResourcesSeeded(),
          ensureCompanyCatalogSeeded(),
          syncExternalJobs(),
        ]);
        console.log("[AutoSync] Initial boot synchronization complete!");
      } catch (err) {
        console.error("[AutoSync] Boot sync error:", err.message);
      }
    }, 5000);

    const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
    setInterval(async () => {
      console.log("[AutoSync] Running scheduled 6-hour job sync...");
      try {
        await syncExternalJobs();
      } catch (err) {
        console.error("[AutoSync] Scheduled sync error:", err.message);
      }
    }, SIX_HOURS_MS);
  }
});

