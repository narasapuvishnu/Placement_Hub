require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Connect to Database
connectDB(); 

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  "https://placement-hub-kappa-three.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Allow Vercel preview deployments while keeping credentials
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Basic Route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to PlacementHub API" });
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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);

  // Background auto-seeding & sync services
  const { syncExternalJobs } = require("./services/jobSyncService");
  const { ensureQuestionsSeeded } = require("./services/practiceSeedService");
  const { syncInterviewStories } = require("./services/experienceSyncService");
  const { ensureResourcesSeeded } = require("./services/resourceSeedService");
  const { ensureCompaniesSeeded } = require("./services/companySeedService");

  // Run initial sync 5 seconds after server start so DB is connected
  setTimeout(async () => {
    try {
      console.log("[AutoSync] Performing initial boot data synchronization...");
      await Promise.allSettled([
        ensureQuestionsSeeded(),
        ensureResourcesSeeded(),
        ensureCompaniesSeeded(),
        syncInterviewStories(),
        syncExternalJobs(),
      ]);
      console.log("[AutoSync] Initial boot synchronization complete!");
    } catch (err) {
      console.error("[AutoSync] Boot sync error:", err.message);
    }
  }, 5000);

  // Auto-update every 6 hours
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  setInterval(async () => {
    console.log("[AutoSync] Running scheduled 6-hour system sync (Jobs, Stories, Catalog)...");
    try {
      await Promise.allSettled([
        syncExternalJobs(),
        syncInterviewStories(),
      ]);
    } catch (err) {
      console.error("[AutoSync] Scheduled sync error:", err.message);
    }
  }, SIX_HOURS_MS);
});

