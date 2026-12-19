
import express from "express";

import {
  createIssue,
  getIssues,
  getMyTasks,
  updateIssue,
  deleteIssue
} from "../controllers/issueController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


// Create an issue
router.post("/", protect, createIssue);

// Get all issues
router.get("/", protect, getIssues);

// Get my tasks
router.get("/tasks", protect, getMyTasks);

// Update an issue
router.put("/:id", protect, updateIssue);

// Delete an issue
router.delete("/:id", protect, deleteIssue);

export default router;
