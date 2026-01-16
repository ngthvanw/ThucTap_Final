// File: server.js
import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";

// --- Import Routes ---
import authRoutes from "./api/routes/auth.route.js";
import newsRoutes from "./api/routes/news.route.js";
import examRoutes from "./api/routes/exam.route.js";
import courseRoutes from "./api/routes/course.route.js";
import userRoutes from "./api/routes/user.route.js";
import enrollmentRoutes from "./api/routes/enrollment.route.js";
import myTimetableRoutes from "./api/routes/my-timetable.route.js";
import profileRoutes from "./api/routes/profile.route.js";

dotenv.config();
const app = express();

// =========================
// ✅ CORS (DEV): cho phép mọi localhost port
// =========================
const isAllowedOrigin = (origin) => {
  if (!origin) return true; // Postman/curl không có Origin

  try {
    const url = new URL(origin);
    // Cho localhost / 127.0.0.1 với mọi port
    return url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch (e) {
    return false;
  }
};

app.use(
  cors({
    origin: function (origin, callback) {
      if (isAllowedOrigin(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS: " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ Fix crash Express/router mới: không dùng "*" nữa
app.options(/.*/, cors());

// =========================
// Middleware
// =========================
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// =========================
// Routes
// =========================
app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/my-timetable", myTimetableRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profile", profileRoutes);

// =========================
// Test route
// =========================
app.get("/", (req, res) => {
  res.send("API server đang chạy...");
});

// =========================
// MongoDB
// =========================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Mongo error:", err));

// =========================
// Start server
// =========================
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log("✅ CORS: allow all localhost ports");
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
