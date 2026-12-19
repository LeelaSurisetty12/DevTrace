
import express from "express";

import {
  createComment,
  getComments,
  deleteComment
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add a comment to an issue
router.post("/issues/:issueId", protect, createComment);

// Get comments for an issue
router.get("/issues/:issueId", protect, getComments);

// Delete a comment
router.delete("/:commentId", protect, deleteComment);

export default router;
