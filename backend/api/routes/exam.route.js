import express from "express";
import {
  getExams,
  createExam,
  updateExam,
  deleteExam,
  getPublicExams,
  getExamLopOptions,
  getMyExams,
} from "../controllers/exam.controller.js";

import { verifyToken, verifyAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public (giữ lại nếu muốn)
router.get("/public/lop-options", getExamLopOptions);
router.get("/public", getPublicExams);

// ✅ Student protected: tự lấy lớp theo user.className
router.get("/my", verifyToken, getMyExams);

// Admin routes
router.get("/", verifyToken, verifyAdmin, getExams);
router.post("/", verifyToken, verifyAdmin, createExam);
router.put("/:id", verifyToken, verifyAdmin, updateExam);
router.delete("/:id", verifyToken, verifyAdmin, deleteExam);

export default router;
