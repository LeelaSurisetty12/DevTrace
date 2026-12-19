
import express from "express";

import {
  getProjectMessages,
  createMessage
} from "../controllers/messageController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get messages for a project
router.get("/:projectId", protect, getProjectMessages);

// Send a message to a project
router.post("/:projectId", protect, createMessage);

export default router;
